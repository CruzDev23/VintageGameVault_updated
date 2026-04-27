import api from "./api";

const productService = {
    async getAllProducts(params = {}) {
        try {
            const response = await api.get("/products", { params });
            return response.data;
        } catch (error) {
            console.log("Error in getAllProducts", error.response?.data);
            throw error;
        }
    },

    async getProductById(id) {
        try {
            const response = await api.get(`/products/${id}`);
            return response.data;
        } catch (error) {
            console.log("Error in getProductById", error.response?.data);
            throw error;
        }
    },

    async createProduct(productData) {
        try {
            const response = await api.post("/products", productData);
            return response.data;
        } catch (error) {
            console.log("Error in createProduct", error.response?.data);
            throw error;
        }
    },

    async updateProduct(id, productData) {
        try {
            const response = await api.put(`/products/${id}`, productData);
            return response.data;
        } catch (error) {
            console.log("Error in updateProduct", error.response?.data);
            throw error;
        }
    },

    async deleteProduct(id) {
        try {
            const response = await api.delete(`/products/${id}`);
            return response.data;
        } catch (error) {
            console.log("Error in deleteProduct", error.response?.data);
            throw error;
        }
    },
};

export default productService;