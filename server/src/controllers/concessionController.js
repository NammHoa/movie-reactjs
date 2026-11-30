const Concession = require('../models/Concession')
const { str, isId, wrap } = require('../utils/http')
const { scopeOf } = require('../services/cinemaScope')

const NAME_MAX = 100
const DESCRIPTION_MAX = 300
const PRICE_MAX = 5_000_000
const URL_RE = /^https?:\/\//i
const NOT_FOUND = { message: 'Không tìm thấy món' }

// Chỉ lấy các trường được phép: availableAt không bao giờ sửa được qua đây.
// partial = true: chỉ xử lý các trường có gửi lên (dùng cho cập nhật).
function clean(body, partial = false) {
  const data = {}
  const has = (k) => body[k] !== undefined

  if (!partial || has('name')) {
    data.name = str(body.name)
    if (!data.name || data.name.length > NAME_MAX) return { error: `Vui lòng nhập tên món (tối đa ${NAME_MAX} ký tự)` }
  }
  if (has('description')) {
    data.description = str(body.description)
    if (data.description.length > DESCRIPTION_MAX) return { error: `Mô tả tối đa ${DESCRIPTION_MAX} ký tự` }
  }
  if (has('image')) {
    data.image = str(body.image)
    if (data.image && !URL_RE.test(data.image)) return { error: 'Đường dẫn ảnh phải bắt đầu bằng http:// hoặc https://' }
  }
  if (!partial || has('price')) {
    data.price = Number(body.price)
    if (!Number.isInteger(data.price) || data.price < 1 || data.price > PRICE_MAX) {
      return { error: 'Giá phải là số nguyên từ 1 đến 5.000.000 VND' }
    }
  }
  return { data }
}

const fields = (item) => ({
  _id: item._id,
  name: item.name,
  description: item.description,
  image: item.image,
  price: item.price,
})

// Trụ sở thấy món còn ở những rạp nào
const forHeadOffice = (item) => ({
  ...fields(item),
  active: item.active,
  availableAt: item.availableAt.filter(Boolean).map((c) => ({ _id: c._id, name: c.name })),
})

// Quản lý chỉ biết tình trạng ở rạp mình
const forBranch = (item, cinemaId) => ({ ...fields(item), available: item.availableAt.some((id) => String(id) === cinemaId) })

const CINEMA_NAMES = { path: 'availableAt', select: 'name' }

// GET /api/admin/concessions
exports.list = wrap(async (req, res) => {
  const scope = scopeOf(req.user)
  if (scope) {
    const items = await Concession.find({ active: true }).sort({ name: 1 }).lean()
    return res.json(items.map((item) => forBranch(item, scope)))
  }
  const items = await Concession.find().sort({ active: -1, name: 1 }).populate(CINEMA_NAMES).lean()
  res.json(items.map(forHeadOffice))
})

// GET /api/concessions?cinema=<id> (công khai): món khách mua được ở rạp đó
exports.publicList = wrap(async (req, res) => {
  const { cinema } = req.query
  if (!isId(cinema)) return res.status(400).json({ message: 'Rạp không hợp lệ' })
  const items = await Concession.find({ active: true, availableAt: cinema }).sort({ name: 1 }).lean()
  res.json(items.map(fields))
})

// POST /api/admin/concessions (trụ sở). Món mới luôn đang bán và hết ở mọi rạp.
exports.create = wrap(async (req, res) => {
  const { data, error } = clean(req.body ?? {})
  if (error) return res.status(400).json({ message: error })
  const item = await Concession.create(data)
  res.status(201).json(forHeadOffice(item))
})

// PUT /api/admin/concessions/:id (trụ sở)
exports.update = wrap(async (req, res) => {
  if (!isId(req.params.id)) return res.status(404).json(NOT_FOUND)
  const body = req.body ?? {}
  const { data, error } = clean(body, true)
  if (error) return res.status(400).json({ message: error })
  if (body.active !== undefined) {
    if (typeof body.active !== 'boolean') return res.status(400).json({ message: 'Trạng thái bán không hợp lệ' })
    data.active = body.active
    // Ngừng bán thì xóa mọi đánh dấu "còn" trong cùng một lệnh ghi: bán lại thì từng rạp phải tự bật lại
    if (!body.active) data.availableAt = []
  }

  const item = await Concession.findByIdAndUpdate(req.params.id, data, { returnDocument: 'after' }).populate(CINEMA_NAMES)
  if (!item) return res.status(404).json(NOT_FOUND)
  res.json(forHeadOffice(item))
})

// PATCH /api/admin/concessions/:id/availability { available } (quản lý, chỉ cho rạp của mình)
exports.setAvailability = wrap(async (req, res) => {
  const scope = scopeOf(req.user)
  if (!scope) return res.status(403).json({ message: 'Còn hay hết do quản lý từng rạp đánh dấu' })
  const available = req.body?.available
  if (typeof available !== 'boolean') return res.status(400).json({ message: 'Trạng thái còn / hết không hợp lệ' })
  if (!isId(req.params.id)) return res.status(404).json(NOT_FOUND)

  // Một lệnh nguyên tử: bấm trùng không ghi rạp hai lần, và món vừa ngừng bán thì không bật lại được
  const item = await Concession.findOneAndUpdate(
    { _id: req.params.id, active: true },
    available ? { $addToSet: { availableAt: scope } } : { $pull: { availableAt: scope } },
    { returnDocument: 'after' },
  ).lean()
  if (!item) return res.status(404).json(NOT_FOUND)
  res.json(forBranch(item, scope))
})
