# Booking Steps (seats, food, payment) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Split the one-screen `/booking/:id` page into three routed steps (Chọn ghế, Chọn thức ăn, Thanh toán) under the shared 5-step bar, holding the seats only when the guest presses "Thanh toán".

**Architecture:** A layout route `BookingFlow` loads the seat map and the cinema's concessions once and keeps seats and cart in memory for its three child routes. Pure helpers in `lib/bookingFlow.js` (tested) decide paths, guards, totals and where a server error sends the guest. The coupon logic moves from `Booking.jsx` into a hook; payment creation moves into `lib/payment.js` so `PayButton` and the new payment step share it. No server change.

**Tech Stack:** React 19, React Router 7, Tailwind 4, `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-02-booking-steps-design.md`

## Global Constraints

- Branch `feature/booking-steps`, one PR, one commit per task. The user commits, pushes and merges; stop after each task.
- Layout only is borrowed from the reference: no third-party logo, image, brand name or content.
- Routes: `/booking/:id` stays the seat step (old links keep working); new `/booking/:id/food` and `/booking/:id/payment`. `/booking`, `/pay/:id`, `/payment/result/:id`, `/my-tickets` keep working. No server change.
- Before creating a file, check it does not already exist (`git ls-files`): `BookingSummary.jsx` (pay pages) and `TicketSummary.jsx` (step 1) are taken. Do not edit them.
- UI text is Vietnamese, exactly as written here or copied from the old `Booking.jsx`. Comments only for complex logic. `oxlint` stays clean.
- No page may scroll sideways at 320, 375, 800, 1024 or 1280px; every step button is at least 44px tall.
- Browser checks use only the `_test` database; payments only through the mock gateway (`/pay/:id`), never VNPay.

## Review Focus

1. A seat taken between steps: pressing "Thanh toán" returns to the seat step with the message, the taken seats removed from the choice and the map reloaded; the guest's other seats stay chosen. (Task 1 tests; Task 2 Step 8)
2. Reload or typing `/booking/:id/food` or `/payment` with no seats goes to the seat step; so does a started showtime. (Task 1 tests; Task 2 Step 8)
3. Guest: sees the map, "Tiếp tục" reads "Đăng nhập để tiếp tục", login returns to the seat step; `/payment` without a login goes to `/login`. (Task 2 Step 8)
4. Booking created but payment creation failed: no second booking is created; the error, the hold countdown and a retry button (`PayButton`) show. (Task 2 Step 8)
5. Browser Back from the gateway lands on the seat step without crashing; the held seats stay payable from "Vé của tôi". (Task 2 Step 8)
6. Cinema with no concessions or a failed menu load: the food step still opens, shows its message, and "Tiếp tục" works. (Task 2 Step 8)

---

### Task 1: Pure helpers for the steps

**Files:**
- Create: `client/src/lib/bookingFlow.js`
- Modify: `client/src/lib/ticketPicker.js` (export `cityOf`)
- Test: `client/test/bookingFlow.test.js`

