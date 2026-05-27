import GameCard from '../gameCard/GameCard'
import { motion } from 'framer-motion'
import './GameGrid.css'

const GameGrid = ({ games = [], isLoading = false, error = '', onDeleteGame }) => {
  if (isLoading) {
    return (
      <section className="game-grid game-grid--loading" aria-label="Loading games">
        {Array.from({ length: 10 }).map((_, index) => (
          <motion.article
            key={index}
            className="game-grid__skeleton-card"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: [0.55, 1, 0.55], y: 0 }}
            transition={{
              duration: 1.2,
              delay: index * 0.04,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <div className="game-grid__skeleton-image" />
            <div className="game-grid__skeleton-content">
              <span className="game-grid__skeleton-line game-grid__skeleton-line--title" />
              <span className="game-grid__skeleton-line" />
              <span className="game-grid__skeleton-line game-grid__skeleton-line--price" />
            </div>
          </motion.article>
        ))}
      </section>
    )
  }

  if (error) {
    return (
      <motion.div
        className="game-grid__message game-grid__message--error"
        initial={{ opacity: 0, scale: 0.95, y: -10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        {error}
      </motion.div>
    )
  }

  if (!games.length) {
    return <div className="game-grid__message">No games found.</div>
  }

  return (
    <section className="game-grid">
      {games.map((game) => (
        <GameCard key={game._id} game={game} onDeleteGame={onDeleteGame} />
      ))}
    </section>
  )
}

export default GameGrid
