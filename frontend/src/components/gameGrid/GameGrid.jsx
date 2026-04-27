import GameCard from '../gameCard/GameCard'
import './GameGrid.css'

const GameGrid = ({ games = [], isLoading = false, error = '' }) => {
  if (isLoading) {
    return <div className="game-grid__message game-grid__message--loading">Loading...</div>
  }

  if (error) {
    return <div className="game-grid__message game-grid__message--error">{error}</div>
  }

  if (!games.length) {
    return <div className="game-grid__message">No games found.</div>
  }

  return (
    <section className="game-grid">
      {games.map((game) => (
        <GameCard key={game._id} game={game} />
      ))}
    </section>
  )
}

export default GameGrid
