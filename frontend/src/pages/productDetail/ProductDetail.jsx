import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import productService from "../../services/productService";
import { useCartContext } from "../../context/cartContext";
import gameCover from "../../assets/Game-Cover.jpg";
import './ProductDetail.css'

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCartContext();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    productService.getProductById(id).then((data) => {
      setProduct(data.product || data);
    });
  }, [id]);

  if (!product) return <h1 className="product-loading">Loading...</h1>;

  return (
    <section className="product-detail-page">
      <div className="product-detail-container">
        <div className="product-detail-image-wrapper">
          <img 
            className="product-detail-image" 
            src={product.imageUrl || gameCover}
            alt={product.title} 
          />
        </div>
        <div className="product-detail-info">
          <h1 className="product-detail-title">{product.title}</h1>
          <div className="product-detail-meta">
            <p className="product-detail-platform"><strong>Platform:</strong> {product.platform}</p>
            <p className="product-detail-year"><strong>Year:</strong> {product.year}</p>
            <p className="product-detail-stock"><strong>Stock:</strong> {product.stock} units</p>
          </div>
          <div className="product-detail-price-section">
            <p className="product-detail-price">${product.price}</p>
          </div>
          <button 
            className="product-detail-add-btn" 
            onClick={() => addToCart(product)}
          >
            Add to Cart
          </button>
        </div>
      </div>
      <button className="product-detail-back" onClick={() => navigate(-1)}>← Back</button>
    </section>
  );
};

export default ProductDetail;