import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, resolve, selectionOf } from '../src/lib/ticketPicker.js'
import { dateKey } from '../src/lib/movie.js'

const mk = (_id, movie, cinema, startTime, city, price = 90000) => ({
  _id,
  startTime,
  price,
  movie: movie && { _id: movie, title: `Phim ${movie}`, poster: '', duration: 100 },
  room: cinema && { name: 'P1', cinema: { _id: cinema, name: `Rạp ${cinema}`, address: '', city } },
})

const D1 = '2030-01-01T06:00:00Z'
const D1b = '2030-01-01T09:00:00Z'
const D2 = '2030-01-02T06:00:00Z'

// s6 thiếu phim, s7 thiếu phòng, s8 thiếu rạp: phải bị bỏ qua
const data = [
  mk('s1', 'b', 'c1', D1b, 'Hà Nội'),
  mk('s2', 'b', 'c1', D1, 'Hà Nội'),
  mk('s3', 'a', 'c2', D2, 'Hà Nội'),
  mk('s4', 'a', 'c3', D1, 'Đà Nẵng'),
  mk('s5', 'c', 'c4', D1, ''),
  mk('s6', null, 'c1', D1, 'Hà Nội'),
  mk('s7', 'a', null, D1, 'Hà Nội'),
  { ...mk('s8', 'a', 'c1', D1, 'Hà Nội'), room: { name: 'P1', cinema: null } },
]

const ids = (list) => list.map((x) => x._id)

test('thành phố xếp theo tên, rạp chưa ghi thành phố vào "Khác" ở cuối', () => {
  assert.deepEqual(resolve(data).cities, ['Đà Nẵng', 'Hà Nội', 'Khác'])
})

test('suất thiếu phim, phòng hoặc rạp bị bỏ qua', () => {
  const all = ['Hà Nội', 'Đà Nẵng', 'Khác'].flatMap((city) => {
    const v = resolve(data, { city })
    return v.movies.flatMap((m) => ids(resolve(data, { city, movie: m._id }).cinemas.flatMap((c) => c.showtimes)))
  })
  for (const id of ['s6', 's7', 's8']) assert.ok(!all.includes(id), id)
  assert.deepEqual(all.sort(), ['s1', 's2', 's3', 's4', 's5'])
})

test('thành phố: mặc định là thành phố đầu, giá trị lạ thì quay về mặc định', () => {
  assert.equal(resolve(data).city, 'Đà Nẵng')
  assert.equal(resolve(data, { city: 'Hà Nội' }).city, 'Hà Nội')
  assert.equal(resolve(data, { city: 'Huế' }).city, 'Đà Nẵng')
})

test('phim chỉ gồm phim có suất ở thành phố đó, xếp theo tên', () => {
  assert.deepEqual(ids(resolve(data, { city: 'Hà Nội' }).movies), ['a', 'b'])
  assert.equal(resolve(data, { city: 'Hà Nội', movie: 'b' }).movie, 'b')
})

test('phim không có suất ở thành phố đang chọn thì bị bỏ chọn', () => {
  const v = resolve(data, { city: 'Đà Nẵng', movie: 'b', date: dateKey(D1), showtime: 's1' })
  assert.equal(v.movie, null)
  assert.deepEqual(v.dates, [])
  assert.equal(v.date, null)
  assert.deepEqual(v.cinemas, [])
  assert.equal(v.showtime, null)
})

test('ngày: tăng dần, mặc định là ngày đầu, ngày lạ thì về ngày đầu', () => {
  assert.deepEqual(resolve(data, { city: 'Hà Nội', movie: 'a' }).dates, [dateKey(D2)])
  const b = resolve(data, { city: 'Hà Nội', movie: 'b' })
  assert.deepEqual(b.dates, [dateKey(D1)])
  assert.equal(b.date, dateKey(D1))
  assert.equal(resolve(data, { city: 'Hà Nội', movie: 'b', date: '1999-01-01' }).date, dateKey(D1))
})

test('rạp xếp theo tên, giờ chiếu xếp theo thời gian', () => {
  const { cinemas } = resolve(data, { city: 'Hà Nội', movie: 'b' })
  assert.deepEqual(cinemas.map((c) => c.cinema._id), ['c1'])
  assert.deepEqual(ids(cinemas[0].showtimes), ['s2', 's1'])
})

