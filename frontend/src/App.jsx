import { Routes, Route, useLocation } from 'react-router-dom'
import './App.css'
import Home from './pages/home/Home'
import Shop from './pages/shop/Shop'
import LoginForm from './pages/login/LoginForm'
import RegisterForm from './pages/register/RegisterForm'
import ProductDetail from './pages/productDetail/ProductDetail'
import Checkout from './pages/checkout/Checkout'
import MyVault from './pages/myVault/MyVault'
import UploadProduct from './pages/uploadProduct/UploadProduct'
import AdminDashboard from './pages/adminDashboard/AdminDashboard'
import AboutUs from './pages/about-us/AboutUs'
import ContactUs from './pages/contact-us/ContactUs'
import ProtectedRoutes from './components/routes/ProtectedRoutes'
import Layout from './components/layout/Layout'


function App() {
  const location = useLocation()

  return (
    <Layout>
      <Routes location={location} key={location.key}>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/shop/:id" element={<ProductDetail />} />
        <Route path="/login" element={<LoginForm />} />
      <Route path="/register" element={<RegisterForm />} />

        <Route element={<ProtectedRoutes />}>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/vault" element={<MyVault />} />
        </Route>
        <Route element={<ProtectedRoutes requiredRole="admin" />}>
          <Route path="/upload" element={<UploadProduct />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Route> 
      </Routes>
    </Layout>
  )
}

export default App
