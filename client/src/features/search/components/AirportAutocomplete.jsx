
import { useEffect, useRef, useState } from 'react'
import { MapPin, Search, X } from 'lucide-react'
import useAirportSearch from '../hooks/useAirportSearch'

function AirportAutocomplete({
  label,
  placeholder,
  selectedAirport,
  onSelect,
}) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  const { airports, loading, error } = useAirportSearch(
    open && !selectedAirport ? query : ''
  )

  // Show the selected airport, otherwise show what the user is typing.
  const inputValue = selectedAirport
    ? `${selectedAirport.city} (${selectedAirport.code})`
    : query

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [])

  function handleChange(event) {
    setQuery(event.target.value)
    onSelect(null)
    setOpen(true)
  }

  function handleSelect(airport) {
    setQuery('')
    onSelect(airport)
    setOpen(false)
  }

  function handleClear() {
    setQuery('')
    onSelect(null)
    setOpen(true)
  }

  return (
    <div ref={containerRef} className="relative min-w-0 flex-1">
      <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
        {label}
      </label>

      <div
        className={`flex items-center gap-3 rounded-xl border bg-white px-4 py-3 transition ${
          open
            ? 'border-[#4169E1] ring-4 ring-blue-100'
            : 'border-slate-200 hover:border-slate-300'
        }`}
      >
        <MapPin size={19} className="shrink-0 text-[#4169E1]" />

        <input
          type="text"
          value={inputValue}
          onChange={handleChange}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          autoComplete="off"
          aria-label={label}
          aria-expanded={open}
          className="w-full min-w-0 bg-transparent text-sm font-semibold text-[#101D35] outline-none placeholder:font-normal placeholder:text-slate-400"
        />

        {inputValue && (
          <button
            type="button"
            onClick={handleClear}
            aria-label={`Clear ${label}`}
            className="shrink-0 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {open && !selectedAirport && query.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          {loading && (
            <div className="px-4 py-4 text-sm text-slate-500">
              Searching airports...
            </div>
          )}

          {!loading && error && (
            <div className="px-4 py-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {!loading && !error && airports.length === 0 && (
            <div className="px-4 py-4 text-sm text-slate-500">
              No matching airports found.
            </div>
          )}

          {!loading &&
            !error &&
            airports.map((airport) => (
              <button
                key={airport.code}
                type="button"
                onClick={() => handleSelect(airport)}
                className="flex w-full items-center gap-3 border-b border-slate-100 px-4 py-3 text-left last:border-0 hover:bg-blue-50"
              >
                <div className="rounded-lg bg-blue-50 p-2 text-[#4169E1]">
                  <Search size={17} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#101D35]">
                    {airport.city}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {airport.name}
                  </p>
                </div>

                <span className="rounded-md bg-slate-100 px-2 py-1 text-sm font-bold text-slate-700">
                  {airport.code}
                </span>
              </button>
            ))}
        </div>
      )}
    </div>
  )
}

export default AirportAutocomplete
