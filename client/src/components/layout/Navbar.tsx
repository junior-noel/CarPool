import { Link, NavLink, useNavigate } from 'react-router-dom'

import { useAuth } from '../../hooks/useAuth'

/**
 * CarPool logo mark (location pin with two shared-ride dots).
 * Purely presentational.
 */
function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-xl bg-primary text-primary-foreground ${className ?? ''}`}
    >
      <svg aria-hidden="true" viewBox="0 0 64 64" className="size-[72%]">
        <path
          d="M32 54C32 54 17 41.5 17 28a15 15 0 1 1 30 0C47 41.5 32 54 32 54Z"
          fill="currentColor"
        />
        <circle cx="27.5" cy="27" r="6" className="fill-primary" />
        <circle cx="36.5" cy="27" r="6" className="fill-accent" />
      </svg>
    </span>
  )
}

/**
 * Shared style for the text links. NavLink tells us which page is active,
 * so the current page is highlighted (and exposed as aria-current="page").
 */
const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-control px-3 py-2 text-sm font-semibold transition-colors ${
    isActive
      ? 'bg-primary-soft text-primary'
      : 'text-muted hover:bg-surface-muted hover:text-foreground'
  }`

export default function Navbar() {
  const { isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  // Clear the current session and return the user to the login page.
  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/80">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-8"
      >

        {/* Brand identity and link to the public homepage */}
        <Link
          to="/"
          aria-label="CarPool home"
          className="flex items-center gap-3 rounded-xl"
        >
          <BrandMark className="size-10" />
          <span className="text-xl font-extrabold tracking-tight text-foreground">
            Car<span className="text-primary">Pool</span>
          </span>
        </Link>

        {/* Navigation options change according to authentication status */}
        <div className="flex items-center gap-1 sm:gap-2">

          {/* The logo already links home, so this is hidden on very small screens. */}
          <NavLink
            to="/"
            end
            className={(state) =>
              `hidden sm:inline-flex ${navLinkClass(state)}`
            }
          >
            Home
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>

              <button
                type="button"
                onClick={handleLogout}
                className="btn-outline ml-1 px-3 py-2 text-sm sm:ml-2"
              >
                Sign out
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="size-4"
                >
                  <path
                    d="M15 4h2.5A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5H15M10 16l4-4-4-4M14 12H4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navLinkClass}>
                Login
              </NavLink>

              <Link
                to="/register"
                className="btn-primary ml-1 px-4 py-2 text-sm shadow-pop sm:ml-2"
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