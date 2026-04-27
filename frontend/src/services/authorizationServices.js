import api from "./api";

const authorizationServices = {
    async login(email, password) {
        try {
            const response = await api.post("/users/login", {
                email,
                password,
            });

            if (response.data.token) {
                localStorage.setItem("token", response.data.token);
            };

            return response.data;
        } catch (error) {
            console.log("Error in login", error.response?.data);
            
            throw error;
        }
    },

    async register(username, email, password) {
        try {
            const response = await api.post("/users/register", {
                username,
                email,
                password,
            });

            return response.data;
        } catch (error) {
            console.log("Error in register", error.response?.data);

            throw error;
        }
    },
};

export default authorizationServices;