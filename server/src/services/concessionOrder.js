// Bắp nước trong đơn đặt vé: kiểm tra danh sách khách gửi lên và tính tiền theo giá hiện tại
const Concession = require('../models/Concession')
const { isId } = require('../utils/http')

const MAX_PER_ITEM = 8
const MAX_LINES = 20
const INVALID = { error: 'Danh sách bắp nước không hợp lệ' }

// Chỉ nhận id và số lượng; mọi thứ khác client gửi kèm (nhất là giá) đều bị bỏ qua
function parseItems(input) {
  if (input === undefined || input === null) return { items: [] }
  if (!Array.isArray(input) || input.length > MAX_LINES) return INVALID
  const items = []
  for (const entry of input) {
    if (!entry || !isId(entry.id)) return INVALID
    if (!Number.isInteger(entry.quantity) || entry.quantity < 1 || entry.quantity > MAX_PER_ITEM) {
      return { error: `Mỗi món chỉ được chọn từ 1 đến ${MAX_PER_ITEM} phần` }
    }
    items.push({ id: entry.id.toLowerCase(), quantity: entry.quantity })
  }
  if (new Set(items.map((i) => i.id)).size !== items.length) return INVALID
  return { items }
}

// Trả { lines, total } hoặc { error, unavailable } khi có món không còn bán ở rạp này
async function priceItems(items, cinemaId) {
  if (items.length === 0) return { lines: [], total: 0 }
  const ids = items.map((i) => i.id)
  const found = await Concession.find({ _id: { $in: ids }, active: true, availableAt: cinemaId }).lean()
  const byId = new Map(found.map((c) => [String(c._id), c]))

  const unavailable = ids.filter((id) => !byId.has(id))
  if (unavailable.length) {
    const known = await Concession.find({ _id: { $in: unavailable } }).select('name').lean()
    const error = known.length
      ? `Món ${known.map((c) => c.name).join(', ')} hiện không còn bán ở rạp này. Vui lòng chọn lại.`
      : 'Một món bạn chọn không còn bán. Vui lòng chọn lại.'
    return { error, unavailable }
  }

  const lines = items.map(({ id, quantity }) => {
    const concession = byId.get(id)
    return { concession: concession._id, name: concession.name, unitPrice: concession.price, quantity }
  })
  return { lines, total: lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0) }
}

module.exports = { MAX_PER_ITEM, MAX_LINES, parseItems, priceItems }
