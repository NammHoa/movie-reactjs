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
  const base = {
    paymentStatus: 'paid',
    items: [{ name: 'Combo', quantity: 1 }],
    showtime: { endTime: '2026-12-01T11:00:00Z' },
    checkedInAt: '2026-12-01T09:00:00Z',
  }
  assert.equal(hasPendingPickup(base, now), true)
  for (const change of [
    { items: [] },
    { items: undefined },
    { concessionsDeliveredAt: '2026-12-01T09:30:00Z' },
    { paymentStatus: 'refunded' },
    { showtime: { endTime: '2026-12-01T09:59:00Z' } },
    { showtime: null },
  ]) {
    assert.equal(hasPendingPickup({ ...base, ...change }, now), false, JSON.stringify(change))
  }
})
