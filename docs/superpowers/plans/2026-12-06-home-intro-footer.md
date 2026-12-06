# Khối giới thiệu trang chủ và footer — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm footer nền navy đậm cho mọi trang khách và khối giới thiệu dưới danh sách phim ở trang chủ, với nội dung tự viết.

**Architecture:** Danh sách liên kết footer nằm trong `lib/footer.js` (có test); `Footer.jsx` vẽ từ danh sách đó; `App.jsx` thêm footer ngoài khu quản trị và khai báo route "Đang phát triển" cho các trang footer chưa có, giống cách menu đang làm. `HomeIntro.jsx` là khối văn bản tĩnh đặt cuối `Home.jsx`.

**Tech Stack:** React 19, React Router 7, Tailwind 4, Vite, `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-06-home-intro-footer-design.md`

## Global Constraints

- Footer: nền `bg-ink`, chữ `text-mist`, tiêu đề cột trắng, rê chuột liên kết `hover:text-white`; logo `client/src/assets/logo-white.png` cao `h-8`, `alt="Denim Cinema"`; nội dung cùng chiều rộng với header (`mx-auto max-w-6xl px-4`).
- Không dùng logo, hình, chữ, mã số thuế hay huy hiệu của trang tham chiếu. Không bịa tên công ty, số điện thoại, email liên hệ hay mạng xã hội.
- GitHub: `https://github.com/NammHoa/movie-reactjs`, `target="_blank"` và `rel="noopener noreferrer"`.
- Dòng cuối footer: "Dự án demo, thanh toán chạy cổng thử nghiệm, không thu tiền thật".
- Footer không hiện ở `/admin/*`. Trang ngắn thì footer sát đáy cửa sổ.
- Liên kết chưa có trang dùng `ComingSoon` (cùng cách `MENU` làm).
- Ưu tiên điện thoại: kiểm tra 320/375/800/1024/1280px, không cuộn ngang.
- Chú thích trong code chỉ cho logic khó. Commit viết bằng tiếng Anh.
- Trình duyệt chỉ chạy trên database `_test`, cổng 5001 và 5175.

## Review Focus

- Footer lọt vào khu quản trị, hoặc bọc `Routes` làm vỡ bố cục khu quản trị (menu bên, thanh trên) (Task 1).
- Trang ngắn (đăng nhập, "Đang phát triển") footer lơ lửng giữa màn hình thay vì sát đáy (Task 1).
- Liên kết footer dẫn tới trang trống hoặc khai báo route trùng với menu (Task 1, có test).
- Tràn ngang ở 320px do cột liên kết, dòng chữ cuối hoặc đường dẫn GitHub dài (Task 1).
- Khối giới thiệu nói điều không đúng với sản phẩm (ví dụ hứa tính năng chưa có) (Task 2).

---

### Task 1: Footer

**Files:**
- Create: `client/src/lib/footer.js`, `client/test/footer.test.js`, `client/src/components/Footer.jsx` (kiểm tra `git ls-files` trước)
- Modify: `client/src/App.jsx`

**Interfaces:**
- Consumes: `MENU` và `TICKET` từ `client/src/lib/menu.js` (`MENU[0].children` là hai tab Phim: `{ label, to }`); `ComingSoon({ title })`.
- Produces: `FOOTER_COLUMNS: Array<{ title: string, links: Array<{ label: string, to: string, comingSoon?: true }> }>` và `footerComingSoon(): Array<{ label, to, comingSoon: true }>` trong `lib/footer.js`; component mặc định `Footer()` không nhận prop.

