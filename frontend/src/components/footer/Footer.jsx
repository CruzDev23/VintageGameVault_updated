import { useState } from 'react'
import subscriptionService from '../../services/subscriptionService'
import './Footer.css'

const Footer = () => {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')
    setError('')
    setIsSubmitting(true)

    try {
      const response = await subscriptionService.subscribe(email)
      setMessage(response.message || 'Subscription created successfully')
      setEmail('')
    } catch (submitError) {
      setError(submitError.response?.data?.message || 'Error creating subscription')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <footer className="footer">
      <div className="footer__columns">
        <div className="footer__column">
          <h3 className="footer__column-title">About Us</h3>
          <ul className="footer__list">
            <li><a href="#">Our Story</a></li>
            <li><a href="#">How It Works</a></li>
            <li><a href="#">FAQ</a></li>
          </ul>
        </div>

        <div className="footer__column">
          <h3 className="footer__column-title">Contact Us</h3>
          <ul className="footer__list">
            <li><a href="#">Support</a></li>
            <li><a href="#">Shipping Info</a></li>
            <li><a href="#">Returns</a></li>
          </ul>
        </div>

        <div className="footer__column">
          <h3 className="footer__column-title">Follow Us</h3>
          <ul className="footer__list">
            <li><a href="#" aria-label="Instagram">Instagram</a></li>
            <li><a href="#" aria-label="Twitter">Twitter</a></li>
            <li><a href="#" aria-label="Facebook">Facebook</a></li>
          </ul>
        </div>
      </div>

      <div className="footer__newsletter">
        <h3 className="footer__column-title">Subscribe to our newsletter</h3>
        <form className="footer__form" onSubmit={handleSubmit}>
          <input
            className="footer__input"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Your email"
            aria-label="Email for newsletter"
            required
          />
          <button className="footer__button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Sending...' : 'Subscribe'}
          </button>
        </form>
        {message && <p className="footer__success">{message}</p>}
        {error && <p className="footer__error">{error}</p>}
      </div>

      <p className="footer__rights">Vintage Game Vault. All rights reserved 2026.</p>
    </footer>
  )
}

export default Footer