# Admin Shell Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Khu quản trị có khung riêng theo bố cục Mazer: menu trái chia nhóm, menu trượt trên điện thoại, tiêu đề trang và thẻ Tổng quan mới.

**Architecture:** Dữ liệu menu (nhóm, icon, quyền) nằm trong thư viện thuần JS để test được. `AdminLayout` dựng khung; `AdminSidebar` là nội dung menu, dùng chung cho menu cố định và menu trượt. `App` ẩn thanh menu trang khách ở các địa chỉ `/admin`.

**Tech Stack:** React 19, React Router 7, Tailwind 4, `node:test`. Không thêm thư viện.

**Spec:** `docs/superpowers/specs/2026-12-01-admin-shell-design.md`

## Global Constraints

- Không thêm thư viện, không dùng Bootstrap, không chép mã, ảnh hay logo của Mazer.
- Không đổi server, nghiệp vụ, nội dung bảng và form.
- Mốc chuyển khung: `lg` (1024px). Menu cố định rộng 260px; nội dung tối đa 1152px (`max-w-6xl`).
- Màu: nền `#f2f5fb`, tiêu đề `#25396f`, mục đang mở dùng `brand`.
- Thứ tự lớp: menu cố định dưới menu trượt (`z-40`), menu trượt dưới cửa sổ nổi sẵn có và thông báo (`z-50`).
- Chữ giao diện tiếng Việt, đúng từng chữ theo spec. Comment code chỉ cho chỗ khó.
- Kiểm trên trình duyệt chỉ dùng database `_test`, ở 375, 800, 1024, 1280px.
- Người dùng tự commit; mỗi task dừng lại để commit. Không push thêm vào PR đã merge.

## Review Focus

1. Tên rạp hoặc họ tên rất dài, không có khoảng trắng: menu và thanh trên không tràn, nút vẫn bấm được (Task 1, trình duyệt).
2. Màn máy tính thấp (1280×600) với 11 mục: menu trái cuộn được tới "Người dùng" và bấm được (Task 1, trình duyệt).
3. Đang mở menu trượt rồi nới màn hình lên từ 1024px: trang cuộn và bấm được bình thường (Task 1, trình duyệt).
4. Rời khu quản trị bằng "Trang khách", ảnh đại diện hoặc "Đăng xuất" trong menu trượt: thanh menu trang khách trở lại, trang không bị khóa cuộn (Task 1, trình duyệt).
5. Form và chi tiết đơn mở trong khung mới: lớp phủ che cả menu trái và thanh trên (Task 1, trình duyệt).

---

### Task 1: Khung và menu

**Files:**
- Create: `client/src/lib/adminIcons.js`, `client/src/pages/admin/AdminIcon.jsx`, `client/src/pages/admin/AdminSidebar.jsx`
- Modify: `client/src/lib/roles.js`, `client/src/pages/admin/AdminLayout.jsx`, `client/src/App.jsx`, `client/src/index.css`
- Test: `client/test/roles.test.js`

**Interfaces:**
- Produces:
  - `ADMIN_ICONS: Record<string, string>` (tên → thuộc tính `d` của một path 24×24) trong `lib/adminIcons.js`; gồm `grid receipt qr refund users film image building calendar cup percent cash ticket check clock menu close external logout`.
  - `adminLinks(role)` giữ như cũ, mỗi mục có thêm `group: string | null` và `icon: string`, theo thứ tự bảng menu trong spec.
  - `adminMenu(role): { title: string | null, links: object[] }[]`, bỏ nhóm trống.
  - `initialOf(name): string`: chữ cái đầu của từ cuối, viết hoa; `'?'` khi không có tên.
  - `<AdminIcon name className />` vẽ path theo `ADMIN_ICONS[name]`, `aria-hidden`.
  - Màu Tailwind `admin-bg`, `admin-ink` khai trong `@theme` của `index.css`.

- [ ] **Step 1: Viết test** trong `client/test/roles.test.js` (import thêm `adminMenu`, `initialOf`, `ADMIN_ICONS`):

```js
const outline = (role) => adminMenu(role).map((g) => [g.title, g.links.map((l) => l.label)])

test('menu trụ sở chia nhóm đúng thứ tự', () => {
  assert.deepEqual(outline('admin'), [
    [null, ['Tổng quan']],
    ['Bán vé', ['Đơn đặt vé', 'Soát vé', 'Hoàn tiền']],
    ['Phim và lịch chiếu', ['Quản lý phim', 'Suất chiếu', 'Banner']],
    ['Rạp và bán hàng', ['Rạp & phòng chiếu', 'Bắp nước', 'Mã giảm giá']],
    ['Hệ thống', ['Người dùng']],
  ])
})

test('menu quản lý rạp bỏ nhóm trống, khách không có menu', () => {
  assert.deepEqual(outline('manager'), [
    [null, ['Tổng quan']],
    ['Bán vé', ['Đơn đặt vé', 'Soát vé']],
    ['Phim và lịch chiếu', ['Suất chiếu']],
    ['Rạp và bán hàng', ['Bắp nước']],
  ])
  assert.deepEqual(adminMenu('user'), [])
})

test('mục nào cũng có icon đã vẽ', () => {
  for (const link of adminLinks('admin')) assert.ok(ADMIN_ICONS[link.icon], link.label)
})

test('chữ cái đại diện lấy từ tên gọi', () => {
  assert.deepEqual(
    ['Hoa Nam', '  đỗ văn ân ', 'Quản lý A', 'đ', '   ', undefined].map(initialOf),
    ['N', 'Â', 'A', 'Đ', '?', '?'],
  )
  assert.equal(initialOf('Ân'.normalize('NFD')), 'Â'.normalize('NFC'))
})
```

