import { useEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { initialOf } from '../../lib/roles'
import AdminIcon from './AdminIcon'
import AdminSidebar, { sideIdleCls, sideItemCls } from './AdminSidebar'

const iconBtn = 'flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-admin-ink hover:bg-admin-bg'
const topLink = 'flex h-11 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-600 hover:bg-white hover:text-brand'

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const openRef = useRef(null)
  const closeRef = useRef(null)
  const refocus = useRef(false)
  const { key } = useLocation()

  // Đổi trang (bấm mục, kể cả mục đang xem, hoặc nút quay lại) thì đóng menu trượt
  const [seenKey, setSeenKey] = useState(key)
  if (seenKey !== key) {
    setSeenKey(key)
    setOpen(false)
  }

  // Người dùng chủ động đóng thì trả tiêu điểm về nút ba gạch
  const dismiss = () => {
    refocus.current = true
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const opener = openRef.current
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return
      refocus.current = true
      setOpen(false)
    }
    // Cùng mốc với lg của Tailwind: lên màn hình rộng thì menu trượt bị ẩn nên phải đóng để mở khóa trang
    const wide = window.matchMedia('(min-width: 64rem)')
    const onWide = (e) => e.matches && setOpen(false)
    const previousOverflow = document.body.style.overflow

    closeRef.current?.focus()
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    wide.addEventListener('change', onWide)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
      wide.removeEventListener('change', onWide)
      // Chạy sau khi trang đã bỏ inert nên nút ba gạch nhận lại được tiêu điểm
      if (refocus.current) opener?.focus()
      refocus.current = false
    }
  }, [open])

  return (
    <div className="min-h-screen bg-admin-bg">
      <div inert={open}>
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] overflow-y-auto bg-white shadow-sm lg:block">
          <AdminSidebar user={user} />
        </aside>

        <div className="lg:pl-[260px]">
          <header className="bg-white shadow-sm lg:bg-transparent lg:shadow-none">
            <div className="mx-auto flex max-w-6xl items-center gap-2 px-2 py-1.5 lg:px-6 lg:pt-4">
              <button
                ref={openRef}
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Mở menu"
                aria-expanded={open}
                aria-controls="admin-drawer"
                className={`${iconBtn} lg:hidden`}
              >
                <AdminIcon name="menu" className="h-6 w-6" />
              </button>
              <Link to="/admin" className="whitespace-nowrap py-2 text-base font-extrabold uppercase tracking-tight text-brand lg:hidden">
                Denim <span className="text-gray-800">Cinema</span>
              </Link>

              <div className="ml-auto flex items-center gap-1">
                <div className="hidden items-center gap-1 lg:flex">
                  <Link to="/" className={topLink}>
                    <AdminIcon name="external" />
                    Trang khách
                  </Link>
                  <button type="button" onClick={logout} className={topLink}>
                    <AdminIcon name="logout" />
                    Đăng xuất
                  </button>
                </div>
                <Link
                  to="/profile"
                  aria-label="Hồ sơ của tôi"
                  title={user.name}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-100 font-bold text-brand-dark hover:bg-red-200"
                >
                  {initialOf(user.name)}
                </Link>
              </div>
            </div>
          </header>

          <main className="mx-auto min-w-0 max-w-6xl px-4 py-5 lg:px-6">
            <Outlet />
          </main>
        </div>
      </div>

      {open && (
        <div id="admin-drawer" className="fixed inset-0 z-40 flex lg:hidden">
          <div role="dialog" aria-modal="true" aria-label="Menu quản trị" className="flex w-[280px] max-w-[85vw] flex-col overflow-y-auto overscroll-contain bg-white shadow-xl">
            <AdminSidebar
              user={user}
              action={
                <button ref={closeRef} type="button" onClick={dismiss} aria-label="Đóng menu" className={iconBtn}>
                  <AdminIcon name="close" />
                </button>
              }
            />
            <div className="mt-auto space-y-0.5 border-t border-gray-100 p-3">
              <Link to="/" className={`${sideItemCls} ${sideIdleCls}`}>
                <AdminIcon name="external" />
                Trang khách
              </Link>
              <button type="button" onClick={logout} className={`${sideItemCls} cursor-pointer text-brand hover:bg-admin-bg`}>
                <AdminIcon name="logout" />
                Đăng xuất
              </button>
            </div>
          </div>
          <div aria-hidden="true" onClick={dismiss} className="flex-1 bg-black/50" />
        </div>
      )}
    </div>
  )
}
