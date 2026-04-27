import { createContext, useContext } from "react";
import useCart from "../hooks/useCart/useCart";

const CartContext = createContext(null);

const CartProvider = ({ children }) => {
	const cart = useCart();

	return (
		<CartContext.Provider
			value={cart}
		>
			{children}
		</CartContext.Provider>
	);
};

const useCartContext = () => {
	const context = useContext(CartContext);

	if (!context) {
		throw new Error("useCartContext must be used within a CartProvider");
	}

	return context;
};

export { CartProvider, useCartContext };
export default CartContext;
