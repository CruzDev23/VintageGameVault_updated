import './AboutUs.css'

const AboutUs = () => {
  return (
    <main className="about-page">
      <section className="about-hero">
        <h1 className="about-title">📜About Us📜</h1>
      </section>
      <section className="about-section">
        <h2 className="about-section__title">🕹️ Our Story</h2>
        <p>
          Vintage Game Vault was born from a passion for preserving the history of gaming.
          We believe that classic games deserve a second life, and that every player deserves
          the chance to experience the titles that shaped the industry.
        </p>
      </section>

      <section className="about-section" id="how-it-works">
        <h2 className="about-section__title">🎮 How It Works</h2>
        <p>
          Browse our catalog of hand-picked retro games, add your favorites to the cart,
          and complete your purchase securely. You can also list your own old games for sale
          directly through your personal Vault.
        </p>
      </section>

      <section className="about-section">
        <h2 className="about-section__title">🍄 Our Mission</h2>
        <p>
          We are committed to building a community of retro gaming enthusiasts. Our goal is
          to make vintage games accessible, affordable, and easy to find — all in one place.
        </p>
      </section>
    </main>
  )
}

export default AboutUs