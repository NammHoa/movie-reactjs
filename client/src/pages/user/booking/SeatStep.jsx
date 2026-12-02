import { useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import OrderSummary from '../../../components/OrderSummary'
import StepButtons from '../../../components/StepButtons'
import { useAuth } from '../../../context/AuthContext'
import { orderTotals, pickerPath, stepPath, toggleSeat } from '../../../lib/bookingFlow'

function Seat({ seat, selected, disabled, onToggle }) {
  const base = 'h-[30px] w-[30px] rounded-t-lg text-[11px] font-semibold transition sm:h-9 sm:w-9'
  const style = seat.booked
    ? 'cursor-not-allowed bg-gray-300 text-gray-400'
    : selected
      ? 'bg-brand text-white shadow'
      : 'border border-gray-300 bg-white text-gray-700 hover:border-brand hover:text-brand'
  return (
    <button
      type="button"
      disabled={seat.booked || disabled}
      aria-label={`Ghế ${seat.code}${seat.booked ? ' (đã đặt)' : ''}`}
      aria-pressed={selected}
      onClick={() => onToggle(seat.code)}
      className={`${base} ${style}`}
    >
      {seat.number}
    </button>
  )
}

function Legend() {
  const item = (cls, label) => (
    <span className="flex items-center gap-2 text-sm text-gray-600">
      <span className={`inline-block h-5 w-5 rounded-t-md ${cls}`} />
      {label}
    </span>
  )
  return (
    <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2">
      {item('border border-gray-300 bg-white', 'Ghế trống')}
      {item('bg-brand', 'Ghế đang chọn')}
      {item('bg-gray-300', 'Đã có người đặt')}
    </div>
  )
}

export default function SeatStep() {
  const { id, data, seats, setSeats, flash, setFlash } = useOutletContext()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [notice, setNotice] = useState('')
  const { showtime, closed, seatMap, available } = data

  const toggle = (code) => {
    setFlash('')
    const next = toggleSeat(seats, code)
    setSeats(next.seats)
    setNotice(next.notice)
  }

  const next = () => (user ? navigate(stepPath(id, 'food')) : navigate('/login', { state: { from: stepPath(id, 'seats') } }))

  return (
    <>
      <h1 className="border-l-4 border-brand pl-3 text-2xl font-bold">Chọn ghế</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="min-w-0 rounded-lg bg-white p-3 shadow-sm sm:p-6">
          {closed && (
            <p className="mb-4 rounded bg-amber-50 px-3 py-2 text-sm text-amber-700">Suất chiếu này đã bắt đầu, không thể đặt vé.</p>
          )}
          {flash && <p role="alert" className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-600">{flash}</p>}
          <div className="overflow-x-auto pb-2">
            <div className="mx-auto w-fit">
              <div className="mx-auto mb-1 h-2 w-3/4 rounded-t-full bg-gray-300" />
              <p className="mb-8 text-center text-xs font-semibold uppercase tracking-widest text-gray-400">Màn hình</p>
              {seatMap.map((row) => (
                <div key={row.row} className="mb-2 flex items-center justify-center gap-1.5 sm:gap-2">
                  <span className="w-4 text-center text-xs font-bold text-gray-400 sm:w-5">{row.row}</span>
                  <div className="flex gap-1 sm:gap-1.5">
                    {row.seats.map((seat) => (
                      <Seat key={seat.code} seat={seat} selected={seats.includes(seat.code)} disabled={closed} onToggle={toggle} />
                    ))}
                  </div>
                  <span className="w-4 text-center text-xs font-bold text-gray-400 sm:w-5">{row.row}</span>
                </div>
              ))}
            </div>
          </div>
          <Legend />
          <p className="mt-4 text-center text-xs text-gray-400">Còn {available} ghế trống</p>
        </section>

        <OrderSummary showtime={showtime} seats={seats} totals={orderTotals({ price: showtime.price, seatCount: seats.length })}>
          {notice && <p className="text-sm text-amber-600">{notice}</p>}
          <StepButtons
            backTo={pickerPath(showtime)}
            nextLabel={user ? 'Tiếp tục' : 'Đăng nhập để tiếp tục'}
            onNext={next}
            disabled={closed || (!!user && seats.length === 0)}
          />
        </OrderSummary>
      </div>
    </>
  )
}
