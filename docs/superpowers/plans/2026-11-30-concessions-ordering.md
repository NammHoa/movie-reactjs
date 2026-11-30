# Mua và nhận bắp nước (PR 2) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Khách mua bắp nước kèm vé, nhân viên xác nhận giao món tách riêng với soát vé, và tiền bắp nước được tính đúng khi thanh toán, hoàn tiền, thống kê.

**Architecture:** Món đã mua được chụp lại (tên, giá, số lượng) ngay trong đơn đặt vé, nên cổng thanh toán và hoàn tiền tiếp tục dùng `totalPrice` / `payment.amount` như cũ. `subtotal` vẫn chỉ là tiền vé, nên mã giảm giá không phải đổi. Giao món là một dấu thời gian riêng trên đơn, giành bằng một lệnh nguyên tử và loại trừ lẫn nhau với hoàn tiền.

**Tech Stack:** Express 5, Mongoose 9, React 19, Tailwind CSS 4, `node:test`.

**Spec:** `docs/superpowers/specs/2026-11-29-concessions-design.md` (mục 5, 6, 7)

## Global Constraints

- Không thêm thư viện. Không làm tồn kho, giá theo rạp, bán lẻ, mua thêm sau khi đặt, hoàn từng phần.
- Phải có ít nhất một ghế. Mỗi món 1–8 phần, tối đa 20 dòng, không trùng id. Server tự tính giá; mọi giá do client gửi bị bỏ qua.
- `totalPrice = subtotal − discount + concessionsTotal`; `subtotal` chỉ là tiền vé. Đơn cũ thiếu `items` / `concessionsTotal` được coi là `[]` / `0`, không chuyển dữ liệu.
- Nhận món: từ 2 tiếng trước giờ chiếu đến khi suất kết thúc (cùng khung với vào rạp). Đã vào rạp hoặc đã nhận món thì không ai hoàn tiền được.
- Quản lý chỉ làm được với đơn của rạp mình; đơn rạp khác không trả món hay thông tin gì thêm.
- Test và kiểm trình duyệt chỉ dùng database `_test`; `MONGO_URI` trong `server/.env` trỏ tới dữ liệu thật. File test mới đặt `process.env.PAYMENT_GATEWAY = 'mock'` **trước** khi nạp `testApp` và không gọi VNPay. Kiểm giao diện ở 375, 800, 1280px.
- Giao diện tiếng Việt, commit tiếng Anh, người dùng là người commit. Một PR trên nhánh `feature/concessions-ordering`; dừng sau mỗi task; PR đã merge thì không push thêm vào đó. Chỉ ghi chú code ở chỗ logic khó.

## Review Focus

1. Khách đã vào rạp nhưng chưa nhận món: mã QR trên trang vé vẫn rõ để đưa ở quầy, và vé vẫn ở tab "Sắp tới" (Task 2, test thư viện và kiểm trình duyệt).
2. Món vừa hết đúng lúc bấm "Đặt vé": ghế chưa bị giữ, mã giảm giá chưa bị tính lượt, món đó bị bỏ khỏi giỏ (Task 1 test; Task 2 trình duyệt).
3. Giao món và hoàn tiền cùng lúc: đúng một việc thành công (Task 1, test).
4. Đơn tạo trước PR này: trang vé, email, đơn ở quản trị, soát vé và thống kê vẫn đúng (Task 1, test).
5. Yêu cầu bịa giá, số lượng 0 / âm / 9 / chuỗi, id trùng hoặc id món của rạp khác: bị từ chối hoặc giá bị bỏ qua (Task 1, test).

---

### Task 1: Server

**Files:**
- Create: `server/src/services/concessionOrder.js`, `server/src/routes/concessionRoutes.js`, `server/test/concession-orders.test.js`
- Modify: `server/src/app.js`, `server/src/models/Booking.js`, `server/src/controllers/bookingController.js`, `concessionController.js`, `adminTicketController.js`, `adminBookingController.js`, `adminController.js`, `server/src/services/refunds.js`, `ticketEmail.js`, `server/src/routes/adminRoutes.js`, `server/test/branch-scope.test.js`

