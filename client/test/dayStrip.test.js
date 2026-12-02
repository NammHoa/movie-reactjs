import test from 'node:test'
import assert from 'node:assert/strict'
import { stripEdges } from '../src/lib/dayStrip.js'

const w = { clientWidth: 300, scrollWidth: 600 }

test('ở đầu hàng chỉ có mũi tên sau', () => {
  assert.deepEqual(stripEdges({ ...w, scrollLeft: 0 }), { canPrev: false, canNext: true })
})

test('ở giữa có cả hai mũi tên', () => {
  assert.deepEqual(stripEdges({ ...w, scrollLeft: 150 }), { canPrev: true, canNext: true })
})

test('ở cuối hàng chỉ có mũi tên trước', () => {
  assert.deepEqual(stripEdges({ ...w, scrollLeft: 300 }), { canPrev: true, canNext: false })
})

test('hàng vừa khung thì không có mũi tên', () => {
  assert.deepEqual(stripEdges({ clientWidth: 300, scrollWidth: 300, scrollLeft: 0 }), { canPrev: false, canNext: false })
})

test('sai số làm tròn 1px không làm hiện mũi tên thừa', () => {
  assert.equal(stripEdges({ ...w, scrollLeft: 0.6 }).canPrev, false)
  assert.equal(stripEdges({ ...w, scrollLeft: 299.5 }).canNext, false)
})
