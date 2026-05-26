import { createContext, useContext } from "react";
import useCart from "../hooks/useCart/useCart";
import { useAuth } from "./authContext";

const CartContext = createContext(null);

const CartProvider = ({ children }) => {
	const { isAuthenticated, userId } = useAuth();
	const storageKey = isAuthenticated && userId ? `vintage-cart:${userId}` : null;
	const cart = useCart(storageKey);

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
