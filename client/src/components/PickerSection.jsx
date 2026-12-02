import Icon from './Icon'

const CHEVRON = 'M6 9l6 6 6-6'

export default function PickerSection({ title, summary, open, disabled, onToggle, children }) {
  return (
    <section className="rounded-lg bg-white shadow-sm">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          disabled={disabled}
          onClick={onToggle}
          className="flex min-h-12 w-full items-center gap-3 px-4 py-3 text-left disabled:cursor-not-allowed disabled:text-gray-400"
        >
          <span className="shrink-0 text-lg font-bold">{title}</span>
          <span className="min-w-0 flex-1 truncate text-right text-sm font-normal text-gray-500">{open ? '' : summary}</span>
          <Icon d={CHEVRON} className={`h-5 w-5 shrink-0 transition ${open ? 'rotate-180' : ''}`} />
        </button>
      </h2>
      {open && <div className="px-4 pb-4">{children}</div>}
    </section>
  )
}
