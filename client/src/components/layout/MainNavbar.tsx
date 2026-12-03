import { useId, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'

import { useAuth } from '../../hooks/useAuth'
import { useTheme } from '../../hooks/useTheme'

/**
 * Compact CarPool brand mark: a location pin with two dots representing
 * people sharing a journey. It is decorative because the link has a label.
 */
function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm ${className ?? ''}`}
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

/** NavLink supplies the active state and aria-current for the current route. */
const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-control px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-offset-2 ${
    isActive
      ? 'bg-primary-soft text-primary'
      : 'text-muted hover:bg-surface-muted hover:text-foreground'
  }`

export default function MainNavbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const { theme, changeTheme } = useTheme()
  const navigate = useNavigate()
  const profileMenuId = useId()

  // Keep the account menu state local to the navbar; no global UI state is needed.
  const [isProfileOpen, setIsProfileOpen] = useState(false)

  // End the current session and send the user to the existing login route.
  const handleLogout = () => {
    logout()
    setIsProfileOpen(false)
    navigate('/login', { replace: true })
  }

  // The auth context exposes an email, so use its first character as the avatar.
  const avatarInitial = user?.email?.charAt(0).toUpperCase() ?? 'U'

  return (
    <header className="glass sticky top-0 z-[60] border-x-0 border-t-0">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex min-h-20 max-w-[1600px] items-center justify-between gap-3 px-4 sm:gap-5 sm:px-6 lg:px-8"
      >
        {/* The brand link is the persistent route back to the public homepage. */}
        <Link
          to="/"
          onClick={() => setIsProfileOpen(false)}
          className="group flex min-w-0 shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-offset-4 sm:gap-3"
          aria-label="CarPool homepage"
        >
          <BrandMark className="size-10 transition-transform duration-200 group-hover:scale-[1.04] sm:size-11" />
          <span className="min-w-0">
            <span className="block text-lg font-extrabold leading-tight tracking-tight text-foreground sm:text-xl">
              Car<span className="text-primary">Pool</span>
            </span>
            <span className="hidden text-[11px] leading-4 text-muted sm:block">
              Every journey, better together.
            </span>
          </span>
        </Link>

        {/* Keep public links and account controls aligned in one responsive group. */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <NavLink
            to="/"
            end
            className={(state) => `hidden sm:inline-flex ${navLinkClass(state)}`}
          >
            Home
          </NavLink>

          {isAuthenticated ? (
            <div
              className="relative ml-1 sm:ml-2"
              onKeyDown={(event) => {
                // Escape closes the menu while focus remains on its control.
                if (event.key === 'Escape') setIsProfileOpen(false)
              }}
            >
              <button
                type="button"
                onClick={() => setIsProfileOpen((open) => !open)}
                aria-expanded={isProfileOpen}
                aria-haspopup="menu"
                aria-controls={profileMenuId}
                aria-label="Account menu"
                className="flex min-h-11 items-center gap-2 rounded-full border border-border/80 bg-surface/80 p-1 pr-2.5 transition-colors hover:border-primary/30 hover:bg-surface-muted focus-visible:outline-offset-2 sm:pr-3"
              >
                <span className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground ring-2 ring-primary/10">
                  {avatarInitial}
                </span>
                <span className="hidden max-w-40 text-left sm:block">
                  <span className="block truncate text-sm font-semibold leading-tight text-foreground">
                    {user?.email}
                  </span>
                  <span className="block text-xs capitalize text-muted">
                    {user?.role}
                  </span>
                </span>
                <svg
                  className={`size-4 text-muted transition-transform duration-200 ${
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

              {isProfileOpen && (
                <>
                  {/* This full-screen layer closes the dropdown when users click away. */}
                  <button
                    type="button"
                    aria-label="Close account menu"
                    tabIndex={-1}
                    onClick={() => setIsProfileOpen(false)}
                    className="fixed inset-0 z-40 cursor-default"
                  />

                  <div
                    id={profileMenuId}
                    aria-label="Account options"
                    className="animate-fade-up absolute right-0 z-50 mt-3 w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border bg-surface shadow-pop"
                  >
                    <div className="flex items-center gap-3 border-b border-border bg-surface-muted/70 px-4 py-4">
                      <span
                        aria-hidden="true"
                        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground"
                      >
                        {avatarInitial}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs text-muted">Signed in as</p>
                        <p className="truncate text-sm font-semibold text-foreground">
                          {user?.email}
                        </p>
                        <p className="badge mt-1.5 capitalize">{user?.role} account</p>
                      </div>
                    </div>

                    <div className="border-b border-border px-3 py-3">
                      <p className="mb-2 text-xs font-semibold text-muted">Appearance</p>
                      <div
                        aria-label="Choose colour theme"
                        className="grid grid-cols-3 gap-1 rounded-xl bg-surface-muted p-1"
                      >
                        {([
                          { value: 'light', label: 'Light', icon: 'sun' },
                          { value: 'dark', label: 'Dark', icon: 'moon' },
                          { value: 'system', label: 'System', icon: 'monitor' },
                        ] as const).map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            aria-label={`${option.label} theme`}
                            aria-pressed={theme === option.value}
                            onClick={() => changeTheme(option.value)}
                            className={`flex min-h-10 flex-col items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-offset-2 ${
                              theme === option.value
                                ? 'bg-surface text-primary shadow-sm'
                                : 'text-muted hover:text-foreground'
                            }`}
                          >
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="size-4"
                            >
                              {option.icon === 'sun' && (
                                <>
                                  <circle cx="12" cy="12" r="4" />
                                  <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
                                </>
                              )}
                              {option.icon === 'moon' && (
                                <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z" />
                              )}
                              {option.icon === 'monitor' && (
                                <>
                                  <rect x="3" y="4" width="18" height="13" rx="2" />
                                  <path d="M8 21h8m-4-4v4" />
                                </>
                              )}
                            </svg>
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1 p-2">
                      <Link
                        to="/dashboard"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:bg-surface-muted"
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          fill="none"
                          className="size-5 text-muted"
                        >
                          <rect x="3.5" y="3.5" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.7" />
                          <rect x="13.5" y="3.5" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.7" />
                          <rect x="3.5" y="13.5" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.7" />
                          <rect x="13.5" y="13.5" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.7" />
                        </svg>
                        Dashboard
                      </Link>

                      {/* Profile/settings destinations are omitted until those pages exist. */}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-danger transition-colors hover:bg-danger/10 focus-visible:bg-danger/10"
                      >
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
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
                className="btn-primary ml-1 px-4 py-2 text-sm shadow-card sm:ml-2"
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
