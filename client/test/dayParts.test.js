import test from 'node:test'
import assert from 'node:assert/strict'
import { dayParts } from '../src/lib/movie.js'

test('thứ và ngày/tháng của một ngày thường', () => {
  assert.deepEqual(dayParts('2026-12-15'), { weekday: 'Thứ Ba', date: '15/12' })
})

test('Chủ Nhật', () => {
  assert.equal(dayParts('2026-12-13').weekday, 'Chủ Nhật')
})

test('ngày và tháng một chữ số có số 0 đứng đầu', () => {
  assert.deepEqual(dayParts('2026-01-05'), { weekday: 'Thứ Hai', date: '05/01' })
})
