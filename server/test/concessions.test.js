const test = require('node:test')
const assert = require('node:assert/strict')
const { startTestApp } = require('./helpers/testApp')

let app
let Cinema
let Concession
let User

let a
let b
let hq
let managerA
let managerB

test.before(async () => {
  app = await startTestApp()
  Cinema = require('../src/models/Cinema')
  Concession = require('../src/models/Concession')
  User = require('../src/models/User')
})
test.after(() => app?.stop())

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
