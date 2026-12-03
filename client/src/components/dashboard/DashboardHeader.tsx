interface DashboardHeaderProps {
  onMenuClick: () => void
}

export default function DashboardHeader({ onMenuClick }: DashboardHeaderProps) {
  return (
    <header className="flex min-h-16 items-center gap-3 border-b border-border/80 bg-surface/70 px-4 sm:px-6 lg:px-8">
      {/* The menu control is only needed when the desktop sidebar becomes a drawer. */}
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open dashboard navigation"
        className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-foreground shadow-sm transition-colors hover:bg-surface-muted focus-visible:outline-offset-2 lg:hidden"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>

      <div className="min-w-0">
        <h1 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">Dashboard</h1>
        <p className="hidden text-xs text-muted sm:block">Manage your CarPool activities.</p>
      </div>
    </header>
  )
}
