import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ArrowRightLeft,
  CalendarDays,
  Clock3,
  Luggage,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react'
import AirportAutocomplete from '../features/search/components/AirportAutocomplete'
import { USE_MOCKS } from '../api/axios'

function getToday() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function HomePage() {
  const navigate = useNavigate()

  const [from, setFrom] = useState(null)
  const [to, setTo] = useState(null)
  const [date, setDate] = useState(getToday())
  const [passengers, setPassengers] = useState(1)
  const [cabin, setCabin] = useState('ECONOMY')
  const [formError, setFormError] = useState('')

  function swapAirports() {
    setFrom(to)
    setTo(from)
  }

  function handleSearch(event) {
    event.preventDefault()
    setFormError('')

    if (!from || !to) {
      setFormError('Please select both departure and destination airports.')
      return
    }

    if (from.code === to.code) {
      setFormError('Departure and destination airports must be different.')
      return
    }

    const params = new URLSearchParams({
      from: from.code,
      to: to.code,
      date,
      passengers: String(passengers),
      class: cabin,
    })

    navigate(`/results?${params.toString()}`)
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#101d35]">
        <div className="absolute -right-32 -top-40 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute -bottom-48 left-1/3 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 pb-44 pt-16 md:px-8 md:pb-52 md:pt-24">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-blue-100">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              YOUR JOURNEY, MADE SIMPLE
            </div>

            <h1 className="text-4xl font-bold leading-tight tracking-tight text-white md:text-6xl">
              Explore the world.
              <br />
              <span className="text-blue-300">We'll handle the flight.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 md:text-lg">
              Discover flights, compare your options and plan your next
              journey with a simpler booking experience.
            </p>
          </div>
        </div>
      </section>

      {/* Search panel */}
      <section className="relative z-10 mx-auto -mt-32 max-w-7xl px-4 pb-16 md:-mt-36 md:px-8">
        <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-2xl shadow-slate-900/10 md:p-8">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xl font-bold text-[#101d35]">
                Book your flight
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Find the right flight for your next journey.
              </p>
            </div>

            {USE_MOCKS && (
              <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
                DEMO DATA MODE
              </span>
            )}
          </div>

          <form onSubmit={handleSearch}>
            {/* Airports */}
            <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-end">
              <AirportAutocomplete
                label="From"
                placeholder="Search departure city"
                selectedAirport={from}
                onSelect={setFrom}
              />

              <button
                type="button"
                onClick={swapAirports}
                aria-label="Swap departure and destination"
                className="mx-auto mb-1 flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-[#4169E1] transition hover:border-blue-300 hover:bg-blue-50"
              >
                <ArrowRightLeft size={19} />
              </button>

              <AirportAutocomplete
                label="To"
                placeholder="Search destination city"
                selectedAirport={to}
                onSelect={setTo}
              />
            </div>

            {/* Travel details */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label
                  htmlFor="departure-date"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
                >
                  Departure date
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 focus-within:border-[#4169E1]">
                  <CalendarDays size={19} className="text-[#4169E1]" />
                  <input
                    id="departure-date"
                    type="date"
                    min={getToday()}
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    required
                    className="w-full bg-transparent text-sm font-semibold text-[#101d35] outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="passengers"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
                >
                  Passengers
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3">
                  <Users size={19} className="text-[#4169E1]" />
                  <select
                    id="passengers"
                    value={passengers}
                    onChange={(event) =>
                      setPassengers(Number(event.target.value))
                    }
                    className="w-full bg-transparent text-sm font-semibold text-[#101d35] outline-none"
                  >
                    {Array.from({ length: 9 }, (_, index) => index + 1).map(
                      (count) => (
                        <option key={count} value={count}>
                          {count} {count === 1 ? 'Passenger' : 'Passengers'}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="cabin"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
                >
                  Travel class
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3">
                  <Luggage size={19} className="text-[#4169E1]" />
                  <select
                    id="cabin"
                    value={cabin}
                    onChange={(event) => setCabin(event.target.value)}
                    className="w-full bg-transparent text-sm font-semibold text-[#101d35] outline-none"
                  >
                    <option value="ECONOMY">Economy</option>
                    <option value="BUSINESS">Business</option>
                  </select>
                </div>
              </div>
            </div>

            {formError && (
              <p role="alert" className="mt-4 text-sm font-medium text-red-600">
                {formError}
              </p>
            )}

            <div className="mt-7 flex flex-col gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck size={16} className="text-emerald-600" />
                  Simple booking
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock3 size={16} className="text-emerald-600" />
                  Quick search
                </span>
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-3 rounded-xl bg-[#4169E1] px-8 py-4 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <Search size={18} />
                Search flights
                <ArrowRight size={18} />
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  )
}

export default HomePage