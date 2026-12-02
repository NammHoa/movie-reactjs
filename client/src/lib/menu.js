import { TALK_TABS, statusFromSearch } from './movieTalk.js'

// "Mua vé" là nút riêng trên header, không nằm trong danh sách menu
export const TICKET = { label: 'Mua vé', to: '/booking' }

const talkPath = (tab) => `/movie-talk${tab.search}`

// Các mục trên menu, theo đúng thứ tự hiển thị. comingSoon: chưa có trang thật, router dùng trang "Đang phát triển".
// Làm xong một tính năng thì bỏ comingSoon và khai báo route của nó trong App.jsx
export const MENU = [
  { label: 'Phim', to: '/movie-talk', children: TALK_TABS.map((t) => ({ label: t.label, to: talkPath(t) })) },
  { label: 'Rạp chiếu phim', to: '/cinemas' },
  { label: 'Tin mới & Ưu đãi', to: '/news', comingSoon: true },
  { label: 'Shop', to: '/shop', comingSoon: true },
  { label: 'De Coin', to: '/de-coin', comingSoon: true },
  { label: 'Quảng cáo & Thuê rạp', to: '/rent', comingSoon: true },
]

// Mục cần tô ứng với trang đang xem (trả về `to` của mục đó, hoặc null).
// So theo từng đoạn đường dẫn để "/newsletter" không bị tính là "/news".
// "Mua vé" chỉ tô ở đúng /booking: /booking/:id là trang chọn ghế, chưa thuộc bước này
export function activeMenu(pathname) {
  if (pathname.replace(/\/+$/, '') === TICKET.to) return TICKET.to
  const section = pathname.split('/')[1]
  return MENU.find((m) => m.to.split('/')[1] === section)?.to ?? null
}

// Tab của trang Phim đang mở (trả về `to` của mục con đó), trang khác thì null
export function activeTab(pathname, search) {
  if (activeMenu(pathname) !== '/movie-talk') return null
  const status = statusFromSearch(search)
  return talkPath(TALK_TABS.find((t) => t.status === status))
}
