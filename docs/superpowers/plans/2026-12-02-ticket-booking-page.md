# Ticket Booking Page (step 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add `/booking`, a page where the guest picks city, movie and showtime (step 1 of 5), and point the header "Mua vé" button to it.

**Architecture:** One `GET /api/showtimes` call; a pure lib (`lib/ticketPicker.js`) groups the showtimes and resolves the selection kept in the URL query. The page is three accordion sections plus a summary panel; "Tiếp tục" goes to the existing `/booking/:id`. No server change.

**Tech Stack:** React 19, React Router 7, Tailwind 4, `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-02-ticket-booking-page-design.md`

## Global Constraints

- Branch `feature/ticket-booking-page`, one PR, one commit per task. The user commits, pushes and merges; stop after each task.
- Layout only is borrowed from the reference: no third-party logo, image, brand name or content. Brand colour stays `brand`; dark strip `#231f20`.
- Routes: `/booking` is new; `/booking/:id`, `/`, `/movie-talk`, `/register` do not change. Admin pages do not change.
- No server change. UI text is Vietnamese, exactly as written here. Comments only for complex logic. `oxlint` stays clean.
- No page may scroll sideways at 320, 375, 800, 1024 or 1280px; every button is at least 40px tall.
- Browser checks use only the `_test` database; no login, no booking.

## Review Focus

1. Stale or wrong URL values (unknown city, a movie with no showtime in that city, a date the movie lacks, a showtime of another movie) are ignored, never an error or a blank page. (Task 1 tests; Task 2 Step 7)
2. Changing the city drops the chosen movie, date and showtime when the movie has no showtime there. (Task 1 tests)
3. Showtimes whose movie, room or cinema came back `null` are skipped; a cinema without a city lands in "Khác", listed last. (Task 1 tests)
4. No showtimes at all, or a failed request: a clear message, "Tiếp tục" disabled, no crash. (Task 2 Step 7)
5. Back from `/booking/:id` returns to `/booking` with the city, movie, date and showtime still chosen. (Task 2 Step 7)
6. At 320 and 375px the step bar scrolls inside itself and long movie and cinema names wrap; the page itself never scrolls sideways. (Task 2 Step 7)

---

### Task 1: Group and resolve showtimes (pure lib)

**Files:**
- Create: `client/src/lib/ticketPicker.js`
- Test: `client/test/ticketPicker.test.js`

**Interfaces:**
- Consumes: `dateKey(d)` from `./movie.js` (import with the `.js` extension). A showtime is `{ _id, startTime, price, movie, room }` as `GET /api/showtimes` returns it: `movie = { _id, title, poster, duration } | null`, `room = { name, cinema: { _id, name, address, city } | null } | null`.
- Produces:
  - `NO_CITY = 'Khác'`.
  - `resolve(showtimes, wanted = {}) → view` where `wanted = { city?, movie?, date?, showtime? }` are raw strings (from the URL) and `view` is:
    - `cities: string[]` — cities with at least one valid showtime, sorted `localeCompare(…, 'vi')`, `NO_CITY` last.
    - `city: string | null` — `wanted.city` if listed, else `cities[0]`, else `null`.
    - `movies: { _id, title, poster, duration }[]` — movies with a showtime in `city`, sorted by title (`'vi'`).
    - `movie: string | null` — `wanted.movie` if in `movies`, else `null`.
    - `dates: string[]` — ascending, unique `dateKey`s of that movie's showtimes in `city` (`[]` without a movie).
    - `date: string | null` — `wanted.date` if in `dates`, else `dates[0]`, else `null`.
    - `cinemas: { cinema: { _id, name, address }, showtimes: Showtime[] }[]` — for the movie, city and date; cinemas sorted by name (`'vi'`), showtimes by `startTime`.
    - `showtime: Showtime | null` — the one whose `_id === wanted.showtime` among `cinemas`, else `null`.
  - `selectionOf(view) → { city, movie, date, showtime }` — plain strings or `null` (`showtime` is the `_id`).
  - `choose(selection, key, value) → selection` — sets `key` and sets every later key (order `city, movie, date, showtime`) to `null`.

