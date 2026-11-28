
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'

import Home from './pages/Home'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import VerifyEmail from './pages/auth/VerifyEmail'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'


export default function App() {
  return (
    <BrowserRouter>
      <nav className="flex flex-wrap gap-4 border-b border-border bg-surface px-8 py-4">
        <Link to="/" className="font-semibold text-primary">
          Home
        </Link>

        <Link to="/login" className="text-muted hover:text-foreground">
          Login
        </Link>

        <Link to="/register" className="text-muted hover:text-foreground">
          Register
        </Link>
      </nav>

      <main className="min-h-screen bg-background p-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