**Interfaces:**
- Consumes: model `Concession`; `scopeOf`, `otherCinema` (trong `adminTicketController`); `refunds.requestRefund`.
- Produces:
  - `Booking`: `items: [{ concession: ObjectId, name: String, unitPrice: Number, quantity: Number }]` (không `_id` con), `concessionsTotal: { type: Number, default: 0 }`, `concessionsDeliveredAt: Date`, `concessionsDeliveredBy: ObjectId (ref User)`
  - `concessionOrder.js`: `MAX_PER_ITEM = 8`, `MAX_LINES = 20`, `parseItems(input): { items: [{ id, quantity }] } | { error }` (`undefined` là `[]`), `priceItems(items, cinemaId): Promise<{ lines, total } | { error, unavailable: string[] }>`
  - `GET /api/concessions?cinema=<id>` (công khai): `[{ _id, name, description, image, price }]`, chỉ món đang bán và còn ở rạp, theo tên; id sai hoặc thiếu: 400 "Rạp không hợp lệ"
  - `POST /api/bookings` nhận thêm `items: [{ id, quantity }]`; món không còn: 409 `{ message, field: 'items', unavailable }`. `quote` không đổi (chỉ tiền vé)
  - Đơn trả cho khách và quản trị luôn có `items` (mảng) và `concessionsTotal` (số); khách thấy `concessionsDeliveredAt`, không thấy `concessionsDeliveredBy`
  - Soát vé `GET /admin/tickets/:code`, `POST …/check-in` trả thêm `pickup: null | { status: 'ready'|'delivered'|'unpaid'|'cancelled'|'ended'|'too_early', message }` (`null` khi đơn không có món hoặc vé rạp khác)
  - `POST /api/admin/tickets/:code/concessions` (nhân viên): 200 `{ result, booking, pickup: { status: 'delivered_now', message: 'Đã xác nhận giao bắp nước' } }`; không giao được: 409 cùng dạng; đơn không có món: 409 `{ message: 'Đơn này không có bắp nước' }`; vé rạp khác: 409 `{ result: { status: 'other_cinema', … }, booking: null, pickup: null }`. `booking.concessionsDeliveredBy` được nạp tên
  - `GET /admin/stats`: `summary.concessionsRevenue`; `topMovies[].revenue` chỉ tiền vé

- [ ] **Step 1: Viết test** `concession-orders.test.js`

