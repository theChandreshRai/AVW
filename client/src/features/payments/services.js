import api from '../../api/axios'
import API_ENDPOINTS from '../../api/endpoints'

export async function createPaymentOrder(orderData) {
  const response = await api.post(
    API_ENDPOINTS.payments.order,
    orderData
  )

  return response.data
}

export async function verifyPayment(verificationData) {
  const response = await api.post(
    API_ENDPOINTS.payments.verify,
    verificationData
  )

  return response.data
}