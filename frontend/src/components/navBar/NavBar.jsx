import { useEffect, useState } from 'react'
import logo from '../../assets/VintageGameVault_logo.png'
import { useAuth } from '../../context/authContext'
import { useCartContext } from '../../context/cartContext'
import CartDrawer from '../cartDrawer/CartDrawer'
import { useNavigate } from 'react-router-dom'
import './NavBar.css'

const NavBar = () => {
    const { isAuthenticated, userRole, logout } = useAuth()
    const { clearCart } = useCartContext()
    const [isCartOpen, setIsCartOpen] = useState(false)
    const navigate = useNavigate()

    useEffect(() => {
        if (!isAuthenticated) {
            setIsCartOpen(false)
            clearCart({ removeStored: false })
        }
    }, [isAuthenticated, clearCart])

    const handleLogout = () => {
        setIsCartOpen(false)
        clearCart({ removeStored: false })
        logout()
    }

    const navigationLinks = [
        { name: 'Home', path: '/', requiresAuth: false },
        { name: 'Shop', path: '/shop', requiresAuth: false },
        { name: 'Checkout', path: '/checkout', requiresAuth: true },
        { name: 'My Vault', path: '/vault', requiresAuth: true, requiredRole: 'user' },
        { name: 'Upload Product', path: '/upload', requiresAuth: true },
        { name: 'Admin Dashboard', path: '/admin', requiresAuth: true, requiredRole: 'admin' },
        { name: 'Login', path: '/login', requiresAuth: false, hideWhenAuth: true },
        { name: 'Register', path: '/register', requiresAuth: false, hideWhenAuth: true },
    ]

    const handleNavigation = (path) => {
        navigate(path, {
            state: { remountKey: Date.now() },
        })
    }

    const visibleLinks = navigationLinks.filter((link) => {
        if (link.requiresAuth && !isAuthenticated) {
            return false
        }

        if (link.hideWhenAuth && isAuthenticated) {
            return false
        }

        if (link.requiredRole && link.requiredRole !== userRole) {
            return false
        }

        return true
    })

  return (
    <nav className="navbar">
            <div className="navbar__brand">
                <img className="navbar__logo" src={logo} alt="Vintage Game Vault Logo" onClick={() => handleNavigation('/')} />
            </div>
            <h1 className="navbar__title">Vintage Game Vault</h1>
            <ul className="navbar__links">
                {visibleLinks.map((item) => (
                    <li className="navbar__item" key={item.path}>
                        <button
                            className="navbar__link"
                            onClick={() => handleNavigation(item.path)}
                            type="button"
                        >
                            {item.name}
                        </button>
                    </li>
                ))}
                <li className="navbar__item navbar__item--cart">
                    <button className="navbar__button" type="button" onClick={() => setIsCartOpen(true)}>
                        Cart
                    </button>
                </li>

                {isAuthenticated && (
                    <li className="navbar__item">
                        <button className="navbar__button navbar__button--logout" onClick={handleLogout}>Close session</button>
                    </li>
                )}
            </ul>
            <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </nav>
  )
}

export default NavBar