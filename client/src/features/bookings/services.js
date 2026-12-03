import api from '../../api/axios'
import API_ENDPOINTS from '../../api/endpoints'

export async function getMyBookings() {
  const response = await api.get(
    API_ENDPOINTS.bookings.mine
  )

  return response.data
}

export async function getBookingByPnr(pnr) {
  const response = await api.get(
    API_ENDPOINTS.bookings.byPnr(pnr)
  )

  return response.data
}

export async function cancelBooking(pnr) {
  const response = await api.post(
    API_ENDPOINTS.bookings.cancel(pnr)
  )

  return response.data
}

export async function downloadTicket(pnr) {
  const response = await api.get(
    API_ENDPOINTS.bookings.ticket(pnr),
    {
      responseType: 'blob',
    }
  )

  return response.data
}