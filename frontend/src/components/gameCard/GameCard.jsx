import { useNavigate } from 'react-router-dom'
import { useCartContext } from '../../context/cartContext'
import gameCover from '../../assets/Game-Cover.jpg'
import './GameCard.css'

const GameCard = ({ game }) => {
  const navigate = useNavigate()
  const { addToCart } = useCartContext()
  const { _id, title, platform, price, year, imageUrl } = game

  const handleAddToCart = (event) => {
    event.stopPropagation()
    addToCart(game)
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
        <button className="game-card__button" type="button" onClick={handleAddToCart}>
          Add to cart
        </button>
      </div>
    </div>
  )
}

export default GameCard