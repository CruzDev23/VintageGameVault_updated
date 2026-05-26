
import { useCallback, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import productService from '../../services/productService'


const useCart = (storageKey = null) => {
	const [cartItems, setCartItems] = useState([])

	useEffect(() => {
		if (!storageKey) {
			setCartItems([])
			return
		}

		try {
			const stored = localStorage.getItem(storageKey)
			setCartItems(stored ? JSON.parse(stored) : [])
		} catch {
			setCartItems([])
		}
	}, [storageKey])

	useEffect(() => {
		if (!storageKey) {
			return
		}

		try {
			localStorage.setItem(storageKey, JSON.stringify(cartItems))
		} catch {
			return
		}
	}, [cartItems, storageKey])

	const toValidStock = useCallback((value, fallback = 0) => {
		const parsed = Number(value)
		if (!Number.isFinite(parsed)) {
			return fallback
		}
		return Math.max(0, Math.floor(parsed))
	}, [])

	const addToCart = useCallback(async (product) => {
		const productName = product?.title || product?.name || 'Game'
		try {
			const latest = await productService.getProductById(product._id)
			const stock = toValidStock(latest?.stock, toValidStock(product?.stock, 0))
			let toastType = null
			let toastMessage = ''
			setCartItems((currentItems) => {
				const existingProduct = currentItems.find((item) => item._id === product._id)
				if (existingProduct) {
					if (existingProduct.quantity >= stock) {
						toastType = 'error'
						toastMessage = `No more stock available for ${productName}`
						return currentItems
					}
					toastType = 'success'
					toastMessage = `${productName} added to cart`
					return currentItems.map((item) =>
						item._id === product._id ? { ...item, quantity: item.quantity + 1, stock } : item,
					)
				}
				if (stock < 1) {
					toastType = 'error'
					toastMessage = `No stock available for ${productName}`
					return currentItems
				}
				toastType = 'success'
				toastMessage = `${productName} added to cart`
				return [...currentItems, { ...product, stock, quantity: 1 }]
			})

			if (toastType === 'success') {
				toast.success(toastMessage)
			}

			if (toastType === 'error') {
				toast.error(toastMessage)
			}
		} catch {
			toast.error(`Error checking stock for ${productName}`)
		}
	}, [toValidStock])

	const removeFromCart = useCallback((productId) => {
		setCartItems((currentItems) => currentItems.filter((item) => item._id !== productId))
	}, [])

	const clearCart = useCallback((options = { removeStored: true }) => {
		setCartItems([])
		if (options.removeStored && storageKey) {
			localStorage.removeItem(storageKey)
		}
	}, [storageKey])

	const updateQuantity = useCallback(async (productId, quantity) => {
		if (quantity <= 0) {
			removeFromCart(productId)
			return
		}

		try {
			const latest = await productService.getProductById(productId)

			setCartItems((currentItems) => {
				const itemToUpdate = currentItems.find((item) => item._id === productId)
				if (!itemToUpdate) {
					return currentItems
				}
				const stock = toValidStock(latest?.stock, toValidStock(itemToUpdate?.stock, 0))

				const productName = itemToUpdate?.title || itemToUpdate?.name || 'Game'
				const isIncreasing = quantity > itemToUpdate.quantity
				if (isIncreasing && quantity > stock) {
					toast.error(`No more stock available for ${productName}`)
					return currentItems
				}

				return currentItems.map((item) =>
					item._id === productId ? { ...item, quantity, stock } : item,
				)
			})
		} catch {
			toast.error('Error checking stock')
		}
	}, [removeFromCart, toValidStock])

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
