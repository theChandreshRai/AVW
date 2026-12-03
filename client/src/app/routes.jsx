import { Routes, Route, Navigate } from 'react-router-dom'
import featureRegistry from './registry'
import { useAuth } from '../context/AuthContext'

function LoadingScreen() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <p className="text-slate-600">Loading SkyBook...</p>
    </div>
  )
}

function AccessGuard({ access, children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <LoadingScreen />
  }

  if (access === 'user' && !user) {
    return <Navigate to="/login" replace />
  }

  if (access === 'admin' && user?.role !== 'ADMIN') {
    return <Navigate to="/" replace />
  }

  return children
}

function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6">
      <h1 className="text-3xl font-bold text-[#101d35]">
        Page not found
      </h1>
      <p className="mt-2 text-slate-600">
        The page you're looking for doesn't exist.
      </p>
    </div>
  )
}

function AppRoutes() {
  const registeredRoutes = featureRegistry.flatMap((feature) =>
    feature.routes.map((route) => ({
      ...route,
      featureId: feature.id,
    }))
  )

  return (
    <Routes>
      {registeredRoutes.map((route) => {
        const Page = route.component

        return (
          <Route
            key={`${route.featureId}-${route.path}`}
            path={route.path}
            element={
              <AccessGuard access={route.access}>
                <Page />
              </AccessGuard>
            }
          />
        )
      })}

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default AppRoutes