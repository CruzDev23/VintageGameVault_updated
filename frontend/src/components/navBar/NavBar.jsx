import { useState } from 'react'
import logo from '../../assets/VintageGameVault_logo.png'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/authContext'
import CartDrawer from '../cartDrawer/CartDrawer'
import { useNavigate } from 'react-router-dom'
import './NavBar.css'

const NavBar = () => {
    const { isAuthenticated, logout } = useAuth()
    const [isCartOpen, setIsCartOpen] = useState(false)
    const navigate = useNavigate()

    const navigationLinks = [
        { name: 'Home', path: '/', requiresAuth: false },
        { name: 'Shop', path: '/shop', requiresAuth: false },
        { name: 'Checkout', path: '/checkout', requiresAuth: true },
        { name: 'My Vault', path: '/vault', requiresAuth: true },
        { name: 'Upload Product', path: '/upload', requiresAuth: true },
        { name: 'Login', path: '/login', requiresAuth: false, hideWhenAuth: true },
        { name: 'Register', path: '/register', requiresAuth: false, hideWhenAuth: true },
    ]

    const visibleLinks = navigationLinks.filter((link) => {
        if (link.requiresAuth && !isAuthenticated) {
            return false
        }

        if (link.hideWhenAuth && isAuthenticated) {
            return false
        }

        return true
    })

  return (
    <nav className="navbar">
            <div className="navbar__brand">
                <img className="navbar__logo" src={logo} alt="Vintage Game Vault Logo" onClick={() => navigate('/')} />
            </div>
            <h1 className="navbar__title">Vintage Game Vault</h1>
            <ul className="navbar__links">
                {visibleLinks.map((item) => (
                    <li className="navbar__item" key={item.path}>
                        <NavLink
                            to={item.path}
                            end={item.path === '/'}
                            className={({ isActive }) => (isActive ? 'navbar__link active-link' : 'navbar__link')}>
                            {item.name}
                        </NavLink>
                    </li>
                ))}
                <li className="navbar__item navbar__item--cart">
                    <button className="navbar__button" type="button" onClick={() => setIsCartOpen(true)}>
                        Cart
                    </button>
                </li>

                {isAuthenticated && (
                    <li className="navbar__item">
                        <button className="navbar__button navbar__button--logout" onClick={logout}>Close session</button>
                    </li>
                )}
            </ul>
            <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </nav>
  )
}

export default NavBar