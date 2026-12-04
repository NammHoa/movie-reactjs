import { useCallback, useEffect, useRef, useState } from 'react'
import { stripEdges } from '../lib/dayStrip'
import { dayParts } from '../lib/movie'

const arrow =
  'absolute top-1/2 z-10 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow transition hover:border-brand hover:text-brand sm:flex'

const Chevron = ({ flip }) => (
  <svg viewBox="0 0 20 20" className={`size-5 ${flip ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 4l6 6-6 6" />
  </svg>
)

// days: khoá ngày YYYY-MM-DD tăng dần; value: ngày đang chọn; onChange(key) khi bấm một thẻ
export default function DayStrip({ days, value, onChange }) {
  const row = useRef(null)
  const [edges, setEdges] = useState({ canPrev: false, canNext: false })
  const has = days.length > 0

  const measure = useCallback(() => {
    if (!row.current) return
    const next = stripEdges(row.current)
    setEdges((cur) => (cur.canPrev === next.canPrev && cur.canNext === next.canNext ? cur : next))
  }, [])

  useEffect(() => {
    const el = row.current
    if (!el) return
    measure()
    el.addEventListener('scroll', measure, { passive: true })
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => {
      el.removeEventListener('scroll', measure)
      watch.disconnect()
    }
  }, [has, measure])

  // Thẻ đang chọn bị khuất (mở thẳng địa chỉ có ngày xa) thì đưa vào giữa khung. Dùng scrollLeft chứ không dùng
  // scrollIntoView vì nó có thể cuộn cả trang theo chiều dọc
  useEffect(() => {
    const el = row.current
    const on = el?.querySelector('[aria-pressed="true"]')
    if (!on) return
    const shown = on.offsetLeft >= el.scrollLeft && on.offsetLeft + on.offsetWidth <= el.scrollLeft + el.clientWidth
    if (!shown) el.scrollTo({ left: on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' })
    measure()
  }, [days, value, measure])

  if (!has) return null

  const slide = (dir) => row.current.scrollBy({ left: dir * row.current.clientWidth * 0.8, behavior: 'smooth' })

  return (
    <div className="relative">
      {edges.canPrev && (
        <button type="button" aria-label="Ngày trước" onClick={() => slide(-1)} className={`${arrow} left-0`}>
          <Chevron flip />
        </button>
      )}
      <div
        ref={row}
        role="group"
        aria-label="Chọn ngày"
        className="relative flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {days.map((d) => {
          const on = d === value
          const { weekday, date } = dayParts(d)
          return (
            <button
              key={d}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(d)}
              className={`flex h-14 min-w-[4.5rem] shrink-0 flex-col items-center justify-center rounded border px-3 transition ${
                on ? 'border-brand bg-tint text-brand ring-1 ring-inset ring-brand' : 'border-gray-200 bg-white text-gray-700 hover:border-brand hover:text-brand'
              }`}
            >
              <span className="whitespace-nowrap text-sm font-semibold">{weekday}</span>
              <span className="whitespace-nowrap text-xs opacity-90">{date}</span>
            </button>
          )
        })}
      </div>
      {edges.canNext && (
        <button type="button" aria-label="Ngày sau" onClick={() => slide(1)} className={`${arrow} right-0`}>
          <Chevron />
        </button>
      )}
    </div>
  )
}
