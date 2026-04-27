import { useCallback, useEffect, useState } from 'react'
import productService from '../../services/productService'

const useGames = (initialParams = {}) => {
	const [games, setGames] = useState([])
	const [params, setParams] = useState(initialParams)
	const [isLoading, setIsLoading] = useState(true)
	const [error, setError] = useState(null)

	const loadGames = useCallback(async (queryParams) => {
		setIsLoading(true)
		setError(null)

		try {
			const response = await productService.getAllProducts(queryParams)
			const normalizedGames = Array.isArray(response)
				? response
				: response?.products || response?.data || []

			setGames(normalizedGames)
			return normalizedGames
		} catch (err) {
			setError(err.response?.data?.message || 'Error fetching games')
			setGames([])
			return []
		} finally {
			setIsLoading(false)
		}
	}, [])

	useEffect(() => {
		loadGames(params)
	}, [params, loadGames])

	const fetchGames = useCallback((customParams = {}) => {
		const mergedParams = { ...params, ...customParams }
		return loadGames(mergedParams)
	}, [params, loadGames])

	const updateParams = useCallback((newParams) => {
		setParams((prev) => ({ ...prev, ...newParams }))
	}, [])

	const refreshGames = useCallback(() => loadGames(params), [params, loadGames])

	return {
		games,
		isLoading,
		error,
		params,
		setParams,
		updateParams,
		fetchGames,
		refreshGames,
	}
}

export default useGames
