import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, Outlet, useLocation, useParams } from 'react-router-dom'
import api from '../../../api/axios'
import BookingSteps from '../../../components/BookingSteps'
import { STEP_INDEX, currentStep, entryRedirect, pickerPath, stepPath } from '../../../lib/bookingFlow'
import { pruneCart } from '../../../lib/concessions'

// Giữ sơ đồ ghế, ghế đã chọn và giỏ bắp nước cho cả ba bước; ghế chỉ bị giữ ở server khi khách bấm "Thanh toán"
function Flow({ id }) {
  const { pathname } = useLocation()
  const [data, setData] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ok | notfound | error
  const [seats, setSeats] = useState([])
  const [cart, setCart] = useState({})
  const [menu, setMenu] = useState({ items: [], failed: false })
  const [flash, setFlash] = useState('') // lời nhắn từ bước sau gửi về bước trước (ghế bị lấy, món hết...)

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/showtimes/${id}/seats`)
      setData(res.data)
      setStatus('ok')
      return res.data
    } catch (err) {
      setStatus(err.response?.status === 404 ? 'notfound' : 'error')
      return null
    }
  }, [id])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  // Bắp nước còn bán ở rạp của suất chiếu
  const cinemaId = data?.showtime.room.cinema?._id
  const loadMenu = useCallback(async () => {
    if (!cinemaId) return
    try {
      const res = await api.get('/concessions', { params: { cinema: cinemaId } })
      setMenu({ items: res.data, failed: false })
      setCart((cur) => pruneCart(cur, res.data))
    } catch {
      // Không tải được thì bỏ cả giỏ, để tổng tiền trên màn hình luôn đúng với những gì sẽ gửi đi
      setMenu({ items: [], failed: true })
      setCart({})
    }
  }, [cinemaId])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadMenu()
  }, [loadMenu])

  if (status === 'loading') return <p className="p-8 text-center text-gray-500">Đang tải sơ đồ ghế...</p>
  if (status === 'notfound')
    return (
      <div className="p-8 text-center">
        <p className="mb-3 text-gray-600">Không tìm thấy suất chiếu này.</p>
        <Link to="/" className="font-semibold text-brand hover:underline">← Về trang chủ</Link>
      </div>
    )
  if (status === 'error') return <p className="p-8 text-center text-red-600">Không thể tải sơ đồ ghế</p>

  const step = currentStep(pathname)
  const redirect = entryRedirect({ step, id, seats, closed: data.closed })
  if (redirect) return <Navigate to={redirect} replace />

  const links = [pickerPath(data.showtime), stepPath(id, 'seats'), stepPath(id, 'food')]
  const ctx = { id, data, reload: load, seats, setSeats, cart, setCart, menu, loadMenu, flash, setFlash }

  return (
    <>
      <BookingSteps current={STEP_INDEX[step]} links={links} />
      <div className="mx-auto max-w-6xl px-4 py-6">
        <Outlet context={ctx} />
      </div>
    </>
  )
}

// key={id}: sang suất chiếu khác thì bắt đầu lại từ đầu, không mang ghế và món của suất cũ theo
export default function BookingFlow() {
  const { id } = useParams()
  return <Flow key={id} id={id} />
}