```js
process.env.PAYMENT_GATEWAY = 'mock'
const test = require('node:test')
const assert = require('node:assert/strict')
const { startTestApp } = require('./helpers/testApp')

const HOUR = 3600e3
let app, Booking, Cinema, Concession, Coupon, Movie, Payment, Refund, Room, Showtime, User
let a, b, room, movie, customer, hq, managerA, managerB, combo, water, onlyB, stopped

test.before(async () => {
  app = await startTestApp()
  ;[Booking, Cinema, Concession, Coupon, Movie, Payment, Refund, Room, Showtime, User] =
    ['Booking', 'Cinema', 'Concession', 'Coupon', 'Movie', 'Payment', 'Refund', 'Room', 'Showtime', 'User'].map((n) => require(`../src/models/${n}`))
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
const showIn = (hours, extra = {}) =>
  Showtime.create({ movie: movie._id, room: room._id, startTime: new Date(Date.now() + hours * HOUR), endTime: new Date(Date.now() + (hours + 2) * HOUR), price: 90000, ...extra })
const line = (item, quantity) => ({ id: String(item._id), quantity })
const order = (showtime, extra = {}) => call(customer, 'POST', '/bookings', { showtime: showtime._id, seats: ['A1', 'A2'], ...extra })
// Đánh dấu đã trả tiền bằng giao dịch giả lập, không đi qua cổng thanh toán nào
async function pay(id) {
  const booking = await Booking.findByIdAndUpdate(id, { paymentStatus: 'paid', paidAt: new Date() }, { returnDocument: 'after' })
  await Payment.create({ booking: id, user: booking.user, amount: booking.totalPrice, provider: 'mock', txnRef: `T${booking.code}`, status: 'success' })
  return booking
}
// Đơn đã trả tiền có 2 combo, suất bắt đầu sau `hours` giờ
async function paidOrder(hours = 1, items = [line(combo, 2)]) {
  const showtime = await showIn(hours)
  const res = await order(showtime, { items })
  assert.equal(res.status, 201)
  return pay(res.json._id)
}
const deliver = (who, code) => call(who, 'POST', `/admin/tickets/${code}/concessions`, {})
const untouched = async (showtime) => {
  assert.deepEqual((await Showtime.findById(showtime._id)).bookedSeats, [])
  assert.equal(await Booking.countDocuments(), 0)
}

test('danh sách công khai chỉ có món đang bán và còn ở rạp', async () => {
  const res = await app.call('GET', `/concessions?cinema=${a._id}`)
  assert.deepEqual(res.json.map((i) => i.name), ['Combo', 'Nước'])
  assert.deepEqual(Object.keys(res.json[0]).sort(), ['_id', 'description', 'image', 'name', 'price'])
  assert.deepEqual((await app.call('GET', `/concessions?cinema=${b._id}`)).json.map((i) => i.name), ['Riêng B'])
  for (const url of ['/concessions', '/concessions?cinema=abc', '/concessions?cinema[]=x']) assert.equal((await app.call('GET', url)).status, 400, url)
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
  for (const items of [
    'x', {}, [null], [{ id: String(combo._id) }], [line(combo, 0)], [line(combo, -1)], [line(combo, 9)], [line(combo, 1.5)], [line(combo, '2')],
    [{ id: 'abc', quantity: 1 }], [line(combo, 1), line(combo, 1)], Array.from({ length: 21 }, (_, i) => ({ id: i.toString(16).padStart(24, '0'), quantity: 1 })),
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
  const { insertedId } = await Booking.collection.insertOne({ code: 'DONCU001', user: customer.user._id, showtime: showtime._id, seats: ['A1'], pricePerSeat: 90000, totalPrice: 90000, paymentStatus: 'paid', paidAt: new Date(), createdAt: new Date() })
  for (const [who, url, pick] of [
    [customer, '/bookings/mine', (j) => j[0]], [customer, `/bookings/${insertedId}`, (j) => j],
    [hq, '/admin/bookings', (j) => j.items[0]], [hq, `/admin/bookings/${insertedId}`, (j) => j],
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
  assert.deepEqual([seen.result.status, seen.pickup.status, seen.booking.items.length], ['valid', 'ready', 1])
  const given = await deliver(managerA, first.code)
  assert.deepEqual([given.status, given.json.pickup.status, given.json.booking.concessionsDeliveredBy.name], [200, 'delivered_now', managerA.user.name])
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
  assert.deepEqual([other.status, other.json.result.status, other.json.booking, other.json.pickup], [409, 'other_cinema', null, null])
  assert.ok(!JSON.stringify(other.json).includes('Combo'))
  const at = async (startHours) => {
    await Showtime.updateOne({ _id: booking.showtime }, { startTime: new Date(Date.now() + startHours * HOUR), endTime: new Date(Date.now() + (startHours + 2) * HOUR) })
    return (await deliver(managerA, booking.code)).json.pickup.status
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
  await Booking.updateOne({ _id: booking._id }, { concessionsDeliveredAt: new Date() })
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
    user: { name: 'Khách' }, showtime: { startTime: new Date(), movie: { title: 'Phim' }, room: { name: 'P1', cinema: { name: 'Rạp' } } },
  })
  assert.ok(mail.text.includes('<script>Combo</script> × 2'))
  assert.ok(mail.text.includes('Tiền vé: 90.000đ') && mail.text.includes('Tiền bắp nước: 198.000đ'))
  assert.ok(!mail.html.includes('<script>') && mail.html.includes('&lt;script&gt;Combo'))
})
```

Trong `branch-scope.test.js`, đổi `summary` mong đợi của test tổng quan thành `{ revenue: 180000, tickets: 2, paidBookings: 1, concessionsRevenue: 0 }`.

- [ ] **Step 2:** `npm --prefix server test`. Expected: file mới và test tổng quan FAIL; các test còn lại PASS.
- [ ] **Step 3: Model, `concessionOrder.js`, danh sách công khai, đặt vé.** Thông báo 400: "Danh sách bắp nước không hợp lệ", "Mỗi món chỉ được chọn từ 1 đến 8 phần". 409: "Món {tên, tên} hiện không còn bán ở rạp này. Vui lòng chọn lại." (id không tồn tại: "Một món bạn chọn không còn bán. Vui lòng chọn lại."). Trong `create`: kiểm và tính giá món **trước** khi xét mã giảm giá và giữ ghế; rạp lấy từ phòng của suất (`populate('room', 'rows seatsPerRow cinema')`).
- [ ] **Step 4: Giao món và hoàn tiền.** `judgePickup(booking, now)` theo Interfaces, dùng cùng mốc thời gian với `judge`. Giao: `findOneAndUpdate({ _id, paymentStatus: 'paid', concessionsDeliveredAt: null }, …)`; thua thì đọc lại và trả 409. `refunds.js`: `userCanRefund` loại đơn đã nhận món; `blockReason` trả "Bắp nước của vé này đã được nhận, không thể hoàn tiền" (cả admin); lệnh giành trong `requestRefund` thêm `concessionsDeliveredAt: null`. Route giao món đặt **trên** `router.use(isAdmin)` kèm `isStaff`.
- [ ] **Step 5: Thống kê, đơn ở quản trị, email.** `summary.concessionsRevenue` cộng `$ifNull(concessionsTotal, 0)` trong khoảng ngày (không thêm trường vào `daily`); `topMovies` cộng `totalPrice − $ifNull(concessionsTotal, 0)`. `present` của quản trị bù `items`, `concessionsTotal`. Email: khi có món hoặc có giảm giá thì có dòng "Tiền vé"; thêm "Bắp nước" (dạng `Combo × 2, Nước × 1`) và "Tiền bắp nước".
- [ ] **Step 6:** `npm --prefix server test`. Expected: tất cả PASS. Rồi cố ý bỏ lần lượt: điều kiện `concessionsDeliveredAt: null` trong `requestRefund`, điều kiện tương ứng khi giao món, và lọc `availableAt` khi tính giá; mỗi lần phải có test FAIL; khôi phục và chạy lại cả bộ.
- [ ] **Step 7: Dừng, bàn giao commit** `feat(api): sell concessions with tickets and track pickup` (chưa mở PR).

