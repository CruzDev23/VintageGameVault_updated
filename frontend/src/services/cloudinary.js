
const uploadImageToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "VintageGameVault");
    const res = await fetch("https://api.cloudinary.com/v1_1/daaylyqp2/image/upload", {
        method: "POST",
        body: formData,
    });
    const data = await res.json();
    if (!res.ok || !data.secure_url) {
        const errorMsg = data.error?.message || "Unknown error uploading image";
        throw new Error(errorMsg);
    }
    return data.secure_url;
};

export default uploadImageToCloudinary;