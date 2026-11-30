
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { useAuth } from '../../hooks/useAuth'

export default function MainNavbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  // Controls the account dropdown without requiring another UI library.
  const [isProfileOpen, setIsProfileOpen] = useState(false)

  // End the session and return the user to the login page.
  const handleLogout = () => {
    logout()
    setIsProfileOpen(false)
    navigate('/login', { replace: true })
  }

  // Derive a simple avatar initial from the authenticated email.
  const avatarInitial = user?.email?.charAt(0).toUpperCase() ?? 'U'

  return (
    <header className="sticky top-0 z-[60] border-b border-border bg-surface">
      <nav className="mx-auto flex min-h-20 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">

        {/* Brand always returns users to the public homepage. */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-3"
          aria-label="CarPool homepage"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-xl font-bold text-primary-foreground">
            C
          </span>

          <span>
            <span className="block text-lg font-bold text-foreground">
              CarPool
            </span>
            <span className="hidden text-xs text-muted sm:block">
              Every journey, better together.
            </span>
          </span>
        </Link>

        {/* Main navigation and account controls. */}
        <div className="flex items-center gap-4 sm:gap-7">

          <Link
            to="/"
            className="text-sm font-medium text-muted transition-colors hover:text-primary"
          >
            Home
          </Link>

          {isAuthenticated ? (
            <div className="relative">
              {/* Native button keeps the profile control keyboard accessible. */}
              <button
                type="button"
                onClick={() => setIsProfileOpen((open) => !open)}
                aria-expanded={isProfileOpen}
                aria-haspopup="true"
                className="flex items-center gap-2 rounded-full p-1.5 transition-colors hover:bg-surface-muted"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary">
                  {avatarInitial}
                </span>

                <span className="hidden max-w-36 text-left sm:block">
                  <span className="block truncate text-sm font-semibold text-foreground">
                    {user?.email}
                  </span>
                  <span className="block text-xs capitalize text-muted">
                    {user?.role}
                  </span>
                </span>

                <svg
                  className={`h-4 w-4 text-muted transition-transform ${
                    isProfileOpen ? 'rotate-180' : ''
                  }`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {/* Account menu appears beneath the profile control. */}
              {isProfileOpen && (
                <>
                  {/* Clicking outside the menu closes it. */}
                  <button
                    type="button"
                    aria-label="Close account menu"
                    onClick={() => setIsProfileOpen(false)}
                    className="fixed inset-0 z-40 cursor-default"
                  />

                  <div
                    role="menu"
                    className="absolute right-0 z-50 mt-3 w-64 overflow-hidden rounded-xl border border-border bg-surface shadow-xl"
                  >
                    <div className="border-b border-border px-4 py-4">
                      <p className="text-xs text-muted">
                        Signed in as
                      </p>
                      <p className="mt-1 truncate text-sm font-semibold text-foreground">
                        {user?.email}
                      </p>
                      <p className="mt-1 text-xs capitalize text-primary">
                        {user?.role} account
                      </p>
                    </div>

                    <div className="p-2">
                      <Link
                        to="/dashboard"
                        role="menuitem"
                        onClick={() => setIsProfileOpen(false)}
                        className="block rounded-lg px-3 py-2.5 text-sm text-foreground transition-colors hover:bg-surface-muted"
                      >
                        Dashboard
                      </Link>

                      {/* Profile and settings links will be added when
                          their respective pages are implemented. */}
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-danger transition-colors hover:bg-surface-muted"
                      >
                        Sign out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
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