### Task 2: Giao diện

**Files:**
- Create: `client/src/lib/concessions.js`, `client/src/components/ConcessionPicker.jsx`, `client/src/components/OrderItems.jsx`, `client/test/concessions.test.js`
- Modify: `client/src/pages/user/Booking.jsx`, `Ticket.jsx`, `MyTickets.jsx`, `client/src/components/BookingSummary.jsx`, `RefundButton.jsx`, `client/src/pages/admin/Checkin.jsx`, `Bookings.jsx`, `Dashboard.jsx`, `README.md`

**Interfaces:**
- Consumes: mọi API và trường của Task 1.
- Produces:
  - `changeQuantity(cart, id, delta)`: giỏ là `{ [id]: số }`, kẹp 0–8, về 0 thì bỏ khóa, không sửa giỏ cũ
  - `cartLines(items, cart)` (theo thứ tự `items`, bỏ id không còn), `cartTotal(items, cart)`, `pruneCart(cart, items)`, `itemsPayload(items, cart): [{ id, quantity }]`, `itemsText(lines): 'Combo × 1, Nước × 2'` (`''` khi không có)
  - `hasPendingPickup(booking, now): boolean`: đơn `paid`, có món, chưa nhận, suất chưa kết thúc
  - `<ConcessionPicker items cart onChange />`, `<OrderItems booking />` (trả cặp `dt` / `dd`, hoặc `null`)

- [ ] **Step 1: Viết test**

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { cartLines, cartTotal, changeQuantity, hasPendingPickup, itemsPayload, itemsText, pruneCart } from '../src/lib/concessions.js'

const items = [{ _id: 'a', name: 'Combo', price: 99000 }, { _id: 'b', name: 'Nước', price: 15000 }]

test('đổi số lượng kẹp trong 0 đến 8 và không sửa giỏ cũ', () => {
  const cart = { a: 8 }
  assert.deepEqual(changeQuantity({}, 'a', 1), { a: 1 })
  assert.deepEqual(changeQuantity(cart, 'a', 1), { a: 8 })
  assert.deepEqual(changeQuantity({ a: 1 }, 'a', -1), {})
  assert.deepEqual(changeQuantity({}, 'a', -1), {})
  assert.deepEqual(cart, { a: 8 })
})

test('món không còn trong danh sách không được tính, không được gửi', () => {
  const cart = { b: 2, a: 1, ghost: 3 }
  assert.deepEqual(cartLines(items, cart).map((l) => [l._id, l.quantity]), [['a', 1], ['b', 2]])
  assert.equal(cartTotal(items, cart), 129000)
  assert.deepEqual(itemsPayload(items, cart), [{ id: 'a', quantity: 1 }, { id: 'b', quantity: 2 }])
  assert.deepEqual(pruneCart(cart, items), { a: 1, b: 2 })
  assert.equal(cartTotal([], cart), 0)
})

test('ghi món thành chữ', () => {
  assert.equal(itemsText([{ name: 'Combo', quantity: 1 }, { name: 'Nước', quantity: 2 }]), 'Combo × 1, Nước × 2')
  assert.equal(itemsText(undefined), '')
})

