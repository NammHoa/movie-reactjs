const Booking = require('../models/Booking')
const { wrap } = require('../utils/http')
const { ADMIN_POPULATE } = require('../services/bookingView')
const { scopeOf } = require('../services/cinemaScope')

// Cho phép vào rạp từ trước giờ chiếu này; sớm hơn thì từ chối
const CHECKIN_OPENS_MS = 120 * 60 * 1000
const CODE_RE = /^[A-Z0-9]{4,16}$/

const POPULATE = [...ADMIN_POPULATE, { path: 'checkedInBy', select: 'name' }, { path: 'concessionsDeliveredBy', select: 'name' }]

// Đơn đã hủy hoặc chưa trả tiền thì không dùng được cho việc gì (null: đơn đã thanh toán)
function unusable(booking) {
  const s = booking.paymentStatus
  if (s === 'cancelled') return { status: 'cancelled', message: 'Vé đã bị hủy' }
  if (s === 'refunding' || s === 'refunded') return { status: 'cancelled', message: 'Vé đã được hủy và hoàn tiền, không có hiệu lực' }
  if (s === 'expired') return { status: 'unpaid', message: 'Đơn đã hết hạn thanh toán, vé không có hiệu lực' }
  if (s === 'pending') return { status: 'unpaid', message: 'Đơn chưa thanh toán, vé không có hiệu lực' }
  return null
}

// Khung giờ dùng vé, chung cho vào rạp và nhận bắp nước (null: đang trong khung giờ)
function outsideWindow(showtime, now) {
  if (!showtime) return { status: 'ended', message: 'Suất chiếu không còn tồn tại' }
  if (new Date(showtime.endTime) <= now) return { status: 'ended', message: 'Suất chiếu đã kết thúc' }
  if (new Date(showtime.startTime).getTime() - CHECKIN_OPENS_MS > now.getTime()) {
    return { status: 'too_early', message: 'Chưa đến giờ vào rạp (mở trước giờ chiếu 2 tiếng)' }
  }
  return null
}

// Vé có dùng được vào lúc này không, kèm lý do để nhân viên biết phải nói gì với khách
function judge(booking, now) {
  const blocked = unusable(booking)
  if (blocked) return blocked
  if (booking.checkedInAt) return { status: 'used', message: 'Vé này đã được sử dụng' }
  return outsideWindow(booking.showtime, now) ?? { status: 'valid', message: 'Vé hợp lệ' }
}

// Tình trạng bắp nước của đơn, độc lập với việc khách đã vào rạp hay chưa (null: đơn không có món)
function judgePickup(booking, now) {
  if (!booking.items?.length) return null
  const blocked = unusable(booking)
  if (blocked) return blocked
  if (booking.concessionsDeliveredAt) return { status: 'delivered', message: 'Bắp nước đã được giao' }
  const outside = outsideWindow(booking.showtime, now)
  if (outside?.status === 'too_early') return { ...outside, message: 'Chưa đến giờ nhận bắp nước (mở trước giờ chiếu 2 tiếng)' }
  return outside ?? { status: 'ready', message: 'Chờ giao bắp nước' }
}

const view = (booking, now = new Date()) => ({ result: judge(booking, now), booking, pickup: judgePickup(booking, now) })

// Mã trong QR chính là mã đơn; chấp nhận chữ thường và khoảng trắng thừa vì nhân viên có thể gõ tay
const normalizeCode = (raw) => String(raw ?? '').trim().toUpperCase()

async function findByCode(code) {
  return Booking.findOne({ code }).populate(POPULATE).lean()
}

// Quản lý rạp quét phải vé rạp khác: chỉ cho biết vé của rạp nào, không kèm thông tin khách, ghế hay trạng thái.
// Trả null nếu người gọi được xử lý vé này.
function otherCinema(booking, user) {
  const scope = scopeOf(user)
  const cinema = booking.showtime?.room?.cinema
  if (!scope || String(cinema?._id) === scope) return null
  const message = cinema?.name ? `Vé này thuộc rạp ${cinema.name}, không soát được ở đây` : 'Vé này không thuộc rạp của bạn'
  return { result: { status: 'other_cinema', message }, booking: null, pickup: null }
}

// GET /api/admin/tickets/:code -> xem thông tin và tình trạng vé, KHÔNG thay đổi gì
exports.lookup = wrap(async (req, res) => {
  const code = normalizeCode(req.params.code)
  if (!CODE_RE.test(code)) return res.status(400).json({ message: 'Mã vé không hợp lệ' })
  const booking = await findByCode(code)
  if (!booking) return res.status(404).json({ message: 'Không tìm thấy vé với mã này' })
  res.json(otherCinema(booking, req.user) ?? view(booking))
})

// POST /api/admin/tickets/:code/check-in -> xác nhận khách vào rạp, mỗi vé chỉ dùng được một lần
exports.checkIn = wrap(async (req, res) => {
  const code = normalizeCode(req.params.code)
  if (!CODE_RE.test(code)) return res.status(400).json({ message: 'Mã vé không hợp lệ' })
  const booking = await findByCode(code)
  if (!booking) return res.status(404).json({ message: 'Không tìm thấy vé với mã này' })
  const refused = otherCinema(booking, req.user)
  if (refused) return res.status(409).json(refused)

  const current = view(booking)
  if (current.result.status !== 'valid') return res.status(409).json(current)

  // Hai nhân viên quét cùng một vé cùng lúc: lệnh cập nhật có điều kiện "chưa vào rạp" chỉ cho MỘT người thắng,
  // người còn lại nhận lại thông tin vé đã dùng thay vì cho hai khách cùng vào bằng một vé.
  const won = await Booking.findOneAndUpdate(
    { _id: booking._id, paymentStatus: 'paid', checkedInAt: null },
    { checkedInAt: new Date(), checkedInBy: req.user.id },
    { returnDocument: 'after' },
  )
  const fresh = await findByCode(code)
  if (!won) return res.status(409).json(view(fresh))
  res.json({ ...view(fresh), result: { status: 'checked_in', message: 'Đã xác nhận vào rạp' } })
})

// POST /api/admin/tickets/:code/concessions -> xác nhận đã giao bắp nước, mỗi đơn chỉ giao một lần
exports.deliverConcessions = wrap(async (req, res) => {
  const code = normalizeCode(req.params.code)
  if (!CODE_RE.test(code)) return res.status(400).json({ message: 'Mã vé không hợp lệ' })
  const booking = await findByCode(code)
  if (!booking) return res.status(404).json({ message: 'Không tìm thấy vé với mã này' })
  const refused = otherCinema(booking, req.user)
  if (refused) return res.status(409).json(refused)

  const current = view(booking)
  if (!current.pickup) return res.status(409).json({ message: 'Đơn này không có bắp nước' })
  if (current.pickup.status !== 'ready') return res.status(409).json(current)

  // Một lệnh nguyên tử: hai người bấm cùng lúc chỉ một người thắng, và không thể vừa giao món vừa hoàn tiền
  const won = await Booking.findOneAndUpdate(
    { _id: booking._id, paymentStatus: 'paid', concessionsDeliveredAt: null },
    { concessionsDeliveredAt: new Date(), concessionsDeliveredBy: req.user.id },
    { returnDocument: 'after' },
  )
  const fresh = await findByCode(code)
  if (!won) return res.status(409).json(view(fresh))
  res.json({ ...view(fresh), pickup: { status: 'delivered_now', message: 'Đã xác nhận giao bắp nước' } })
})
