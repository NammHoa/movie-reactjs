import { dateKey } from './movie.js'
import { cityOf } from './ticketPicker.js'

export const MAX_SEATS = 8

// Vị trí của từng bước trên thanh 5 bước (bước 0 là chọn phim / rạp / suất)
export const STEP_INDEX = { seats: 1, food: 2, payment: 3 }

const PATHS = { seats: '', food: '/food', payment: '/payment' }

export const stepPath = (id, step) => `/booking/${id}${PATHS[step]}`

export function currentStep(pathname) {
  const path = pathname.replace(/\/+$/, '')
  if (path.endsWith('/food')) return 'food'
  if (path.endsWith('/payment')) return 'payment'
  return 'seats'
}

// Về bước 1 đúng suất đang đặt để chọn lại không mất chỗ
export const pickerPath = (showtime) =>
  `/booking?${new URLSearchParams({
    city: cityOf(showtime),
    movie: showtime.movie._id,
    date: dateKey(showtime.startTime),
    showtime: showtime._id,
  })}`

// Gõ thẳng địa chỉ hoặc tải lại trang khi chưa có ghế (hay suất đã bắt đầu): về bước chọn ghế
export function entryRedirect({ step, id, seats, closed }) {
  if (step === 'seats') return null
  return seats.length === 0 || closed ? stepPath(id, 'seats') : null
}

export function toggleSeat(selected, code) {
  if (selected.includes(code)) return { seats: selected.filter((c) => c !== code), notice: '' }
  if (selected.length >= MAX_SEATS) return { seats: selected, notice: `Chỉ được chọn tối đa ${MAX_SEATS} ghế mỗi lần` }
  return { seats: [...selected, code], notice: '' }
}

export const withoutSeats = (seats, taken = []) => seats.filter((s) => !taken.includes(s))

export const sortSeats = (seats) => [...seats].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))

// Mã giảm giá chỉ trừ vào tiền vé, không trừ vào bắp nước
export function orderTotals({ price, seatCount, discount = 0, extrasTotal = 0 }) {
  const tickets = price * seatCount
  return { tickets, discount, extras: extrasTotal, total: tickets - discount + extrasTotal }
}

// Lỗi server khi tạo đơn: nói rõ khách phải quay về bước nào để sửa
export function bookingFailure(status, body) {
  const message = body?.message ?? null
  if (body?.field === 'items') return { target: 'food', message, taken: [] }
  if (body?.field === 'coupon') return { target: 'coupon', message, taken: [] }
  if (status === 409) return { target: 'seats', message, taken: body?.taken ?? [] }
  return { target: 'stay', message, taken: [] }
}