- [ ] **Step 1: Write the failing tests** in `client/test/ticketPicker.test.js`. Fixture helper and assertions (use `dateKey` from `../src/lib/movie.js` for expected dates so the test does not depend on the machine's time zone):

```js
const mk = (_id, movie, cinema, startTime, city, price = 90000) => ({
  _id, startTime, price,
  movie: movie && { _id: movie, title: `Phim ${movie}`, poster: '', duration: 100 },
  room: cinema && { name: 'P1', cinema: { _id: cinema, name: `Rạp ${cinema}`, address: '', city } },
})
const D1 = '2030-01-01T06:00:00Z', D1b = '2030-01-01T09:00:00Z', D2 = '2030-01-02T06:00:00Z'
const data = [
  mk('s1', 'b', 'c1', D1b, 'Hà Nội'), mk('s2', 'b', 'c1', D1, 'Hà Nội'), mk('s3', 'a', 'c2', D2, 'Hà Nội'),
  mk('s4', 'a', 'c3', D1, 'Đà Nẵng'), mk('s5', 'c', 'c4', D1, ''), mk('s6', null, 'c1', D1, 'Hà Nội'),
  mk('s7', 'a', null, D1, 'Hà Nội'), { ...mk('s8', 'a', 'c1', D1, 'Hà Nội'), room: { name: 'P1', cinema: null } },
]
```

  Tests (each its own `test(...)`, names in Vietnamese):
  - `cities` is `['Đà Nẵng', 'Hà Nội', 'Khác']` for `resolve(data)`; `s6`, `s7`, `s8` never appear in any list.
  - `city`: no `wanted` → `'Đà Nẵng'`; `{ city: 'Hà Nội' }` → `'Hà Nội'`; `{ city: 'Huế' }` → `'Đà Nẵng'`.
  - `movies` for `{ city: 'Hà Nội' }` map to `['a', 'b']` (ids); `movie` is `'b'` for `{ city: 'Hà Nội', movie: 'b' }`; `{ city: 'Đà Nẵng', movie: 'b' }` → `movie === null`, `dates` `[]`, `cinemas` `[]`.
  - `dates` for `{ city: 'Hà Nội', movie: 'a' }` is `[dateKey(D2)]`; for movie `b` it is `[dateKey(D1)]`; `date` defaults to the first and a `wanted.date` not in the list falls back to the first.
  - `cinemas` for `{ city: 'Hà Nội', movie: 'b' }`: one cinema `c1` whose showtime ids are `['s2', 's1']` (time order).
  - `showtime`: `{ city: 'Hà Nội', movie: 'b', showtime: 's1' }` → object with `_id 's1'`; `showtime: 's3'` (another movie) → `null`; `showtime: 'zzz'` → `null`.
  - `choose` clears later keys: `choose({ city: 'A', movie: 'm', date: 'd', showtime: 's' }, 'movie', 'n')` → `{ city: 'A', movie: 'n', date: null, showtime: null }`; choosing `'showtime'` changes only it; `selectionOf(resolve(data, { city: 'Hà Nội', movie: 'b', showtime: 's1' }))` → `{ city: 'Hà Nội', movie: 'b', date: dateKey(D1), showtime: 's1' }`.
  - `resolve([])` → `cities: []`, `city/movie/date/showtime: null`, `movies/dates/cinemas: []`.

- [ ] **Step 2: Run them.** `npm --prefix client test` — Expected: FAIL (`ticketPicker.js` missing).

- [ ] **Step 3: Implement** `NO_CITY`, `resolve`, `selectionOf`, `choose` in `client/src/lib/ticketPicker.js` per the Interfaces block. Approach: first filter to showtimes with `movie` and `room.cinema`; city is `room.cinema.city?.trim() || NO_CITY`; filter progressively (city → movie → date) so each level's list comes from the level above.

- [ ] **Step 4: Run them.** `npm --prefix client test` — Expected: all pass (54 existing + the new ones).

- [ ] **Step 5: Commit (user runs).** `feat(booking): group showtimes by city, movie, date and cinema`

---

### Task 2: The `/booking` page

**Files:**
- Create: `client/src/pages/user/TicketBooking.jsx`, `client/src/components/BookingSteps.jsx`, `client/src/components/PickerSection.jsx`, `client/src/components/BookingSummary.jsx`
- Modify: `client/src/App.jsx` (route `/booking` placed before `/booking/:id`)

**Interfaces:**
- Consumes: `resolve`, `selectionOf`, `choose` from `lib/ticketPicker.js`; `Poster` from `components/MovieCard.jsx`; `dayLabel`, `formatTime`, `formatPrice` from `lib/movie.js`; `api` from `api/axios`.
- Produces:
  - `BookingSteps()` — `<ol aria-label="Các bước mua vé">`: "Chọn phim / Rạp / Suất" (`aria-current="step"`, brand colour, brand underline), then "Chọn ghế", "Chọn thức ăn", "Thanh toán", "Xác nhận" in gray. Its own wrapper has `overflow-x-auto`; labels `whitespace-nowrap`.
  - `PickerSection({ title, summary, open, disabled, onToggle, children })` — white card; header is a `button` (`aria-expanded`, min height 48px) showing `title` and, when closed, `summary` (string); children render only when `open`. A `disabled` section cannot be opened.
  - `BookingSummary({ movie, showtime, onBack, onNext })` — `movie` is a `movies` entry or `null`, `showtime` as in `view.showtime` or `null`. Poster, title, `showtime.room.cinema.name`, `formatTime` + day label, `showtime.room.name`; a dashed line, then "Giá vé từ" with `formatPrice(showtime.price)`; `—` for whatever is missing. Buttons "Quay lại" (`onBack`) and "Tiếp tục" (`onNext`, disabled without `showtime`).

- [ ] **Step 1: Components.** Build `BookingSteps`, `PickerSection` and `BookingSummary` per the Interfaces block. Mobile first: summary buttons each `h-11`; use brand red `bg-brand` for the primary "Tiếp tục" and `text-brand` for "Quay lại"; summary card has a `border-t-4 border-brand`.

- [ ] **Step 2: Page `TicketBooking.jsx`.**
  - Load `api.get('/showtimes')` once (cancel flag on unmount); `status` is `loading | ok | error`. Messages: "Đang tải suất chiếu...", red "Không thể tải suất chiếu", and, when the list is empty, "Hiện chưa có suất chiếu nào." with a `Link` "← Về trang chủ".
  - Selection lives in `useSearchParams` (`city`, `movie`, `date`, `showtime`): `view = resolve(showtimes, Object.fromEntries(params))`. Changing anything calls `setParams(new URLSearchParams(Object.entries(choose(selectionOf(view), key, value)).filter(([, v]) => v)), { replace: true })`.
  - Which section is open is `useState`: initially `'showtime'` when the URL had a `movie`, else `'city'`; choosing a city opens `'movie'`, choosing a movie opens `'showtime'`; clicking a header opens it (clicking the open one closes it).
  - Sections, in order: **Chọn vị trí** (summary `view.city`; buttons for `view.cities`, selected one `bg-brand text-white`, others `border`), **Chọn phim** (summary movie title or "Chưa chọn"; disabled without `view.city`; grid of `view.movies`, each a button with `Poster` and a title that wraps, selected one with a brand ring), **Chọn suất** (summary "`cinema name` · `time`" or "Chưa chọn"; disabled without `view.movie`; a row of date buttons from `view.dates` with `dayLabel`; below, per `view.cinemas` entry: cinema name, address, and its times as buttons showing `formatTime`, `room.name` and `formatPrice`; selected time `bg-brand text-white`). All option buttons `min-h-10`, wrapping, `aria-pressed`.
  - Layout: sr-only `<h1>Mua vé</h1>`, `BookingSteps`, then `mx-auto max-w-6xl px-4 py-6`, a grid `lg:grid-cols-[minmax(0,1fr)_320px]` with `gap-6`, sections stacked on the left, `BookingSummary` on the right (below the sections under `lg`, `lg:sticky lg:top-4`).
  - `onNext` navigates to `/booking/${view.showtime._id}`; `onBack` calls `navigate(-1)` when `window.history.state?.idx > 0`, else navigates to `/`.

- [ ] **Step 3: Route.** In `App.jsx` import `TicketBooking` and add `<Route path="/booking" element={<TicketBooking />} />` before the `/booking/:id` route.

- [ ] **Step 4: Static checks.** `npm --prefix client test`, `npm --prefix client run lint`, `npm --prefix client run build`, `git diff --check` — Expected: all clean.

- [ ] **Step 5: Seed a test database** (scratchpad script only, `_test` database): two cities, one cinema with no city, three movies, showtimes on two days, one movie only in one city. Start the API on port 5001 and Vite on 5175 as in the project's browser-check notes (never the user's own servers on 5000 / 5173).

