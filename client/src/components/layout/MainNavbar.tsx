import { useState } from 'react'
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
 * Shared style for text links. NavLink tells us which page is active,
 * so the current page is highlighted (and exposed as aria-current="page").
 */
const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-control px-3 py-2 text-sm font-semibold transition-colors ${
    isActive
      ? 'bg-primary-soft text-primary'
      : 'text-muted hover:bg-surface-muted hover:text-foreground'
  }`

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
    <header className="sticky top-0 z-[60] border-b border-border bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/80">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex min-h-20 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
      >

        {/* Brand always returns users to the public homepage. */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-3 rounded-xl"
          aria-label="CarPool homepage"
        >
          <BrandMark className="size-10" />

          <span>
            <span className="block text-lg font-extrabold leading-tight tracking-tight text-foreground">
              Car<span className="text-primary">Pool</span>
            </span>
            <span className="hidden text-xs text-muted sm:block">
              Every journey, better together.
            </span>
          </span>
        </Link>

        {/* Main navigation and account controls. */}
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
            <div className="relative ml-1 sm:ml-2">
              {/* Native button keeps the profile control keyboard accessible. */}
              <button
                type="button"
                onClick={() => setIsProfileOpen((open) => !open)}
                aria-expanded={isProfileOpen}
                aria-label="Account menu"
                className="flex items-center gap-2 rounded-full border border-border bg-surface p-1 pr-2.5 transition-colors hover:bg-surface-muted sm:pr-3"
              >
                <span className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {avatarInitial}
                </span>

                <span className="hidden max-w-36 text-left sm:block">
                  <span className="block truncate text-sm font-semibold leading-tight text-foreground">
                    {user?.email}
                  </span>
                  <span className="block text-xs capitalize text-muted">
                    {user?.role}
                  </span>
                </span>

                <svg
                  className={`size-4 text-muted transition-transform ${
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
                    tabIndex={-1}
                    onClick={() => setIsProfileOpen(false)}
                    className="fixed inset-0 z-40 cursor-default"
                  />

                  <div className="animate-fade-up absolute right-0 z-50 mt-3 w-72 overflow-hidden rounded-2xl border border-border bg-surface shadow-pop">
                    <div className="flex items-center gap-3 border-b border-border bg-surface-muted px-4 py-4">
                      <span
                        aria-hidden="true"
                        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground"
                      >
                        {avatarInitial}
                      </span>

                      <div className="min-w-0">
                        <p className="text-xs text-muted">
                          Signed in as
                        </p>
                        <p className="truncate text-sm font-semibold text-foreground">
                          {user?.email}
                        </p>
                        <p className="badge mt-1.5 capitalize">
                          {user?.role} account
                        </p>
                      </div>
                    </div>

                    <div className="p-2">
                      <Link
                        to="/dashboard"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          fill="none"
                          className="size-5 text-muted"
                        >
                          <rect
                            x="3.5"
                            y="3.5"
                            width="7"
                            height="7"
                            rx="2"
                            stroke="currentColor"
                            strokeWidth="1.7"
                          />
                          <rect
                            x="13.5"
                            y="3.5"
                            width="7"
                            height="7"
                            rx="2"
                            stroke="currentColor"
                            strokeWidth="1.7"
                          />
                          <rect
                            x="3.5"
                            y="13.5"
                            width="7"
                            height="7"
                            rx="2"
                            stroke="currentColor"
                            strokeWidth="1.7"
                          />
                          <rect
                            x="13.5"
                            y="13.5"
                            width="7"
                            height="7"
                            rx="2"
                            stroke="currentColor"
                            strokeWidth="1.7"
                          />
                        </svg>
                        Dashboard
                      </Link>

                      {/* Profile and settings links will be added when
                          their respective pages are implemented. */}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-danger transition-colors hover:bg-danger/10"
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          fill="none"
                          className="size-5"
                        >
                          <path
                            d="M15 4h2.5A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5H15M10 16l4-4-4-4M14 12H4"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        Sign out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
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