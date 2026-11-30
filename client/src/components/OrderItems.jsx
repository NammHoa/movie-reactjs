import { formatPrice } from '../lib/movie'

// Các dòng tiền vé và bắp nước của một đơn, đặt trong <dl> hai cột. Đơn không mua bắp nước thì chỉ hiện tiền vé khi có giảm giá.
export default function OrderItems({ booking }) {
  const items = booking.items ?? []
  return (
    <>
      {(items.length > 0 || booking.discount > 0) && (
        <>
          <dt className="text-gray-500">Tiền vé</dt>
          <dd>{formatPrice(booking.subtotal)}</dd>
        </>
      )}
      {booking.discount > 0 && (
        <>
          <dt className="text-gray-500">Giảm giá</dt>
          <dd className="text-green-700">−{formatPrice(booking.discount)} <span className="font-mono text-xs">({booking.couponCode})</span></dd>
        </>
      )}
      {items.length > 0 && (
        <>
          <dt className="text-gray-500">Bắp nước</dt>
          <dd className="min-w-0">
            <ul>
              {items.map((item) => (
                <li key={item.concession} className="flex justify-between gap-3">
                  <span className="min-w-0 break-words">{item.name} × {item.quantity}</span>
                  <span className="shrink-0">{formatPrice(item.unitPrice * item.quantity)}</span>
                </li>
              ))}
            </ul>
          </dd>
        </>
      )}
    </>
  )
}
