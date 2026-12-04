# Giao diện nền trắng, nút chính màu cam — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bỏ các khối navy đặc ở trang khách, chuyển sang nền trắng với navy làm chữ và viền, và đổi nút chính sang màu cam.

**Architecture:** Thêm hai biến Tailwind `cta` và `cta-dark` trong `index.css`, rồi sửa chuỗi lớp Tailwind ở từng component: nút chính sang cam, mục đang chọn sang viền navy nền nhạt, khối tiêu đề tối sang nền sáng. Không có logic mới.

**Tech Stack:** React 19, Tailwind 4 (`@theme`), Vite.

**Spec:** `docs/superpowers/specs/2026-12-04-white-theme-design.md`

## Global Constraints

- Màu: `cta` `#F97316`, `cta-dark` `#EA580C`; chữ trên nút cam là `text-ink` (`#0B1640`), không dùng chữ trắng. Đã có sẵn: `brand` `#0F215F`, `ink` `#0B1640`, `mist` `#C9D3F5`, `mist-soft` `#E4E9F8`, `tint` `#F2F5FB`.
- Mỗi màn hình một nút chính màu cam.
- Giữ nguyên: khu quản trị (`pages/admin/*`), ghế đang chọn trong `SeatStep`, `RateLimitToast`, dải 5px `border-t-ink` của header, nút bật tắt ở `Profile`, màu đỏ và vàng của lỗi và cảnh báo, server, email, `favicon.svg`.
- Nút bị khóa giữ nền xám (`disabled:bg-gray-200 disabled:text-gray-500`).
- Ưu tiên điện thoại: kiểm tra 320/375/800/1024/1280px, không cuộn ngang.
- Chú thích trong code chỉ cho logic khó. Commit viết bằng tiếng Anh.
- Trình duyệt chỉ chạy trên database `_test`, cổng 5001 và 5175 (cổng 5000 là server thật của người dùng).

## Review Focus

- Chữ trắng còn sót trên nền cam, hoặc nền navy đặc còn sót ở nút chính và khối tiêu đề của trang khách: quét `text-white` đi kèm `bg-cta`, và `bg-brand`, `bg-ink` ngoài danh sách giữ nguyên (Task 1, 3).
- Trang có hai nút cam cùng lúc: trang chi tiết phim ("Đặt vé" và "Gửi đánh giá"), trang `/booking`, trang kết quả thanh toán (Task 1).
- Mục đang chọn khó phân biệt với mục chưa chọn khi chỉ còn viền và nền nhạt, nhất là thẻ ngày và tab ở 320px (Task 2).
- Thanh "BOX OFFICE": thanh dọc bên trái phải màu `brand` chứ không xám; tiêu đề căn trái không bị dính viền (Task 3).
- Đầu vé điện tử và đầu trang thanh toán sau khi đổi nền sáng: chữ đọc được, ảnh poster không dính vào nền, trang thanh toán vẫn có nhãn Sandbox rõ (Task 3).

---

### Task 1: Biến màu cam và nút chính

**Files:**
- Modify: `client/src/index.css`
- Modify: `client/src/components/TicketButton.jsx`, `BoxOffice.jsx`, `MovieInfo.jsx`, `StepButtons.jsx`, `TicketSummary.jsx`, `PayButton.jsx`, `AuthUI.jsx`, `MobileMenu.jsx`, `MovieReviews.jsx`
- Modify: `client/src/pages/user/PaymentResult.jsx`, `ComingSoon.jsx`, `MyTickets.jsx`

**Interfaces:**
- Consumes: không.
- Produces (Task 2, 3 dùng): lớp Tailwind `bg-cta`, `hover:bg-cta-dark`.

- [ ] **Step 1: Thêm biến.** Trong `@theme` của `index.css` thêm `--color-cta: #f97316;` và `--color-cta-dark: #ea580c;`.

