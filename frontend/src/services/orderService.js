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
  async getAllOrders() {
    try {
      const response = await api.get("/orders?scope=all");
      return response.data;
    } catch (error) {
      console.log("Error in getAllOrders", error.response?.data);
      throw error;
    }
  },
  async updateOrderStatus(orderId, status) {
    try {
      const response = await api.put(`/orders/${orderId}`, { status });
      return response.data;
    } catch (error) {
      console.log("Error in updateOrderStatus", error.response?.data);
      throw error;
    }
  },
};

export default orderService;
