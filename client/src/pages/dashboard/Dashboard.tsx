
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

interface DashboardAction {
  title: string
  description: string
  path: string
  icon: string
}

export default function Dashboard() {
  const { user } = useAuth()

  const role = user?.role?.toLowerCase() ?? 'user'

  // Display different introductory content based on the actual backend role.
  const roleContent = {
    admin: {
      heading: 'Platform overview',
      description: 'Manage and monitor CarPool platform activities.',
    },
    driver: {
      heading: 'Welcome back, driver!', 
      description: 'Manage your vehicles, publish rides and keep track of bookings.',
    },
    user: {
      heading: 'Welcome to CarPool!',
      description: 'Discover rides, connect with drivers and manage your journeys.',
    },
  }

  const content =
    roleContent[role as keyof typeof roleContent] ?? roleContent.user

  // These are navigation shortcuts, not claims that the related modules
  // or their backend integrations have already been implemented.
  const actions: DashboardAction[] =
    role === 'admin'
      ? [
          {
            title: 'Review applications',
            description: 'Access driver and passenger applications.',
            path: '/dashboard/applications',
            icon: '▤',
          },
          {
            title: 'Manage users',
            description: 'View and manage platform users.',
            path: '/dashboard/users',
            icon: '♙',
          },
        ]
      : role === 'driver'
        ? [
            {
              title: 'Manage vehicles',
              description: 'Add and manage your registered vehicles.',
              path: '/dashboard/vehicles',
              icon: '🚘',
            },
            {
              title: 'Publish a ride',
              description: 'Create a ride for passengers travelling your way.',
              path: '/dashboard/my-rides',
              icon: '＋',
            },
            {
              title: 'Find rides',
              description: 'Explore available journeys.',
              path: '/dashboard/find-rides',
              icon: '⌕',
            },
          ]
        : [
            {
              title: 'Find a ride',
              description: 'Explore available rides for your destination.',
              path: '/dashboard/find-rides',
              icon: '⌕',
            },
            {
              title: 'My bookings',
              description: 'View and manage your ride bookings.',
              path: '/dashboard/bookings',
              icon: '▤',
            },
          ]

  return (
    <div className="space-y-8">
      {/* Welcome section */}
      <section>
        <p className="text-sm font-medium text-primary">
          CARPOOl WORKSPACE
        </p>

        <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
          {content.heading}
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted sm:text-base">
          {content.description}
        </p>
      </section>

      {/* Account summary uses only fields currently supplied by AuthContext. */}
      <section className="card">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-muted ">Your account</p>

            <p className="mt-1 break-all text-base font-semibold text-foreground">
              {user?.email}
            </p>

            <p className="mt-2 text-sm text-muted">
              Account role:{' '}
              <span className="font-semibold capitalize text-primary">
                {role}
              </span>
            </p>
          </div>

          <div className="badge w-fit">
            <span className="h-2 w-2 rounded-full bg-success" />
            Authenticated
          </div>
        </div>
      </section>

      {/* Quick actions provide clear entry points into the main modules. */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-foreground">
            Quick actions
          </h2>
          <p className="mt-1 text-sm text-muted">
            Choose what you would like to do next.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {actions.map((action) => (
            <Link
              key={action.path}
              to={action.path}
              className="card group transition-all hover:-translate-y-1 hover:border-primary/40"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-xl text-primary">
                {action.icon}
              </div>

              <h3 className="mt-4 font-semibold text-foreground group-hover:text-primary">
                {action.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-muted">
                {action.description}
              </p>

              <p className="mt-4 text-sm font-semibold text-primary">
                Open section →
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Activity statistics will be added after the relevant API endpoints
          and response structures have been verified. */}
      <section className="card">
        <h2 className="font-semibold text-foreground">Your activity</h2>

        <p className="mt-2 text-sm leading-6 text-muted">
          Your ride and booking activity will appear here once the dashboard
          is connected to the CarPool backend.
        </p>
      </section>
    </div>
  )
}
