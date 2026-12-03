
import { useEffect, useState } from 'react'
import { searchAirports } from '../services'

function useAirportSearch(query) {
  const [result, setResult] = useState({
    query: '',
    airports: [],
    loading: false,
    error: null,
  })

  const trimmedQuery = query.trim()

  useEffect(() => {
    if (trimmedQuery.length < 2) {
      return
    }

    let cancelled = false

    const timer = setTimeout(async () => {
      setResult({
        query: trimmedQuery,
        airports: [],
        loading: true,
        error: null,
      })

      try {
        const response = await searchAirports(trimmedQuery)

        if (!cancelled) {
          setResult({
            query: trimmedQuery,
            airports: response.airports ?? [],
            loading: false,
            error: null,
          })
        }
      } catch (err) {
        if (!cancelled) {
          setResult({
            query: trimmedQuery,
            airports: [],
            loading: false,
            error:
              err.response?.data?.error ||
              'Unable to search airports. Please try again.',
          })
        }
      }
    }, 300)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [trimmedQuery])

  // Return fresh state for the current query only.
  if (trimmedQuery.length < 2) {
    return { airports: [], loading: false, error: null }
  }

  if (result.query !== trimmedQuery) {
    return { airports: [], loading: true, error: null }
  }

  return {
    airports: result.airports,
    loading: result.loading,
    error: result.error,
  }
}

export default useAirportSearch
