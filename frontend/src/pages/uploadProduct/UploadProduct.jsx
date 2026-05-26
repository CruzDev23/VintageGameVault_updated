import { useState } from "react";
import Tooltip from "../../components/tooltip/Tooltip";
import "../../components/tooltip/Tooltip.css";
import productService from "../../services/productService";
import userGameService from "../../services/userGameService";
import cloudinaryService from "../../services/cloudinary";
import "./UploadProduct.css";

const UploadProduct = () => {
  const [formData, setFormData] = useState({
    title: "",
    platform: "NES",
    price: "",
    stock: "",
    year: "",
  });
  const [tooltip, setTooltip] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      let imageUrl;
      if (selectedFile) {
        setUploadingImage(true);
        imageUrl = await cloudinaryService.uploadImage(selectedFile);
      }

      const product = await productService.createProduct({
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
        year: Number(formData.year),
        imageUrl,
      });

  
      if (product && (product._id || product.product?._id)) {
        const productId = product._id || product.product._id;
        try {
          await userGameService.addUserGame({ productId, status: "owned" });
        } catch {}
      }

      setTooltip({ message: "Product uploaded!", type: "success" });
      setFormData({ title: "", platform: "NES", price: "", stock: "", year: "" });
      setSelectedFile(null);
    } catch (error) {
      const message = error?.response?.data?.message || "Error uploading product";
      setTooltip({ message, type: "error" });
    } finally {
      setUploadingImage(false);
    }
  };

  return (
    <section className="upload-product-page">
      {tooltip && (
        <Tooltip message={tooltip.message} type={tooltip.type} onClose={() => setTooltip(null)} />
      )}
      <div className="upload-product-card">
        <h1 className="upload-product-title">Upload Product</h1>
        <form className="upload-product-form" onSubmit={handleSubmit}>
          <div className="upload-product-form__field">
            <label className="upload-product-form__label" htmlFor="title">Title</label>
            <input className="upload-product-form__input" id="title" name="title" type="text" value={formData.title} onChange={handleChange} required />
          </div>

          <div className="upload-product-form__field">
            <label className="upload-product-form__label" htmlFor="platform">Platform</label>
            <select className="upload-product-form__input" id="platform" name="platform" value={formData.platform} onChange={handleChange}>
          <option>NES</option>
          <option>SNES</option>
          <option>N64</option>
          <option>Genesis</option>
          <option>PS1</option>
          <option>GameBoy</option>
          <option>Master System</option>
          <option>Dreamcast</option>
          <option>Game Gear</option>
          <option>Saturn</option>
            </select>
          </div>

          <div className="upload-product-form__field">
            <label className="upload-product-form__label" htmlFor="price">Price</label>
            <input className="upload-product-form__input" id="price" name="price" type="number" step="0.01" min="0.01" value={formData.price} onChange={handleChange} required />
            {formData.price !== "" && Number(formData.price) < 0 && (
              <span className="upload-product-form__error">Price can't be negative</span>
            )}
          </div>

          <div className="upload-product-form__field">
            <label className="upload-product-form__label" htmlFor="stock">Stock</label>
            <input className="upload-product-form__input" id="stock" name="stock" type="number" min="0" value={formData.stock} onChange={handleChange} required />
          </div>

          <div className="upload-product-form__field">
            <label className="upload-product-form__label" htmlFor="year">Year</label>
            <input className="upload-product-form__input" id="year" name="year" type="number" value={formData.year} onChange={handleChange} required />
          </div>

          <div className="upload-product-form__field">
            <label className="upload-product-form__label" htmlFor="image">Image</label>
            <input
              className="upload-product-form__input"
              id="image"
              name="image"
              type="file"
              accept="image/*"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
            />
          </div>

          <button className="upload-product-form__button" type="submit" disabled={uploadingImage}>
            {uploadingImage ? "Uploading image..." : "Upload"}
          </button>
        </form>
      </div>
    </section>
  );
};

export default UploadProduct;