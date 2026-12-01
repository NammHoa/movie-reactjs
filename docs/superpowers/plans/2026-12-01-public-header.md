# One-row Public Header Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the two-row public header with a one-row header (ticket-shaped "Mua vé" button, "Phim" and account dropdowns, no "Đăng ký" link).

**Architecture:** Menu data and "which item is active" stay as pure functions in `client/src/lib/`. One shared `HeaderDropdown` disclosure component serves both "Phim" and the account menu; `Navbar.jsx` lays out the desktop row and `MobileMenu.jsx` keeps the below-`lg` drawer.

**Tech Stack:** React 19, React Router 7, Tailwind 4, `node:test`. No new libraries. No server changes.

**Spec:** `docs/superpowers/specs/2026-12-01-public-header-design.md`

## Global Constraints

- Branch `feature/public-header`, one PR, one commit per task. The user commits, pushes and merges; stop after each task.
- Layout only is borrowed from the reference: no third-party logo, image, brand name or content. Brand colour stays `brand`; dark strip is `#231f20`.
- Single row from `lg` (1024px); below `lg` the burger menu stays. No page may scroll sideways at 320, 375, 800, 1024 or 1280px.
- Routes do not change: `/movie-talk` and `/register` stay.
- Admin pages do not render this header and must not change.
- UI text is Vietnamese, exactly as written here. Comments only for complex logic. `oxlint` stays clean.
- Browser checks use only the `_test` database.

## Review Focus

1. Signed-in staff with a very long one-word name at 1024px: the header stays one row, the name is cut with an ellipsis, no sideways scroll. (Task 2, Step 7)
2. Dropdown closing: outside click, Escape (focus returns to its button), Tab out, choosing an item, and choosing the page already open all close it; two are never open together. (Task 2, Step 7)
3. Clicking a dropdown item must navigate even in browsers that do not focus a button or link on click: losing focus to "nothing" must not close the panel. (Task 2, Step 4)
4. At 320 and 375px the logo, ticket button and burger fit one row, and the open drawer ends at the bottom of the screen with its last button visible. (Task 2, Step 7)
5. "Mua vé" pressed while the mobile menu is open, or again while already on the home page, closes the menu and scrolls to the movie list. (Task 2, Step 7)

---

### Task 1: Rename "Movie Talk" to "Phim" and keep only "Đăng nhập"

**Files:**
- Modify: `client/src/lib/menu.js`, `client/src/pages/user/MovieTalk.jsx` (sr-only `<h1>`), `client/src/components/Navbar.jsx`, `client/src/components/MobileMenu.jsx`, `README.md`
- Modify (comments naming the old title): `client/src/components/HotBanner.jsx`, `client/src/components/TalkCard.jsx`, `client/src/lib/movieTalk.js`
- Test: `client/test/menu.test.js`

**Interfaces:**
- Produces: `MENU` entry `{ label: 'Phim', to: '/movie-talk' }`.

- [ ] **Step 1: Change the test.** In `đủ 7 mục đúng thứ tự`, replace `['Movie Talk', '/movie-talk']` with `['Phim', '/movie-talk']`.

- [ ] **Step 2: Run it.** `npm --prefix client test` — Expected: FAIL on that test only (`'Movie Talk'` vs `'Phim'`).

- [ ] **Step 3: Rename.** `menu.js` label and the `<h1>` become `Phim`; the three comments say "trang Phim".

- [ ] **Step 4: Remove "Đăng ký".** `Navbar.jsx`: delete the `/register` link. `MobileMenu.jsx`: the signed-out block keeps one full-width link `Đăng nhập` to `/login`, styled as the solid brand button (`bg-brand text-white`).

- [ ] **Step 5: README.** The "Movie Talk:" bullet starts with `Trang Phim:`.

- [ ] **Step 6: Verify.** `npm --prefix client test`, `npm --prefix client run lint`, `npm --prefix client run build` — Expected: all tests pass, lint and build clean. `grep -rn "Đăng ký" client/src/components` — Expected: no match.

- [ ] **Step 7: Commit (user runs).** `feat(ui): rename Movie Talk to Phim and keep a single sign-in link`

---

### Task 2: One-row header with ticket button and dropdowns

**Files:**
- Modify: `client/src/lib/menu.js`, `client/src/lib/roles.js`, `client/src/components/Navbar.jsx`, `client/src/components/MobileMenu.jsx`, `README.md`
- Create: `client/src/components/Icon.jsx`, `client/src/components/TicketButton.jsx`, `client/src/components/HeaderDropdown.jsx`
- Test: `client/test/menu.test.js`, `client/test/roles.test.js`

**Interfaces:**
- Consumes: `TALK_TABS`, `statusFromSearch(search)` from `lib/movieTalk.js`; `initialOf(name)`, `isStaff(user)` from `lib/roles.js`.
- Produces:
  - `menu.js`: `TICKET = { label: 'Mua vé', to: '/#movie-list' }`; `MENU` (6 items, ticket removed); `MENU[0].children = [{ label, to }]` built from `TALK_TABS` as `/movie-talk${search}`; `activeMenu(pathname)` still searches `TICKET` and `MENU`; `activeTab(pathname, search): string | null` returns the `to` of the open child.
  - `roles.js`: `givenName(name): string` — last word of the NFC-trimmed name, `''` when blank; `initialOf` uses it.
  - `Icon({ d, className })` — the stroke SVG now inside `MobileMenu.jsx`.
  - `TicketButton({ active, className })` — `Link` to `TICKET.to` with `aria-current` when active.
  - `HeaderDropdown({ id, button, buttonLabel, buttonClassName, align = 'left', children })`.

