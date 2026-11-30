// Dùng cổng thanh toán giả lập; đặt trước khi nạp app để .env không bật cổng thật
process.env.PAYMENT_GATEWAY = 'mock'
const test = require('node:test')
const assert = require('node:assert/strict')
const { startTestApp } = require('./helpers/testApp')

const HOUR = 3600e3

let app
let Booking
let Cinema
let Concession
let Coupon
let Movie
let Payment
let Refund
let Room
let Showtime
let User

let a
let b
let room
let movie
let customer
let hq
let managerA
let managerB
let combo
let water
let onlyB
let stopped

test.before(async () => {
  app = await startTestApp()
  ;[Booking, Cinema, Concession, Coupon, Movie, Payment, Refund, Room, Showtime, User] = [
    'Booking', 'Cinema', 'Concession', 'Coupon', 'Movie', 'Payment', 'Refund', 'Room', 'Showtime', 'User',
  ].map((n) => require(`../src/models/${n}`))
})
test.after(() => app?.stop())

test.beforeEach(async () => {
  await Promise.all([Booking, Cinema, Concession, Coupon, Movie, Payment, Refund, Room, Showtime, User].map((m) => m.deleteMany({})))
  a = await Cinema.create({ name: 'Rạp A' })
  b = await Cinema.create({ name: 'Rạp B' })
  room = await Room.create({ cinema: a._id, name: 'Phòng 1', rows: 5, seatsPerRow: 8 })
  movie = await Movie.create({ title: 'Phim A', duration: 100, status: 'now_showing' })
  ;[combo, water, onlyB, stopped] = await Concession.create([
    { name: 'Combo', price: 99000, availableAt: [a._id] },
    { name: 'Nước', price: 15000, availableAt: [a._id] },
    { name: 'Riêng B', price: 20000, availableAt: [b._id] },
    { name: 'Đã ngừng', price: 20000, active: false },
  ])
  customer = await app.makeUser()
  hq = await app.makeUser('admin')
  managerA = await app.makeUser('manager', { cinema: a._id })
  managerB = await app.makeUser('manager', { cinema: b._id })
})

const call = (who, method, url, body) => app.call(method, url, body, who.token)
const showIn = (hours) =>
  Showtime.create({
    movie: movie._id,
    room: room._id,
    startTime: new Date(Date.now() + hours * HOUR),
    endTime: new Date(Date.now() + (hours + 2) * HOUR),
    price: 90000,
  })
const line = (item, quantity) => ({ id: String(item._id), quantity })
const order = (showtime, extra = {}) => call(customer, 'POST', '/bookings', { showtime: showtime._id, seats: ['A1', 'A2'], ...extra })

// Đánh dấu đã trả tiền bằng giao dịch giả lập, không đi qua cổng thanh toán nào
async function pay(id) {
  const booking = await Booking.findByIdAndUpdate(id, { paymentStatus: 'paid', paidAt: new Date() }, { returnDocument: 'after' })
  await Payment.create({ booking: id, user: booking.user, amount: booking.totalPrice, provider: 'mock', txnRef: `T${booking.code}`, status: 'success' })
  return booking
}

// Đơn đã trả tiền (mặc định có 2 combo), suất bắt đầu sau `hours` giờ
async function paidOrder(hours = 1, items = [line(combo, 2)]) {
  const showtime = await showIn(hours)
  const res = await order(showtime, { items })
  assert.equal(res.status, 201)
  return pay(res.json._id)
}

const deliver = (who, code) => call(who, 'POST', `/admin/tickets/${code}/concessions`, {})
const untouched = async (showtime) => {
  assert.deepEqual([...(await Showtime.findById(showtime._id)).bookedSeats], [])
  assert.equal(await Booking.countDocuments(), 0)
}

test('danh sách công khai chỉ có món đang bán và còn ở rạp', async () => {
  const res = await app.call('GET', `/concessions?cinema=${a._id}`)
  assert.equal(res.status, 200)
  assert.deepEqual(res.json.map((i) => i.name), ['Combo', 'Nước'])
  assert.deepEqual(Object.keys(res.json[0]).sort(), ['_id', 'description', 'image', 'name', 'price'])
  assert.deepEqual((await app.call('GET', `/concessions?cinema=${b._id}`)).json.map((i) => i.name), ['Riêng B'])
  for (const url of ['/concessions', '/concessions?cinema=abc', '/concessions?cinema[]=x']) {
    assert.equal((await app.call('GET', url)).status, 400, url)
  }
})

