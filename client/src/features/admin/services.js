import api from '../../api/axios'
import API_ENDPOINTS from '../../api/endpoints'

export async function getAdminFlights(page = 1, limit = 20) {
  const response = await api.get(
    API_ENDPOINTS.admin.flights,
    {
      params: {
        page,
        limit,
      },
    }
  )

  return response.data
}

export async function getAdminBookings(page = 1, limit = 20) {
  const response = await api.get(
    API_ENDPOINTS.admin.bookings,
    {
      params: {
        page,
        limit,
      },
    }
  )

  return response.data
}

export async function cancelFlight(flightId) {
  const response = await api.post(
    API_ENDPOINTS.admin.cancelFlight(flightId)
  )

  return response.data
}

export async function refundBooking(pnr) {
  const response = await api.post(
    API_ENDPOINTS.admin.refund(pnr)
  )

  return response.data
}