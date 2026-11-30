
import { Link, useNavigate } from 'react-router-dom'

import { useAuth } from '../../hooks/useAuth'

export default function Navbar() {
  const { isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  // Clear the current session and return the user to the login page.
  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface">
      <nav className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-4 px-6 sm:px-8">

        {/* Brand identity and link to the public homepage */}
        <Link
          to="/"
          className="flex items-center gap-2 text-xl font-bold text-primary"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-lg text-primary-foreground">
            C
          </span>
          CarPool
        </Link>

        {/* Navigation options change according to authentication status */}
        <div className="flex items-center gap-4 sm:gap-6">

          <Link
            to="/"
            className="text-sm font-medium text-muted transition-colors hover:text-primary"
          >
            Home
          </Link>

          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className="text-sm font-semibold text-primary transition-colors hover:opacity-80"
              >
                Dashboard
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="btn-outline px-3 py-2 text-sm"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-muted transition-colors hover:text-primary"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="btn-primary px-4 py-2 text-sm"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
