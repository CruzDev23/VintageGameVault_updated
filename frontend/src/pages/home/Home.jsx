import { useNavigate } from 'react-router-dom';
import GameCard from '../../components/gameCard/GameCard'
import useGames from '../../hooks/useGames/useGames'
import { useAuth } from '../../context/authContext'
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
         {isLoading && <p className="home-message home-message--loading">Loading highlights...</p>}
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