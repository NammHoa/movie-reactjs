# Tông màu navy và logo mới — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đổi tông màu cả site từ đỏ, đen, vàng kem sang xanh navy (bản B) và dùng logo "DenimCine" của chủ dự án trên header.

**Architecture:** Màu chính nằm trong hai biến Tailwind của `index.css`, đổi hai biến là 124 chỗ dùng `brand` đổi theo; thêm bốn biến mới (`ink`, `mist`, `mist-soft`, `tint`) rồi thay các màu hex viết thẳng trong code. Logo là ảnh PNG nền trong suốt, tạo từ ảnh gốc bằng script ngoài repo.

**Tech Stack:** React 19, Tailwind 4 (`@theme`), Vite, Windows PowerShell (WIC) để xử lý ảnh.

**Spec:** `docs/superpowers/specs/2026-12-03-navy-theme-design.md`

## Global Constraints

- Không sửa server (email vé, nhắc giờ, hoàn tiền giữ nguyên) và không đổi `favicon.svg`.
- Màu: `brand` `#0F215F`, `brand-dark` `#0A1744`, `ink` `#0B1640`, `mist` `#C9D3F5`, `mist-soft` `#E4E9F8`, `tint` `#F2F5FB`.
- Màu đỏ chỉ còn cho lỗi, thất bại, hủy và nút "Đăng xuất" (`red-600`).
- Ưu tiên điện thoại: kiểm tra ở 320/375/800/1024/1280px, không cuộn ngang.
- Chú thích trong code chỉ cho logic khó. Commit viết bằng tiếng Anh.
- Trình duyệt chỉ chạy trên database `_test`.
- Script xử lý ảnh nằm trong thư mục scratchpad, không commit.

## Review Focus

- Còn sót màu cũ ở chỗ nào đó (không phải chỗ liệt kê): quét mã nguồn tìm các mã hex cũ và cả `red`/`amber` dùng như màu chủ đạo (Task 1).
- Chữ trên nền tối/nhạt mới không đọc được: tính độ tương phản các cặp màu và xem các trang có thanh `ink` (Box Office, trailer, vé điện tử, trang thanh toán) (Task 1).
- Nút "Đăng xuất" mất tín hiệu cảnh báo vì `brand` thành xanh: kiểm tra cả bốn chỗ (Navbar, MobileMenu, hai nút trong `AdminLayout`) (Task 1).
- Logo còn viền xám hoặc răng cưa quanh chữ, còn sót dấu ® hoặc dấu sao (Task 2).
- Logo quá to hoặc làm header cao hơn, làm trang cuộn ngang ở 320px (Task 2).

---

### Task 1: Bảng màu navy

**Files:**
- Modify: `client/src/index.css`
- Modify: `client/src/components/AuthUI.jsx`, `BannerSlider.jsx`, `BoxOffice.jsx`, `HotBanner.jsx`, `MobileMenu.jsx`, `MovieInfo.jsx`, `Navbar.jsx`, `PosterTile.jsx`, `RateLimitToast.jsx`, `TrailerHero.jsx`
- Modify: `client/src/pages/user/ComingSoon.jsx`, `MovieDetail.jsx`, `MovieTalk.jsx`, `Pay.jsx`, `Ticket.jsx`
- Modify: `client/src/pages/admin/Checkin.jsx`, `AdminLayout.jsx`

**Interfaces:**
- Consumes: không.
- Produces (Task 2 dùng): lớp Tailwind `bg-ink`, `text-mist`, `bg-mist-soft`... và `brand` đã là navy.

- [ ] **Step 1: Đổi biến trong `index.css`.** Trong `@theme`: `--color-brand: #0f215f`, `--color-brand-dark: #0a1744`; thêm `--color-ink: #0b1640`, `--color-mist: #c9d3f5`, `--color-mist-soft: #e4e9f8`, `--color-tint: #f2f5fb`. Giữ `admin-bg`, `admin-ink`.

