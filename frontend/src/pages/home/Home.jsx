import { useNavigate } from 'react-router-dom';
import GameCard from '../../components/gameCard/GameCard'
import useGames from '../../hooks/useGames/useGames'
import { useAuth } from '../../context/authContext'
import { motion } from 'framer-motion'
import './Home.css'


const Home = () => {
  const { games, isLoading, error } = useGames();
  const highlightGames = games.slice(0, 10);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <div className="home-page">
      <section className="home-hero">
        <h1 className="home-title">⚔️Vintage Game Vault⚔️</h1>
        <p className="home-subtitle">Your ultimate destination for classic and retro games.</p>
        <p className="home-description">Browse our catalog, add games to your cart, and sell your old games.</p>
      </section>
      <section className="home-section">
        <h2 className="home-section-title">🕹️Explore our Collection🕹️</h2>
        {isLoading && (
          <section className="home-highlight-grid home-highlight-grid--loading" aria-label="Loading highlights">
            {Array.from({ length: 10 }).map((_, index) => (
              <motion.article
                key={index}
                className="home-highlight-skeleton"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: [0.55, 1, 0.55], y: 0 }}
                transition={{
                  duration: 1.2,
                  delay: index * 0.04,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <div className="home-highlight-skeleton__image" />
                <div className="home-highlight-skeleton__content">
                  <span className="home-highlight-skeleton__line home-highlight-skeleton__line--title" />
                  <span className="home-highlight-skeleton__line" />
                  <span className="home-highlight-skeleton__line home-highlight-skeleton__line--price" />
                </div>
              </motion.article>
            ))}
          </section>
        )}
        {error && <p className="home-error">{error}</p>}
        {!isLoading && !error && (
          <div className="home-highlight-grid">
            {highlightGames.map((game) => (
              <GameCard key={game._id} game={game} />
            ))}
          </div>
        )}
        <button className='home-button' onClick={() => navigate('/shop')}>View all our games</button>
      </section>
      <section className='home-section cta'>
        {isAuthenticated ? (
          <>
            <h2 className="home-section-title">🍄Welcome back!🍄</h2>
            <button className='home-button' onClick={() => navigate('/vault')}>Go to My Vault</button>
          </>
        ) : (
          <>
            <h2 className="home-section-title">🎮Start shopping with us now🎮</h2>
            <button className='home-button' onClick={() => navigate('/register')}>Register Now</button>
          </>
        )}
      </section>
    </div>
  )
}

export default Home