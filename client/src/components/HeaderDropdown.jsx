import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Icon from './Icon'

const CHEVRON_DOWN = 'M6 9l6 6 6-6'

// Nút bấm để mở một danh sách link và nút. Không dùng role="menu" nên Tab đi qua các mục như bình thường
export default function HeaderDropdown({ id, button, buttonLabel, buttonClassName = '', align = 'left', children }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const buttonRef = useRef(null)
  const { key } = useLocation()

  // Đổi trang thì đóng (cùng cách làm với MobileMenu)
  const [seenKey, setSeenKey] = useState(key)
  if (seenKey !== key) {
    setSeenKey(key)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e) => {
      if (!rootRef.current.contains(e.target)) setOpen(false)
    }
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  // Chỉ đóng khi focus chuyển sang một phần tử bên ngoài. Safari không focus link/nút khi bấm nên relatedTarget
  // là null; đóng ngay lúc đó thì danh sách biến mất trước khi cú bấm kịp tới mục đã chọn
  const onBlur = (e) => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false)
  }

  return (
    <div ref={rootRef} onBlur={onBlur} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={id}
        aria-label={buttonLabel}
        className={`flex cursor-pointer items-center gap-1.5 ${buttonClassName}`}
      >
        {button}
        <Icon d={CHEVRON_DOWN} className={`h-3.5 w-3.5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        // Chọn mục nào cũng đóng, kể cả mục dẫn tới đúng trang đang xem
        <div
          id={id}
          onClick={(e) => e.target.closest('a, button') && setOpen(false)}
          className={`absolute top-full z-30 mt-1 w-48 rounded-lg border border-gray-200 bg-white py-1 shadow-lg ${align === 'right' ? 'right-0' : 'left-0'}`}
        >
          {children}
        </div>
      )}
    </div>
  )
}