test('suất chọn phải nằm trong danh sách đang hiện', () => {
  const base = { city: 'Hà Nội', movie: 'b' }
  assert.equal(resolve(data, { ...base, showtime: 's1' }).showtime._id, 's1')
  assert.equal(resolve(data, { ...base, showtime: 's3' }).showtime, null)
  assert.equal(resolve(data, { ...base, showtime: 'zzz' }).showtime, null)
})

test('rạp của thành phố: xếp theo tên, thành phố một rạp vẫn liệt kê', () => {
  assert.deepEqual(resolve(data, { city: 'Hà Nội' }).cinemaOptions, [
    { _id: 'c1', name: 'Rạp c1' },
    { _id: 'c2', name: 'Rạp c2' },
  ])
  assert.deepEqual(resolve(data, { city: 'Đà Nẵng' }).cinemaOptions, [{ _id: 'c3', name: 'Rạp c3' }])
})

test('rạp: mặc định tất cả rạp, rạp lạ hoặc của thành phố khác thì về tất cả rạp', () => {
  assert.equal(resolve(data, { city: 'Hà Nội' }).cinema, null)
  assert.equal(resolve(data, { city: 'Hà Nội', cinema: 'c2' }).cinema, 'c2')
  assert.equal(resolve(data, { city: 'Hà Nội', cinema: 'c3' }).cinema, null)
  assert.equal(resolve(data, { city: 'Hà Nội', cinema: 'zzz' }).cinema, null)
})

test('thành phố chỉ có một rạp thì cinema luôn null', () => {
  assert.equal(resolve(data, { city: 'Đà Nẵng', cinema: 'c3' }).cinema, null)
})

test('chọn rạp thì phim chỉ gồm phim có suất ở rạp đó', () => {
  assert.deepEqual(ids(resolve(data, { city: 'Hà Nội', cinema: 'c1' }).movies), ['b'])
  assert.deepEqual(ids(resolve(data, { city: 'Hà Nội', cinema: 'c2' }).movies), ['a'])
  assert.deepEqual(ids(resolve(data, { city: 'Hà Nội' }).movies), ['a', 'b'])
})

test('phim không có suất ở rạp đang chọn thì bị bỏ chọn', () => {
  const v = resolve(data, { city: 'Hà Nội', cinema: 'c1', movie: 'a', showtime: 's3' })
  assert.equal(v.movie, null)
  assert.equal(v.date, null)
  assert.equal(v.showtime, null)
})

test('suất chỉ hiện rạp đang chọn', () => {
  const both = [...data, mk('s9', 'b', 'c2', D1, 'Hà Nội')]
  const ofCinemas = (wanted) => resolve(both, { city: 'Hà Nội', movie: 'b', ...wanted }).cinemas.map((c) => c.cinema._id)
  assert.deepEqual(ofCinemas({}), ['c1', 'c2'])
  assert.deepEqual(ofCinemas({ cinema: 'c1' }), ['c1'])
  assert.deepEqual(ofCinemas({ cinema: 'c2' }), ['c2'])
})

test('choose xoá các lựa chọn phía sau', () => {
  const cur = { city: 'A', cinema: 'c', movie: 'm', date: 'd', showtime: 's' }
  assert.deepEqual(choose(cur, 'movie', 'n'), { city: 'A', cinema: 'c', movie: 'n', date: null, showtime: null })
  assert.deepEqual(choose(cur, 'showtime', 't'), { ...cur, showtime: 't' })
  assert.deepEqual(choose(cur, 'cinema', 'c2'), { city: 'A', cinema: 'c2', movie: null, date: null, showtime: null })
  assert.deepEqual(choose(cur, 'city', 'B'), { city: 'B', cinema: null, movie: null, date: null, showtime: null })
})

test('selectionOf trả về chuỗi thuần để ghi lên địa chỉ', () => {
  const view = resolve(data, { city: 'Hà Nội', movie: 'b', showtime: 's1' })
  assert.deepEqual(selectionOf(view), { city: 'Hà Nội', cinema: null, movie: 'b', date: dateKey(D1), showtime: 's1' })
  const one = resolve(data, { city: 'Hà Nội', cinema: 'c1', movie: 'b' })
  assert.equal(selectionOf(one).cinema, 'c1')
})

test('không có suất nào thì mọi thứ rỗng', () => {
  assert.deepEqual(resolve([]), {
    cities: [],
    city: null,
    cinemaOptions: [],
    cinema: null,
    movies: [],
    movie: null,
    dates: [],
    date: null,
    cinemas: [],
    showtime: null,
  })
})
