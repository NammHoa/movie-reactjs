# Danh mục bắp nước (PR 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trụ sở quản lý danh sách bắp nước với một giá chung; quản lý rạp đánh dấu còn hoặc hết ở rạp mình.

**Architecture:** Một model `Concession` giữ luôn danh sách rạp đang còn (`availableAt`), nên bật tắt là một lệnh nguyên tử và không cần bảng riêng. Phân quyền dùng lại `isStaff`, `router.use(isAdmin)` và `scopeOf` đã có. Một đường dẫn `/admin/concessions` hiện giao diện khác nhau cho trụ sở và quản lý.

**Tech Stack:** Express 5, Mongoose 9, React 19, Tailwind CSS 4, `node:test`.

**Spec:** `docs/superpowers/specs/2026-11-29-concessions-design.md` (mục 4; mục 5 và 6 thuộc PR 2)

## Global Constraints

- Không thêm thư viện. PR này không đụng đặt vé, thanh toán, soát vé, doanh thu; khách chưa thấy gì thay đổi.
- Tên tối đa 100 ký tự, mô tả tối đa 300, ảnh để trống hoặc bắt đầu bằng `http://` / `https://`, giá là số nguyên 1–5.000.000.
- Món mới hết ở mọi rạp. Ngừng bán thì xóa mọi đánh dấu còn. Không có xóa món.
- Quản lý chỉ thấy món đang bán, không thấy rạp khác. Trụ sở không đánh dấu còn / hết.
- Test và kiểm trình duyệt chỉ dùng database `_test`; `MONGO_URI` trong `server/.env` trỏ tới dữ liệu thật. Kiểm giao diện ở 375, 800, 1280px.
- Giao diện tiếng Việt, commit tiếng Anh, người dùng là người commit. Một PR trên nhánh `feature/concessions-catalog`; dừng sau mỗi task; PR đã merge thì không push thêm vào đó. Chỉ ghi chú code ở chỗ logic khó.

## Review Focus

1. Quản lý gửi kèm id rạp khác trong yêu cầu bật còn: chỉ rạp của họ đổi (Task 1, test).
2. Trụ sở sửa tên hay giá khi các rạp đã đánh dấu còn: không rạp nào bị mất đánh dấu (Task 1, test).
3. Bấm "Còn" nhiều lần hoặc hai quản lý cùng rạp cùng bấm: rạp chỉ được ghi một lần (Task 1, test).
4. Quản lý đang mở trang thì trụ sở ngừng bán món, rồi quản lý gạt công tắc: thấy thông báo, món biến mất, công tắc không hiện sai (Task 2, kiểm trình duyệt).
5. Món không có ảnh, ảnh hỏng link, tên rất dài không có khoảng trắng: có ô thay thế và không tràn ở 375px (Task 2, kiểm trình duyệt).

---

### Task 1: Model, API và phân quyền (server)

**Files:**
- Create: `server/src/models/Concession.js`, `server/src/controllers/concessionController.js`, `server/test/concessions.test.js`
- Modify: `server/src/routes/adminRoutes.js`, `server/src/controllers/cinemaController.js`

**Interfaces:**
- Consumes: `isStaff`, `isAdmin`; `scopeOf(user)` từ `services/cinemaScope` (`null` chỉ với trụ sở).
- Produces:
  - `Concession { name, description: '', image: '', price: Number, active: true, availableAt: ObjectId[] (ref Cinema) }`, có timestamps
  - `GET /api/admin/concessions` (nhân viên). Trụ sở: `[{ _id, name, description, image, price, active, availableAt: [{ _id, name }] }]`, món đang bán trước, rồi theo tên. Quản lý: chỉ món đang bán, theo tên, `[{ _id, name, description, image, price, available: boolean }]`
  - `POST /api/admin/concessions { name, description?, image?, price }` → 201; `PUT /api/admin/concessions/:id` (từng phần: `name, description, image, price, active`) → 200; chỉ trụ sở, trả dạng của trụ sở
  - `PATCH /api/admin/concessions/:id/availability { available: boolean }` → 200 dạng của quản lý; chỉ quản lý, chỉ cho rạp của họ

- [ ] **Step 1: Viết test** `concessions.test.js`

