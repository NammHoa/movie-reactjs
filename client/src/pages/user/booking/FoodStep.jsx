import { useNavigate, useOutletContext } from 'react-router-dom'
import ConcessionPicker from '../../../components/ConcessionPicker'
import OrderSummary from '../../../components/OrderSummary'
import StepButtons from '../../../components/StepButtons'
import { orderTotals, stepPath } from '../../../lib/bookingFlow'
import { cartLines, cartTotal, changeQuantity } from '../../../lib/concessions'

export default function FoodStep() {
  const { id, data, seats, cart, setCart, menu, flash, setFlash } = useOutletContext()
  const navigate = useNavigate()
  const { showtime } = data
  const totals = orderTotals({ price: showtime.price, seatCount: seats.length, extrasTotal: cartTotal(menu.items, cart) })

  const change = (itemId, delta) => {
    setFlash('')
    setCart((cur) => changeQuantity(cur, itemId, delta))
  }

  return (
    <>
      <h1 className="border-l-4 border-brand pl-3 text-2xl font-bold">Chọn thức ăn</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-4">
          {flash && <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-600">{flash}</p>}
          {menu.failed && (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">Không tải được danh sách bắp nước. Bạn vẫn đặt vé được.</p>
          )}
          {!menu.failed && menu.items.length === 0 && (
            <p className="rounded-lg bg-white p-6 text-gray-500 shadow-sm">Rạp này chưa bán bắp nước.</p>
          )}
          {menu.items.length > 0 && <ConcessionPicker items={menu.items} cart={cart} onChange={change} />}
        </div>

        <OrderSummary showtime={showtime} seats={seats} extraLines={cartLines(menu.items, cart)} totals={totals}>
          <StepButtons backTo={stepPath(id, 'seats')} nextLabel="Tiếp tục" onNext={() => navigate(stepPath(id, 'payment'))} />
        </OrderSummary>
      </div>
    </>
  )
}
