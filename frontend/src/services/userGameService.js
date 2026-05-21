import api from './api'

const userGameService = {
  async getUserGames() {
    const response = await api.get('/user-games')
    return response.data
  },

  async addUserGame(payload) {
    const response = await api.post('/user-games', payload)
    return response.data
  },

  async updateUserGame(id, payload) {
    const response = await api.put(`/user-games/${id}`, payload)
    return response.data
  },

  async deleteUserGame(id) {
    const response = await api.delete(`/user-games/${id}`)
    return response.data
  },
}

export default userGameService
