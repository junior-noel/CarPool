
import { Outlet } from 'react-router-dom'

import MainNavbar from './MainNavbar'

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-background">
      {/* Shared navigation for visitors and authenticated users. */}
      <MainNavbar />

      {/* Public pages render below the navigation. */}
      <main className="min-h-[calc(100vh-5rem)]">
        <Outlet />
      </main>
    </div>
  )
}
