import api from '../../api/axios'
import API_ENDPOINTS from '../../api/endpoints'

export async function checkPnrStatus(pnr, lastName) {
  const response = await api.get(
    API_ENDPOINTS.bookings.status(pnr),
    {
      params: {
        lastName,
      },
    }
  )

  return response.data
}