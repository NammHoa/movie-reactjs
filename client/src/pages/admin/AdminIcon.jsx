import { ADMIN_ICONS } from '../../lib/adminIcons'

export default function AdminIcon({ name, className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d={ADMIN_ICONS[name]} />
    </svg>
  )
}