test('còn món chờ nhận thì vé vẫn còn dùng được ở quầy', () => {
  const now = Date.parse('2026-12-01T10:00:00Z')
  const base = { paymentStatus: 'paid', items: [{ name: 'Combo', quantity: 1 }], showtime: { endTime: '2026-12-01T11:00:00Z' }, checkedInAt: '2026-12-01T09:00:00Z' }
  assert.equal(hasPendingPickup(base, now), true)
  for (const change of [{ items: [] }, { items: undefined }, { concessionsDeliveredAt: '2026-12-01T09:30:00Z' }, { paymentStatus: 'refunded' }, { showtime: { endTime: '2026-12-01T09:59:00Z' } }, { showtime: null }]) {
    assert.equal(hasPendingPickup({ ...base, ...change }, now), false, JSON.stringify(change))
  }
})
```

- [ ] **Step 2:** `npm --prefix client test`. Expected: FAIL vì chưa có thư viện. Viết `lib/concessions.js`. Chạy lại, Expected: PASS.
- [ ] **Step 3: Trang chọn ghế.** Tải `GET /concessions?cinema=<rạp của suất>`. `ConcessionPicker` nằm dưới sơ đồ ghế, tiêu đề "Bắp nước (không bắt buộc)", mỗi món: ảnh (`Poster` với `fallback="🍿"`), tên, mô tả, giá, nút −/+ (vùng bấm ít nhất 40px, có `aria-label` kèm tên món). Không có món thì ẩn cả mục; tải lỗi thì ghi "Không tải được danh sách bắp nước. Bạn vẫn đặt vé được."; suất đã đóng thì ẩn. Cột tóm tắt hiện từng món, "Tiền vé", "Bắp nước", tổng = tiền vé − giảm giá + bắp nước; mã giảm giá vẫn báo giá theo ghế. Gửi `items: itemsPayload(...)`; phản hồi `field: 'items'` thì hiện thông báo, tải lại danh sách, `pruneCart`, giữ nguyên ghế đang chọn. Đặt xong thì xóa giỏ.
- [ ] **Step 4: Các trang của khách.** `OrderItems` dùng ở màn "Đã giữ ghế", `BookingSummary` (trang thanh toán và kết quả), Vé của tôi và trang vé; khi có món thì hiện cả dòng "Tiền vé". Trang vé: mã QR **chỉ làm mờ** khi suất đã kết thúc, hoặc đã vào rạp và không còn món chờ nhận (`hasPendingPickup`); còn món chờ thì ghi "Đưa mã QR này ở quầy bắp nước để nhận món"; đã nhận thì ghi giờ nhận. Vé của tôi: `hasPendingPickup` giữ vé ở tab "Sắp tới". `RefundButton`: khi có món, câu xác nhận ghi số tiền hoàn "gồm cả bắp nước".
- [ ] **Step 5: Khu quản trị.** Soát vé: khi `pickup` khác `null`, có khối "Bắp nước" riêng: danh sách món, trạng thái, nút "Xác nhận đã giao" khi `ready` (gọi API giao món; 409 có `result` thì hiện dữ liệu mới nhất), đã giao thì ghi giờ và người giao. Đơn đặt vé: chi tiết có danh sách món, tiền bắp nước, giờ giao; nút hoàn tiền ẩn khi đã nhận món, kèm câu giải thích. Tổng quan: thẻ "Doanh thu" ghi thêm "gồm bắp nước {tiền}" khi lớn hơn 0.
- [ ] **Step 6:** README: bỏ câu "khách chưa mua được", thêm mua / giao món và hai API mới. `npm --prefix client test`, lint, build; `npm --prefix server test`. Expected: đạt, lint không cảnh báo.
- [ ] **Step 7: Kiểm trình duyệt** bằng database test, thanh toán giả lập (`PAYMENT_GATEWAY=mock` cho server test):
  - Chọn ghế và món, đổi ghế, bỏ hết ghế, áp mã: tổng luôn đúng. Rạp không có món: không có mục bắp nước.
  - Quản lý báo hết trong lúc khách đang chọn: bấm "Đặt vé" thấy thông báo, món bị bỏ, ghế còn chọn. Đặt lại, thanh toán, xem trang vé và Vé của tôi.
  - Quản lý: soát vé vào rạp trước, trang vé của khách vẫn rõ mã QR và còn ở "Sắp tới"; giao món; quét lại báo đã giao. Vé rạp khác không hiện món.
  - Trụ sở: chi tiết đơn, hoàn tiền một đơn chưa dùng, đơn đã nhận món không có nút hoàn; tổng quan.
  - 375, 800, 1280px không tràn ngang với tên món dài; console không lỗi ngoài lỗi cố ý gây ra.
- [ ] **Step 8: Dừng, bàn giao commit** `feat(ui): buy and hand over concessions`, đề xuất người dùng cho một agent riêng rà cả nhánh trước khi merge (phần này đụng tiền), rồi một PR `feat: buy concessions with tickets`.
