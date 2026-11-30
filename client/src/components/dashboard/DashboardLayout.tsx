
import { useState } from 'react'
import { Outlet } from 'react-router-dom'

import MainNavbar from '../layout/MainNavbar'
import DashboardSidebar from './DashboardSidebar'
import DashboardHeader from './DashboardHeader'

export default function DashboardLayout() {
  // Controls the sidebar on smaller screens.
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background">
      {/* The same main navigation is shared with the public website. */}
      <MainNavbar />

      <div className="min-h-[calc(100vh-5rem)] lg:flex">

        {/* Dashboard-specific navigation remains separate. */}
        <DashboardSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        <div className="min-w-0 flex-1">
          {/* DashboardHeader now contains page-level information,
              not another brand header or account menu. */}
          <DashboardHeader
            onMenuClick={() => setIsSidebarOpen(true)}
          />

          <main className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
