import { Link } from 'react-router-dom'
import { TICKET } from '../lib/menu'
import Icon from './Icon'

const STAR = 'M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.85L12 16.9l-5.25 2.75 1-5.85L3.5 9.7l5.9-.9z'

// Hai khuyết tròn cùng màu nền header ở hai cạnh để nút trông như cuống vé
const notches =
  "before:absolute before:-left-1.5 before:top-1/2 before:h-3 before:w-3 before:-translate-y-1/2 before:rounded-full before:bg-white before:content-[''] after:absolute after:-right-1.5 after:top-1/2 after:h-3 after:w-3 after:-translate-y-1/2 after:rounded-full after:bg-white after:content-['']"

export default function TicketButton({ active, className = '' }) {
  return (
    <Link
      to={TICKET.to}
      aria-current={active ? 'page' : undefined}
      className={`relative flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap bg-brand px-3 text-[13px] min-[375px]:px-4 font-bold text-white transition-colors hover:bg-brand-dark xl:px-5 xl:text-sm ${notches} ${className}`}
    >
      <Icon d={STAR} className="h-4 w-4 fill-current" />
      {TICKET.label}
    </Link>
  )
}