- [ ] **Step 6: Walk the page** at 1280px signed out. Expected: step bar with only the first step lit; city, movie and showtime choices work; "Tiếp tục" stays disabled until a showtime is chosen and then opens `/booking/<id>`; changing the city drops a movie that has no showtime there.

- [ ] **Step 7: Walk Review Focus 1, 4, 5, 6.** Open `/booking?city=Huế&movie=zzz&date=1999-01-01&showtime=zzz` (renders the default city, no error); empty `_test` database (empty-state message, button disabled); API stopped (error line); choose a showtime, press "Tiếp tục", then browser Back (selection intact); widths 320, 375, 800, 1024, 1280 with `documentElement.scrollWidth - clientWidth` equal to 0 and a movie title of 80 characters wrapping.

- [ ] **Step 8: Commit (user runs).** `feat(booking): ticket booking page with city, movie and showtime steps`

---

### Task 3: Point "Mua vé" to the new page

**Files:**
- Modify: `client/src/lib/menu.js`, `client/src/pages/user/ComingSoon.jsx`, `README.md`
- Test: `client/test/menu.test.js`

**Interfaces:**
- Produces: `TICKET = { label: 'Mua vé', to: '/booking' }`; `activeMenu(pathname)` returns `TICKET.to` only when the path is exactly `/booking` (a trailing slash allowed), never for `/booking/:id` or `/`; other paths behave as before.