test('đặt vé kèm bắp nước: server tính giá và lưu lại lúc mua', async () => {
  const showtime = await showIn(24)
  const res = await order(showtime, { items: [{ ...line(combo, 2), price: 1, unitPrice: 1 }, line(water, 1)], concessionsTotal: 1 })
  assert.equal(res.status, 201)
  assert.deepEqual([res.json.subtotal, res.json.discount, res.json.concessionsTotal, res.json.totalPrice], [180000, 0, 213000, 393000])
  const bought = [
    { concession: String(combo._id), name: 'Combo', unitPrice: 99000, quantity: 2 },
    { concession: String(water._id), name: 'Nước', unitPrice: 15000, quantity: 1 },
  ]
  assert.deepEqual(res.json.items, bought)
  await Concession.updateOne({ _id: combo._id }, { name: 'Tên mới', price: 150000 })
  assert.deepEqual((await call(customer, 'GET', `/bookings/${res.json._id}`)).json.items, bought)
  assert.equal((await call(customer, 'POST', '/payments', { booking: res.json._id })).json.amount, 393000)
})

test('không mua bắp nước thì đơn như cũ', async () => {
  const res = await order(await showIn(24))
  assert.deepEqual([res.status, res.json.items, res.json.concessionsTotal, res.json.totalPrice], [201, [], 0, 180000])
})

test('mã giảm giá chỉ tính trên tiền vé', async () => {
  await Coupon.create({ code: 'NUAGIA', type: 'percent', value: 50 })
  await Coupon.create({ code: 'TOITHIEU', type: 'fixed', value: 10000, minOrder: 200000 })
  const refused = await order(await showIn(48), { items: [line(combo, 1)], coupon: 'TOITHIEU' })
  assert.deepEqual([refused.status, refused.json.field], [400, 'coupon'])
  const res = await order(await showIn(24), { items: [line(combo, 1)], coupon: 'NUAGIA' })
  assert.deepEqual([res.json.discount, res.json.totalPrice], [90000, 189000])
})

test('từ chối danh sách món sai, không giữ ghế', async () => {
  const showtime = await showIn(24)
  const tooMany = Array.from({ length: 21 }, (_, i) => ({ id: i.toString(16).padStart(24, '0'), quantity: 1 }))
  for (const items of [
    'x', {}, [null], [{ id: String(combo._id) }], [line(combo, 0)], [line(combo, -1)], [line(combo, 9)], [line(combo, 1.5)], [line(combo, '2')],
    [{ id: 'abc', quantity: 1 }], [line(combo, 1), line(combo, 1)], tooMany,
  ]) {
    assert.equal((await order(showtime, { items })).status, 400, JSON.stringify(items).slice(0, 80))
  }
  await untouched(showtime)
})

test('món không còn ở rạp thì chưa giữ ghế và chưa tính lượt mã', async () => {
  const coupon = await Coupon.create({ code: 'NUAGIA', type: 'percent', value: 50 })
  const showtime = await showIn(24)
  await Concession.updateOne({ _id: water._id }, { availableAt: [] })
  for (const item of [water, onlyB, stopped]) {
    const res = await order(showtime, { items: [line(combo, 1), line(item, 1)], coupon: 'NUAGIA' })
    assert.deepEqual([res.status, res.json.field, res.json.unavailable], [409, 'items', [String(item._id)]], item.name)
    assert.ok(res.json.message.includes(item.name))
  }
  assert.equal((await order(showtime, { items: [{ id: String(a._id), quantity: 1 }] })).status, 409)
  assert.equal((await Coupon.findById(coupon._id)).usedCount, 0)
  await untouched(showtime)
})

test('đơn cũ thiếu các trường mới vẫn đọc được', async () => {
  const showtime = await showIn(1)
  const { insertedId } = await Booking.collection.insertOne({
    code: 'DONCU001', user: customer.user._id, showtime: showtime._id, seats: ['A1'], pricePerSeat: 90000,
    totalPrice: 90000, paymentStatus: 'paid', paidAt: new Date(), createdAt: new Date(),
  })
  for (const [who, url, pick] of [
    [customer, '/bookings/mine', (j) => j[0]],
    [customer, `/bookings/${insertedId}`, (j) => j],
    [hq, '/admin/bookings', (j) => j.items[0]],
    [hq, `/admin/bookings/${insertedId}`, (j) => j],
  ]) {
    const found = pick((await call(who, 'GET', url)).json)
    assert.deepEqual([found.items, found.concessionsTotal], [[], 0], url)
  }
  assert.equal((await call(hq, 'GET', '/admin/tickets/DONCU001')).json.pickup, null)
  assert.equal((await deliver(hq, 'DONCU001')).json.message, 'Đơn này không có bắp nước')
  const stats = (await call(hq, 'GET', '/admin/stats?days=7')).json
  assert.deepEqual([stats.summary.revenue, stats.summary.concessionsRevenue, stats.topMovies[0].revenue], [90000, 0, 90000])
})

