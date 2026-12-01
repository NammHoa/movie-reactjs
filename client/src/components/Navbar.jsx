import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { MENU, TICKET, activeMenu, activeTab } from '../lib/menu'
import { givenName, initialOf, isStaff } from '../lib/roles'
import HeaderDropdown from './HeaderDropdown'
import Icon from './Icon'
import MobileMenu from './MobileMenu'
import TicketButton from './TicketButton'

const USER = 'M12 12a4 4 0 100-8 4 4 0 000 8zM4.5 20.5a7.5 7.5 0 0115 0'

const textCls = 'text-[13px] font-semibold xl:text-sm'
const menuItem = 'px-2 py-3 hover:text-brand xl:px-3'
const dropItem = 'block w-full cursor-pointer px-4 py-2.5 text-left text-sm hover:bg-gray-50 hover:text-brand'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { pathname, search } = useLocation()
  const active = activeMenu(pathname)
  const tab = activeTab(pathname, search)

  return (
    // Khi menu điện thoại mở thì ghim header: nếu trang tự cuộn (ví dụ "Mua vé" tải chậm), nút đóng và danh sách vẫn ở nguyên
    <header className="relative border-b border-t-[5px] border-b-gray-200 border-t-[#231f20] bg-white shadow-sm has-[#mobile-menu]:sticky has-[#mobile-menu]:top-0 has-[#mobile-menu]:z-40">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 lg:h-[4.5rem] lg:gap-3 xl:gap-4">
        <Link to="/" aria-label="Denim Cinema" className="flex shrink-0 flex-col py-1 text-lg font-extrabold uppercase leading-none tracking-tight text-brand xl:text-xl">
          <span>Denim</span>
          <span className="text-gray-800">Cinema</span>
        </Link>

        {/* Từ lg, ml-auto ở đây và ở phần tài khoản chia đều chỗ trống, nên "Mua vé" đi liền với menu thành một cụm ở giữa */}
        <TicketButton active={active === TICKET.to} className="ml-auto" />

        <nav aria-label="Menu chính" className={`hidden min-w-0 items-center whitespace-nowrap lg:ml-1 lg:flex ${textCls}`}>
          {MENU.map((m) => {
            const color = m.to === active ? 'text-brand' : 'text-gray-700'
            return m.children ? (
              <HeaderDropdown key={m.to} id="menu-phim" button={m.label} buttonClassName={`${menuItem} ${color}`}>
                {m.children.map((c) => (
                  <Link key={c.to} to={c.to} aria-current={c.to === tab ? 'page' : undefined} className={`${dropItem} ${c.to === tab ? 'text-brand' : 'text-gray-700'}`}>
                    {c.label}
                  </Link>
                ))}
              </HeaderDropdown>
            ) : (
              <Link key={m.to} to={m.to} aria-current={m.to === active ? 'page' : undefined} className={`${menuItem} ${color}`}>
                {m.label}
              </Link>
            )
          })}
        </nav>

        <nav aria-label="Tài khoản" className={`hidden shrink-0 whitespace-nowrap lg:ml-auto lg:block ${textCls}`}>
          {user ? (
            <HeaderDropdown
              id="menu-account"
              align="right"
              buttonLabel={`Tài khoản của ${user.name}`}
              buttonClassName="py-2 text-gray-700 hover:text-brand"
              button={
                <>
                  <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                    {initialOf(user.name)}
                  </span>
                  <span className="max-w-[7rem] truncate">{givenName(user.name)}</span>
                </>
              }
            >
              <Link to="/profile" className={`${dropItem} text-gray-700`}>Hồ sơ của tôi</Link>
              <Link to="/my-tickets" className={`${dropItem} text-gray-700`}>Vé của tôi</Link>
              {isStaff(user) && <Link to="/admin" className={`${dropItem} text-gray-700`}>Quản trị</Link>}
              <button type="button" onClick={logout} className={`${dropItem} border-t border-gray-100 text-brand`}>
                Đăng xuất
              </button>
            </HeaderDropdown>
          ) : (
            <Link to="/login" className="flex items-center gap-1.5 py-3 text-gray-700 hover:text-brand">
              <Icon d={USER} className="h-5 w-5" />
              Đăng nhập
            </Link>
          )}
        </nav>

        <MobileMenu user={user} onLogout={logout} active={active} />
      </div>
    </header>
  )
}
