import test from 'node:test'
import assert from 'node:assert/strict'
import {
  bookingFailure,
  currentStep,
  entryRedirect,
  orderTotals,
  pickerPath,
  sortSeats,
  stepPath,
  toggleSeat,
  withoutSeats,
} from '../src/lib/bookingFlow.js'
import { dateKey } from '../src/lib/movie.js'

test('đường dẫn của ba bước', () => {
  assert.equal(stepPath('x1', 'seats'), '/booking/x1')
  assert.equal(stepPath('x1', 'food'), '/booking/x1/food')
  assert.equal(stepPath('x1', 'payment'), '/booking/x1/payment')
})

test('bước hiện tại theo đường dẫn', () => {
  assert.equal(currentStep('/booking/x1'), 'seats')
  assert.equal(currentStep('/booking/x1/'), 'seats')
  assert.equal(currentStep('/booking/x1/food'), 'food')
  assert.equal(currentStep('/booking/x1/payment/'), 'payment')
})

test('quay về bước 1 giữ đúng thành phố, phim, ngày và suất', () => {
  const at = '2030-01-01T06:00:00Z'
  const showtime = { _id: 's1', startTime: at, movie: { _id: 'm1' }, room: { cinema: { city: 'Hà Nội' } } }
  const want = '/booking?' + new URLSearchParams({ city: 'Hà Nội', movie: 'm1', date: dateKey(at), showtime: 's1' })
  assert.equal(pickerPath(showtime), want)
  const noCity = { ...showtime, room: { cinema: { city: '' } } }
  assert.match(pickerPath(noCity), /city=Kh%C3%A1c/)
})

test('chưa có ghế hoặc suất đã bắt đầu thì không vào được bước sau', () => {
  assert.equal(entryRedirect({ step: 'food', id: 'x1', seats: [], closed: false }), '/booking/x1')
  assert.equal(entryRedirect({ step: 'payment', id: 'x1', seats: [], closed: false }), '/booking/x1')
  assert.equal(entryRedirect({ step: 'payment', id: 'x1', seats: ['A1'], closed: true }), '/booking/x1')
  assert.equal(entryRedirect({ step: 'food', id: 'x1', seats: ['A1'], closed: false }), null)
  assert.equal(entryRedirect({ step: 'seats', id: 'x1', seats: [], closed: true }), null)
})

test('chọn và bỏ chọn ghế, tối đa 8 ghế', () => {
  assert.deepEqual(toggleSeat(['A1'], 'A2'), { seats: ['A1', 'A2'], notice: '' })
  assert.deepEqual(toggleSeat(['A1', 'A2'], 'A1'), { seats: ['A2'], notice: '' })
  const full = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8']
  assert.deepEqual(toggleSeat(full, 'B1'), { seats: full, notice: 'Chỉ được chọn tối đa 8 ghế mỗi lần' })
})

test('bỏ các ghế đã bị người khác lấy, sắp ghế theo số', () => {
  assert.deepEqual(withoutSeats(['A1', 'A2', 'B1'], ['A2']), ['A1', 'B1'])
  assert.deepEqual(withoutSeats(['A1'], undefined), ['A1'])
  const seats = ['B10', 'A2', 'B2']
  assert.deepEqual(sortSeats(seats), ['A2', 'B2', 'B10'])
  assert.deepEqual(seats, ['B10', 'A2', 'B2'])
})

test('tổng tiền: mã giảm giá chỉ trừ vào tiền vé', () => {
  assert.deepEqual(orderTotals({ price: 90000, seatCount: 2, discount: 20000, extrasTotal: 50000 }), {
    tickets: 180000,
    discount: 20000,
    extras: 50000,
    total: 210000,
  })
  assert.equal(orderTotals({ price: 90000, seatCount: 3 }).total, 270000)
})

test('lỗi khi tạo đơn đưa khách về đúng bước', () => {
  assert.deepEqual(bookingFailure(409, { field: 'items', message: 'Hết món' }), { target: 'food', message: 'Hết món', taken: [] })
  assert.deepEqual(bookingFailure(400, { field: 'coupon', message: 'Mã hết hạn' }), { target: 'coupon', message: 'Mã hết hạn', taken: [] })
  assert.deepEqual(bookingFailure(409, { taken: ['A1'], message: 'Ghế A1 đã có người đặt' }), {
    target: 'seats',
    message: 'Ghế A1 đã có người đặt',
    taken: ['A1'],
  })
  assert.deepEqual(bookingFailure(409, { message: 'x' }), { target: 'seats', message: 'x', taken: [] })
  assert.deepEqual(bookingFailure(500, undefined), { target: 'stay', message: null, taken: [] })
  assert.equal(bookingFailure(409, { field: 'items', taken: ['A1'] }).taken.length, 0)
})