test('giao món một lần, tách riêng với vào rạp theo thứ tự nào cũng được', async () => {
  const first = await paidOrder()
  const seen = (await call(managerA, 'GET', `/admin/tickets/${first.code}`)).json
  assert.deepEqual([seen.result.status, seen.pickup?.status, seen.booking.items.length], ['valid', 'ready', 1])
  const given = await deliver(managerA, first.code)
  assert.equal(given.status, 200)
  assert.deepEqual([given.json.pickup.status, given.json.booking.concessionsDeliveredBy.name], ['delivered_now', managerA.user.name])
  assert.equal(given.json.booking.checkedInAt, undefined)
  const again = await deliver(managerA, first.code)
  assert.deepEqual([again.status, again.json.pickup.status], [409, 'delivered'])
  assert.equal((await call(managerA, 'POST', `/admin/tickets/${first.code}/check-in`, {})).json.result.status, 'checked_in')

  await Showtime.deleteMany({})
  const second = await paidOrder()
  assert.equal((await call(managerA, 'POST', `/admin/tickets/${second.code}/check-in`, {})).status, 200)
  assert.equal((await deliver(managerA, second.code)).status, 200)
})

test('hai người giao cùng lúc chỉ một người thành công', async () => {
  const booking = await paidOrder()
  const codes = (await Promise.all([deliver(managerA, booking.code), deliver(hq, booking.code)])).map((r) => r.status).sort()
  assert.deepEqual(codes, [200, 409])
})

test('giao món chỉ đúng đơn, đúng giờ, đúng rạp', async () => {
  const booking = await paidOrder()
  assert.equal((await deliver(customer, booking.code)).status, 403)
  const other = await deliver(managerB, booking.code)
  assert.equal(other.status, 409)
  assert.deepEqual([other.json.result.status, other.json.booking, other.json.pickup], ['other_cinema', null, null])
  assert.ok(!JSON.stringify(other.json).includes('Combo'))

  const at = async (startHours) => {
    await Showtime.updateOne(
      { _id: booking.showtime },
      { startTime: new Date(Date.now() + startHours * HOUR), endTime: new Date(Date.now() + (startHours + 2) * HOUR) },
    )
    return (await deliver(managerA, booking.code)).json.pickup?.status
  }
  assert.equal(await at(5), 'too_early')
  assert.equal(await at(-3), 'ended')
  await Booking.updateOne({ _id: booking._id }, { paymentStatus: 'pending' })
  assert.equal(await at(1), 'unpaid')
  await Booking.updateOne({ _id: booking._id }, { paymentStatus: 'refunded' })
  assert.equal(await at(1), 'cancelled')
  assert.equal((await Booking.findById(booking._id)).concessionsDeliveredAt, undefined)
})

test('đã nhận món thì không ai hoàn tiền được', async () => {
  const booking = await paidOrder(24)
  await Booking.collection.updateOne({ _id: booking._id }, { $set: { concessionsDeliveredAt: new Date() } })
  assert.equal((await call(customer, 'GET', `/bookings/${booking._id}`)).json.canRefund, false)
  for (const [who, url] of [[customer, `/bookings/${booking._id}/refund`], [hq, `/admin/bookings/${booking._id}/refund`]]) {
    const res = await call(who, 'POST', url, {})
    assert.equal(res.status, 409, url)
    assert.match(res.json.message, /bắp nước/i)
  }
  assert.equal(await Refund.countDocuments(), 0)
})

test('chưa dùng gì thì hoàn cả vé lẫn bắp nước', async () => {
  const booking = await paidOrder(24)
  assert.equal((await call(customer, 'POST', `/bookings/${booking._id}/refund`, {})).status, 200)
  assert.equal((await Refund.findOne({ booking: booking._id })).amount, 378000)
})

test('giao món và hoàn tiền cùng lúc chỉ một việc thành công', async () => {
  for (let round = 0; round < 3; round++) {
    await Showtime.deleteMany({})
    const booking = await paidOrder()
    const results = await Promise.all([deliver(managerA, booking.code), call(hq, 'POST', `/admin/bookings/${booking._id}/refund`, {})])
    assert.equal(results.filter((r) => r.status < 300).length, 1, `lượt ${round}: ${results.map((r) => r.status)}`)
    const saved = await Booking.findById(booking._id)
    assert.notEqual(!!saved.concessionsDeliveredAt, ['refunding', 'refunded'].includes(saved.paymentStatus))
  }
})