Hai test cũ giữ nguyên (5 mục của quản lý rạp theo đúng thứ tự, trụ sở 11 mục).

- [ ] **Step 2: Chạy** `npm --prefix client test`. Expected: FAIL vì chưa có `adminIcons.js` và `adminMenu`.
- [ ] **Step 3:** Viết `lib/adminIcons.js` (icon nét, tự vẽ) và sửa `lib/roles.js` theo Interfaces.
- [ ] **Step 4: Chạy** `npm --prefix client test`. Expected: PASS, không test nào fail.
- [ ] **Step 5:** `AdminSidebar({ user, onNavigate })`: tên "DENIM CINEMA" (link `/admin`), dòng "Quản trị trụ sở" hoặc "Quản lý rạp" kèm tên rạp (`break-words`), rồi `adminMenu(user.role)` trong `<nav aria-label="Quản trị">`. Mỗi mục là `NavLink` cao tối thiểu 44px, icon và chữ; đang mở: `bg-brand text-white`. `onNavigate` gọi khi bấm mục.
- [ ] **Step 6:** `AdminLayout`:
  - Nền `min-h-screen bg-admin-bg`. Từ `lg`: `aside` dính trái (`fixed inset-y-0 w-[260px] overflow-y-auto`), phần phải chừa `pl-[260px]`; `main` rộng tối đa `max-w-6xl`, đệm 16px (điện thoại) và 24px.
  - Thanh trên: dưới `lg` có nút "Mở menu" 44×44, tên "DENIM CINEMA", ảnh đại diện; từ `lg` có "Trang khách" (`/`), "Đăng xuất" (`logout()` từ `useAuth`), ảnh đại diện. Ảnh đại diện là link `/profile`, hiện `initialOf(user.name)`, `aria-label="Hồ sơ của tôi"`, `title` là họ tên.
  - Menu trượt dưới `lg`: lớp nền tối và bảng rộng `w-[280px] max-w-[85vw]`, `role="dialog" aria-modal="true" aria-label="Menu quản trị"`, nút "Đóng menu", `AdminSidebar`, rồi "Trang khách" và "Đăng xuất" ở cuối. Hành vi đóng, khóa cuộn, `inert` cho phần trang phía sau và tiêu điểm theo spec mục 4; cách theo dõi đổi trang và mốc `(min-width: 64rem)` làm như `components/MobileMenu.jsx`.
- [ ] **Step 7:** `App.jsx`: không render `<Navbar />` khi `useMatch('/admin/*')` khớp.
- [ ] **Step 8:** Chạy `npm --prefix client test`, `npm --prefix client run lint`, `npm --prefix client run build`. Expected: test PASS, lint không cảnh báo, build xong.
- [ ] **Step 9: Kiểm trên trình duyệt** (database `_test`): trụ sở mở đủ 11 trang ở 1280 và 375px, chi nhánh mở 5 trang; ở mỗi trang `document.documentElement.scrollWidth - window.innerWidth` bằng 0. Thêm 800 và 1024px cho Tổng quan, Đơn đặt vé, Người dùng. Làm đủ 5 mục Review Focus. Trang khách (trang chủ) vẫn có thanh menu cũ.
- [ ] **Step 10: Commit** (người dùng): `feat(ui): sidebar layout for the admin area`

---

### Task 2: Tiêu đề trang, thẻ Tổng quan, README

**Files:**
- Modify: `client/src/pages/admin/ui.jsx` (`PageHeader`), `client/src/pages/admin/Dashboard.jsx` (`StatCard`), `README.md`

**Interfaces:**
- Consumes: `<AdminIcon name />`, tên icon `cash ticket check clock`, màu `admin-ink` (Task 1).
- Produces: `PageHeader({ title, action })` giữ nguyên chữ ký; `StatCard({ icon, tone, label, value, hint })`.

Task này chỉ đổi hình thức, không có logic mới nên không thêm test; kiểm bằng trình duyệt.

- [ ] **Step 1:** `PageHeader`: bỏ viền trái đỏ; `h1` cỡ `text-2xl font-bold text-admin-ink`; `action` vẫn nằm bên phải và xuống dòng khi hẹp.
- [ ] **Step 2:** `StatCard`: thẻ `rounded-xl bg-white shadow-sm`, ô icon 40×40 bo góc, chữ nhãn xám, số màu `admin-ink`. Bốn tone: Doanh thu `bg-red-50 text-brand` + `cash`; Vé đã bán `bg-blue-50 text-blue-700` + `ticket`; Đơn đã thanh toán `bg-emerald-50 text-emerald-700` + `check`; Chờ thanh toán `bg-amber-50 text-amber-700` + `clock`. Dòng `hint` giữ nguyên chữ.
- [ ] **Step 3:** README: ở phần tính năng quản trị thêm một dòng về khung mới (menu trái chia nhóm, menu trượt trên điện thoại).
- [ ] **Step 4:** Chạy `npm --prefix client test`, `npm --prefix client run lint`, `npm --prefix client run build`. Expected: test PASS, lint không cảnh báo, build xong.
- [ ] **Step 5: Kiểm trên trình duyệt:** Tổng quan ở 375, 800, 1024, 1280px, với doanh thu hàng trăm triệu và dòng "gồm bắp nước"; không thẻ nào tràn. Lướt qua tiêu đề của các trang quản trị còn lại ở 375px.
- [ ] **Step 6: Commit** (người dùng): `feat(ui): refresh admin page headers and dashboard cards`
