# Mục "Chọn rạp" trên trang mua vé — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm mục "Chọn rạp" (mặc định "Tất cả rạp") giữa "Chọn vị trí" và "Chọn phim" trên `/booking`, để khách chọn rạp trước khi chọn phim.

**Architecture:** Phần chia nhóm thuần trong `client/src/lib/ticketPicker.js` nhận thêm lựa chọn `cinema` và trả thêm danh sách rạp của thành phố; `TicketBooking.jsx` vẽ mục mới và nối vào luồng mở mục tự động. Không sửa server.

**Tech Stack:** React 19, React Router 7, Tailwind 4, `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-02-cinema-step-design.md`

## Global Constraints

- Không sửa server; trang vẫn gọi `GET /api/showtimes` một lần.
- Ưu tiên điện thoại: kiểm tra ở 320/375/800/1024/1280px, không cuộn ngang, nút cao ít nhất 40px (dùng lại hàm `option(on)` trong `TicketBooking.jsx`).
- Thành phố chỉ có một rạp: ẩn mục "Chọn rạp".
- Chú thích trong code chỉ cho logic khó. Commit viết bằng tiếng Anh.
- Trình duyệt chỉ chạy trên database `_test`.

## Review Focus

- `?cinema=` là rạp của thành phố khác hoặc mã lạ: về "Tất cả rạp", trang không lỗi (Task 1 test).
- Đổi thành phố khi đang chọn một rạp: rạp cũ không còn hiệu lực (Task 1 test).
- Thành phố chỉ có một rạp: `cinema` luôn là `null`, mục bị ẩn (Task 1 test; Task 2 kiểm tra trình duyệt).
- Rạp đã chọn mà phim đang chọn không có suất ở rạp đó: phim, ngày, suất bị bỏ chọn (Task 1 test).
- Back từ bước chọn ghế (địa chỉ không có `cinema`) vẫn về đúng suất (Task 2 kiểm tra trình duyệt).

---

### Task 1: Chia nhóm theo rạp trong `ticketPicker`

**Files:**
- Modify: `client/src/lib/ticketPicker.js`
- Test: `client/test/ticketPicker.test.js`

**Interfaces:**
- Consumes: không.
- Produces (Task 2 dùng):
  - `resolve(showtimes, wanted)` trả thêm `cinemaOptions: { _id: string, name: string }[]` (rạp có suất ở thành phố đang chọn, xếp theo tên tiếng Việt) và `cinema: string | null` (mã rạp đang chọn; `null` = tất cả rạp). `cinema` chỉ khác `null` khi `wanted.cinema` nằm trong `cinemaOptions` **và** `cinemaOptions.length > 1`.
  - `movies`, `dates`, `cinemas`, `showtime` chỉ tính trên suất của rạp đang chọn (hoặc cả thành phố khi `cinema` là `null`).
  - `selectionOf(view)` trả thêm `cinema: view.cinema`.
  - `choose(selection, key, value)` nhận khóa `'cinema'`; thứ tự khóa `city, cinema, movie, date, showtime`.

- [ ] **Step 1: Viết test thất bại.** Trong `ticketPicker.test.js` dùng `data` có sẵn (Hà Nội có hai rạp `c1` phim `b`, `c2` phim `a`; Đà Nẵng một rạp `c3`). Thêm các test:
  - `'rạp của thành phố: xếp theo tên, thành phố một rạp vẫn liệt kê nhưng không chọn được'`: `resolve(data, {city:'Hà Nội'}).cinemaOptions` deepEqual `[{_id:'c1',name:'Rạp c1'},{_id:'c2',name:'Rạp c2'}]`; `resolve(data,{city:'Đà Nẵng'}).cinemaOptions` có đúng một phần tử `c3`.
  - `'rạp: mặc định tất cả rạp, rạp lạ hoặc của thành phố khác thì về tất cả rạp'`: `cinema` là `null` khi không truyền; `'c2'` khi `{city:'Hà Nội',cinema:'c2'}`; `null` khi `{city:'Hà Nội',cinema:'c3'}` và khi `{city:'Hà Nội',cinema:'zzz'}`.
  - `'thành phố chỉ có một rạp thì cinema luôn null'`: `resolve(data,{city:'Đà Nẵng',cinema:'c3'}).cinema` là `null`.
  - `'chọn rạp thì phim chỉ gồm phim có suất ở rạp đó'`: `ids(resolve(data,{city:'Hà Nội',cinema:'c1'}).movies)` deepEqual `['b']`; với `cinema:'c2'` là `['a']`; không chọn rạp là `['a','b']`.
  - `'phim không có suất ở rạp đang chọn thì bị bỏ chọn'`: `resolve(data,{city:'Hà Nội',cinema:'c1',movie:'a',showtime:'s3'})` có `movie`, `date`, `showtime` đều `null`.
  - `'suất chỉ hiện rạp đang chọn'`: `resolve(data,{city:'Hà Nội',cinema:'c1',movie:'b'}).cinemas.map(c=>c.cinema._id)` deepEqual `['c1']`.
  - Sửa ba test cũ cho khớp giao diện mới: `choose` (thêm `cinema` vào `cur` và các kết quả mong đợi: đổi `city` xoá `cinema`, đổi `cinema` xoá `movie/date/showtime`, đổi `movie` giữ `cinema`), `selectionOf` (có `cinema: null` khi không chọn rạp; thêm một ca có `cinema:'c1'`), và `'không có suất nào thì mọi thứ rỗng'` (thêm `cinemaOptions: []`, `cinema: null`).

