// Giao diện chỉ ẩn bớt cho dễ dùng; server mới là nơi chặn quyền
export const isStaff = (user) => user?.role === 'admin' || user?.role === 'manager'

// manager: true là mục quản lý rạp cũng dùng được. Các mục cùng nhóm phải nằm liền nhau
const ADMIN_LINKS = [
  { to: '/admin', label: 'Tổng quan', icon: 'grid', group: null, end: true, manager: true },
  { to: '/admin/bookings', label: 'Đơn đặt vé', icon: 'receipt', group: 'Bán vé', manager: true },
  { to: '/admin/checkin', label: 'Soát vé', icon: 'qr', group: 'Bán vé', manager: true },
  { to: '/admin/refunds', label: 'Hoàn tiền', icon: 'refund', group: 'Bán vé' },
  { to: '/admin/movies', label: 'Quản lý phim', icon: 'film', group: 'Phim và lịch chiếu' },
  { to: '/admin/showtimes', label: 'Suất chiếu', icon: 'calendar', group: 'Phim và lịch chiếu', manager: true },
  { to: '/admin/banners', label: 'Banner', icon: 'image', group: 'Phim và lịch chiếu' },
  { to: '/admin/cinemas', label: 'Rạp & phòng chiếu', icon: 'building', group: 'Rạp và bán hàng' },
  { to: '/admin/concessions', label: 'Bắp nước', icon: 'cup', group: 'Rạp và bán hàng', manager: true },
  { to: '/admin/coupons', label: 'Mã giảm giá', icon: 'percent', group: 'Rạp và bán hàng' },
  { to: '/admin/users', label: 'Người dùng', icon: 'users', group: 'Hệ thống' },
]

export const adminLinks = (role) => {
  if (role === 'admin') return ADMIN_LINKS
  return role === 'manager' ? ADMIN_LINKS.filter((l) => l.manager) : []
}

export const adminMenu = (role) => {
  const groups = []
  for (const link of adminLinks(role)) {
    const last = groups.at(-1)
    if (last?.title === link.group) last.links.push(link)
    else groups.push({ title: link.group, links: [link] })
  }
  return groups
}

// Tên người Việt: tên gọi là từ cuối. Chuẩn hóa NFC để không cắt mất dấu
export const givenName = (name) => String(name ?? '').normalize('NFC').trim().split(/\s+/).pop()

export const initialOf = (name) => {
  const given = givenName(name)
  return given ? Array.from(given)[0].toLocaleUpperCase('vi') : '?'
}

export const homePathFor = (user) => (isStaff(user) ? '/admin' : '/')
