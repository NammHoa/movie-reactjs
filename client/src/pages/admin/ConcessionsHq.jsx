// Trụ sở: danh mục bắp nước và giá chung. Còn hay hết do quản lý từng rạp đánh dấu, ở đây chỉ xem.
import { useCallback, useEffect, useState } from 'react'
import api from '../../api/axios'
import { Poster } from '../../components/MovieCard'
import { errorMessage } from '../../lib/errors'
import { formatPrice } from '../../lib/movie'
import { ErrorText, FormModal, PageHeader, Row, inputCls, primaryBtn } from './ui'

function ConcessionForm({ item, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: item?.name ?? '',
    description: item?.description ?? '',
    image: item?.image ?? '',
    price: item?.price ?? '',
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    const payload = { ...form, price: Number(form.price) }
    try {
      if (item) await api.put(`/admin/concessions/${item._id}`, payload)
      else await api.post('/admin/concessions', payload)
      onSaved()
    } catch (err) {
      setError(errorMessage(err, 'Không thể lưu món'))
      setSaving(false)
    }
  }

  return (
    <FormModal title={item ? 'Sửa món' : 'Thêm món'} onSubmit={submit} onClose={onClose} saving={saving} error={error}>
      <Row label="Tên món *">
        <input className={inputCls} value={form.name} onChange={set('name')} maxLength={100} placeholder="Ví dụ: Combo 1 bắp 2 nước" required autoFocus />
      </Row>
      <Row label="Mô tả">
        <textarea className={inputCls} rows={3} value={form.description} onChange={set('description')} maxLength={300} />
      </Row>
      <Row label="Link ảnh">
        <input className={inputCls} type="url" value={form.image} onChange={set('image')} placeholder="https://..." autoComplete="off" />
      </Row>
      <Row label="Giá (VND), dùng chung mọi rạp *">
        <input className={inputCls} type="number" min="1" max="5000000" step="1" inputMode="numeric" value={form.price} onChange={set('price')} required />
      </Row>
      {!item && <p className="text-sm text-gray-500">Món mới được đánh dấu hết ở mọi rạp cho đến khi quản lý rạp bật "Còn".</p>}
    </FormModal>
  )
}

function ItemCard({ item, busy, onEdit, onToggle }) {
  const names = item.availableAt.map((c) => c.name)
  return (
    <li className="flex min-w-0 flex-col rounded-lg bg-white p-4 shadow-sm">
      {/* Chỉ làm mờ phần thông tin: mờ cả thẻ thì nút "Bán lại" trông như bị khóa */}
      <div className={`flex gap-3 ${item.active ? '' : 'opacity-60'}`}>
        {/* key theo link ảnh: sửa link thì thử tải lại, không giữ trạng thái ảnh hỏng cũ */}
        <Poster key={item.image} src={item.image} alt={item.name} fallback="🍿" className="h-20 w-20 shrink-0 rounded" />
        <div className="min-w-0 flex-1">
          <p className="break-words font-bold">{item.name}</p>
          <p className="font-semibold text-brand">{formatPrice(item.price)}</p>
          <span className={`mt-1 inline-block rounded px-2 py-0.5 text-xs font-semibold ${item.active ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
            {item.active ? 'Đang bán' : 'Ngừng bán'}
          </span>
        </div>
      </div>
      {item.description && <p className={`mt-2 break-words text-sm text-gray-600 ${item.active ? '' : 'opacity-60'}`}>{item.description}</p>}
      {item.active && (
        <p className="mt-2 break-words text-sm text-gray-500">
          {names.length ? <>Còn ở: <b className="font-semibold text-gray-700">{names.join(', ')}</b></> : 'Chưa rạp nào còn'}
        </p>
      )}
      <div className="mt-auto flex justify-end gap-2 pt-3">
        <button onClick={() => onEdit(item)} className="h-10 rounded border border-gray-300 px-3 text-sm font-semibold text-gray-700 hover:bg-gray-100">Sửa</button>
        <button
          onClick={() => onToggle(item)}
          disabled={busy}
          className={`h-10 rounded border px-3 text-sm font-semibold disabled:opacity-50 ${item.active ? 'border-gray-300 text-gray-700 hover:bg-gray-100' : 'border-brand text-brand hover:bg-brand/5'}`}
        >
          {busy ? 'Đang lưu...' : item.active ? 'Ngừng bán' : 'Bán lại'}
        </button>
      </div>
    </li>
  )
}

export default function ConcessionsHq() {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [editing, setEditing] = useState(undefined) // undefined: đóng, null: thêm mới, object: sửa

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/concessions')
      setItems(data)
      setError('')
    } catch (err) {
      setError(errorMessage(err, 'Không thể tải danh sách món'))
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  const toggle = async (item) => {
    if (item.active && !window.confirm(`Ngừng bán "${item.name}"? Món bị ẩn khỏi mọi rạp. Khi bán lại, từng rạp phải bật "Còn" lại.`)) return
    setBusyId(item._id)
    try {
      await api.put(`/admin/concessions/${item._id}`, { active: !item.active })
      await load()
    } catch (err) {
      setError(errorMessage(err, 'Không thể đổi trạng thái bán'))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <PageHeader title="Bắp nước" action={<button onClick={() => setEditing(null)} className={primaryBtn}>+ Thêm món</button>} />
      <ErrorText message={error} />
      {!items && !error && <p className="text-gray-500">Đang tải...</p>}
      {items?.length === 0 && (
        <p className="rounded-lg bg-white p-8 text-center text-gray-500 shadow-sm">Chưa có món nào. Bấm "Thêm món" để bắt đầu.</p>
      )}
      {items?.length > 0 && (
        <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {items.map((item) => (
            <ItemCard key={item._id} item={item} busy={busyId === item._id} onEdit={setEditing} onToggle={toggle} />
          ))}
        </ul>
      )}

      {editing !== undefined && (
        <ConcessionForm
          item={editing}
          onClose={() => setEditing(undefined)}
          onSaved={() => {
            setEditing(undefined)
            load()
          }}
        />
      )}
    </div>
  )
}
