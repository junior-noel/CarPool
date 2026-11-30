
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

interface NavigationItem {
  label: string
  path: string
  icon: string
}

interface DashboardSidebarProps {
  isOpen: boolean
  onClose: () => void
}

export default function DashboardSidebar({
  isOpen,
  onClose,
}: DashboardSidebarProps) {
  const { user } = useAuth()

  const role = user?.role?.toLowerCase() ?? 'user'

  // Navigation is selected according to the role supplied by the backend.
  const navigation: NavigationItem[] =
    role === 'admin'
      ? [
          { label: 'Overview', path: '/dashboard', icon: '▦' },
          { label: 'Applications', path: '/dashboard/applications', icon: '▤' },
          { label: 'Users', path: '/dashboard/users', icon: '♙' },
          { label: 'Rides', path: '/dashboard/rides', icon: '🚘' },
        ]
      : role === 'driver'
        ? [
            { label: 'Overview', path: '/dashboard', icon: '▦' },
            { label: 'Find rides', path: '/dashboard/find-rides', icon: '⌕' },
            { label: 'My vehicles', path: '/dashboard/vehicles', icon: '🚘' },
            { label: 'My rides', path: '/dashboard/my-rides', icon: '⇄' },
            { label: 'Bookings', path: '/dashboard/bookings', icon: '▤' },
          ]
        : [
            { label: 'Overview', path: '/dashboard', icon: '▦' },
            { label: 'Find rides', path: '/dashboard/find-rides', icon: '⌕' },
            { label: 'My bookings', path: '/dashboard/bookings', icon: '▤' },
          ]

  return (
    <>
      {/* The backdrop is restricted to the sidebar area below MainNavbar. */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onClose}
          className="fixed inset-x-0 top-20 bottom-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-x-0 top-20 bottom-0 z-50 flex w-72 flex-col border-r border-border bg-surface transition-transform duration-200 lg:static lg:z-auto lg:min-h-[calc(100vh-5rem)] lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Role-specific dashboard navigation. */}
        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-muted">
            Workspace
          </p>

          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/dashboard'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-soft text-primary'
                    : 'text-muted hover:bg-surface-muted hover:text-foreground'
                }`
              }
            >
              <span className="flex h-6 w-6 items-center justify-center text-lg">
                {item.icon}
              </span>

              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Account information remains visible at the bottom of the sidebar. */}
        <div className="border-t border-border p-4">
          <div className="rounded-xl bg-surface-muted p-3">
            <p className="text-xs text-muted">Signed in as</p>

            <p className="mt-1 truncate text-sm font-semibold text-foreground">
              {user?.email}
            </p>

            <p className="mt-1 text-xs capitalize text-primary">
              {role} account
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}
