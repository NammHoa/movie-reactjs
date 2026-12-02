import { dateKey } from './movie.js'

export const NO_CITY = 'Khác'

const KEYS = ['city', 'cinema', 'movie', 'date', 'showtime']
const byVi = (a, b) => a.localeCompare(b, 'vi')

export const cityOf = (s) => s.room.cinema.city?.trim() || NO_CITY

// Chia suất chiếu thành từng cấp (thành phố → rạp → phim → ngày → giờ chiếu) và đối chiếu lựa chọn lấy từ địa chỉ trang:
// giá trị không còn khớp với dữ liệu thì bị bỏ qua chứ không báo lỗi
export function resolve(showtimes, wanted = {}) {
  const valid = showtimes.filter((s) => s.movie && s.room?.cinema)

  const cities = [...new Set(valid.map(cityOf))].sort((a, b) => (a === NO_CITY) - (b === NO_CITY) || byVi(a, b))
  const city = cities.includes(wanted.city) ? wanted.city : (cities[0] ?? null)
  const inCity = valid.filter((s) => cityOf(s) === city)

  const cinemaById = new Map()
  for (const s of inCity) cinemaById.set(s.room.cinema._id, { _id: s.room.cinema._id, name: s.room.cinema.name })
  const cinemaOptions = [...cinemaById.values()].sort((a, b) => byVi(a.name, b.name))
  // Thành phố chỉ có một rạp thì không có gì để chọn: luôn là "tất cả rạp"
  const cinema = cinemaOptions.length > 1 && cinemaById.has(wanted.cinema) ? wanted.cinema : null
  const inScope = cinema ? inCity.filter((s) => s.room.cinema._id === cinema) : inCity

  const movieById = new Map()
  for (const s of inScope) movieById.set(s.movie._id, s.movie)
  const movies = [...movieById.values()].sort((a, b) => byVi(a.title, b.title))
  const movie = movieById.has(wanted.movie) ? wanted.movie : null
  const ofMovie = inScope.filter((s) => s.movie._id === movie)

  const dates = [...new Set(ofMovie.map((s) => dateKey(s.startTime)))].sort()
  const date = dates.includes(wanted.date) ? wanted.date : (dates[0] ?? null)

  const byCinema = new Map()
  for (const s of ofMovie.filter((x) => dateKey(x.startTime) === date)) {
    const { _id, name, address } = s.room.cinema
    if (!byCinema.has(_id)) byCinema.set(_id, { cinema: { _id, name, address }, showtimes: [] })
    byCinema.get(_id).showtimes.push(s)
  }
  const cinemas = [...byCinema.values()].sort((a, b) => byVi(a.cinema.name, b.cinema.name))
  for (const c of cinemas) c.showtimes.sort((a, b) => new Date(a.startTime) - new Date(b.startTime))

  const showtime = cinemas.flatMap((c) => c.showtimes).find((s) => s._id === wanted.showtime) ?? null

  return { cities, city, cinemaOptions, cinema, movies, movie, dates, date, cinemas, showtime }
}

export const selectionOf = (view) => ({
  city: view.city,
  cinema: view.cinema,
  movie: view.movie,
  date: view.date,
  showtime: view.showtime?._id ?? null,
})

// Đổi một lựa chọn thì các lựa chọn phía sau không còn đúng nữa nên bị xoá
export function choose(selection, key, value) {
  const next = { ...selection }
  KEYS.slice(KEYS.indexOf(key)).forEach((k) => {
    next[k] = null
  })
  next[key] = value
  return next
}
