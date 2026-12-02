import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'

const STEPS = ['Chọn phim / Rạp / Suất', 'Chọn ghế', 'Chọn thức ăn', 'Thanh toán', 'Xác nhận']

// current: bước đang ở. links[i]: nơi quay lại bước i (chỉ bước đã qua mới bấm được)
export default function BookingSteps({ current = 0, links = [] }) {
  const box = useRef(null)

  // Màn hình hẹp: thanh bước cuộn ngang, đưa bước hiện tại vào giữa để khỏi bị cắt mất
  useEffect(() => {
    const el = box.current?.querySelector('[aria-current]')
    if (!el) return
    const offset = el.getBoundingClientRect().left - box.current.getBoundingClientRect().left + box.current.scrollLeft
    box.current.scrollLeft = offset - (box.current.clientWidth - el.offsetWidth) / 2
  }, [current])

  return (
    <div ref={box} className="overflow-x-auto border-b border-gray-200 bg-white">
      <ol aria-label="Các bước mua vé" className="mx-auto flex w-max gap-6 px-4 sm:gap-8">
        {STEPS.map((label, i) => {
          const link = i < current ? links[i] : undefined
          const tone = i === current ? 'border-brand text-brand' : i < current ? 'border-transparent text-gray-700' : 'border-transparent text-gray-400'
          return (
            <li key={label} aria-current={i === current ? 'step' : undefined} className={`whitespace-nowrap border-b-2 py-3 text-sm font-semibold ${tone}`}>
              {link ? (
                <Link to={link} className="-my-3 block py-3 hover:text-brand">
                  {label}
                </Link>
              ) : (
                label
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
