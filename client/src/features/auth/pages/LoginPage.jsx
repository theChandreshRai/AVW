
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Plane, ShieldCheck } from 'lucide-react'

import { useAuth } from '../../../context/AuthContext'
import { errMsg } from '../../../api/axios'

function LoginPage() {
  const { login, isAuthenticated, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const redirectTo = location.state?.from?.pathname || '/'

  if (authLoading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <p className="text-slate-500">Loading your account...</p>
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      await login({ email: email.trim(), password })
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(errMsg(err))
    } finally {
      setSubmitting(false)
    }
  }

  function fillDemoCredentials() {
    setEmail('demo@skybook.test')
    setPassword('Demo@123')
    setError('')
  }

  return (
    <main className="min-h-[calc(100vh-73px)] px-4 py-10 sm:px-6 lg:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60 lg:grid-cols-2">

        <section className="flex flex-col justify-between bg-[#101d35] p-8 text-white sm:p-12">
          <div>
            <div className="flex items-center gap-2">
              <Plane size={27} className="text-blue-400" />
              <span className="text-xl font-bold">SkyBook</span>
            </div>

            <p className="mt-16 text-sm font-semibold uppercase tracking-[0.2em] text-blue-300">
              Welcome aboard
            </p>

            <h1 className="mt-4 text-4xl font-bold leading-tight sm:text-5xl">
              Your next journey starts with a sign in.
            </h1>

            <p className="mt-6 max-w-sm leading-7 text-slate-300">
              Sign in to explore flights, manage your bookings,
              and keep your travel plans in one place.
            </p>
          </div>

          <div className="mt-16 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
            <ShieldCheck className="shrink-0 text-blue-300" size={25} />
            <div>
              <p className="text-sm font-semibold">Your account, protected</p>
              <p className="mt-1 text-xs text-slate-300">
                Secure authentication for your SkyBook account.
              </p>
            </div>
          </div>
        </section>

        <section className="p-8 sm:p-12">
          <div className="mx-auto max-w-md">
            <p className="text-sm font-semibold text-blue-600">
              ACCOUNT ACCESS
            </p>

            <h2 className="mt-3 text-3xl font-bold text-[#101d35]">
              Sign in
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Enter your account details to continue.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Email address
                </label>

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 pr-12 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Signing in...' : 'Sign in to SkyBook'}
              </button>
            </form>

            <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
              <p className="text-sm font-semibold text-[#101d35]">
                Testing the demo?
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                Fill in the demo passenger account credentials automatically.
              </p>
              <button
                type="button"
                onClick={fillDemoCredentials}
                className="mt-3 text-sm font-semibold text-blue-700 hover:text-blue-900"
              >
                Use demo account
              </button>
            </div>

            <p className="mt-8 text-center text-sm text-slate-600">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="font-semibold text-blue-600 hover:text-blue-800"
              >
                Create one
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}

export default LoginPage
