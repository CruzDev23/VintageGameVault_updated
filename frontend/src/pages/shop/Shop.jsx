import FilterBar from '../../components/filterBar/FilterBar'
import GameGrid from '../../components/gameGrid/GameGrid'
import useGames from '../../hooks/useGames/useGames'
import productService from '../../services/productService'
import { useEffect, useMemo, useState } from 'react'
import './Shop.css'

const Shop = () => {
  const GAMES_PER_PAGE = 10
  const { games, isLoading, error, setParams, refreshGames } = useGames()
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const handleFilterChange = (filters) => {
    const { search, platform, genre, minPrice, maxPrice } = filters

    setSearchTerm(search || '')
    setCurrentPage(1)

    setParams({
      platform: platform || undefined,
      genre: genre || undefined,
      minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined,
    })
  }

  const visibleGames = useMemo(() => {
    const normalizedTerm = searchTerm.trim().toLowerCase()

    if (!normalizedTerm) {
      return games
    }

    return games.filter((game) => game.title?.toLowerCase().includes(normalizedTerm))
  }, [games, searchTerm])

  const totalPages = Math.max(1, Math.ceil(visibleGames.length / GAMES_PER_PAGE))

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [currentPage, totalPages])

  const paginatedGames = useMemo(() => {
    const startIndex = (currentPage - 1) * GAMES_PER_PAGE
    const endIndex = startIndex + GAMES_PER_PAGE
    return visibleGames.slice(startIndex, endIndex)
  }, [visibleGames, currentPage])

  const handleDeleteGame = async (productId) => {
    try {
      const response = await productService.deleteProduct(productId)
      await refreshGames()
      return response?.product || null
    } catch (deleteError) {
      throw deleteError
    }
  }

  return (
    <div className="shop-page">
      <FilterBar onFilterChange={handleFilterChange} />
      <GameGrid
        games={paginatedGames}
        isLoading={isLoading}
        error={error}
        onDeleteGame={handleDeleteGame}
      />

      {!isLoading && !error && visibleGames.length > 0 && (
        <div className="shop-pagination">
          <button
            className="shop-pagination__button"
            type="button"
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            Previous
          </button>

          <span className="shop-pagination__info">
            Page {currentPage} of {totalPages}
          </span>

          <button
            className="shop-pagination__button"
            type="button"
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}

export default Shop