- [ ] **Step 2: Nút chính sang cam.** Ở mỗi nút dưới đây thay `bg-brand` (hoặc `bg-ink`) bằng `bg-cta`, `text-white` (hoặc `text-mist`) bằng `text-ink`, `hover:bg-brand-dark` (hoặc `hover:bg-black`) bằng `hover:bg-cta-dark`; giữ nguyên mọi lớp còn lại, kể cả `disabled:`:
  - `TicketButton.jsx` (nút "Mua vé" trên header, chuỗi `className` trong `Link`)
  - `BoxOffice.jsx` ("Mua vé ngay")
  - `MovieInfo.jsx` ("Đặt vé", đang `bg-ink ... text-mist ... hover:bg-black`)
  - `StepButtons.jsx` và `TicketSummary.jsx` ("Tiếp tục")
  - `PayButton.jsx` (nút thanh toán)
  - `AuthUI.jsx` (`PrimaryButton`, nhánh không bị khóa, đang `bg-ink text-mist hover:bg-black`)
  - `PaymentResult.jsx` (link "Xem vé điện tử (mã QR)")
  - `ComingSoon.jsx` (link "Mua vé")

- [ ] **Step 3: Nút phụ viền navy.** Thay nền navy đặc bằng `border border-brand text-brand hover:bg-tint` (bỏ `bg-brand`, `text-white`, `hover:bg-brand-dark`) ở:
  - `MobileMenu.jsx`, hằng `loginBtn` ("Đăng nhập")
  - `MyTickets.jsx` (link "Xem vé điện tử" nhỏ)
  - `MovieReviews.jsx` (nút gửi đánh giá, dòng có `disabled={saving}`)

