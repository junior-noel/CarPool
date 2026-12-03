import { NavLink } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

interface NavigationItem {
  label: string
  path: string
  icon: 'overview' | 'applications' | 'users' | 'rides' | 'find' | 'vehicles' | 'bookings'
}

interface DashboardSidebarProps {
  isOpen: boolean
  onClose: () => void
}

/** Small inline icons keep the navigation crisp without adding an icon package. */
function NavigationIcon({ name }: { name: NavigationItem['icon'] }) {
  const common = {
    className: 'size-5 shrink-0',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  }

  switch (name) {
    case 'overview':
      return <svg {...common}><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></svg>
    case 'applications':
      return <svg {...common}><path d="M7 3.5h7l4 4v13H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z" /><path d="M14 3.5v4h4M9 12h6M9 16h6" /></svg>
    case 'users':
      return <svg {...common}><circle cx="9" cy="8" r="3.2" /><path d="M3.5 20v-1.2A5.5 5.5 0 0 1 9 13.3a5.5 5.5 0 0 1 5.5 5.5V20M16 5.2a3.2 3.2 0 0 1 0 6.2M17 14a5.2 5.2 0 0 1 3.5 4.9V20" /></svg>
    case 'rides':
    case 'vehicles':
      return <svg {...common}><path d="m5 11 1.4-4.2A2.5 2.5 0 0 1 8.8 5h6.4a2.5 2.5 0 0 1 2.4 1.8L19 11M4 11h16v7H4z" /><path d="M7 18v1.5M17 18v1.5M7 14h.01M17 14h.01" /></svg>
    case 'find':
      return <svg {...common}><circle cx="10.8" cy="10.8" r="6.3" /><path d="m15.5 15.5 4.2 4.2M8.5 10.8h4.6M10.8 8.5v4.6" /></svg>
    case 'bookings':
      return <svg {...common}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3.5v3M16 3.5v3M4 9.5h16M8 13h3M8 16.5h6" /></svg>
    default:
      return null
  }
}

export default function DashboardSidebar({ isOpen, onClose }: DashboardSidebarProps) {
  const { user } = useAuth()
  const role = user?.role?.toLowerCase() ?? 'user'

  // Navigation remains driven by the backend role; this only changes presentation.
  const navigation: NavigationItem[] =
    role === 'admin'
      ? [
          { label: 'Overview', path: '/dashboard', icon: 'overview' },
          { label: 'Applications', path: '/dashboard/applications', icon: 'applications' },
          { label: 'Users', path: '/dashboard/users', icon: 'users' },
          { label: 'Rides', path: '/dashboard/rides', icon: 'rides' },
        ]
      : role === 'driver'
        ? [
            { label: 'Overview', path: '/dashboard', icon: 'overview' },
            { label: 'Find rides', path: '/dashboard/find-rides', icon: 'find' },
            { label: 'My vehicles', path: '/dashboard/vehicles', icon: 'vehicles' },
            { label: 'My rides', path: '/dashboard/my-rides', icon: 'rides' },
            { label: 'Bookings', path: '/dashboard/bookings', icon: 'bookings' },
          ]
        : [
            { label: 'Overview', path: '/dashboard', icon: 'overview' },
            { label: 'Find rides', path: '/dashboard/find-rides', icon: 'find' },
            { label: 'My bookings', path: '/dashboard/bookings', icon: 'bookings' },
          ]

  return (
    <>
      {/* The mobile backdrop starts below the shared navbar so the brand stays reachable. */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onClose}
          className="fixed inset-x-0 bottom-0 top-20 z-40 bg-slate-950/45 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        aria-label="Dashboard sidebar"
        className={`fixed inset-x-0 bottom-0 top-20 z-50 flex w-[min(18rem,85vw)] flex-col border-r border-border bg-surface shadow-pop transition-transform duration-200 ease-out motion-reduce:transition-none lg:sticky lg:top-20 lg:z-10 lg:h-[calc(100dvh-5rem)] lg:min-h-0 lg:w-64 lg:shrink-0 lg:translate-x-0 lg:shadow-none ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="border-b border-border px-5 pb-4 pt-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">Workspace</p>
          <p className="mt-1 text-sm font-semibold text-foreground">Your activities</p>
        </div>

        <nav aria-label="Dashboard navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/dashboard'}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-offset-2 ${
                  isActive
                    ? 'bg-primary-soft text-primary shadow-sm'
                    : 'text-muted hover:bg-surface-muted hover:text-foreground'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`flex size-8 items-center justify-center rounded-lg transition-colors ${isActive ? 'bg-primary/10 text-primary' : 'text-muted group-hover:text-foreground'}`}>
                    <NavigationIcon name={item.icon} />
                  </span>
                  <span className="flex-1">{item.label}</span>
                  {isActive && <span aria-hidden="true" className="h-5 w-1 rounded-full bg-primary" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Keep account context available without duplicating the sign-out action. */}
        <div className="border-t border-border p-4">
          <div className="rounded-xl border border-border/70 bg-surface-muted/70 p-3">
            <p className="text-[11px] font-medium text-muted">Signed in as</p>
            <p className="mt-1 truncate text-sm font-semibold text-foreground">{user?.email}</p>
            <div className="mt-2 flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
              <p className="text-xs font-medium capitalize text-muted">{role} account</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
