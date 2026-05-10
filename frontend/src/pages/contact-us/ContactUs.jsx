import './ContactUs.css';

const ContactUs = () => {
  return (
    <main className="contact-page">
      <header className="contact-hero" id="support">
        <h1 className="contact-title">Contact Us</h1>
        <p className="contact-intro">
          Have a question about an order, a game listing, or your account? Send us an
          email to: <span className="contact-email">vintagegamevault@gmail.com</span> and we
          will get back to you as soon as possible.
        </p>
      </header>

      <div className="contact-grid">
        <section className="contact-card" id="shipping-info" aria-labelledby="shipping-info-title">
          <h2 className="contact-card__title" id="shipping-info-title">Shipping Info</h2>
          <p className="contact-card__text">
            Standard shipping takes 3 to 7 business days depending on your location.
          </p>
          <p className="contact-card__text">
            Orders are prepared within 24 to 48 hours after payment confirmation.
          </p>
          <p className="contact-card__text">
            You will receive a tracking number by email as soon as your order is
            dispatched.
          </p>
        </section>

        <section className="contact-card" id="returns-period" aria-labelledby="returns-period-title">
          <h2 className="contact-card__title" id="returns-period-title">Returns Period</h2>
          <p className="contact-card__text">
            You can request a return within 14 calendar days of receiving your order.
          </p>
          <p className="contact-card__text">
            Returned items must be in the same condition as delivered, including original
            packaging when possible.
          </p>
        </section>
      </div>
    </main>
  )
}

export default ContactUs