- [ ] **Step 1: Change the tests.** In `nút Mua vé tách khỏi 6 mục menu` expect `['Mua vé', '/booking']`. In `tô mục của trang đang xem` replace the `'/'` line with `assert.equal(activeMenu('/'), null)` and add `assert.equal(activeMenu('/booking'), '/booking')`, `assert.equal(activeMenu('/booking/'), '/booking')`. In `trang không thuộc mục nào thì không tô` add `'/bookings'` to the list (`/booking/1` is already there).

- [ ] **Step 2: Run them.** `npm --prefix client test` — Expected: FAIL on those three tests only.

- [ ] **Step 3: Implement.** `menu.js`: new `TICKET.to`; `activeMenu` checks the trailing-slash-trimmed path against `TICKET.to` first, then searches `MENU` by path section (the `#` handling goes, no `MENU` entry has one). `ComingSoon.jsx`: the "Mua vé" link goes to `/booking`. README: the menu bullet's "Mua vé" is described as the booking page `/booking` (city, movie, showtime). Home keeps its `#movie-list` handling so old links still scroll to the poster list; "Mua vé ngay" in Box Office is untouched.

- [ ] **Step 4: Verify.** `npm --prefix client test`, `lint`, `build`, `git diff --check` — Expected: all clean. In the browser at 1280px and 375px: the red ticket button leads to `/booking`, and is `aria-current` and highlighted there but not on `/` or after "Tiếp tục"; the logo still leads to `/`; the mobile ticket button works with the menu open and closed.

- [ ] **Step 5: Commit (user runs).** `feat(ui): point the ticket button to the new booking page`