```js
const test = require('node:test')
const assert = require('node:assert/strict')
const { startTestApp } = require('./helpers/testApp')

let app, Cinema, Concession, User
let a, b, hq, managerA, managerB

test.before(async () => {
  app = await startTestApp()
  Cinema = require('../src/models/Cinema')
  Concession = require('../src/models/Concession')
  User = require('../src/models/User')
})
test.after(() => app.stop())

test.beforeEach(async () => {
  await Promise.all([Cinema, Concession, User].map((m) => m.deleteMany({})))
  a = await Cinema.create({ name: 'Rạp A' })
  b = await Cinema.create({ name: 'Rạp B' })
  hq = await app.makeUser('admin')
  managerA = await app.makeUser('manager', { cinema: a._id })
  managerB = await app.makeUser('manager', { cinema: b._id })
})

const call = (who, method, url, body) => app.call(method, url, body, who.token)
const add = (extra = {}) => call(hq, 'POST', '/admin/concessions', { name: 'Combo 1 bắp 2 nước', price: 99000, ...extra })
const edit = (id, body) => call(hq, 'PUT', `/admin/concessions/${id}`, body)
const list = async (who) => (await call(who, 'GET', '/admin/concessions')).json
const mark = (who, id, available, extra = {}) => call(who, 'PATCH', `/admin/concessions/${id}/availability`, { available, ...extra })
const cinemasOf = async () => (await list(hq))[0].availableAt.map((c) => c.name).sort()

test('món mới mặc định hết ở mọi rạp, và quản lý chỉ thấy rạp mình', async () => {
  const made = await add({ availableAt: [String(a._id)], active: false })
  assert.equal(made.status, 201)
  const { _id, ...rest } = made.json
  assert.deepEqual(rest, { name: 'Combo 1 bắp 2 nước', description: '', image: '', price: 99000, active: true, availableAt: [] })
  assert.deepEqual(await list(managerA), [{ _id, name: rest.name, description: '', image: '', price: 99000, available: false }])
})

test('quyền: chỉ trụ sở thêm sửa; khách và quản lý chưa có rạp không vào được', async () => {
  const { json } = await add()
  const customer = await app.makeUser()
  const noCinema = await app.makeUser('manager')
  assert.equal((await call(managerA, 'POST', '/admin/concessions', { name: 'x', price: 1000 })).status, 403)
  assert.equal((await call(managerA, 'PUT', `/admin/concessions/${json._id}`, { price: 1 })).status, 403)
  for (const who of [customer, noCinema]) {
    assert.equal((await call(who, 'GET', '/admin/concessions')).status, 403)
    assert.equal((await mark(who, json._id, true)).status, 403)
  }
  assert.equal((await app.call('GET', '/admin/concessions')).status, 401)
  assert.equal((await Concession.findById(json._id)).price, 99000)
})

test('từ chối dữ liệu sai', async () => {
  for (const extra of [
    { name: '  ' }, { name: 'x'.repeat(101) }, { description: 'x'.repeat(301) },
    { image: 'javascript:alert(1)' }, { image: 'ftp://anh' },
    { price: 0 }, { price: -5 }, { price: 1.5 }, { price: '' }, { price: 'abc' }, { price: 5_000_001 },
  ]) {
    assert.equal((await add(extra)).status, 400, JSON.stringify(extra))
  }
  assert.equal(await Concession.countDocuments(), 0)

  const made = await add({ price: '45000', image: 'https://example.test/a.png' })
  assert.deepEqual([made.status, made.json.price], [201, 45000])
  for (const body of [{ active: 'no' }, { name: '' }, { price: null }]) {
    assert.equal((await edit(made.json._id, body)).status, 400, JSON.stringify(body))
  }
  assert.equal((await edit('khong-co', { price: 1000 })).status, 404)
  assert.equal((await edit(String(a._id), { price: 1000 })).status, 404)
})

test('quản lý chỉ đổi được rạp của mình, bấm nhiều lần không bị ghi trùng', async () => {
  const { json } = await add()
  const res = await mark(managerA, json._id, true, { cinema: String(b._id) })
  assert.deepEqual([res.status, res.json.available], [200, true])
  assert.deepEqual(await cinemasOf(), ['Rạp A'])
  assert.equal((await list(managerB))[0].available, false)

  const second = await app.makeUser('manager', { cinema: a._id })
  await Promise.all([mark(managerA, json._id, true), mark(second, json._id, true)])
  assert.equal((await Concession.findById(json._id)).availableAt.length, 1)

  assert.equal((await mark(managerA, json._id, false)).json.available, false)
  assert.deepEqual(await cinemasOf(), [])

  assert.equal((await mark(hq, json._id, true)).status, 403)
  for (const bad of ['true', 1, undefined]) assert.equal((await mark(managerA, json._id, bad)).status, 400, String(bad))
  assert.equal((await mark(managerA, String(a._id), true)).status, 404)
  assert.equal((await mark(managerA, 'khong-co', true)).status, 404)
})

test('sửa món không làm mất đánh dấu còn', async () => {
  const { json } = await add({ description: 'Bắp ngọt' })
  await mark(managerA, json._id, true)
  const res = await edit(json._id, { name: 'Combo mới', price: 105000, availableAt: [String(b._id)] })
  assert.deepEqual([res.json.name, res.json.price, res.json.description], ['Combo mới', 105000, 'Bắp ngọt'])
  assert.deepEqual(await cinemasOf(), ['Rạp A'])
  assert.equal((await edit(json._id, { active: true })).status, 200)
  assert.deepEqual(await cinemasOf(), ['Rạp A'])
})

test('ngừng bán thì ẩn khỏi quản lý và xóa mọi đánh dấu; bán lại phải bật lại', async () => {
  const { json } = await add()
  await mark(managerA, json._id, true)
  await mark(managerB, json._id, true)
  assert.deepEqual((await edit(json._id, { active: false })).json.availableAt, [])
  assert.deepEqual(await list(managerA), [])
  assert.equal((await mark(managerA, json._id, true)).status, 404)
  assert.deepEqual((await edit(json._id, { active: true })).json.availableAt, [])
  assert.equal((await list(managerA))[0].available, false)
})

test('xóa rạp thì bỏ rạp đó khỏi danh sách còn', async () => {
  const { json } = await add()
  await mark(managerA, json._id, true)
  await mark(managerB, json._id, true)
  await User.updateOne({ _id: managerB.user._id }, { role: 'user', $unset: { cinema: 1 } })
  assert.equal((await call(hq, 'DELETE', `/cinemas/${b._id}`)).status, 200)
  assert.deepEqual((await Concession.findById(json._id)).availableAt.map(String), [String(a._id)])
})
```

