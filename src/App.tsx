import { NavLink, Route, Routes } from 'react-router-dom'
import BookingPage from './pages/BookingPage'
import NotFoundPage from './pages/NotFoundPage'
import OrdersPage from './pages/OrdersPage'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  'rounded-lg px-3 py-2 text-sm font-medium transition-colors ' +
  (isActive ? 'bg-white text-brand-800 shadow-sm' : 'text-brand-50 hover:bg-brand-800')

function LampIcon() {
  return (
    <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true">
      <path d="M16 3c3 4 4 6.5 4 8.5a4 4 0 0 1-8 0C12 9.5 13 7 16 3Z" fill="#fdb022" />
      <path d="M16 7c1.3 2 1.8 3.2 1.8 4.3a1.8 1.8 0 0 1-3.6 0c0-1.1.5-2.3 1.8-4.3Z" fill="#fff8eb" />
      <path d="M5 17h22c0 5-4.9 8-11 8S5 22 5 17Z" fill="#f79009" />
      <path d="M12 25h8l1.5 4h-11L12 25Z" fill="#ffd988" />
    </svg>
  )
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-brand-800 focus:shadow"
      >
        Skip to content
      </a>
      <header className="bg-brand-700 text-white shadow">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <LampIcon />
            <div>
              <p className="text-lg leading-tight font-semibold">Vazhipadu Booking</p>
              <p className="text-xs text-brand-100">Temple offerings, booked online</p>
            </div>
          </div>
          <nav aria-label="Main">
            <ul className="flex gap-1">
              <li>
                <NavLink to="/" end className={navLinkClass}>
                  Book a vazhipadu
                </NavLink>
              </li>
              <li>
                <NavLink to="/orders" className={navLinkClass}>
                  Orders
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
        <Routes>
          <Route path="/" element={<BookingPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <footer className="border-t border-stone-200 bg-white">
        <p className="mx-auto max-w-6xl px-4 py-4 text-sm text-stone-600">
          Demo app with sample data — no real bookings or payments are made.
        </p>
      </footer>
    </div>
  )
}