// Cho hai yêu cầu chạy cùng lúc thì thứ tự tùy may rủi, nên hai test dưới đây chèn thao tác kia vào đúng khoảng
// giữa lúc server kiểm tra và lúc ghi: chỉ điều kiện trong lệnh ghi mới chặn được
test('món được giao ngay trước lệnh ghi hoàn tiền thì không hoàn được', async (t) => {
  const booking = await paidOrder()
  const findPayment = Payment.findOne.bind(Payment)
  t.mock.method(Payment, 'findOne', async (filter) => {
    await Booking.updateOne({ _id: booking._id }, { concessionsDeliveredAt: new Date() })
    return findPayment(filter)
  })
  assert.equal((await call(hq, 'POST', `/admin/bookings/${booking._id}/refund`, {})).status, 409)
  assert.equal(await Refund.countDocuments(), 0)
  assert.equal((await Booking.findById(booking._id)).paymentStatus, 'paid')
})

test('vé chuyển sang hoàn tiền ngay trước lệnh ghi giao món thì không giao', async (t) => {
  const booking = await paidOrder()
  const claim = Booking.findOneAndUpdate.bind(Booking)
  t.mock.method(Booking, 'findOneAndUpdate', async (...args) => {
    await Booking.updateOne({ _id: booking._id }, { paymentStatus: 'refunding' })
    return claim(...args)
  })
  const res = await deliver(managerA, booking.code)
  assert.deepEqual([res.status, res.json.pickup?.status], [409, 'cancelled'])
  assert.equal((await Booking.findById(booking._id)).concessionsDeliveredAt, undefined)
})

test('doanh thu ghi rõ phần bắp nước, phim bán chạy chỉ tính tiền vé', async () => {
  await paidOrder(24, [line(combo, 2), line(water, 1)])
  for (const who of [hq, managerA]) {
    const { summary, topMovies } = (await call(who, 'GET', '/admin/stats?days=7')).json
    assert.deepEqual([summary.revenue, summary.concessionsRevenue], [393000, 213000])
    assert.equal(topMovies[0].revenue, 180000)
  }
})

test('email vé liệt kê món và escape tên món', () => {
  const { buildContent } = require('../src/services/ticketEmail')
  const mail = buildContent({
    _id: 'x', code: 'MAIL0001', seats: ['A1'], subtotal: 90000, discount: 0, concessionsTotal: 198000, totalPrice: 288000,
    items: [{ name: '<script>Combo</script>', unitPrice: 99000, quantity: 2 }],
    user: { name: 'Khách' },
    showtime: { startTime: new Date(), movie: { title: 'Phim' }, room: { name: 'P1', cinema: { name: 'Rạp' } } },
  })
  assert.ok(mail.text.includes('<script>Combo</script> × 2'))
  assert.ok(mail.text.includes('Tiền vé: 90.000đ') && mail.text.includes('Tiền bắp nước: 198.000đ'))
  assert.ok(!mail.html.includes('<script>') && mail.html.includes('&lt;script&gt;Combo'))
})

test('quét quá sớm: phần bắp nước nói về giờ nhận món, phần vé vẫn nói về giờ vào rạp', async () => {
  const booking = await paidOrder(5)
  const seen = (await call(managerA, 'GET', `/admin/tickets/${booking.code}`)).json
  assert.deepEqual([seen.result.status, seen.pickup.status], ['too_early', 'too_early'])
  assert.equal(seen.pickup.message, 'Chưa đến giờ nhận bắp nước (mở trước giờ chiếu 2 tiếng)')
  assert.equal(seen.result.message, 'Chưa đến giờ vào rạp (mở trước giờ chiếu 2 tiếng)')
})

test('email vé chỉ dặn ra quầy bắp nước khi đơn có món', () => {
  const { buildContent } = require('../src/services/ticketEmail')
  const order = {
    _id: 'x', code: 'MAIL0002', seats: ['A1'], subtotal: 90000, discount: 0, concessionsTotal: 99000, totalPrice: 189000,
    items: [{ name: 'Combo', unitPrice: 99000, quantity: 1 }],
    user: { name: 'Khách' },
    showtime: { startTime: new Date(), movie: { title: 'Phim' }, room: { name: 'P1', cinema: { name: 'Rạp' } } },
  }
  const line = 'Đưa cùng mã QR này ở quầy bắp nước để nhận món.'
  const withItems = buildContent(order)
  assert.ok(withItems.text.includes(line), 'bản chữ thiếu lời dặn')
  assert.ok(withItems.html.includes(line), 'bản HTML thiếu lời dặn')
  const ticketOnly = buildContent({ ...order, items: [], concessionsTotal: 0, totalPrice: 90000 })
  assert.ok(!ticketOnly.text.includes('quầy bắp nước') && !ticketOnly.html.includes('quầy bắp nước'))
})