- [ ] **Step 2: Chạy test, xác nhận thất bại.**
  Run: `npm --prefix client test`
  Expected: các test mới và ba test đã sửa FAIL (`cinemaOptions`/`cinema` chưa có); các test cũ còn lại PASS.

- [ ] **Step 3: Cài đặt trong `ticketPicker.js`.** `const KEYS = ['city', 'cinema', 'movie', 'date', 'showtime']`. Trong `resolve`, sau `inCity`: lập `cinemaOptions` từ `inCity` (khử trùng theo `s.room.cinema._id`, chỉ `{_id, name}`, sắp `byVi` theo tên); `cinema = cinemaOptions.length > 1 && cinemaOptions.some(c => c._id === wanted.cinema) ? wanted.cinema : null`; `inScope = cinema ? inCity.filter(s => s.room.cinema._id === cinema) : inCity`; dùng `inScope` thay `inCity` cho phần tính `movieById` và các bước sau. Trả thêm `cinemaOptions`, `cinema`. `selectionOf` thêm `cinema: view.cinema`.

- [ ] **Step 4: Chạy test, xác nhận đạt.**
  Run: `npm --prefix client test`
  Expected: toàn bộ PASS (73 test cũ + test mới), `npm --prefix client run lint` sạch.

- [ ] **Step 5: Commit.**
  ```bash
  git add client/src/lib/ticketPicker.js client/test/ticketPicker.test.js
  git commit -m "feat: filter the ticket picker by cinema" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
  ```

---

### Task 2: Mục "Chọn rạp" trên giao diện

**Files:**
- Modify: `client/src/pages/user/TicketBooking.jsx`
- Modify: `README.md` (dòng "Chọn theo rạp" không đổi; sửa dòng "Luồng mua vé có năm bước…" để nhắc việc chọn rạp trước khi chọn phim)

**Interfaces:**
- Consumes: `resolve`, `selectionOf`, `choose` và các trường `cinemaOptions`, `cinema` từ Task 1.
- Produces: không.

- [ ] **Step 1: Thêm mục "Chọn rạp" vào `TicketBooking.jsx`.** Giữa mục "Chọn vị trí" và "Chọn phim", chỉ vẽ khi `view.cinemaOptions.length > 1`: `<PickerSection title="Chọn rạp" summary={tên rạp đang chọn ?? 'Tất cả rạp'} open={shown === 'cinema'} onToggle={() => toggle('cinema')}>` chứa các nút dùng `option(on)` và `aria-pressed`: một nút "Tất cả rạp" (`pick('cinema', null)`, bật khi `view.cinema === null`) rồi mỗi rạp trong `view.cinemaOptions` (`pick('cinema', c._id)`). Bọc `flex flex-wrap gap-2`, tên rạp `break-words`.

- [ ] **Step 2: Nối luồng mở mục.** `pick` tính `after = resolve(state.showtimes, next)` rồi: `key === 'city'` mở `'cinema'` nếu `after.cinemaOptions.length > 1`, ngược lại `'movie'`; `key === 'cinema'` mở `'movie'`; `key === 'movie'` mở `'showtime'` như cũ. `shown` thêm: `open === 'cinema'` mà `view.cinemaOptions.length < 2` thì dùng `'movie'`. `setParams` giữ cách lọc giá trị rỗng nên "Tất cả rạp" không để lại tham số `cinema`.

- [ ] **Step 3: Cập nhật README.** Sửa bullet "Luồng mua vé có năm bước…" thành: nêu rằng bước đầu chọn vị trí, rạp (khi thành phố có nhiều rạp), phim, suất.

- [ ] **Step 4: Lint, build, test.**
  Run: `npm --prefix client run lint; npm --prefix client run build; npm --prefix client test`
  Expected: lint sạch, build thành công, toàn bộ test PASS.

- [ ] **Step 5: Kiểm tra trình duyệt (database `_test`).** Dùng routine trong bộ nhớ (cổng 5001/5175, seed `_test`, thêm một thành phố có hai rạp và một thành phố một rạp). Kiểm tra ở 320, 375, 800, 1024, 1280px, không cuộn ngang:
  - Thành phố hai rạp: có mục "Chọn rạp" với "Tất cả rạp" được bật; chọn một rạp thì danh sách phim và suất chỉ còn của rạp đó, địa chỉ có `cinema=`; chọn lại "Tất cả rạp" thì tham số biến mất.
  - Thành phố một rạp: không có mục "Chọn rạp"; chọn thành phố mở thẳng "Chọn phim".
  - Đổi thành phố khi đang chọn rạp: rạp, phim, suất bị xoá.
  - Gõ `?city=<thành phố khác>&cinema=<rạp thành phố này>` và `?cinema=zzz`: về "Tất cả rạp", không lỗi.
  - Chọn suất, bấm "Tiếp tục", rồi Back từ bước chọn ghế: về đúng suất.
  Dọn: `preview_stop`, dừng API 5001, `node testdb.js drop`, `git checkout -- .claude/launch.json`, xoá cấu hình Vite tạm, `resize_window` về desktop.

- [ ] **Step 6: Commit.**
  ```bash
  git add client/src/pages/user/TicketBooking.jsx README.md
  git commit -m "feat: add a cinema step to the booking page" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
  ```
