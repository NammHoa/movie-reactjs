import { Link, NavLink } from 'react-router-dom'
import { adminMenu } from '../../lib/roles'
import AdminIcon from './AdminIcon'

export const sideItemCls = 'flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition'
export const sideIdleCls = 'text-slate-600 hover:bg-admin-bg hover:text-admin-ink'

// Nội dung menu, dùng chung cho menu cố định và menu trượt. action là chỗ đặt nút đóng của menu trượt
export default function AdminSidebar({ user, action }) {
  const manager = user.role === 'manager'

  return (
    <>
      <div className="flex items-start justify-between gap-2 px-4 pt-4">
        <div className="min-w-0 flex-1 px-2">
          <Link to="/admin" className="inline-block whitespace-nowrap py-1 text-lg font-extrabold uppercase tracking-tight text-brand">
            Denim <span className="text-gray-800">Cinema</span>
          </Link>
          <p className="mt-1 text-xs font-bold uppercase tracking-wider text-gray-400">{manager ? 'Quản lý rạp' : 'Quản trị trụ sở'}</p>
          {manager && <p className="break-words text-sm font-bold text-admin-ink">{user.cinema?.name}</p>}
        </div>
        {action}
      </div>

      <nav aria-label="Quản trị" className="px-3 pb-4 pt-2">
        {adminMenu(user.role).map((group) => (
          <div key={group.title ?? 'top'} className="mt-1">
            {group.title && <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">{group.title}</p>}
            <ul className="space-y-0.5">
              {group.links.map((link) => (
                <li key={link.to}>
                  <NavLink to={link.to} end={link.end} className={({ isActive }) => `${sideItemCls} ${isActive ? 'bg-brand text-white' : sideIdleCls}`}>
                    <AdminIcon name={link.icon} />
                    <span className="min-w-0">{link.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </>
  )
}
