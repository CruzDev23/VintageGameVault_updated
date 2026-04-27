import { useCallback, useMemo, useState } from 'react'
import toast from 'react-hot-toast'

const useCart = () => {
	const [cartItems, setCartItems] = useState([])

	const addToCart = useCallback((product) => {
		const productName = product?.title || product?.name || 'Game'
		setCartItems((currentItems) => {
			const existingProduct = currentItems.find((item) => item._id === product._id)

			if (existingProduct) {
				return currentItems.map((item) =>
					item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item,
				)
			}

			return [...currentItems, { ...product, quantity: 1 }]
		})
		toast.success(`${productName} added to cart`)
	}, [])

	const removeFromCart = useCallback((productId) => {
		setCartItems((currentItems) => currentItems.filter((item) => item._id !== productId))
	}, [])

	const clearCart = useCallback(() => {
		setCartItems([])
	}, [])

	const updateQuantity = useCallback((productId, quantity) => {
		if (quantity <= 0) {
			removeFromCart(productId)
			return
		}

		setCartItems((currentItems) =>
			currentItems.map((item) => (item._id === productId ? { ...item, quantity } : item)),
		)
	}, [removeFromCart])

	const totalItems = useMemo(
		() => cartItems.reduce((total, item) => total + item.quantity, 0),
		[cartItems],
	)

	const totalPrice = useMemo(
		() =>
			cartItems.reduce((total, item) => {
				const price = Number(item.price || 0)
				return total + price * item.quantity
			}, 0),
		[cartItems],
	)

	return {
		cartItems,
		addToCart,
		removeFromCart,
		clearCart,
		updateQuantity,
		totalItems,
		totalPrice,
	}
}

export default useCart