- [ ] **Step 1: Write the failing tests.**

`menu.test.js` (import `TICKET`, `activeTab` too; replace the first test):

```js
test('nút Mua vé tách khỏi 6 mục menu', () => {
  assert.deepEqual([TICKET.label, TICKET.to], ['Mua vé', '/#movie-list'])
  assert.deepEqual(MENU.map((m) => [m.label, m.to]), [
    ['Phim', '/movie-talk'],
    ['Rạp chiếu phim', '/cinemas'],
    ['Tin mới & Ưu đãi', '/news'],
    ['Shop', '/shop'],
    ['De Coin', '/de-coin'],
    ['Quảng cáo & Thuê rạp', '/rent'],
  ])
})

test('Phim xổ xuống đúng hai tab, chỉ Phim có mục con', () => {
  assert.deepEqual(MENU[0].children, [
    { label: 'Phim đang chiếu', to: '/movie-talk' },
    { label: 'Phim sắp chiếu', to: '/movie-talk?tab=coming' },
  ])
  assert.equal(MENU.filter((m) => m.children).length, 1)
})

test('tô tab đang xem', () => {
  assert.equal(activeTab('/movie-talk', ''), '/movie-talk')
  assert.equal(activeTab('/movie-talk', '?tab=coming'), '/movie-talk?tab=coming')
  assert.equal(activeTab('/movie-talk/', '?tab=xyz'), '/movie-talk')
  assert.equal(activeTab('/cinemas', '?tab=coming'), null)
  assert.equal(activeTab('/', ''), null)
})
```

`roles.test.js`:

```js
test('givenName lấy từ cuối của họ tên', () => {
  assert.equal(givenName('Nguyễn Văn Nam'), 'Nam')
  assert.equal(givenName('  Lan  '), 'Lan')
  assert.equal(givenName('Đặng Thị Ánh'.normalize('NFD')), 'Ánh')
  assert.equal(givenName('   '), '')
  assert.equal(givenName(undefined), '')
})
```

- [ ] **Step 2: Run them.** `npm --prefix client test` — Expected: FAIL because `TICKET`, `activeTab` and `givenName` are not exported.

- [ ] **Step 3: Implement the lib functions.** `menu.js` imports `./movieTalk.js` with the extension (Node needs it). Run again — Expected: all pass.

- [ ] **Step 4: Build `HeaderDropdown`.** A disclosure (not `role="menu"`): button with `aria-expanded` and `aria-controls={id}`; panel `absolute top-full z-30`, white, bordered, left or right aligned, rendered only when open. Close on: location `key` change (same during-render pattern as `MobileMenu`); a click on any item in the panel; `pointerdown` outside the container; Escape, then focus the button; focus moving to an element outside the container. Close on blur only when `relatedTarget` is non-null and outside (Review Focus 3).

- [ ] **Step 5: Build `Icon`, `TicketButton` and the header.**
  - `TicketButton`: solid brand, bold white, star icon, `whitespace-nowrap`, two white half-circle notches made with `before:`/`after:`.
  - `Navbar`: `<header>` gains `border-t-[5px] border-t-[#231f20]`. One `max-w-6xl` row: logo (two lines, `Denim` brand, `Cinema` gray-800, `leading-none`); `TicketButton` (compact below `lg`); `<nav aria-label="Menu chính">` (`hidden lg:flex`, centred, not uppercase, `text-[13px] px-2` then `xl:text-sm xl:px-3`); `<nav aria-label="Tài khoản">` (`hidden lg:block`); `MobileMenu`.
  - "Phim" uses `HeaderDropdown` (`id="menu-phim"`), brand-coloured when `activeMenu` is `/movie-talk`; its children are links, brand-coloured and `aria-current="page"` when equal to `activeTab(pathname, search)`.
  - Signed out: user icon plus `Đăng nhập` linking to `/login`.
  - Signed in: `HeaderDropdown` (`id="menu-account"`, `align="right"`, button label `Tài khoản của {name}`): circle with `initialOf`, `givenName` truncated at `max-w-[7rem]`, chevron. Items: `Hồ sơ của tôi`, `Vé của tôi`, `Quản trị` (staff only), `Đăng xuất` (button, brand colour, calls `logout`).

- [ ] **Step 6: Adjust `MobileMenu`.** Use the shared `Icon`. The list maps the six `MENU` items (no ticket row; "Phim" is a plain row). The header grew by the 5px strip, so the drawer height becomes `h-[calc(100dvh-3.5rem-5px)]`; update its comment, and keep the header row 56px tall below `lg`. README menu bullet: `Menu một hàng: nút "Mua vé", sáu mục ("Phim" xổ xuống hai tab) và menu tài khoản; điện thoại và máy tính bảng dùng nút ba gạch.` followed by the existing sentence about pages in development.

- [ ] **Step 7: Verify.**
  - `npm --prefix client test`, `lint`, `build`, `git diff --check` — Expected: all clean.
  - Browser on `_test`, widths 320, 375, 800, 1024, 1280; signed out, customer, and a manager renamed to a long one-word name. Expected: `documentElement.scrollWidth - clientWidth` is 0 on `/`, `/movie-talk`, `/cinemas`, `/login`; header is one row.
  - Walk Review Focus 1, 2, 4 and 5. Expected: every stated behaviour holds. Also on `/movie-talk`, choosing each dropdown item switches the tab.

- [ ] **Step 8: Commit (user runs).** `feat(ui): one-row public header with ticket button and dropdowns`
