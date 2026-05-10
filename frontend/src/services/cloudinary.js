import api from "./api";

const cloudinaryService = {
    async uploadImage(file) {
        const formData = new FormData();
        formData.append("image", file);
        const response = await api.post("/upload", formData, {
            headers: { "Content-Type": undefined },
        });
        return response.data.url;
    },
};

export default cloudinaryService;