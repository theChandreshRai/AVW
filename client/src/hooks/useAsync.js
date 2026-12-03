
import { useCallback, useEffect, useState } from 'react'

function useAsync(asyncFunction) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  const execute = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const result = await asyncFunction()
      setData(result)
      return result
    } catch (err) {
      setError(err)
      return null
    } finally {
      setLoading(false)
    }
  }, [asyncFunction])

  useEffect(() => {
    let cancelled = false

    // Start the initial request asynchronously.
    Promise.resolve()
      .then(() => {
        if (!cancelled) {
          return asyncFunction()
        }
        return null
      })
      .then((result) => {
        if (!cancelled) {
          setData(result)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err)
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [asyncFunction])

  return {
    data,
    error,
    loading,
    reload: execute,
  }
}

export default useAsync
