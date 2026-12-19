
import { BrowserRouter, Routes, Route } from 'react-router-dom'

// Public pages
import Home from './pages/Home'

// Authentication pages
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import VerifyEmail from './pages/auth/VerifyEmail'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'

// Layout components
import PublicLayout from './components/layout/PublicLayout'
import DashboardLayout from './components/dashboard/DashboardLayout'

// Route protection
import ProtectedRoute from './components/ProtectedRoute'

// Dashboard pages
import Dashboard from './pages/dashboard/Dashboard'

import Vehicles from './pages/dashboard/Vehicles'
import MyRides from './pages/dashboard/MyRides'

export default function App() {
  return (
    <BrowserRouter>
  <Routes>
    {/* Public pages share the main navigation. */}
    <Route element={<PublicLayout />}>
      <Route path="/" element={<Home />} />
    </Route>

    {/* Authentication pages retain their independent layouts. */}
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/verify-email" element={<VerifyEmail />} />
    <Route path="/forgot-password" element={<ForgotPassword />} />
    <Route path="/reset-password" element={<ResetPassword />} />

    {/* Authenticated users access the dashboard layout. */}
    <Route element={<ProtectedRoute />}>
      <Route element={<DashboardLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/dashboard/vehicles" element={<Vehicles />} />
            <Route path="/dashboard/my-rides" element={<MyRides/>} />
      </Route>
    </Route>
  </Routes>
</BrowserRouter>
  )
}
