import { MENU, TICKET } from './menu.js'

// comingSoon: chưa có trang thật, App.jsx khai báo route "Đang phát triển" cho các mục này.
// /news đã có route từ MENU nên không đánh dấu ở đây (tránh khai báo hai lần).
export const FOOTER_COLUMNS = [
  {
    title: 'Giới thiệu',
    links: [
      { label: 'Về Denim Cinema', to: '/about', comingSoon: true },
      { label: 'Điều khoản sử dụng', to: '/terms', comingSoon: true },
      { label: 'Chính sách bảo mật', to: '/privacy', comingSoon: true },
    ],
  },
  {
    title: 'Phim và rạp',
    links: [...MENU[0].children, { label: 'Rạp chiếu phim', to: '/cinemas' }, { label: TICKET.label, to: TICKET.to }],
  },
  {
    title: 'Hỗ trợ',
    links: [
      { label: 'Vé của tôi', to: '/my-tickets' },
      { label: 'Tin mới & Ưu đãi', to: '/news' },
      { label: 'Câu hỏi thường gặp', to: '/faq', comingSoon: true },
      { label: 'Góp ý', to: '/feedback', comingSoon: true },
    ],
  },
]

export const footerComingSoon = () => FOOTER_COLUMNS.flatMap((c) => c.links).filter((l) => l.comingSoon)
