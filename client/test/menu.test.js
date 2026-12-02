import test from 'node:test'
import assert from 'node:assert/strict'
import { MENU, TICKET, activeMenu, activeTab } from '../src/lib/menu.js'

test('nút Mua vé tách khỏi 6 mục menu', () => {
  assert.deepEqual([TICKET.label, TICKET.to], ['Mua vé', '/booking'])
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

test('4 mục chưa làm', () => {
  assert.deepEqual(MENU.filter((m) => m.comingSoon).map((m) => m.to), ['/news', '/shop', '/de-coin', '/rent'])
})

test('tô mục của trang đang xem', () => {
  assert.equal(activeMenu('/'), null)
  assert.equal(activeMenu('/booking'), '/booking')
  assert.equal(activeMenu('/booking/'), '/booking')
  assert.equal(activeMenu('/cinemas'), '/cinemas')
  assert.equal(activeMenu('/cinemas/abc123'), '/cinemas')
  assert.equal(activeMenu('/news'), '/news')
  assert.equal(activeMenu('/news/'), '/news')
})

test('trang không thuộc mục nào thì không tô', () => {
  for (const path of ['/movies/abc', '/movie', '/newsletter', '/booking/1', '/bookings', '/login', '/profile', '/my-tickets', '/admin', '/admin/cinemas']) {
    assert.equal(activeMenu(path), null, path)
  }
})
