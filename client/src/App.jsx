import { Route, Routes, useMatch } from 'react-router-dom'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import RateLimitToast from './components/RateLimitToast'
import ScrollToTop from './components/ScrollToTop'
import { AdminRoute, HqRoute, ProtectedRoute } from './routes/ProtectedRoute'
import Home from './pages/user/Home'
import Auth from './pages/user/Auth'
import AdminLayout from './pages/admin/AdminLayout'
import Dashboard from './pages/admin/Dashboard'
import Bookings from './pages/admin/Bookings'
import Checkin from './pages/admin/Checkin'
import Users from './pages/admin/Users'
import Movies from './pages/admin/Movies'
import Cinemas from './pages/admin/Cinemas'
import Showtimes from './pages/admin/Showtimes'
import Coupons from './pages/admin/Coupons'
import Banners from './pages/admin/Banners'
import Concessions from './pages/admin/Concessions'
import Refunds from './pages/admin/Refunds'
import MovieDetail from './pages/user/MovieDetail'
import CinemaList from './pages/user/Cinemas'
import CinemaSchedule from './pages/user/CinemaSchedule'
import TicketBooking from './pages/user/TicketBooking'
import BookingFlow from './pages/user/booking/BookingFlow'
import SeatStep from './pages/user/booking/SeatStep'
import FoodStep from './pages/user/booking/FoodStep'
import PaymentStep from './pages/user/booking/PaymentStep'
import MyTickets from './pages/user/MyTickets'
import Pay from './pages/user/Pay'
import Ticket from './pages/user/Ticket'
import Profile from './pages/user/Profile'
import PaymentResult from './pages/user/PaymentResult'
import ComingSoon from './pages/user/ComingSoon'
import MovieTalk from './pages/user/MovieTalk'
import { footerComingSoon } from './lib/footer'
import { MENU } from './lib/menu'

export default function App() {
  // Khu quản trị có khung riêng, không dùng thanh menu của trang khách
  const inAdmin = useMatch('/admin/*')

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      {!inAdmin && <Navbar />}
      <RateLimitToast />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          {MENU.filter((m) => m.comingSoon).map((m) => (
            <Route key={m.to} path={m.to} element={<ComingSoon key={m.to} title={m.label} />} />
          ))}
          {footerComingSoon().map((l) => (
            <Route key={l.to} path={l.to} element={<ComingSoon key={l.to} title={l.label} />} />
          ))}
          <Route path="/movie-talk" element={<MovieTalk />} />
          <Route path="/movies/:id" element={<MovieDetail />} />
          <Route path="/cinemas" element={<CinemaList />} />
          <Route path="/cinemas/:id" element={<CinemaSchedule />} />
          <Route path="/booking" element={<TicketBooking />} />
          <Route path="/booking/:id" element={<BookingFlow />}>
            <Route index element={<SeatStep />} />
            <Route path="food" element={<FoodStep />} />
            <Route path="payment" element={<PaymentStep />} />
          </Route>
          <Route
            path="/my-tickets"
            element={
              <ProtectedRoute>
                <MyTickets />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tickets/:id"
            element={
              <ProtectedRoute>
                <Ticket />
              </ProtectedRoute>
            }
          />
          <Route
            path="/pay/:id"
            element={
              <ProtectedRoute>
                <Pay />
              </ProtectedRoute>
            }
          />
          <Route
            path="/payment/result/:id"
            element={
              <ProtectedRoute>
                <PaymentResult />
              </ProtectedRoute>
            }
          />
          {/* Đăng nhập và đăng ký dùng chung một luồng */}
          <Route path="/login" element={<Auth />} />
          <Route path="/register" element={<Auth />} />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="bookings" element={<Bookings />} />
            <Route path="checkin" element={<Checkin />} />
            <Route path="showtimes" element={<Showtimes />} />
            <Route path="concessions" element={<Concessions />} />
            <Route path="users" element={<HqRoute><Users /></HqRoute>} />
            <Route path="movies" element={<HqRoute><Movies /></HqRoute>} />
            <Route path="cinemas" element={<HqRoute><Cinemas /></HqRoute>} />
            <Route path="coupons" element={<HqRoute><Coupons /></HqRoute>} />
            <Route path="refunds" element={<HqRoute><Refunds /></HqRoute>} />
            <Route path="banners" element={<HqRoute><Banners /></HqRoute>} />
          </Route>
        </Routes>
      </div>
      {!inAdmin && <Footer />}
    </div>
  )
}