- [ ] **Step 2:** `npm --prefix server test`. Expected: file mới FAIL vì chưa có model `Concession`; 48 test cũ vẫn PASS.
- [ ] **Step 3: Model và controller** (`list`, `create`, `update`, `setAvailability`).
  - Chỉ nhận đúng các trường trong Interfaces. Thông báo 400: "Vui lòng nhập tên món (tối đa 100 ký tự)", "Mô tả tối đa 300 ký tự", "Đường dẫn ảnh phải bắt đầu bằng http:// hoặc https://", "Giá phải là số nguyên từ 1 đến 5.000.000 VND", "Trạng thái bán không hợp lệ", "Trạng thái còn / hết không hợp lệ". Không tìm thấy: 404 "Không tìm thấy món".
  - `update` với `active: false` đặt `availableAt: []` trong **cùng một lệnh** ghi.
  - `setAvailability`: trụ sở nhận 403 "Còn hay hết do quản lý từng rạp đánh dấu"; một lệnh nguyên tử `findOneAndUpdate({ _id, active: true }, available ? $addToSet : $pull)`, rạp lấy từ `scopeOf(req.user)`; không khớp thì 404.
- [ ] **Step 4: Route và xóa rạp.** `GET /concessions` và `PATCH /concessions/:id/availability` ở nhóm trên, kèm `isStaff`; `POST /concessions` và `PUT /concessions/:id` dưới `router.use(isAdmin)`. `cinemaController.remove`: sau khi xóa rạp thì `$pull` rạp đó khỏi `availableAt` của mọi món.
- [ ] **Step 5:** `npm --prefix server test`. Expected: tất cả PASS.
- [ ] **Step 6: Dừng, bàn giao commit** `feat(api): concession catalog with per-cinema availability` (chưa mở PR).