- [ ] **Step 1: Viết test (RED).** Trong `client/test/footer.test.js` (theo kiểu `node:test` + `assert/strict`, import từ `../src/lib/footer.js` và `../src/lib/menu.js`), các test:
  - `trang footer chưa có là /about, /terms, /privacy, /faq, /feedback`: `footerComingSoon().map((l) => l.to)` bằng đúng năm đường dẫn đó, theo thứ tự cột.
  - `không trùng đường dẫn với menu`: không đường dẫn nào của `footerComingSoon()` nằm trong `MENU.map((m) => m.to)`.
  - `đường dẫn bắt đầu bằng / và không trùng nhau trong cùng danh sách trang chưa có`: mọi `to` của `FOOTER_COLUMNS` bắt đầu bằng `/`; các `to` trong `footerComingSoon()` không trùng nhau.
  - `hai liên kết phim lấy từ cùng nguồn với menu`: cột "Phim và rạp" bắt đầu bằng đúng `MENU[0].children` (so `deepEqual` hai phần tử đầu).
  - `cột Hỗ trợ có Vé của tôi và Tin mới & Ưu đãi trỏ tới trang có thật`: liên kết "Vé của tôi" có `to === '/my-tickets'` và không có `comingSoon`; "Tin mới & Ưu đãi" có `to === '/news'` và không có `comingSoon` (vì `/news` đã khai báo ở menu).

- [ ] **Step 2: Chạy test, thấy lỗi.**
  Run: `npm --prefix client test`
  Expected: `footer.test.js` FAIL vì chưa có `lib/footer.js`; các test cũ vẫn PASS.

- [ ] **Step 3: Viết `lib/footer.js` (GREEN).** Xuất `FOOTER_COLUMNS` đúng bảng trong spec (ba cột "Giới thiệu", "Phim và rạp", "Hỗ trợ"): Giới thiệu = Về Denim Cinema `/about`, Điều khoản sử dụng `/terms`, Chính sách bảo mật `/privacy` (cả ba `comingSoon: true`); Phim và rạp = `...MENU[0].children`, Rạp chiếu phim `/cinemas`, `TICKET` (`label`, `to`); Hỗ trợ = Vé của tôi `/my-tickets`, Tin mới & Ưu đãi `/news`, Câu hỏi thường gặp `/faq` (`comingSoon`), Góp ý `/feedback` (`comingSoon`). `footerComingSoon()` trả các liên kết có `comingSoon`, theo thứ tự cột.
  Run: `npm --prefix client test`
  Expected: toàn bộ PASS (87 cũ cộng 5 mới = 92).

- [ ] **Step 4: Viết `Footer.jsx`.** Export mặc định `Footer()`. Cấu trúc theo spec: `<footer className="bg-ink text-mist">` bên trong `mx-auto max-w-6xl px-4`; hàng trên là lưới `grid grid-cols-2 gap-8 py-10 md:grid-cols-4` với khối thương hiệu `col-span-2 md:col-span-1` (logo trắng bọc `Link to="/"`, dòng "Dự án demo bán vé xem phim") và ba cột từ `FOOTER_COLUMNS` (tiêu đề cột viết hoa, trắng, `text-sm font-bold tracking-wide`; mỗi liên kết là `Link` `text-sm hover:text-white`); hàng dưới có `border-t border-white/15` gồm dòng cuối, "© {new Date().getFullYear()} Denim Cinema" và liên kết GitHub, xếp dọc trên điện thoại (`flex flex-col gap-2 sm:flex-row sm:justify-between`), chữ `text-xs text-mist/80`. Các liên kết có `min-h` đủ để bấm trên điện thoại (hàng `py-1.5`).

- [ ] **Step 5: Nối vào `App.jsx`.** Bọc phần trả về trong `<div className="flex min-h-screen flex-col">`; `Navbar` và `RateLimitToast` giữ chỗ cũ; bọc `<Routes>` trong `<div className="flex-1">`; thêm `{!inAdmin && <Footer />}` sau đó. Khai báo route cho các trang footer chưa có ngay sau các route `MENU.comingSoon`: `footerComingSoon().map((l) => <Route key={l.to} path={l.to} element={<ComingSoon key={l.to} title={l.label} />} />)`.

- [ ] **Step 6: Lint, build, test.**
  Run: `npm --prefix client run lint; npm --prefix client run build; npm --prefix client test`
  Expected: lint sạch, build thành công, 92 test PASS.

