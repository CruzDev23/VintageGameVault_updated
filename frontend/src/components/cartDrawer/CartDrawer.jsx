import { useNavigate } from 'react-router-dom'
import { useCartContext } from '../../context/cartContext'
import cartLogo from '../../assets/cart.svg'
import './CartDrawer.css'

const CartDrawer = ({ isOpen, onClose }) => {
  const navigate = useNavigate()
  const { cartItems, totalItems, totalPrice, updateQuantity, removeFromCart, clearCart } = useCartContext()

  if (!isOpen) return null

  const handleCheckout = () => {
    onClose?.()
    navigate('/checkout')
  }

  return (
    <aside className="cart-drawer" aria-label="Shopping cart drawer">
      <div className="cart-drawer__header">
        <img className="cart-drawer__logo" src={cartLogo} alt="Shopping cart" />
        <button className="cart-drawer__close-button" type="button" onClick={onClose}>Close</button>
      </div>

      <div className="cart-drawer__content">
        {cartItems.length === 0 ? (
          <p className="cart-drawer__empty-message">Your shopping cart is empty.</p>
        ) : (
          <ul className="cart-drawer__items-list">
            {cartItems.map((item) => (
              <li className="cart-drawer__item" key={item._id}>
                <h3 className="cart-drawer__item-title">{item.title || item.name || 'Game'}</h3>
                <p className="cart-drawer__item-price">Price: {Number(item.price || 0).toFixed(2)} EUR</p>
                <div className="cart-drawer__item-actions">
                  <button
                    className="cart-drawer__quantity-button"
                    type="button"
                    onClick={() => updateQuantity(item._id, item.quantity - 1)}
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span className="cart-drawer__quantity-value">{item.quantity}</span>
                  <button
                    className="cart-drawer__quantity-button"
                    type="button"
                    onClick={() => updateQuantity(item._id, item.quantity + 1)}
                    aria-label="Increase quantity"
                    disabled={Number.isFinite(Number(item.stock)) && item.quantity >= Number(item.stock)}
                  >
                    +
                  </button>
                  <button
                    className="cart-drawer__remove-button"
                    type="button"
                    onClick={() => removeFromCart(item._id)}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="cart-drawer__footer">
        <p className="cart-drawer__summary">Items: {totalItems}</p>
        <p className="cart-drawer__summary">Total: {totalPrice.toFixed(2)} EUR</p>
        <button
          className="cart-drawer__clear-button"
          type="button"
          onClick={clearCart}
          disabled={cartItems.length === 0}
        >
          Clear cart
        </button>
        <button
          className="cart-drawer__checkout-button"
          type="button"
          onClick={handleCheckout}
          disabled={cartItems.length === 0}
        >
          Go to checkout
        </button>
      </div>
    </aside>
  )
}

export default CartDrawer