- [ ] **Step 2: Thay màu viết thẳng.** Bảng thay (mã hex nằm trong lớp dạng `bg-[#…]`, `text-[#…]`, `border-[#…]`, `outline-[#…]`, `hover:…-[#…]`, `border-t-[#…]`, `peer-…`):
  - `#231f20` → `ink` (`bg-ink`, `text-ink`, `border-t-ink`, `hover:text-ink`)
  - `#e3d9a5` → `mist` (`text-mist`, `hover:text-mist`, `hover:bg-mist`, `focus-visible:outline-mist`)
  - `#ddd3b5` → `mist-soft` (`bg-mist-soft`, `border-mist-soft`)
  - `#efe9da` → `mist-soft`; `#e5dcc4` → `mist` (chỉ `hover:bg-mist` ở tab `MovieTalk`)
  - `#c9bd8a` → `mist/60` (`border-mist/60`, `PosterTile`)
  - `#f8f5ea` → `tint` (`bg-tint`, nền trang đăng nhập)
  - `#6b6249` → `gray-600` (`text-gray-600`); `#a8975a` → `gray-400` (`border-gray-400`)
  Không đổi: `#16a34a`, `#9ca3af` (nét SVG dấu tích), `hover:bg-black`, và các màu của khu quản trị.

- [ ] **Step 3: Nút "Đăng xuất" giữ màu cảnh báo.** Đổi `text-brand` thành `text-red-600` ở bốn chỗ: nút trong `Navbar.jsx` (khoảng dòng 72), `MobileMenu.jsx` (khoảng dòng 92) và nút trong menu bên của `AdminLayout.jsx` (khoảng dòng 129). Nút "Đăng xuất" thứ hai của `AdminLayout.jsx` dùng lớp `topLink` (khoảng dòng 90): đọc lớp đó và chỉ đổi nếu nó cũng dùng `brand`.

- [ ] **Step 4: Quét còn sót.**
  Run: `Grep` (hoặc `rg`) trong `client/src` tìm `231f20|e3d9a5|ddd3b5|c9bd8a|f8f5ea|efe9da|e5dcc4|6b6249|a8975a|d71920|b3141a`.
  Expected: không còn kết quả. Đồng thời tìm các lớp màu cảnh báo dùng làm màu chủ đạo không nằm trong bảng và ghi lại nếu có.

- [ ] **Step 5: Lint, build, test và độ tương phản.**
  Run: `npm --prefix client run lint; npm --prefix client run build; npm --prefix client test`
  Expected: lint sạch, build thành công, 87 test PASS.
  Chạy thêm script tính độ tương phản (scratchpad) cho các cặp: trắng/`brand`, trắng/`brand-dark`, `mist`/`ink`, `ink`/`mist-soft`, `brand`/trắng, `brand`/`tint`, `gray-600`/`mist-soft`.
  Expected: mọi cặp từ 4.5:1 trở lên.

- [ ] **Step 6: Commit.**
  ```bash
  git add client/src
  git commit -m "feat: switch the site palette to navy" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
  ```
  (Spec và plan commit cùng Task 1 nếu chưa commit: thêm `docs/superpowers/specs/2026-12-03-navy-theme-design.md` và `docs/superpowers/plans/2026-12-03-navy-theme.md` vào `git add`.)

---

### Task 2: Logo trên header

**Files:**
- Create: `client/src/assets/logo-navy.png`, `client/src/assets/logo-white.png` (kiểm tra `git ls-files` trước)
- Modify: `client/src/components/Navbar.jsx` (khối logo, khoảng dòng 26–29)

**Interfaces:**
- Consumes: biến màu Task 1 (không bắt buộc cho ảnh).
- Produces: hai ảnh PNG nền trong suốt; `logo-white.png` dùng cho footer ở PR sau.

