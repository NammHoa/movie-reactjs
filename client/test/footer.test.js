import test from 'node:test'
import assert from 'node:assert/strict'
import { FOOTER_COLUMNS, footerComingSoon } from '../src/lib/footer.js'
import { MENU } from '../src/lib/menu.js'

const allLinks = FOOTER_COLUMNS.flatMap((c) => c.links)
const findLink = (label) => allLinks.find((l) => l.label === label)

test('trang footer chưa có là /about, /terms, /privacy, /faq, /feedback', () => {
  assert.deepEqual(
    footerComingSoon().map((l) => l.to),
    ['/about', '/terms', '/privacy', '/faq', '/feedback'],
  )
})

test('không trùng đường dẫn với menu', () => {
  const menuPaths = MENU.map((m) => m.to)
  for (const l of footerComingSoon()) assert.ok(!menuPaths.includes(l.to), l.to)
})

test('đường dẫn bắt đầu bằng / và không trùng nhau trong danh sách trang chưa có', () => {
  for (const l of allLinks) assert.ok(l.to.startsWith('/'), l.to)
  const paths = footerComingSoon().map((l) => l.to)
  assert.equal(new Set(paths).size, paths.length)
})

test('hai liên kết phim lấy từ cùng nguồn với menu', () => {
  const films = FOOTER_COLUMNS.find((c) => c.title === 'Phim và rạp')
  assert.deepEqual(films.links.slice(0, 2), MENU[0].children)
})

test('Vé của tôi và Tin mới & Ưu đãi trỏ tới trang có thật', () => {
  assert.deepEqual(findLink('Vé của tôi'), { label: 'Vé của tôi', to: '/my-tickets' })
  assert.deepEqual(findLink('Tin mới & Ưu đãi'), { label: 'Tin mới & Ưu đãi', to: '/news' })
})
