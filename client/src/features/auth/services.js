import api from '../../api/axios'
import API_ENDPOINTS from '../../api/endpoints'

export async function registerUser(userData) {
  const response = await api.post(
    API_ENDPOINTS.auth.register,
    userData
  )

  return response.data
}

export async function loginUser(credentials) {
  const response = await api.post(
    API_ENDPOINTS.auth.login,
    credentials
  )

  return response.data
}

export async function getCurrentUser() {
  const response = await api.get(
    API_ENDPOINTS.auth.me
  )

  return response.data
}