### Task 2: Giao diện quản trị

**Files:**
- Create: `client/src/pages/admin/Concessions.jsx`, `client/src/pages/admin/ConcessionsHq.jsx`, `client/src/pages/admin/ConcessionStock.jsx`
- Modify: `client/src/lib/roles.js`, `client/test/roles.test.js`, `client/src/App.jsx`, `README.md`

**Interfaces:**
- Consumes: bốn API của Task 1; `Poster({ src, alt, className })` từ `components/MovieCard`; `FormModal`, `Row`, `PageHeader`, `ErrorText`, `inputCls`, `primaryBtn` từ `pages/admin/ui`.
- Produces: route `/admin/concessions` (không bọc `HqRoute`); `Concessions` chọn `ConcessionsHq` hoặc `ConcessionStock` theo `user.role`.

- [ ] **Step 1: Sửa test** `roles.test.js`:

```js
assert.deepEqual(adminLinks('manager').map((l) => l.to), ['/admin', '/admin/bookings', '/admin/checkin', '/admin/showtimes', '/admin/concessions'])
assert.equal(adminLinks('admin').length, 11)
```

Đổi tên test thành "quản lý rạp thấy 5 mục, trụ sở thấy đủ 11".

- [ ] **Step 2:** `npm --prefix client test`. Expected: FAIL. Thêm mục `{ to: '/admin/concessions', label: 'Bắp nước', manager: true }` ngay sau "Suất chiếu". Chạy lại, Expected: PASS.
- [ ] **Step 3: Trang của trụ sở.** Tiêu đề "Bắp nước", nút "+ Thêm món". Mỗi món một thẻ: ảnh (`Poster`), tên, giá, mô tả, nhãn "Đang bán" / "Ngừng bán", dòng "Còn ở: <tên các rạp>" hoặc "Chưa rạp nào còn", nút "Sửa" và "Ngừng bán" / "Bán lại". "Ngừng bán" hỏi xác nhận, nói rõ các rạp sẽ phải bật còn lại khi bán lại. Form thêm / sửa: Tên, Mô tả, Link ảnh, Giá (VND). Danh sách rỗng, đang tải, lỗi đều có dòng thông báo.
- [ ] **Step 4: Trang của quản lý.** Tiêu đề "Bắp nước", dòng giải thích "Đánh dấu món còn bán ở rạp của bạn. Giá và danh sách món do trụ sở quản lý.". Mỗi món một dòng: ảnh, tên, giá, và công tắc (`role="switch"`, `aria-checked`, chữ "Còn" / "Hết", vùng bấm cao ít nhất 40px). Bấm thì khóa riêng công tắc đó trong lúc lưu và chỉ đổi trạng thái theo câu trả lời của server; lỗi thì hiện thông báo; lỗi 404 thì tải lại danh sách.
- [ ] **Step 5:** README: thêm bắp nước vào phần trụ sở và quản lý rạp, thêm bốn API (ghi rõ khách chưa mua được). `npm --prefix client test`, lint, build; `npm --prefix server test`. Expected: đạt, lint không cảnh báo.
- [ ] **Step 6: Kiểm trình duyệt** bằng database test có hai rạp, mỗi rạp một quản lý:
  - Trụ sở thêm món có ảnh, không ảnh, ảnh hỏng, tên dài không khoảng trắng; sửa giá; ngừng bán và bán lại; form báo lỗi khi giá sai.
  - Quản lý rạp A bật còn: trụ sở thấy đúng rạp A, rạp B vẫn hết; tải lại trang vẫn giữ.
  - Trụ sở ngừng bán khi trang quản lý đang mở, rồi quản lý gạt: có thông báo, món biến mất.
  - Quản lý không thấy nút thêm hay sửa. 375, 800, 1280px không tràn ngang; console không lỗi ngoài các lỗi cố ý gây ra.
- [ ] **Step 7: Dừng, bàn giao commit** `feat(ui): manage concessions and branch availability`, rồi một PR `feat: concession catalog with per-cinema availability`.
