import axios from 'axios'

import {
  attachMockAdapter,
} from '../mocks/mockAdapter'

// Import feature mock registrations.
// These register their endpoints before the adapter starts.
import '../features/auth/mocks'

import '../features/search/mocks'

const API_BASE_URL = import.meta.env.VITE_API_URL

export const TOKEN_KEY = 'skybook_token'

export const USE_MOCKS =
  import.meta.env.VITE_USE_MOCKS === 'true'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
})

// Attach the local mock adapter only when explicitly enabled.
if (USE_MOCKS) {
  attachMockAdapter(api)
}

// Add the JWT to requests when the user is logged in.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// Handle common backend errors centrally.
api.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error.response?.status
    const data = error.response?.data
    const requestUrl = error.config?.url ?? ''

    // Handle expired or invalid sessions.
    if (
      status === 401
      && !requestUrl.includes('/auth/login')
      && !requestUrl.includes('/auth/register')
    ) {
      localStorage.removeItem(TOKEN_KEY)

      window.dispatchEvent(
        new CustomEvent('auth:unauthorized')
      )

      if (window.location.pathname !== '/login') {
        window.location.assign('/login')
      }
    }

    // Handle seats booked by another passenger.
    if (
      status === 409
      && data?.code === 'SEAT_TAKEN'
    ) {
      window.dispatchEvent(
        new CustomEvent('seats-taken', {
          detail: {
            message: data.error,
            takenSeats: data.takenSeats ?? [],
          },
        })
      )
    }

    return Promise.reject(error)
  }
)

export function errMsg(error) {
  return (
    error.response?.data?.error
    || error.message
    || 'Something went wrong. Please try again.'
  )
}

export function errCode(error) {
  return error.response?.data?.code ?? null
}

export default api