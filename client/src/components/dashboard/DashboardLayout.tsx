import { useState } from 'react'
import { Outlet } from 'react-router-dom'

import MainNavbar from '../layout/MainNavbar'
import DashboardSidebar from './DashboardSidebar'
import DashboardHeader from './DashboardHeader'

export default function DashboardLayout() {
  // This state controls the mobile drawer; desktop keeps the sidebar in the layout.
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background">
      {/* The shared navbar preserves a consistent route back to the public homepage. */}
      <MainNavbar />

      <div className="min-h-[calc(100dvh-5rem)] lg:flex lg:items-start">
        <DashboardSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        <div className="min-w-0 flex-1">
          {/* Page-level dashboard heading stays separate from the global navbar. */}
          <DashboardHeader onMenuClick={() => setIsSidebarOpen(true)} />

          <main className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
