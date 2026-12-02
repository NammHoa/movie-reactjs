import { dateKey, dayLabel, formatPrice, formatTime } from '../lib/movie'
import { Poster } from './MovieCard'

const row = 'mt-0.5 break-words text-sm text-gray-600'

export default function TicketSummary({ movie, showtime, onBack, onNext }) {
  const cinema = showtime?.room.cinema
  return (
    <aside aria-label="Tóm tắt vé" className="h-fit min-w-0 lg:sticky lg:top-4">
      <div className="rounded-lg border-t-4 border-brand bg-white p-4 shadow-sm">
        <div className="flex gap-3">
          <Poster src={movie?.poster} alt="" className="h-28 w-20 shrink-0 rounded" />
          <div className="min-w-0">
            <p className="break-words font-bold leading-tight">{movie?.title ?? '—'}</p>
            <p className={row}>{cinema?.name ?? '—'}</p>
            <p className={row}>{showtime ? `${formatTime(showtime.startTime)} · ${dayLabel(dateKey(showtime.startTime))}` : '—'}</p>
            <p className={row}>{showtime?.room.name ?? '—'}</p>
          </div>
        </div>
        <div className="mt-4 flex justify-between border-t border-dashed border-gray-300 pt-3">
          <span className="text-gray-600">Giá vé từ</span>
          <span className="font-bold text-brand">{showtime ? formatPrice(showtime.price) : '—'}</span>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <button type="button" onClick={onBack} className="h-11 px-4 font-semibold text-brand hover:underline">
          Quay lại
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={!showtime}
          className="h-11 flex-1 rounded bg-brand px-6 font-bold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500 sm:flex-none"
        >
          Tiếp tục
        </button>
      </div>
    </aside>
  )
}
