import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import subscriptionService from '../../services/subscriptionService'
import './Footer.css'

const Footer = () => {
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await subscriptionService.subscribe(email)
      toast.success(response.message || 'Subscription created successfully')
      setEmail('')
    } catch (submitError) {
      const errorMessage = submitError.response?.data?.message || 'Error creating subscription'
      toast.error(errorMessage)
      if (submitError.response?.status === 409) {
        setEmail('')
      }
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
            <li><Link to="/about">Our Story</Link></li>
            <li><Link to="/about#how-it-works">How It Works</Link></li>
            <li><Link to="/about#our-mission">Our Mission</Link></li>
          </ul>
        </div>

        <div className="footer__column">
          <h3 className="footer__column-title">Contact Us</h3>
          <ul className="footer__list">
            <li><Link to="/contact#support">Support</Link></li>
            <li><Link to="/contact#shipping-info">Shipping Info</Link></li>
            <li><Link to="/contact#returns-period">Returns</Link></li>
          </ul>
        </div>

        <div className="footer__column">
          <h3 className="footer__column-title">Follow Us</h3>
          <ul className="footer__list">
            <li><a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram">Instagram</a></li>
            <li><a href="https://www.x.com/" target="_blank" rel="noreferrer" aria-label="Twitter">Twitter</a></li>
            <li><a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook">Facebook</a></li>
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
      </div>

      <p className="footer__rights">Vintage Game Vault. All rights reserved 2026.</p>
    </footer>
  )
}

export default Footer