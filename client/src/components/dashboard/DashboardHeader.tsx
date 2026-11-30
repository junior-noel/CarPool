
interface DashboardHeaderProps {
  onMenuClick: () => void
}

export default function DashboardHeader({
  onMenuClick,
}: DashboardHeaderProps) {
  return (
    <header className="flex h-20 items-center gap-4 border-b border-border bg-surface px-4 sm:px-6 lg:px-8">
      {/* Mobile users open the dashboard sidebar using this button. */}
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open dashboard navigation"
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-border text-xl text-foreground hover:bg-surface-muted lg:hidden"
      >
        ☰
      </button>

      <div>
        <h1 className="text-lg font-bold text-foreground sm:text-xl">
          Dashboard
        </h1>

        <p className="hidden text-xs text-muted sm:block">
          Manage your CarPool activities.
        </p>
      </div>
    </header>
  )
}
