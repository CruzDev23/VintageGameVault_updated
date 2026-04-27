import api from './api'

const subscriptionService = {
  async subscribe(email) {
    const response = await api.post('/subscriptions', { email })
    return response.data
  },
}

export default subscriptionService
