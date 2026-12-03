import api from '../../api/axios'
import API_ENDPOINTS from '../../api/endpoints'

export async function searchAirports(query) {
  const response = await api.get(
    API_ENDPOINTS.airports,
    {
      params: {
        q: query,
      },
    }
  )

  return response.data
}

export async function searchFlights(searchParams) {
  const response = await api.get(
    API_ENDPOINTS.flights.search,
    {
      params: searchParams,
    }
  )

  return response.data
}