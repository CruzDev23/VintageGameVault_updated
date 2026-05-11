import { useEffect, useState } from "react";
import { motion } from "framer-motion";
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

  if (!product) {
    return (
      <section className="product-loading" aria-label="Loading product detail">
        <motion.article
          className="product-loading__skeleton-card"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: [0.55, 1, 0.55], y: 0 }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <div className="product-loading__skeleton-image" />
          <div className="product-loading__skeleton-content">
            <span className="product-loading__skeleton-line product-loading__skeleton-line--title" />
            <span className="product-loading__skeleton-line" />
            <span className="product-loading__skeleton-line" />
            <span className="product-loading__skeleton-line product-loading__skeleton-line--price" />
          </div>
        </motion.article>
      </section>
    )
  }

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