
const API_ENDPOINTS = {
  // Server health check
  health: '/health',

  // Authentication
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    me: '/auth/me',
  },

  // Airport autocomplete
  airports: '/airports',

  // Flight search and seat selection
  flights: {
    search: '/flights/search',
    seats: (flightId) => `/flights/${flightId}/seats`,
    quote: (flightId) => `/flights/${flightId}/quote`,
  },

  // Payment and Razorpay verification
  payments: {
    order: '/payments/order',
    verify: '/payments/verify',
  },

  // Passenger bookings
  bookings: {
    mine: '/bookings/me',
    byPnr: (pnr) => `/bookings/${pnr}`,
    cancel: (pnr) => `/bookings/${pnr}/cancel`,
    ticket: (pnr) => `/bookings/${pnr}/ticket`,
    status: (pnr) => `/bookings/${pnr}/status`,
  },

  // Admin operations
  admin: {
    flights: '/admin/flights',
    bookings: '/admin/bookings',
    cancelFlight: (flightId) =>
      `/admin/flights/${flightId}/cancel`,
    refund: (pnr) => `/admin/bookings/${pnr}/refund`,
  },
}

export default API_ENDPOINTS
