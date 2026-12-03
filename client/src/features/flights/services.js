import api from '../../api/axios'
import API_ENDPOINTS from '../../api/endpoints'

export async function getFlightSeats(flightId) {
  const response = await api.get(
    API_ENDPOINTS.flights.seats(flightId)
  )

  return response.data
}

export async function getFlightQuote(
  flightId,
  cabin,
  passengers
) {
  const response = await api.get(
    API_ENDPOINTS.flights.quote(flightId),
    {
      params: {
        cabin,
        passengers,
      },
    }
  )

  return response.data
}