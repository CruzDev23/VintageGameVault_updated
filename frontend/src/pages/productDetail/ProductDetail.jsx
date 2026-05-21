import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useParams, useNavigate } from "react-router-dom";
import productService from "../../services/productService";
import { useCartContext } from "../../context/cartContext";
import userGameService from "../../services/userGameService";
import toast from "react-hot-toast";
import gameCover from "../../assets/Game-Cover.jpg";
import './ProductDetail.css'


const normalizeProduct = (response) => response?.product || response;

const ProductLoadingSkeleton = () => (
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
);



const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCartContext();
  const [product, setProduct] = useState(null);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [wishlistId, setWishlistId] = useState(null);
  const [wishlistError, setWishlistError] = useState("");

  useEffect(() => {
    productService.getProductById(id).then((data) => {
      const loadedProduct = normalizeProduct(data);
      setProduct(loadedProduct);
    });
  }, [id]);

  useEffect(() => {
    const checkWishlist = async () => {
      if (!product || !product._id) return;
      try {
        const userGames = await userGameService.getUserGames();
        const found = userGames.find(
          (ug) => {
            const linkedProduct = ug.productId || ug.gameId;
            return linkedProduct && (linkedProduct._id === product._id || linkedProduct === product._id) && ug.status === "wishlisted";
          }
        );
        setInWishlist(!!found);
        setWishlistId(found ? found._id : null);
      } catch {
        setInWishlist(false);
        setWishlistId(null);
      }
    };
    checkWishlist();
  }, [product]);
  const handleRemoveFromWishlist = async () => {
    if (!wishlistId) return;
    setWishlistLoading(true);
    setWishlistError("");
    try {
      await userGameService.deleteUserGame(wishlistId);
      setInWishlist(false);
      setWishlistId(null);
      toast.success("Removed from wishlist.");
    } catch {
      setWishlistError("Error removing from wishlist");
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleAddToWishlist = async () => {
    setWishlistLoading(true);
    setWishlistError("");
    try {
      await userGameService.addUserGame({ productId: product._id, status: "wishlisted" });
      setInWishlist(true);
      toast.success("Added to wishlist successfully!");
    } catch {
      setWishlistError("Error adding to wishlist");
    } finally {
      setWishlistLoading(false);
    }
  };

  if (!product) {
    return <ProductLoadingSkeleton />;
  }

  const isOutOfStock = Number(product.stock) === 0;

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
          {isOutOfStock ? (
            inWishlist ? (
              <>
                <button
                  className="product-detail-add-btn product-detail-add-btn--secondary"
                  onClick={handleRemoveFromWishlist}
                  disabled={wishlistLoading}
                >
                  {wishlistLoading ? "Removing..." : "Remove from Wishlist"}
                </button>
              </>
            ) : (
              <button
                className="product-detail-add-btn"
                onClick={handleAddToWishlist}
                disabled={wishlistLoading}
              >
                {wishlistLoading ? "Adding..." : "Add to Wishlist"}
              </button>
            )
          ) : (
            <button
              className="product-detail-add-btn"
              onClick={() => addToCart(product)}
            >
              Add to Cart
            </button>
          )}
          {wishlistError && <p className="product-detail-message product-detail-message--error">{wishlistError}</p>}
        </div>
      </div>
      <button className="product-detail-back" onClick={() => navigate(-1)}>← Back</button>
    </section>
  );
};

export default ProductDetail;