- [ ] **Step 7: Commit.**
  ```bash
  git add client/src client/test docs/superpowers/specs/2026-12-06-home-intro-footer-design.md docs/superpowers/plans/2026-12-06-home-intro-footer.md
  git commit -m "feat: add a footer to the customer pages" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
  ```

---

### Task 2: Khối giới thiệu trang chủ và kiểm tra trình duyệt

**Files:**
- Create: `client/src/components/HomeIntro.jsx` (kiểm tra `git ls-files` trước)
- Modify: `client/src/pages/user/Home.jsx`

**Interfaces:**
- Consumes: không (liên kết viết thẳng tới `/movie-talk`, `/movie-talk?tab=coming`, `/cinemas`, `/booking`).
- Produces: component mặc định `HomeIntro()` không nhận prop.

- [ ] **Step 1: Viết `HomeIntro.jsx`.** `<section aria-labelledby="intro-title" className="mt-12">`; `h2` `id="intro-title"` "Giới thiệu Denim Cinema" với lớp `mb-4 border-l-4 border-brand pl-3 text-2xl font-bold`; các đoạn `space-y-3 leading-relaxed text-gray-700`. Nội dung bốn đoạn, tự viết, nói đúng sản phẩm (dự án demo; xem phim đang chiếu và sắp chiếu, chọn rạp, ngày, suất; chọn ghế trên sơ đồ phòng; mua kèm bắp nước và áp mã giảm giá; vé điện tử có mã QR, email xác nhận và nhắc giờ chiếu; hủy và hoàn tiền vé đã thanh toán theo điều kiện ghi trên vé; thanh toán chạy cổng thử nghiệm nên không có tiền thật bị trừ). "Denim Cinema" in đậm (`<strong>`); các cụm "phim đang chiếu", "phim sắp chiếu", "rạp chiếu phim", "mua vé" là `Link` `text-brand hover:underline` tới bốn đường dẫn ở trên.

- [ ] **Step 2: Đặt vào `Home.jsx`.** Thêm `<HomeIntro />` ngay sau `</section>` của `#movie-list`, trong thẻ `div` ngoài cùng.

- [ ] **Step 3: Lint, build, test.**
  Run: `npm --prefix client run lint; npm --prefix client run build; npm --prefix client test`
  Expected: lint sạch, build thành công, 92 test PASS.

- [ ] **Step 4: Kiểm tra trình duyệt (database `_test`).** Dựng như các lần trước (`testdb.js seed`, `banner-seed.js`, `white-seed.js` trong scratchpad; API cổng 5001; Vite cổng 5175 bằng cấu hình tạm). Ở 320, 375, 800, 1024, 1280px, không cuộn ngang, xem: trang chủ (khối giới thiệu rồi footer, liên kết trong đoạn văn mở đúng trang); trang chi tiết phim (footer ở cuối); trang đăng nhập và một trang "Đang phát triển" (footer sát đáy, không lơ lửng); mở từng liên kết footer (Về Denim Cinema, Điều khoản, Chính sách bảo mật, Câu hỏi thường gặp, Góp ý, Phim đang chiếu, Phim sắp chiếu, Rạp chiếu phim, Mua vé, Vé của tôi cần đăng nhập, Tin mới & Ưu đãi) đều ra trang thật hoặc "Đang phát triển"; khu quản trị (đăng nhập admin thử) không có footer và bố cục menu bên vẫn như trước. Logo trắng rõ nét trên nền navy; liên kết GitHub có `target="_blank"`. Dọn môi trường như các lần trước (dừng API 5001 và Vite, `testdb.js drop`, `git checkout -- .claude/launch.json`, xoá cấu hình Vite tạm, `resize_window` về desktop).

- [ ] **Step 5: Commit.**
  ```bash
  git add client/src
  git commit -m "feat: add an intro section to the home page" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
  ```