- [ ] **Step 1: Tạo hai ảnh bằng script PowerShell (scratchpad).** Ảnh gốc: `C:\Users\NamDam\AppData\Local\Temp\claude\7c40717988dfcb6b\fb2ac9dd-3b03-47d1-b5ed-1847f356da03\images\98.webp` (1376×768, nền `#E3E3E3`, chữ navy `#0F215F`). Giải mã bằng `System.Windows.Media.Imaging` (WIC, `BitmapDecoder`), đổi sang `Bgra32`, rồi với mỗi điểm ảnh tính `alpha = clamp((nền − độ sáng điểm) / (nền − độ sáng navy), 0, 1)` và ghi điểm mới có màu cố định (navy `#0F215F` cho bản navy, `#FFFFFF` cho bản trắng) cùng `alpha` đó. Trước khi cắt: xoá (alpha = 0) vùng dấu ® (góc trên phải sau chữ "e", khoảng x ≥ 1316, y từ 330 đến 370) và vùng dấu sao (khoảng x ≥ 1220, y ≥ 620). Cắt sát chữ bằng hộp bao của các điểm có `alpha` lớn hơn 0.1, chừa lề 4px. Ghi bằng `PngBitmapEncoder`. Điều chỉnh toạ độ sau khi nhìn ảnh kết quả nếu còn sót.

- [ ] **Step 2: Xem ảnh kết quả.** Dùng `Read` mở cả hai PNG. Expected: chữ "DenimCine" rõ nét, không viền xám, không dấu ®, không dấu sao; bản trắng hiện trắng trên nền kiểm tra tối (đặt thử lên nền `ink` bằng trình duyệt hoặc xem alpha). Ghi kích thước (rộng × cao) và dung lượng; mỗi file nên dưới 60 KB.

- [ ] **Step 3: Copy vào repo và dùng trên header.** Đặt hai PNG vào `client/src/assets/`. Trong `Navbar.jsx`, `import logoNavy from '../assets/logo-navy.png'`; thay nội dung của `Link` logo (hai `span` chữ) bằng `<img src={logoNavy} alt="Denim Cinema" className="h-6 w-auto lg:h-7" />`, bỏ các lớp chữ trên `Link` (`flex-col`, `text-lg`, `font-extrabold`, `uppercase`, `leading-none`, `tracking-tight`, `text-brand`, `xl:text-xl`) và bỏ `aria-label` (đã có `alt`, giữ cả hai thì đọc hai lần). Giữ `shrink-0` và `py-1`.

- [ ] **Step 4: Lint, build, test.**
  Run: `npm --prefix client run lint; npm --prefix client run build; npm --prefix client test`
  Expected: lint sạch, build thành công (ảnh được đóng gói), 87 test PASS.

- [ ] **Step 5: Kiểm tra trình duyệt (database `_test`).** Dùng routine trong bộ nhớ (cổng 5001/5175, seed cơ bản cộng seed trang mua vé có sẵn). Kiểm tra ở 320, 375, 800, 1024, 1280px, trang không cuộn ngang:
  - Header: logo navy rõ nét, cao 24px (điện thoại) và 28px (từ `lg`), không làm header cao hơn, vẫn bấm về `/`.
  - Các trang: trang chủ, chi tiết phim, `/booking`, đăng nhập, vé điện tử (đăng nhập bằng tài khoản `_test`), trang thanh toán giả lập và khu quản trị: màu navy, không còn đỏ, đen hay vàng kem; thanh `ink` có chữ `mist` đọc được; nút "Đăng xuất" vẫn đỏ ở header, menu điện thoại và khu quản trị; thông báo lỗi vẫn đỏ.
  - Chụp ảnh trang chủ ở 375px và 1280px để xem tổng thể.
  Dọn: `preview_stop`, dừng API 5001, `node testdb.js drop`, `git checkout -- .claude/launch.json`, xoá cấu hình Vite tạm, `resize_window` về desktop.

- [ ] **Step 6: Commit.**
  ```bash
  git add client/src/assets/logo-navy.png client/src/assets/logo-white.png client/src/components/Navbar.jsx
  git commit -m "feat: use the DenimCine logo on the header" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
  ```
