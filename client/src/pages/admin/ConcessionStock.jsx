// Quản lý rạp: chỉ đánh dấu món còn hay hết ở rạp mình
import { useCallback, useEffect, useState } from 'react'
import api from '../../api/axios'
import { Poster } from '../../components/MovieCard'
import { errorMessage } from '../../lib/errors'
import { formatPrice } from '../../lib/movie'
import { ErrorText, PageHeader } from './ui'

function Switch({ item, busy, onChange }) {
  const on = item.available
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={`Còn món ${item.name}`}
      disabled={busy}
      onClick={() => onChange(item)}
      className="flex h-11 shrink-0 cursor-pointer items-center gap-2 disabled:cursor-wait disabled:opacity-50"
    >
      <span className={`relative inline-block h-6 w-11 rounded-full transition ${on ? 'bg-green-600' : 'bg-gray-300'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-[1.375rem]' : 'left-0.5'}`} />
      </span>
      <span className={`w-8 text-left text-sm font-bold ${on ? 'text-green-700' : 'text-gray-500'}`}>{on ? 'Còn' : 'Hết'}</span>
    </button>
  )
}

export default function ConcessionStock() {
  const [items, setItems] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState([]) // id các món đang lưu; mỗi công tắc khóa riêng

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/concessions')
      setItems(data)
      setLoadError('')
    } catch (err) {
      setLoadError(errorMessage(err, 'Không thể tải danh sách món'))
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  // Chỉ đổi công tắc theo câu trả lời của server, để màn hình không bao giờ báo "còn" khi server chưa lưu
  const change = async (item) => {
    setBusy((ids) => [...ids, item._id])
    setActionError('')
    try {
      const { data } = await api.patch(`/admin/concessions/${item._id}/availability`, { available: !item.available })
      setItems((list) => list.map((x) => (x._id === data._id ? data : x)))
    } catch (err) {
      if (err.response?.status === 404) {
        setActionError(`"${item.name}" không còn trong danh sách bán. Danh sách đã được tải lại.`)
        await load()
      } else {
        setActionError(errorMessage(err, 'Không thể lưu, vui lòng thử lại'))
      }
    } finally {
      setBusy((ids) => ids.filter((id) => id !== item._id))
    }
  }

  return (
    <div>
      <PageHeader title="Bắp nước" />
      <p className="mb-4 text-sm text-gray-600">Đánh dấu món còn bán ở rạp của bạn. Giá và danh sách món do trụ sở quản lý.</p>
      <ErrorText message={loadError || actionError} />
      {!items && !loadError && <p className="text-gray-500">Đang tải...</p>}
      {items?.length === 0 && <p className="rounded-lg bg-white p-8 text-center text-gray-500 shadow-sm">Trụ sở chưa có món nào đang bán.</p>}
      {items?.length > 0 && (
        <ul className="divide-y divide-gray-100 rounded-lg bg-white shadow-sm">
          {items.map((item) => (
            <li key={item._id} className="flex items-center gap-3 p-3 sm:p-4">
              <Poster key={item.image} src={item.image} alt={item.name} fallback="🍿" className="h-14 w-14 shrink-0 rounded" />
              <div className="min-w-0 flex-1">
                <p className="break-words font-semibold">{item.name}</p>
                <p className="text-sm text-gray-500">{formatPrice(item.price)}</p>
              </div>
              <Switch item={item} busy={busy.includes(item._id)} onChange={change} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