- [ ] **Step 4: Quét.**
  Run: `Grep` trong `client/src` (không tính `pages/admin`) tìm `bg-cta[^"'`]*text-white|text-white[^"'`]*bg-cta`.
  Expected: không có kết quả.
  Run: `Grep` tìm `bg-brand|bg-ink` ngoài `pages/admin`.
  Expected: chỉ còn `Navbar.jsx` (avatar tròn), `SeatStep.jsx`, `Profile.jsx`, `BannerSlider.jsx`, `RateLimitToast.jsx`, `DayStrip.jsx`, `TicketBooking.jsx`, `MovieTalk.jsx`, `TrailerHero.jsx`, `HotBanner.jsx`, `BoxOffice.jsx` (thanh tiêu đề), `Ticket.jsx`, `Pay.jsx`; các chỗ này thuộc Task 2, 3 hoặc phần giữ nguyên.

- [ ] **Step 5: Lint, build, test, tương phản.**
  Run: `npm --prefix client run lint; npm --prefix client run build; npm --prefix client test`
  Expected: lint sạch, build thành công, 87 test PASS.
  Tính tương phản `ink` trên `cta` và `cta-dark` bằng script trong scratchpad. Expected: 6.2 và 4.9 (đều từ 4.5 trở lên).

- [ ] **Step 6: Commit.**
  ```bash
  git add client/src docs/superpowers/specs/2026-12-04-white-theme-design.md docs/superpowers/plans/2026-12-04-white-theme.md
  git commit -m "feat: use orange for primary buttons" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
  ```

---

### Task 2: Mục đang chọn

**Files:**
- Modify: `client/src/components/DayStrip.jsx`
- Modify: `client/src/pages/user/TicketBooking.jsx` (hàm `option`)
- Modify: `client/src/pages/user/MovieTalk.jsx` (tab)

**Interfaces:**
- Consumes: không.
- Produces: không.

- [ ] **Step 1: Thẻ ngày và ô chọn.** Trong `DayStrip.jsx` và hàm `option(on)` của `TicketBooking.jsx`, nhánh đang chọn đổi từ `border-brand bg-brand text-white` thành `border-brand bg-tint text-brand ring-1 ring-brand` (viền thực tế dày 2px mà không làm xê dịch bố cục). Nhánh chưa chọn giữ nguyên.

- [ ] **Step 2: Tab Phim.** Trong `MovieTalk.jsx`, tab đang chọn đổi từ `bg-ink font-bold text-mist` thành `bg-tint font-bold text-brand ring-2 ring-inset ring-brand`; tab chưa chọn đổi từ `bg-mist-soft font-semibold text-gray-600 hover:bg-mist` thành `bg-white font-semibold text-gray-600 hover:bg-tint`.

- [ ] **Step 3: Lint, build, test.**
  Run: `npm --prefix client run lint; npm --prefix client run build; npm --prefix client test`
  Expected: lint sạch, build thành công, 87 test PASS.

- [ ] **Step 4: Commit.**
  ```bash
  git add client/src
  git commit -m "feat: show selected options with a navy outline" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
  ```

---

### Task 3: Khối tối sang sáng và kiểm tra trình duyệt

**Files:**
- Modify: `client/src/components/BoxOffice.jsx` (thanh tiêu đề), `TrailerHero.jsx`, `HotBanner.jsx`
- Modify: `client/src/pages/user/Ticket.jsx` (đầu vé), `Pay.jsx` (đầu trang)

**Interfaces:**
- Consumes: không.
- Produces: không.

- [ ] **Step 1: Thanh BOX OFFICE.** Thẻ `h2` đổi từ `bg-ink px-4 py-3 text-center text-lg font-extrabold tracking-widest text-mist` thành `border-b border-gray-100 border-l-4 border-l-brand px-4 py-3 text-lg font-extrabold tracking-widest text-brand` (căn trái, thanh dọc `brand`).

- [ ] **Step 2: Dải quanh trailer và banner.** Trong `TrailerHero.jsx` và `HotBanner.jsx`, `bg-ink` ở khối bao ngoài (`bg-ink sm:px-4 sm:py-8` và `bg-ink sm:px-4 sm:py-4`) đổi thành `bg-tint`. Khung video và khung banner bên trong vẫn `bg-black`.

- [ ] **Step 3: Đầu vé điện tử và đầu trang thanh toán.**
  - `Ticket.jsx`: khối đầu `bg-ink p-5 text-white` đổi thành `border-b border-mist-soft bg-tint p-5 text-ink`; nhãn "Vé điện tử" `text-mist` đổi thành `text-brand`; dòng rạp `text-gray-300` đổi thành `text-gray-600`.
  - `Pay.jsx`: khối đầu `bg-ink px-6 py-4 text-white` đổi thành `border-b border-mist-soft bg-tint px-6 py-4 text-brand`.

- [ ] **Step 4: Lint, build, test.**
  Run: `npm --prefix client run lint; npm --prefix client run build; npm --prefix client test`
  Expected: lint sạch, build thành công, 87 test PASS.

- [ ] **Step 5: Kiểm tra trình duyệt (database `_test`).** Dựng như các lần trước: seed `_test` (`testdb.js seed`, các seed trong scratchpad gồm phim nhiều ngày, phim có trailer, đơn đặt vé và vé đã thanh toán), API cổng 5001, Vite cổng 5175 bằng cấu hình tạm. Ở 320, 375, 800, 1024, 1280px, không cuộn ngang, xem: trang chủ; chi tiết phim có trailer (dải quanh khung video sáng, chỉ một nút cam "Đặt vé"); `/booking` (thẻ ngày và ô đang chọn có viền navy rõ, nút "Tiếp tục" cam); đăng nhập (nút cam); Phim (`/movie-talk`, tab đang chọn); vé của tôi; trang thanh toán và vé điện tử của đơn có sẵn. Kiểm tra thanh dọc của BOX OFFICE màu navy. Dọn môi trường như các lần trước (dừng API 5001 và Vite, `testdb.js drop`, `git checkout -- .claude/launch.json`, xoá cấu hình Vite tạm, `resize_window` về desktop).

- [ ] **Step 6: Commit.**
  ```bash
  git add client/src
  git commit -m "feat: replace dark navy blocks with light surfaces" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
  ```
