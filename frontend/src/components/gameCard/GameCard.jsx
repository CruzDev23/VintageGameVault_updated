import { useNavigate } from 'react-router-dom'
import { useCartContext } from '../../context/cartContext'
import { useAuth } from '../../context/authContext'
import gameCover from '../../assets/Game-Cover.jpg'
import './GameCard.css'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import userGameService from '../../services/userGameService'

const GameCard = ({ game, onDeleteGame }) => {
  const navigate = useNavigate()
  const { addToCart } = useCartContext()
  const { userRole } = useAuth()
  const [isDeleting, setIsDeleting] = useState(false)
  const [wishlistLoading, setWishlistLoading] = useState(false)
  const [inWishlist, setInWishlist] = useState(false)
  const [wishlistId, setWishlistId] = useState(null)
  const [currentStock, setCurrentStock] = useState(Number(game.stock) || 0)
  const { _id, title, platform, price, year, imageUrl } = game
  const isOutOfStock = Number(currentStock) <= 0

  useEffect(() => {
    setCurrentStock(Number(game.stock) || 0)
  }, [game.stock])

  useEffect(() => {
    const checkWishlist = async () => {
      if (!isOutOfStock || !_id) {
        setInWishlist(false)
        setWishlistId(null)
        return
      }

      try {
        const userGames = await userGameService.getUserGames()
        const found = userGames.find((ug) => {
          const linkedProduct = ug.productId || ug.gameId
          return linkedProduct && (linkedProduct._id === _id || linkedProduct === _id) && ug.status === 'wishlisted'
        })
        setInWishlist(!!found)
        setWishlistId(found ? found._id : null)
      } catch {
        setInWishlist(false)
        setWishlistId(null)
      }
    }

    checkWishlist()
  }, [_id, isOutOfStock])

  const handleAddToCart = (event) => {
    event.stopPropagation()
    addToCart(game)
  }

  const handleDeleteProduct = async (event) => {
    event.stopPropagation()

    if (typeof onDeleteGame !== 'function') {
      return
    }

    const performDelete = async () => {
      try {
        setIsDeleting(true)
        const updatedProduct = await onDeleteGame(_id)
        if (updatedProduct && updatedProduct.stock != null) {
          setCurrentStock(Number(updatedProduct.stock) || 0)
        }
        toast.success('Product deleted successfully')
      } catch (error) {
        const message = error.response?.data?.message || 'Could not delete product'
        toast.error(message)
      } finally {
        setIsDeleting(false)
      }
    }

    toast((toastInstance) => (
      <div className="game-card__delete-toast" onClick={(toastEvent) => toastEvent.stopPropagation()}>
        <p className="game-card__delete-toast-text">Delete "{title}"?</p>
        <div className="game-card__delete-toast-actions">
          <button
            type="button"
            className="game-card__delete-toast-button game-card__delete-toast-button--cancel"
            onClick={() => toast.dismiss(toastInstance.id)}
          >
            Cancel
          </button>
          <button
            type="button"
            className="game-card__delete-toast-button game-card__delete-toast-button--confirm"
            onClick={async () => {
              toast.dismiss(toastInstance.id)
              await performDelete()
            }}
          >
            Delete
          </button>
        </div>
      </div>
    ), { duration: 6000 })
  }

  const handleAddToWishlist = async (event) => {
    event.stopPropagation()
    setWishlistLoading(true)
    try {
      await userGameService.addUserGame({ productId: _id, status: 'wishlisted' })
      setInWishlist(true)
      toast.success('Added to wishlist successfully!')
    } catch {
      toast.error('Error adding to wishlist')
    } finally {
      setWishlistLoading(false)
    }
  }

  const handleRemoveFromWishlist = async (event) => {
    event.stopPropagation()
    if (!wishlistId) {
      return
    }

    setWishlistLoading(true)
    try {
      await userGameService.deleteUserGame(wishlistId)
      setInWishlist(false)
      setWishlistId(null)
      toast.success('Removed from wishlist.')
    } catch {
      toast.error('Error removing from wishlist')
    } finally {
      setWishlistLoading(false)
    }
  }

  return (
    <div className="game-card" onClick={() => navigate(`/shop/${_id}`)}>
      <img
        src={imageUrl || gameCover}
        alt={title}
        className="game-card__image"
      />
      <div className="game-card__info">
        <h3 className="game-card__title">{title}</h3>
        <p className="game-card__meta">{platform} · {year}</p>
        <p className="game-card__price">${Number(price || 0).toFixed(2)}</p>
        {isOutOfStock ? (
          inWishlist ? (
            <button
              className="game-card__button game-card__button--secondary"
              type="button"
              onClick={handleRemoveFromWishlist}
              disabled={wishlistLoading}
            >
              {wishlistLoading ? 'Removing...' : 'Remove from Wishlist'}
            </button>
          ) : (
            <button
              className="game-card__button"
              type="button"
              onClick={handleAddToWishlist}
              disabled={wishlistLoading}
            >
              {wishlistLoading ? 'Adding...' : 'Add to Wishlist'}
            </button>
          )
        ) : (
          <button className="game-card__button" type="button" onClick={handleAddToCart}>
            Add to cart
          </button>
        )}
        {userRole === 'admin' && (
          <button
            className="game-card__button game-card__button--delete"
            type="button"
            onClick={handleDeleteProduct}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        )}
      </div>
    </div>
  )
}

export default GameCard