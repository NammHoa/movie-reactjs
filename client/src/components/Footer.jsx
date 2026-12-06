import { Link } from 'react-router-dom'
import logoWhite from '../assets/logo-white.png'
import { FOOTER_COLUMNS } from '../lib/footer'

const GITHUB = 'https://github.com/NammHoa/movie-reactjs'
const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="mt-auto bg-ink text-mist">
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 py-10 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="inline-block">
              <img src={logoWhite} alt="Denim Cinema" className="h-8 w-auto" />
            </Link>
            <p className="mt-3 text-sm text-mist/80">Dự án demo bán vé xem phim</p>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="text-sm font-bold uppercase tracking-wide text-white">{col.title}</h2>
              <ul className="mt-3">
                {col.links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="block py-1.5 text-sm hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-col gap-2 border-t border-white/15 py-5 text-xs text-mist/80 sm:flex-row sm:items-center sm:justify-between">
          <p>Dự án demo, thanh toán chạy cổng thử nghiệm, không thu tiền thật</p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>© {YEAR} Denim Cinema</span>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="py-1 hover:text-white">
              GitHub
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
