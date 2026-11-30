import { MAX_PER_ITEM } from '../lib/concessions'
import { formatPrice } from '../lib/movie'
import { Poster } from './MovieCard'

const stepCls =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-300 text-xl font-bold leading-none text-gray-700 hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gray-300 disabled:hover:text-gray-700'

// Danh sách bắp nước còn bán ở rạp của suất chiếu, chọn số phần cho từng món
export default function ConcessionPicker({ items, cart, onChange }) {
  return (
    <section className="rounded-lg bg-white p-4 shadow-sm sm:p-6">
      <h2 className="text-lg font-bold">
        Bắp nước <span className="text-sm font-normal text-gray-500">(không bắt buộc)</span>
      </h2>
      <ul className="mt-2 divide-y divide-gray-100">
        {items.map((item) => {
          const quantity = cart[item._id] ?? 0
          return (
            // Màn hẹp: nút −/+ xuống dòng riêng để tên món không bị bóp
            <li key={item._id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 sm:flex-nowrap">
              <Poster key={item.image} src={item.image} alt="" fallback="🍿" className="h-16 w-16 shrink-0 rounded" />
              <div className="min-w-0 flex-1">
                <p className="break-words font-semibold">{item.name}</p>
                {item.description && <p className="break-words text-sm text-gray-500">{item.description}</p>}
                <p className="text-sm font-semibold text-brand">{formatPrice(item.price)}</p>
              </div>
              <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
                <button type="button" className={stepCls} disabled={quantity === 0} onClick={() => onChange(item._id, -1)} aria-label={`Bớt ${item.name}`}>
                  −
                </button>
                <span aria-live="polite" className="w-6 text-center font-bold">{quantity}</span>
                <button type="button" className={stepCls} disabled={quantity >= MAX_PER_ITEM} onClick={() => onChange(item._id, 1)} aria-label={`Thêm ${item.name}`}>
                  +
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