**Interfaces:**
- Consumes: `cityOf(showtime)` from `./ticketPicker.js` (add `export`; works on the seat API's `showtime` because it has `room.cinema.city`); `dateKey` from `./movie.js`. Import with the `.js` extension.
- Produces:
  - `MAX_SEATS = 8`; `STEP_INDEX = { seats: 1, food: 2, payment: 3 }` (positions in the 5-step bar).
  - `stepPath(id, step)` → `/booking/${id}` | `/booking/${id}/food` | `/booking/${id}/payment` for `'seats' | 'food' | 'payment'`.
  - `currentStep(pathname)` → `'food'` when the path ends in `/food`, `'payment'` for `/payment` (a trailing slash allowed), else `'seats'`.
  - `pickerPath(showtime)` → `/booking?city=…&movie=…&date=…&showtime=…` built with `URLSearchParams` from `cityOf(showtime)`, `showtime.movie._id`, `dateKey(showtime.startTime)`, `showtime._id`.
  - `entryRedirect({ step, id, seats, closed })` → `stepPath(id, 'seats')` when `step` is `'food'` or `'payment'` and (`seats` is empty or `closed`), else `null`.
  - `toggleSeat(selected, code)` → `{ seats, notice }`: removes a chosen code (notice `''`); adds a new one in order; at `MAX_SEATS` leaves `seats` unchanged with notice `Chỉ được chọn tối đa 8 ghế mỗi lần`.
  - `withoutSeats(seats, taken)` → seats not in `taken`; `sortSeats(seats)` → copy sorted `localeCompare(b, 'en', { numeric: true })`.
  - `orderTotals({ price, seatCount, discount = 0, extrasTotal = 0 })` → `{ tickets, discount, extras, total }` with `tickets = price * seatCount` and `total = tickets - discount + extrasTotal` (the coupon only reduces the ticket money).
  - `bookingFailure(status, body)` → `{ target, message, taken }`: `body.field === 'items'` → target `'food'`; `body.field === 'coupon'` → `'coupon'`; else status `409` → `'seats'` with `taken = body.taken ?? []`; anything else → `'stay'`. `message = body?.message ?? null`, `taken` is `[]` unless set above. Checks run in that order.

- [ ] **Step 1: Write the failing tests** in `client/test/bookingFlow.test.js`:
  - `stepPath` for the three steps with id `'x1'`; `currentStep('/booking/x1')`, `('/booking/x1/')`, `('/booking/x1/food')`, `('/booking/x1/payment/')` → seats, seats, food, payment.
  - `pickerPath` for `{ _id: 's1', startTime: '2030-01-01T06:00:00Z', movie: { _id: 'm1' }, room: { cinema: { city: 'Hà Nội' } } }` equals `'/booking?' + new URLSearchParams({ city: 'Hà Nội', movie: 'm1', date: dateKey('2030-01-01T06:00:00Z'), showtime: 's1' })`; a cinema with `city: ''` gives `city=Khác`.
  - `entryRedirect`: food/payment with `seats: []` → `'/booking/x1'`; with seats and `closed: true` → `'/booking/x1'`; with seats open → `null`; step `'seats'` → `null` even without seats.
  - `toggleSeat`: add keeps order; remove clears notice; the ninth seat is refused with the exact notice and the list unchanged.
  - `withoutSeats(['A1','A2','B1'], ['A2'])` → `['A1','B1']`; `withoutSeats(['A1'], undefined)` → `['A1']`; `sortSeats(['B10','A2','B2'])` → `['A2','B2','B10']` and the input is not mutated.
  - `orderTotals({ price: 90000, seatCount: 2, discount: 20000, extrasTotal: 50000 })` → `{ tickets: 180000, discount: 20000, extras: 50000, total: 210000 }`; defaults give `total === tickets`.
  - `bookingFailure`: `(409, { field: 'items', message: 'Hết món' })` → target `food`; `(400, { field: 'coupon', message: 'Mã hết hạn' })` → `coupon`; `(409, { taken: ['A1'], message: 'Ghế A1 đã có người đặt' })` → `seats` with `taken ['A1']`; `(409, { message: 'x' })` → `seats`, `taken []`; `(500, undefined)` → `{ target: 'stay', message: null, taken: [] }`; `(409, { field: 'items', taken: ['A1'] })` → `food` with `taken []`.

- [ ] **Step 2: Run them.** `npm --prefix client test` — Expected: FAIL (`bookingFlow.js` missing).

- [ ] **Step 3: Implement** `bookingFlow.js` per the Interfaces block and add `export` to `cityOf` in `ticketPicker.js`.

- [ ] **Step 4: Run them.** `npm --prefix client test` — Expected: all pass (existing 65 plus the new ones); `npm --prefix client run lint` clean.

- [ ] **Step 5: Commit (user runs).** `feat(booking): pure helpers for the seat, food and payment steps`

---

### Task 2: The three steps

**Files:**
- Create: `client/src/lib/useCoupon.js`, `client/src/components/OrderSummary.jsx`, `client/src/pages/user/booking/BookingFlow.jsx`, `client/src/pages/user/booking/SeatStep.jsx`, `client/src/pages/user/booking/FoodStep.jsx`, `client/src/pages/user/booking/PaymentStep.jsx`
- Modify: `client/src/lib/payment.js`, `client/src/components/PayButton.jsx`, `client/src/components/BookingSteps.jsx`, `client/src/App.jsx`
- Delete: `client/src/pages/user/Booking.jsx`

**Interfaces:**
- Consumes: everything from Task 1; `cartLines`, `cartTotal`, `changeQuantity`, `itemsPayload`, `pruneCart` from `lib/concessions.js`; `errorMessage` from `lib/errors.js`; `ConcessionPicker`, `Countdown`, `PayButton`, `Poster` (from `MovieCard.jsx`), `useAuth`.
- Produces:
  - `payment.js`: `createPayment(bookingId) → Promise<string>` (`POST /payments { booking }`, returns `data.paymentUrl`); `openGateway(url, navigate)` (absolute `http(s)` URL → `window.location.assign`, else `navigate(url)`). `PayButton` calls them and keeps its text, busy state and `pageshow` reset unchanged.
  - `BookingSteps({ current = 0, links = [] })`: unchanged look; the step at `i === current` has `aria-current="step"`; a step with `i < current` and `links[i]` is a `Link` (gray-700, hover brand), otherwise plain text; later steps stay gray.
  - `useCoupon(showtimeId, seats) → { input, setInput, code, quote, error, applying, live, apply(event), clear(), reject(message) }`: the coupon code of `Booking.jsx` (quote call `POST /bookings/quote { showtime, seats, coupon }`, latest-response-wins counter, 500 ms re-quote when `seats` change, `live` true only while the quote matches the chosen seats) moved unchanged. `reject(message)` clears the quote and sets `error`. `discount` is `live ? quote.discount : 0`, computed by the caller.
  - `OrderSummary({ showtime, seats, extras, discount, couponCode, total, children })`: white card `lg:sticky lg:top-4` with movie title, `cinema — room`, `formatDateTime`, chosen seats (`sortSeats`, `—` when none), price per seat, and the same price lines as the old sidebar (tiền vé shown when there are extras, discount line with the code, bắp nước lines with `name × quantity`, tổng tiền in brand colour); `children` renders at the bottom for the buttons.
  - `BookingFlow` (default export, layout route element) renders `BookingSteps current={STEP_INDEX[currentStep(pathname)]} links={[pickerPath(showtime), stepPath(id, 'seats'), stepPath(id, 'food')]}`, then `<Outlet context={ctx} />`. `ctx = { id, data, reload, seats, setSeats, cart, setCart, menu, loadMenu, flash, setFlash }` where `data` is the `GET /showtimes/:id/seats` response (`{ showtime, closed, available, seatMap }`), `reload() → Promise` re-fetches it, `menu = { items, failed }` from `GET /concessions?cinema=` (cart pruned on load, cart emptied on failure), `flash` is a message string shown by the step that receives it. Loading, not-found and error screens use the exact texts of the old page ("Đang tải sơ đồ ghế...", "Không tìm thấy suất chiếu này." with "← Về trang chủ", "Không thể tải sơ đồ ghế"). It renders `<Navigate replace to={entryRedirect(...)}>` when that is not `null`.

- [ ] **Step 1: Shared pieces.** Add `createPayment` and `openGateway` to `payment.js` and switch `PayButton` to them; extend `BookingSteps` as above (the step-1 page keeps working with no props). Move the coupon code into `useCoupon.js`; build `OrderSummary.jsx`.

- [ ] **Step 2: `BookingFlow.jsx`** per the Interfaces block; page container `mx-auto max-w-6xl px-4 py-6` around the outlet; the bar sits above it, full width.

- [ ] **Step 3: `SeatStep.jsx`.** Move the seat map (`Seat`, `Legend`, the "Màn hình" bar, "Còn N ghế trống", the "Suất chiếu này đã bắt đầu, không thể đặt vé." warning) from `Booking.jsx` unchanged; selection through `toggleSeat` (its notice shown in amber). Show `flash` (red box) and clear it on the first seat click. Grid `lg:grid-cols-[minmax(0,1fr)_320px]`: map left, `OrderSummary` right with buttons "Quay lại" (`Link` to `pickerPath(showtime)`) and "Tiếp tục" (disabled without seats or when `closed`); for a guest the button reads "Đăng nhập để tiếp tục" and goes to `/login` with `state={{ from: stepPath(id, 'seats') }}`; signed in it goes to `stepPath(id, 'food')`.

- [ ] **Step 4: `FoodStep.jsx`.** `ConcessionPicker` with `changeQuantity` (as the old page); when `menu.failed` the old amber text "Không tải được danh sách bắp nước. Bạn vẫn đặt vé được."; when the list is empty and not failed `Rạp này chưa bán bắp nước.`; `flash` shown and cleared on the first change. `OrderSummary` shows the extras; buttons "Quay lại" (seat step) and "Tiếp tục" (payment step).

- [ ] **Step 5: `PaymentStep.jsx`.** Guest → `<Navigate replace to="/login" state={{ from: stepPath(id, 'seats') }} />`. Shows the review (`OrderSummary` with coupon discount and total from `orderTotals`) and the coupon box copied from the old sidebar (input, "Áp dụng", applied line with "Bỏ mã", error line) driven by `useCoupon(id, seats)`. "Thanh toán" (disabled while submitting or `applying`): `POST /bookings { showtime: id, seats, coupon: coupon.live ? coupon.code : undefined, items: itemsPayload(menu.items, cart) }`; on success `createPayment(booking._id)` then `openGateway`. On a booking error use `bookingFailure(err.response?.status, err.response?.data)`: `coupon` → `coupon.reject(message)`; `food` → `setFlash(message)`, `await loadMenu()`, navigate to the food step; `seats` → `setFlash(message)`, `setSeats(withoutSeats(seats, taken))`, `await reload()`, navigate to the seat step; `stay` → show `message ?? errorMessage(err, 'Không thể đặt vé, vui lòng thử lại')` in the red box. If `createPayment` fails after the booking exists, keep that booking in state: show the red error, "Mã đặt vé" with its code, `Countdown` to `booking.expiresAt` and a `PayButton` for it ("Thử thanh toán lại"); the main button is hidden so no second booking is made. "Quay lại" goes to the food step.

- [ ] **Step 6: Wire up.** In `App.jsx` replace the `Booking` import and route with `<Route path="/booking/:id" element={<BookingFlow />}>` containing `<Route index element={<SeatStep />} />`, `<Route path="food" element={<FoodStep />} />`, `<Route path="payment" element={<PaymentStep />} />`; delete `pages/user/Booking.jsx`. Run `git grep -n "pages/user/Booking'"` — Expected: no match.

- [ ] **Step 7: Static checks.** `npm --prefix client test`, `lint`, `build`, `git diff --check` — Expected: all clean; `git status` shows `BookingSummary.jsx` and `TicketSummary.jsx` unmodified.

- [ ] **Step 8: Walk the flow** (`_test` database, API on 5001, Vite on 5175 as in the browser-check notes, a `_test` customer from the scratchpad seed; two cinemas, one with concessions and one without, a coupon, a showtime in the past is not needed). Expected for each: full path seat → food → payment → mock gateway "giả lập: thanh toán thành công" → result; the held-seat error (book the same seat as another `_test` customer first); a sold-out concession; a wrong coupon; guest and logged-out behaviour; reload on `/food`; the cinema without concessions; browser Back from the gateway; widths 320, 375, 800, 1024, 1280 with `documentElement.scrollWidth - clientWidth` equal to 0 on all three steps. Simulate "payment creation fails" by stopping the API between the booking and the payment call only if practical; otherwise state in the ledger that Review Focus 4 was checked by reading the code path.

- [ ] **Step 9: Commit (user runs).** `feat(booking): split the booking page into seat, food and payment steps`

---

### Task 3: Step bar on the gateway and result pages, README

**Files:**
- Modify: `client/src/pages/user/Pay.jsx`, `client/src/pages/user/PaymentResult.jsx`, `README.md`

**Interfaces:**
- Consumes: `BookingSteps({ current, links })` from Task 2.

- [ ] **Step 1: Add the bar.** In the main render of `Pay.jsx` put `<BookingSteps current={3} />` above the card, and in `PaymentResult.jsx` `<BookingSteps current={4} />`; no links on either (ghế is held or paid). Both pages keep their `max-w-lg` card.

- [ ] **Step 2: README.** Replace the bullet about the booking page with: the booking flow has five steps (phim/rạp/suất, ghế, thức ăn, thanh toán, xác nhận), seats are held only when "Thanh toán" is pressed.

- [ ] **Step 3: Verify.** `npm --prefix client test`, `lint`, `build`, `git diff --check` — Expected: clean. In the browser (mock gateway): `/pay/:id` shows the bar with "Thanh toán" lit and no clickable step; the result page (success and failed) shows "Xác nhận" lit; both fit at 375px with no sideways scroll; "Thử thanh toán lại" and "Đặt lại vé" on a failed result still work.

- [ ] **Step 4: Commit (user runs).** `feat(booking): show the step bar on the gateway and result pages`
