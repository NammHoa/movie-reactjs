import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import api from '../../api/axios'
import BookingSteps from '../../components/BookingSteps'
import TicketSummary from '../../components/TicketSummary'
import { Poster } from '../../components/MovieCard'
import PickerSection from '../../components/PickerSection'
import { dayLabel, formatPrice, formatTime } from '../../lib/movie'
import { choose, resolve, selectionOf } from '../../lib/ticketPicker'

const option = (on) =>
  `min-h-10 rounded border px-4 py-2 text-sm font-semibold transition ${
    on ? 'border-brand bg-brand text-white' : 'border-gray-300 bg-white text-gray-700 hover:border-brand hover:text-brand'
  }`

export default function TicketBooking() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const [state, setState] = useState({ status: 'loading', showtimes: [] }) // status: loading | ok | error
  const [open, setOpen] = useState(() => (params.get('movie') ? 'showtime' : 'city'))

  useEffect(() => {
    let cancelled = false
    api
      .get('/showtimes')
      .then(({ data }) => !cancelled && setState({ status: 'ok', showtimes: data }))
      .catch(() => !cancelled && setState({ status: 'error', showtimes: [] }))
    return () => {
      cancelled = true
    }
  }, [])

  const view = resolve(state.showtimes, Object.fromEntries(params))
  const movie = view.movies.find((m) => m._id === view.movie) ?? null
  const hasCinemaStep = view.cinemaOptions.length > 1
  // Địa chỉ có sẵn phim nhưng phim đó không còn suất: không có gì để mở ở mục "Chọn suất"
  let shown = open === 'showtime' && !view.movie ? 'city' : open
  if (shown === 'cinema' && !hasCinemaStep) shown = 'movie'
  const toggle = (key) => setOpen((cur) => (cur === key ? null : key))

  const pick = (key, value) => {
    const next = choose(selectionOf(view), key, value)
    setParams(new URLSearchParams(Object.entries(next).filter(([, v]) => v)), { replace: true })
    if (key === 'city') setOpen(resolve(state.showtimes, next).cinemaOptions.length > 1 ? 'cinema' : 'movie')
    if (key === 'cinema') setOpen('movie')
    if (key === 'movie') setOpen('showtime')
  }

  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'))

  return (
    <>
      <h1 className="sr-only">Mua vé</h1>
      <BookingSteps />
      <div className="mx-auto max-w-6xl px-4 py-6">
        {state.status === 'loading' && <p className="py-10 text-center text-gray-500">Đang tải suất chiếu...</p>}
        {state.status === 'error' && <p className="py-10 text-center text-red-600">Không thể tải suất chiếu</p>}
        {state.status === 'ok' && !view.city && (
          <div className="py-10 text-center">
            <p className="mb-3 text-gray-600">Hiện chưa có suất chiếu nào.</p>
            <Link to="/" className="font-semibold text-brand hover:underline">← Về trang chủ</Link>
          </div>
        )}

        {state.status === 'ok' && view.city && (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="min-w-0 space-y-3">
              <PickerSection title="Chọn vị trí" summary={view.city} open={shown === 'city'} onToggle={() => toggle('city')}>
                <div className="flex flex-wrap gap-2">
                  {view.cities.map((c) => (
                    <button key={c} type="button" aria-pressed={c === view.city} onClick={() => pick('city', c)} className={option(c === view.city)}>
                      {c}
                    </button>
                  ))}
                </div>
              </PickerSection>

              {hasCinemaStep && (
                <PickerSection
                  title="Chọn rạp"
                  summary={view.cinemaOptions.find((c) => c._id === view.cinema)?.name ?? 'Tất cả rạp'}
                  open={shown === 'cinema'}
                  onToggle={() => toggle('cinema')}
                >
                  <div className="flex flex-wrap gap-2">
                    <button type="button" aria-pressed={view.cinema === null} onClick={() => pick('cinema', null)} className={option(view.cinema === null)}>
                      Tất cả rạp
                    </button>
                    {view.cinemaOptions.map((c) => (
                      <button key={c._id} type="button" aria-pressed={c._id === view.cinema} onClick={() => pick('cinema', c._id)} className={`${option(c._id === view.cinema)} break-words text-left`}>
                        {c.name}
                      </button>
                    ))}
                  </div>
                </PickerSection>
              )}

              <PickerSection title="Chọn phim" summary={movie?.title ?? 'Chưa chọn'} open={shown === 'movie'} onToggle={() => toggle('movie')}>
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
                  {view.movies.map((m) => (
                    <button
                      key={m._id}
                      type="button"
                      aria-pressed={m._id === view.movie}
                      onClick={() => pick('movie', m._id)}
                      className={`min-w-0 self-start rounded text-left ${m._id === view.movie ? 'ring-2 ring-brand ring-offset-2' : ''}`}
                    >
                      <Poster src={m.poster} alt="" className="aspect-[2/3] w-full rounded" />
                      <span className="mt-1 block break-words text-sm font-semibold leading-tight">{m.title}</span>
                    </button>
                  ))}
                </div>
              </PickerSection>

              <PickerSection
                title="Chọn suất"
                summary={view.showtime ? `${view.showtime.room.cinema.name} · ${formatTime(view.showtime.startTime)}` : 'Chưa chọn'}
                open={shown === 'showtime'}
                disabled={!view.movie}
                onToggle={() => toggle('showtime')}
              >
                <div className="flex flex-wrap gap-2">
                  {view.dates.map((d) => (
                    <button key={d} type="button" aria-pressed={d === view.date} onClick={() => pick('date', d)} className={option(d === view.date)}>
                      {dayLabel(d)}
                    </button>
                  ))}
                </div>
                <div className="mt-4 space-y-4">
                  {view.cinemas.map(({ cinema, showtimes }) => (
                    <div key={cinema._id}>
                      <h3 className="break-words font-bold">{cinema.name}</h3>
                      {cinema.address && <p className="break-words text-sm text-gray-500">{cinema.address}</p>}
                      <div className="mt-2 flex flex-wrap gap-2">
                        {showtimes.map((s) => (
                          <button
                            key={s._id}
                            type="button"
                            aria-pressed={s._id === view.showtime?._id}
                            onClick={() => pick('showtime', s._id)}
                            className={`${option(s._id === view.showtime?._id)} text-center`}
                          >
                            <span className="block">{formatTime(s.startTime)}</span>
                            <span className="block text-xs font-normal opacity-80">{s.room.name} · {formatPrice(s.price)}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </PickerSection>
            </div>

            <TicketSummary movie={movie} showtime={view.showtime} onBack={back} onNext={() => navigate(`/booking/${view.showtime._id}`)} />
          </div>
        )}
      </div>
    </>
  )
}
