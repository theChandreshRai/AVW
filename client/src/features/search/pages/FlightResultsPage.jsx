
import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  Plane,
  SlidersHorizontal,
  Clock3,
  Users,
} from 'lucide-react'

import { searchFlights } from '../services'
import { Loading, ErrorBox, Empty } from '../../../components/ui/PageState'
import {
  formatDate,
  formatDuration,
  formatINR,
  formatTime,
} from '../../../utils/format'

const SORT_OPTIONS = [
  { value: 'cheapest', label: 'Cheapest' },
  { value: 'fastest', label: 'Fastest' },
  { value: 'earliest', label: 'Earliest' },
]

function FlightResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const queryString = searchParams.toString()

  const from = searchParams.get('from') || ''
  const to = searchParams.get('to') || ''
  const date = searchParams.get('date') || ''
  const passengers = searchParams.get('passengers') || '1'
  const cabin = searchParams.get('class') || 'ECONOMY'
  const sort = searchParams.get('sort') || 'cheapest'

  const [result, setResult] = useState({
    query: '',
    flights: [],
    count: 0,
    loading: true,
    error: null,
  })

  const [filtersOpen, setFiltersOpen] = useState(false)

  useEffect(() => {
    let cancelled = false

    const params = new URLSearchParams(queryString)
    const origin = params.get('from')
    const destination = params.get('to')
    const travelDate = params.get('date')

    if (!origin || !destination || !travelDate) {
      Promise.resolve().then(() => {
        if (!cancelled) {
          setResult({
            query: queryString,
            flights: [],
            count: 0,
            loading: false,
            error: 'Search details are incomplete. Please search again.',
          })
        }
      })

      return () => {
        cancelled = true
      }
    }

    Promise.resolve()
      .then(() => {
        if (cancelled) return null

        return searchFlights(Object.fromEntries(params.entries()))
      })
      .then((response) => {
        if (!cancelled && response) {
          setResult({
            query: queryString,
            flights: response.flights ?? [],
            count: response.count ?? 0,
            loading: false,
            error: null,
          })
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setResult({
            query: queryString,
            flights: [],
            count: 0,
            loading: false,
            error:
              error.response?.data?.error ||
              error.message ||
              'Unable to load flights. Please try again.',
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [queryString])

  function updateFilter(key, value) {
    const nextParams = new URLSearchParams(searchParams)

    if (value === '' || value === null || value === undefined) {
      nextParams.delete(key)
    } else {
      nextParams.set(key, value)
    }

    setSearchParams(nextParams)
  }

  function selectSort(value) {
    updateFilter('sort', value)
  }

  const isCurrentQuery = result.query === queryString
  const loading = !isCurrentQuery || result.loading
  const flights = isCurrentQuery ? result.flights : []
  const error = isCurrentQuery ? result.error : null

  const airlineOptions = [
    ...new Map(
      flights.map((flight) => [
        flight.airline.code,
        flight.airline,
      ])
    ).values(),
  ]

  function handleFlightSelect(flight) {
    navigate(`/flights/${flight.id}/seats`, {
      state: {
        flight,
        passengers: Number(passengers),
        cabin,
        date,
      },
    })
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb]">
      <section className="bg-[#101d35] px-4 pb-8 pt-8 text-white md:px-8">
        <div className="mx-auto max-w-7xl">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-blue-200 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to search
          </button>

          <div className="flex flex-wrap items-center justify-between gap-5">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-blue-200">
                Your search results
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <div>
                  <h1 className="text-3xl font-bold">
                    {from || '---'}
                  </h1>
                  <p className="mt-1 text-sm text-slate-300">
                    Departure
                  </p>
                </div>

                <ArrowRightLeft
                  size={24}
                  className="text-blue-300"
                />

                <div>
                  <h1 className="text-3xl font-bold">
                    {to || '---'}
                  </h1>
                  <p className="mt-1 text-sm text-slate-300">
                    Destination
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-slate-200">
              <span className="flex items-center gap-2">
                <Clock3 size={16} />
                {date ? formatDate(`${date}T00:00:00`) : 'Date not selected'}
              </span>

              <span className="flex items-center gap-2">
                <Users size={16} />
                {passengers} {Number(passengers) === 1 ? 'Passenger' : 'Passengers'}
              </span>

              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
                {cabin}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 md:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#101d35]">
              Available flights
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {loading
                ? 'Searching available flights...'
                : `${result.count} flight${result.count === 1 ? '' : 's'} found`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setFiltersOpen((current) => !current)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#101d35] hover:bg-slate-50 lg:hidden"
          >
            <SlidersHorizontal size={17} />
            Filters
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          <aside
            className={`h-fit rounded-2xl border border-slate-200 bg-white p-5 ${
              filtersOpen ? 'block' : 'hidden'
            } lg:block`}
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-bold text-[#101d35]">Filters</h3>
              <button
                type="button"
                onClick={() => setSearchParams({
                  from,
                  to,
                  date,
                  passengers,
                  class: cabin,
                  sort,
                })}
                className="text-xs font-semibold text-[#4169E1] hover:underline"
              >
                Clear filters
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label
                  htmlFor="airline-filter"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Airline
                </label>

                <select
                  id="airline-filter"
                  value={searchParams.get('airline') || ''}
                  onChange={(event) => updateFilter('airline', event.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#4169E1]"
                >
                  <option value="">All airlines</option>
                  {airlineOptions.map((airline) => (
                    <option key={airline.code} value={airline.code}>
                      {airline.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="stops-filter"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Stops
                </label>

                <select
                  id="stops-filter"
                  value={searchParams.get('stops') || ''}
                  onChange={(event) => updateFilter('stops', event.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#4169E1]"
                >
                  <option value="">Any number of stops</option>
                  <option value="0">Non-stop</option>
                  <option value="1">1 stop</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="time-filter"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Departure time (IST)
                </label>

                <select
                  id="time-filter"
                  value={searchParams.get('timeSlot') || ''}
                  onChange={(event) => updateFilter('timeSlot', event.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#4169E1]"
                >
                  <option value="">Any time</option>
                  <option value="MORNING">Morning (05:00–12:00)</option>
                  <option value="AFTERNOON">Afternoon (12:00–17:00)</option>
                  <option value="EVENING">Evening (17:00–21:00)</option>
                  <option value="NIGHT">Night (21:00–05:00)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="min-price"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Minimum price (₹)
                </label>
                <input
                  id="min-price"
                  type="number"
                  min="0"
                  value={searchParams.get('minPrice') || ''}
                  onChange={(event) => updateFilter('minPrice', event.target.value)}
                  placeholder="No minimum"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#4169E1]"
                />
              </div>

              <div>
                <label
                  htmlFor="max-price"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Maximum price (₹)
                </label>
                <input
                  id="max-price"
                  type="number"
                  min="0"
                  value={searchParams.get('maxPrice') || ''}
                  onChange={(event) => updateFilter('maxPrice', event.target.value)}
                  placeholder="No maximum"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#4169E1]"
                />
              </div>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2">
              {SORT_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => selectSort(option.value)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    sort === option.value
                      ? 'bg-[#4169E1] text-white shadow-md shadow-blue-600/20'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {loading && (
              <Loading message="Finding available flights..." />
            )}

            {!loading && error && (
              <ErrorBox
                message={error}
                onRetry={() => setSearchParams(new URLSearchParams(queryString))}
              />
            )}

            {!loading && !error && flights.length === 0 && (
              <Empty
                title="No flights found"
                message="Try changing your travel date or search filters."
              />
            )}

            {!loading && !error && flights.length > 0 && (
              <div className="space-y-4">
                {flights.map((flight) => (
                  <article
                    key={flight.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <div className="p-5 md:p-6">
                      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#4169E1]">
                            <Plane size={21} />
                          </div>
                          <div>
                            <p className="font-bold text-[#101d35]">
                              {flight.airline.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {flight.flightNo} · {flight.airline.code}
                            </p>
                          </div>
                        </div>

                        {flight.priceTag && (
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${
                              flight.priceTag === 'GOOD_DEAL'
                                ? 'bg-emerald-50 text-emerald-700'
                                : flight.priceTag === 'PRICEY'
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {flight.priceTag.replace('_', ' ')}
                          </span>
                        )}
                      </div>

                      <div className="grid items-center gap-5 sm:grid-cols-[1fr_1.2fr_1fr]">
                        <div>
                          <p className="text-2xl font-bold text-[#101d35]">
                            {formatTime(flight.departureTime)}
                          </p>
                          <p className="mt-1 text-sm font-semibold text-slate-700">
                            {flight.origin.city} ({flight.origin.code})
                          </p>
                        </div>

                        <div className="text-center">
                          <p className="text-xs font-medium text-slate-500">
                            {formatDuration(flight.durationMinutes)}
                          </p>
                          <div className="my-2 flex items-center gap-2">
                            <div className="h-px flex-1 bg-slate-200" />
                            <Plane size={15} className="rotate-90 text-[#4169E1]" />
                            <div className="h-px flex-1 bg-slate-200" />
                          </div>
                          <p className="text-xs text-slate-500">
                            {flight.stops === 0
                              ? 'Non-stop'
                              : `${flight.stops} stop${flight.stops > 1 ? 's' : ''}${flight.via ? ` via ${flight.via}` : ''}`}
                          </p>
                        </div>

                        <div className="sm:text-right">
                          <p className="text-2xl font-bold text-[#101d35]">
                            {formatTime(flight.arrivalTime)}
                          </p>
                          <p className="mt-1 text-sm font-semibold text-slate-700">
                            {flight.destination.city} ({flight.destination.code})
                          </p>
                        </div>
                      </div>

                      <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-slate-100 pt-5">
                        <div>
                          <p className="text-xs text-slate-500">
                            {flight.cabin} · {flight.seatsAvailable} seats available
                          </p>
                          <p className="mt-1 text-2xl font-bold text-[#101d35]">
                            {formatINR(flight.fare)}
                          </p>
                          <p className="text-xs text-slate-500">
                            per passenger
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleFlightSelect(flight)}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#4169E1] px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                        >
                          Select flight
                          <ArrowRight size={17} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}

export default FlightResultsPage
