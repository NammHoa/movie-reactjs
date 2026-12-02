import { sortSeats } from '../lib/bookingFlow'
import { formatDateTime, formatPrice } from '../lib/movie'

// totals: kết quả của orderTotals. extraLines: các món bắp nước đã chọn (cartLines)
export default function OrderSummary({ showtime, seats, extraLines = [], totals, couponCode, children }) {
  const sorted = sortSeats(seats)
  const hasExtras = extraLines.length > 0
  return (
    <aside aria-label="Tóm tắt đơn" className="h-fit min-w-0 rounded-lg bg-white p-5 shadow-sm lg:sticky lg:top-4">
      <h2 className="break-words text-lg font-bold">{showtime.movie.title}</h2>
      <p className="mt-1 break-words text-sm text-gray-500">{showtime.room.cinema.name} — {showtime.room.name}</p>
      <p className="text-sm text-gray-500">{formatDateTime(showtime.startTime)}</p>

      <div className="my-4 border-t pt-4 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-500">Ghế đã chọn</span>
          <span className="max-w-[60%] text-right font-semibold">{sorted.length ? sorted.join(', ') : '—'}</span>
        </div>
        <div className="mt-2 flex justify-between">
          <span className="text-gray-500">Giá mỗi ghế</span>
          <span>{formatPrice(showtime.price)}</span>
        </div>
        {hasExtras && (
          <div className="mt-2 flex justify-between">
            <span className="text-gray-500">Tiền vé</span>
            <span>{formatPrice(totals.tickets)}</span>
          </div>
        )}
        {totals.discount > 0 && (
          <div className="mt-2 flex justify-between text-green-700">
            <span>Giảm giá ({couponCode})</span>
            <span>−{formatPrice(totals.discount)}</span>
          </div>
        )}
        {hasExtras && (
          <>
            <div className="mt-2 flex justify-between">
              <span className="text-gray-500">Bắp nước</span>
              <span>{formatPrice(totals.extras)}</span>
            </div>
            <ul className="mt-1 space-y-0.5 pl-3 text-xs text-gray-500">
              {extraLines.map((line) => (
                <li key={line._id} className="break-words">{line.name} × {line.quantity}</li>
              ))}
            </ul>
          </>
        )}
        <div className="mt-3 flex justify-between border-t pt-3 text-base">
          <span className="font-semibold">Tổng tiền</span>
          <span className="font-bold text-brand">{formatPrice(totals.total)}</span>
        </div>
      </div>

      {children}
    </aside>
  )
}
