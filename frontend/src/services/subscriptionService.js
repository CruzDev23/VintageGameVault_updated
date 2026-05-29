import api from './api'


const subscriptionService = {
  async subscribe(email) {
    const response = await api.post('/subscriptions', { email })
    return response.data
  },
  async getAllSubscriptions() {
    const response = await api.get('/subscriptions')
    return response.data
  },
  async deleteSubscription(id) {
    const response = await api.delete(`/subscriptions/${id}`)
    return response.data
  },
}

export default subscriptionService
