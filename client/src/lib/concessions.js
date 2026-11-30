// Giỏ bắp nước là { [id món]: số phần }. Server mới là nơi tính giá thật và kiểm tra giới hạn.
export const MAX_PER_ITEM = 8

export function changeQuantity(cart, id, delta) {
  const next = { ...cart }
  const quantity = Math.min(MAX_PER_ITEM, Math.max(0, (cart[id] ?? 0) + delta))
  if (quantity) next[id] = quantity
  else delete next[id]
  return next
}

// Chỉ tính món còn trong danh sách đang bán, theo thứ tự của danh sách
export const cartLines = (items, cart) => items.filter((i) => cart[i._id] > 0).map((i) => ({ ...i, quantity: cart[i._id] }))

export const cartTotal = (items, cart) => cartLines(items, cart).reduce((sum, l) => sum + l.price * l.quantity, 0)

export const pruneCart = (cart, items) => Object.fromEntries(cartLines(items, cart).map((l) => [l._id, l.quantity]))

export const itemsPayload = (items, cart) => cartLines(items, cart).map((l) => ({ id: l._id, quantity: l.quantity }))

export const itemsText = (lines) => (lines ?? []).map((l) => `${l.name} × ${l.quantity}`).join(', ')

// Đơn còn bắp nước chờ nhận: khách vẫn cần mã QR, kể cả khi đã vào rạp
export const hasPendingPickup = (booking, now) =>
  booking.paymentStatus === 'paid' &&
  (booking.items?.length ?? 0) > 0 &&
  !booking.concessionsDeliveredAt &&
  !!booking.showtime &&
  new Date(booking.showtime.endTime).getTime() > now

// Băng lớn ở màn soát vé. Giao món xong mà khách chưa vào rạp thì vẫn phải báo tình trạng vé, nếu không dễ cho vào mà quên soát
export function gateBanner(resultStatus, pickupStatus) {
  if (pickupStatus === 'delivered_now') return resultStatus === 'valid' ? 'valid_after_pickup' : 'delivered_now'
  if (resultStatus === 'used' && pickupStatus === 'ready') return 'used_pickup_pending'
  return resultStatus
}
