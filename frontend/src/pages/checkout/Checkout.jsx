import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useCartContext } from "../../context/cartContext";
import orderService from "../../services/orderService";
import Tooltip from "../../components/tooltip/Tooltip";
import "../../components/tooltip/Tooltip.css";
import "./Checkout.css";

const Checkout = () => {
  const { cartItems, totalItems, totalPrice, clearCart } = useCartContext();

  const [customerData, setCustomerData] = useState({
    fullName: "",
    email: "",
    address: "",
    cardName: "",
    cardNumber: "",
    expiryDate: "",
    cvv: "",
  });
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [tooltip, setTooltip] = useState(null);

  const canSubmit = useMemo(() => {
    return (
      customerData.fullName.trim() &&
      customerData.email.trim() &&
      customerData.address.trim() &&
      customerData.cardName.trim() &&
      customerData.cardNumber.trim() &&
      customerData.expiryDate.trim() &&
      customerData.cvv.trim() &&
      totalItems > 0
    );
  }, [customerData, totalItems]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setCustomerData((prev) => ({ ...prev, [name]: value }));
  };


  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit) return;

    try {
      await orderService.createOrder({
        products: cartItems.map((item) => ({
          productId: item._id,
          quantity: item.quantity,
          price: item.price,
        })),
        totalPrice,
        shippingAddress: customerData.address,
      });
      setOrderPlaced(true);
      clearCart();
    } catch {
      setTooltip({ message: "Error placing order. Please try again.", type: "error" });
    }
  };

  if (orderPlaced) {
    return (
      <motion.section
        className="checkout-page checkout-page--state"
        initial={{ opacity: 0, scale: 0.96, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        <motion.h1
          className="checkout-page__title"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.35 }}
        >
          Order confirmed
        </motion.h1>
        <motion.p
          className="checkout-page__message"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.35 }}
        >
          Thank you for your purchase. We have sent the summary to the provided email.
        </motion.p>
      </motion.section>
    );
  }

  return (
    <section className="checkout-page">
      {tooltip && (
        <Tooltip message={tooltip.message} type={tooltip.type} onClose={() => setTooltip(null)} />
      )}
      <h1 className="checkout-page__title">Checkout</h1>

      {totalItems === 0 ? (
        <p className="checkout-page__message">Your cart is empty.</p>
      ) : (
        <div className="checkout-summary">
          <h2 className="checkout-summary__title">Order Summary</h2>
          <ul className="checkout-summary__list">
            {cartItems.map((item) => (
              <li className="checkout-summary__item" key={item._id}>
                {item.title} x {item.quantity} - ${Number(item.price || 0) * item.quantity}
              </li>
            ))}
          </ul>
          <p className="checkout-summary__total">Total items: {totalItems}</p>
          <p className="checkout-summary__total">Total to pay: ${totalPrice.toFixed(2)}</p>
        </div>
      )}

      <form className="checkout-form" onSubmit={handleSubmit}>
        <div className="checkout-shipping-container">
          <h2>Shipping Information</h2>

          <label htmlFor="fullName">Full Name</label>
          <br />
          <input
            id="fullName"
            name="fullName"
            type="text"
            value={customerData.fullName}
            onChange={handleChange}
            required
          />
          <br />

          <label htmlFor="email">Email</label>
          <br />
          <input
            id="email"
            name="email"
            type="email"
            value={customerData.email}
            onChange={handleChange}
            required
          />
          <br />

          <label htmlFor="address">Direccion</label>
          <br />
          <textarea
            id="address"
            name="address"
            rows="3"
            value={customerData.address}
            onChange={handleChange}
            required
          />
          <br />
        </div>

        <div className="checkout-payment-container">
          <h2>Payment Information</h2>

          <label htmlFor="cardName">Name on card</label>
          <br />
          <input
            id="cardName"
            name="cardName"
            type="text"
            value={customerData.cardName}
            onChange={handleChange}
            required
          />
          <br />

          <label htmlFor="cardNumber">Card number</label>
          <br />
          <input
            id="cardNumber"
            name="cardNumber"
            type="text"
            inputMode="numeric"
            maxLength={19}
            placeholder="1234 5678 9012 3456"
            value={customerData.cardNumber}
            onChange={handleChange}
            required
          />
          <br />

          <label htmlFor="expiryDate">Expiration date</label>
          <br />
          <input
            id="expiryDate"
            name="expiryDate"
            type="month"
            value={customerData.expiryDate}
            onChange={handleChange}
            required
          />
          <br />

          <label htmlFor="cvv">CVV</label>
          <br />
          <input
            id="cvv"
            name="cvv"
            type="password"
            inputMode="numeric"
            maxLength={4}
            placeholder="123"
            value={customerData.cvv}
            onChange={handleChange}
            required
          />
          <br />
        </div>

        <button className="checkout-form__button" type="submit" disabled={!canSubmit}>
          Place the order
        </button>
      </form>
    </section>
  );
};

export default Checkout;