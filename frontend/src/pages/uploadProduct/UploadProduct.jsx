import { useState } from "react";
import productService from "../../services/productService";
import "./UploadProduct.css";

const UploadProduct = () => {
  const [formData, setFormData] = useState({
    title: "",
    platform: "NES",
    price: "",
    stock: "",
    year: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await productService.createProduct({
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
        year: Number(formData.year),
      });
      alert("Product uploaded!");
      setFormData({ title: "", platform: "NES", price: "", stock: "", year: "" });
    } catch {
      alert("Error uploading product");
    }
  };

  return (
    <section className="upload-product-page">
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
            <input className="upload-product-form__input" id="price" name="price" type="number" step="0.01" value={formData.price} onChange={handleChange} required />
          </div>

          <div className="upload-product-form__field">
            <label className="upload-product-form__label" htmlFor="stock">Stock</label>
            <input className="upload-product-form__input" id="stock" name="stock" type="number" min="0" value={formData.stock} onChange={handleChange} required />
          </div>

          <div className="upload-product-form__field">
            <label className="upload-product-form__label" htmlFor="year">Year</label>
            <input className="upload-product-form__input" id="year" name="year" type="number" value={formData.year} onChange={handleChange} required />
          </div>

          <button className="upload-product-form__button" type="submit">Upload</button>
        </form>
      </div>
    </section>
  );
};

export default UploadProduct;