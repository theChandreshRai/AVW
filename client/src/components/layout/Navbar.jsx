import { Link } from 'react-router-dom'
import { Plane, LogOut } from 'lucide-react'

import featureRegistry from '../../app/registry'
import { useAuth } from '../../context/AuthContext'

function Navbar() {
  const { user, isAdmin, logout, loading } = useAuth()

  const navItems = featureRegistry
    .flatMap((feature) => feature.navItems ?? [])
    .filter((item) => {
      if (item.access === 'user') return Boolean(user)
      if (item.access === 'admin') return isAdmin
      return true
    })
    .sort((a, b) => a.order - b.order)

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2">
          <Plane className="text-blue-600" size={25} />
          <span className="text-xl font-bold text-[#101d35]">
            SkyBook
          </span>
        </Link>

        <div className="flex items-center gap-6">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="text-sm font-medium text-slate-600 transition hover:text-blue-600"
            >
              {item.label}
            </Link>
          ))}

          {!loading && (
            user ? (
              <div className="flex items-center gap-4">
                <span className="hidden text-sm text-slate-600 sm:inline">
                  {user.name}
                </span>

                <button
                  type="button"
                  onClick={logout}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Login
              </Link>
            )
          )}
        </div>
      </nav>
    </header>
  )
}

export default Navbar