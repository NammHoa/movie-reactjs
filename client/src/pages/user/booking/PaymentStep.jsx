import { useState } from 'react'
import { Link, Navigate, useNavigate, useOutletContext } from 'react-router-dom'
import api from '../../../api/axios'
import Countdown from '../../../components/Countdown'
import OrderSummary from '../../../components/OrderSummary'
import PayButton from '../../../components/PayButton'
import StepButtons from '../../../components/StepButtons'
import { useAuth } from '../../../context/AuthContext'
import { bookingFailure, orderTotals, stepPath, withoutSeats } from '../../../lib/bookingFlow'
import { cartLines, cartTotal, itemsPayload } from '../../../lib/concessions'
import { errorMessage } from '../../../lib/errors'
import { createPayment, openGateway } from '../../../lib/payment'
import useCoupon from '../../../lib/useCoupon'

export default function PaymentStep() {
  const { id, data, reload, seats, setSeats, cart, menu, loadMenu, setFlash } = useOutletContext()
  const { user } = useAuth()
  const navigate = useNavigate()
  const coupon = useCoupon(id, seats)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [held, setHeld] = useState(null) // đơn đã giữ ghế nhưng chưa mở được cổng thanh toán
  const [heldOver, setHeldOver] = useState(false)

  if (!user) return <Navigate to="/login" replace state={{ from: stepPath(id, 'seats') }} />

  const { showtime } = data
  const discount = coupon.live ? coupon.quote.discount : 0
  const totals = orderTotals({ price: showtime.price, seatCount: seats.length, discount, extrasTotal: cartTotal(menu.items, cart) })

  const submit = async () => {
    setError('')
    setSubmitting(true)
    let booking
    try {
      const res = await api.post('/bookings', {
        showtime: id,
        seats,
        coupon: coupon.live ? coupon.code : undefined,
        items: itemsPayload(menu.items, cart),
      })
      booking = res.data
    } catch (err) {
      const failure = bookingFailure(err.response?.status, err.response?.data)
      if (failure.target === 'food') {
        // Món vừa hết: ghế chưa bị giữ, tải lại danh sách để món đó rời khỏi giỏ
        setFlash(failure.message)
        await loadMenu()
        return navigate(stepPath(id, 'food'))
      }
      if (failure.target === 'seats') {
        // Có người nhanh tay hơn: bỏ các ghế vừa hết, cập nhật sơ đồ rồi về bước chọn ghế
        setFlash(failure.message)
        setSeats(withoutSeats(seats, failure.taken))
        await reload()
        return navigate(stepPath(id, 'seats'))
      }
      if (failure.target === 'coupon') coupon.reject(failure.message)
      else setError(failure.message ?? errorMessage(err, 'Không thể đặt vé, vui lòng thử lại'))
      setSubmitting(false)
      return
    }

    try {
      openGateway(await createPayment(booking._id), navigate)
    } catch (err) {
      // Ghế đã được giữ: không tạo đơn thứ hai, chỉ thử lại phần thanh toán
      setHeld(booking)
      setError(errorMessage(err, 'Không thể tạo thanh toán, vui lòng thử lại'))
      setSubmitting(false)
    }
  }

  return (
    <>
      <h1 className="border-l-4 border-brand pl-3 text-2xl font-bold">Thanh toán</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-4">
          <section className="rounded-lg bg-white p-4 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold">Mã giảm giá</h2>
            {coupon.code ? (
              <div className="mt-3 flex items-center justify-between gap-2 rounded bg-gray-50 px-3 py-2 text-sm">
                <span className="min-w-0 break-words">
                  Mã <b className="font-mono">{coupon.code}</b>
                  {coupon.applying ? ' · đang kiểm tra...' : coupon.live ? ' · đã áp dụng' : ''}
                </span>
                <button type="button" onClick={coupon.clear} disabled={!!held} className="shrink-0 py-1 font-semibold text-brand hover:underline">Bỏ mã</button>
              </div>
            ) : (
              <form onSubmit={coupon.apply} className="mt-3 flex gap-2">
                <label htmlFor="coupon-code" className="sr-only">Mã giảm giá</label>
                <input
                  id="coupon-code"
                  value={coupon.input}
                  onChange={(e) => coupon.setInput(e.target.value.toUpperCase())}
                  maxLength={20}
                  placeholder="Mã giảm giá"
                  autoComplete="off"
                  spellCheck={false}
                  className="h-11 min-w-0 flex-1 rounded border border-gray-300 px-3 font-mono text-base uppercase focus:border-gray-900 focus:outline-none"
                />
                <button
                  disabled={!coupon.input.trim()}
                  className="h-11 shrink-0 rounded border border-brand px-4 text-sm font-bold text-brand transition hover:bg-brand hover:text-white disabled:cursor-not-allowed disabled:border-gray-300 disabled:text-gray-400 disabled:hover:bg-transparent"
                >
                  Áp dụng
                </button>
              </form>
            )}
            {coupon.error && <p role="alert" className="mt-2 rounded bg-red-50 px-3 py-2 text-sm text-red-600">{coupon.error}</p>}
          </section>
          <p className="rounded-lg bg-white p-4 text-sm text-gray-600 shadow-sm sm:p-6">
            Bấm "Thanh toán" để giữ ghế và chuyển tới cổng thanh toán. Ghế chỉ được giữ có thời hạn, hết hạn mà chưa thanh toán thì ghế sẽ được nhả.
          </p>
        </div>

        <OrderSummary showtime={showtime} seats={seats} extraLines={cartLines(menu.items, cart)} totals={totals} couponCode={coupon.code}>
          {error && <p role="alert" className="mb-3 rounded bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
          {held ? (
            <div className="space-y-3">
              <p className="text-sm">
                Mã đặt vé <b className="font-mono tracking-widest text-brand">{held.code}</b>
              </p>
              {heldOver ? (
                <p className="rounded bg-red-50 p-3 text-center text-sm text-red-600">
                  Đã hết thời gian giữ ghế. <Link to={stepPath(id, 'seats')} className="font-semibold underline">Chọn lại ghế</Link>
                </p>
              ) : (
                <>
                  <p className="text-center text-sm text-gray-600">
                    Ghế được giữ trong <Countdown expiresAt={held.expiresAt} onExpire={() => setHeldOver(true)} />
                  </p>
                  <PayButton bookingId={held._id} className="h-11 w-full">Thử thanh toán lại</PayButton>
                </>
              )}
            </div>
          ) : (
            <StepButtons
              backTo={stepPath(id, 'food')}
              nextLabel={submitting ? 'Đang xử lý...' : 'Thanh toán'}
              onNext={submit}
              disabled={submitting || coupon.applying}
            />
          )}
        </OrderSummary>
      </div>
    </>
  )
}
