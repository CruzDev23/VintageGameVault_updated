import React from 'react'
import NavBar from '../navBar/NavBar'
import Footer from '../footer/Footer'
import './Layout.css'

const Layout = ({ children }) => {
  return (
  <div className="layout">
        <header>
            <NavBar />
        </header>
    <main className="layout__main">
            {children}
        </main>
        <Footer />
        
    </div>
  )
}

export default Layout