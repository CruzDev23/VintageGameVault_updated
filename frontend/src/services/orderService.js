import api from "./api";

const orderService = {
  async createOrder(orderData) {
    try {
      const response = await api.post("/orders", orderData);
      return response.data;
    } catch (error) {
      console.log("Error in createOrder", error.response?.data);
      throw error;
    }
  },
};

export default orderService;
