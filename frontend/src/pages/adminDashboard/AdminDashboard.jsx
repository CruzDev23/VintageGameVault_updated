import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/authContext'
import api from '../../services/api'
import AdminProductTable from '../../components/adminProductTable/AdminProductTable'
import AdminUserTable from '../../components/adminUserTable/AdminUserTable'
import AdminOrderTable from '../../components/adminOrderTable/AdminOrderTable'
import AdminNewsletterTable from '../../components/adminNewsletterTable/AdminNewsletterTable'
import './AdminDashboard.css'

const quickActions = [
  'Create new product',
  'Review pending orders',
  'Manage users',
  'Check low-stock items',
]

const isSameDay = (dateValue) => {
  if (!dateValue) return false
  const date = new Date(dateValue)
  const now = new Date()

  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  )
}

const AdminDashboard = () => {
  const { isLoading, userRole, userId } = useAuth()
  const [products, setProducts] = useState([])
  const [users, setUsers] = useState([])
  const [orders, setOrders] = useState([])
  const [dashboardData, setDashboardData] = useState({
    productsCount: 0,
    pendingOrdersCount: 0,
    usersCount: 0,
    lowStockCount: 0,
    newOrdersToday: 0,
    productsUpdatedToday: 0,
    newUsersToday: 0,
    revenue: 0,
  })
  const [isFetching, setIsFetching] = useState(true)
  const [fetchError, setFetchError] = useState('')
  const [userActionError, setUserActionError] = useState('')
  const [deletingUserId, setDeletingUserId] = useState('')

  const updateProductStats = (updatedProducts) => {
    setDashboardData((prev) => ({
      ...prev,
      productsCount: updatedProducts.length,
      lowStockCount: updatedProducts.filter((product) => Number(product.stock) <= 5).length,
      productsUpdatedToday: updatedProducts.filter((product) => isSameDay(product.updatedAt)).length,
    }))
  }

  const updateUserStats = (updatedUsers) => {
    setDashboardData((prev) => ({
      ...prev,
      usersCount: updatedUsers.length,
      newUsersToday: updatedUsers.filter((user) => isSameDay(user.createdAt)).length,
    }))
  }

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsFetching(true)
        setFetchError('')

        const [usersResponse, ordersResponse, productsResponse] = await Promise.all([
          api.get('/users'),
          api.get('/orders?scope=all'),
          api.get('/products'),
        ])

        const users = usersResponse.data?.users || []
        const orders = Array.isArray(ordersResponse.data) ? ordersResponse.data : []
        const products = productsResponse.data?.products || []
        setUsers(users)
        setProducts(products)
        setOrders(orders)

        const pendingOrdersCount = orders.filter((order) => order.status === 'pending').length
        const lowStockCount = products.filter((product) => Number(product.stock) <= 5).length
        const revenue = orders.reduce((total, order) => total + (Number(order.totalPrice) || 0), 0)

        const newOrdersToday = orders.filter((order) => isSameDay(order.createdAt || order.orderDate)).length
        const productsUpdatedToday = products.filter((product) => isSameDay(product.updatedAt)).length
        const newUsersToday = users.filter((user) => isSameDay(user.createdAt)).length

        setDashboardData({
          productsCount: products.length,
          pendingOrdersCount,
          usersCount: users.length,
          lowStockCount,
          newOrdersToday,
          productsUpdatedToday,
          newUsersToday,
          revenue,
        })
      } catch (error) {
        const message = error?.response?.data?.message || 'Could not load dashboard data'
        setFetchError(message)
      } finally {
        setIsFetching(false)
      }
    }

    if (userRole === 'admin') {
      fetchDashboardData()
    }
  }, [userRole])

  const handleUpdateProduct = async (productId, payload) => {
    const response = await api.put(`/products/${productId}`, payload)
    const updatedProduct = response.data?.product

    if (!updatedProduct) {
      return
    }

    setProducts((prevProducts) => {
      const updatedProducts = prevProducts.map((product) =>
        product._id === productId ? { ...product, ...updatedProduct } : product,
      )

      updateProductStats(updatedProducts)
      return updatedProducts
    })
  }

  const handleDeleteUser = async (id) => {
    const userToDelete = users.find((user) => user._id === id)

    if (!userToDelete) {
      return
    }

    const confirmed = window.confirm(`Delete ${userToDelete.username || userToDelete.email || 'this user'}?`)

    if (!confirmed) {
      return
    }

    try {
      setDeletingUserId(id)
      setUserActionError('')

      await api.delete(`/users/${id}`)

      setUsers((prevUsers) => {
        const updatedUsers = prevUsers.filter((user) => user._id !== id)
        updateUserStats(updatedUsers)
        return updatedUsers
      })
    } catch (error) {
      const message = error?.response?.data?.message || 'Could not delete the user'
      setUserActionError(message)
    } finally {
      setDeletingUserId('')
    }
  }

  const handleOrderStatusChange = (orderId, newStatus) => {
    if (newStatus === 'cancelled') {
      setOrders((prevOrders) => prevOrders.filter((order) => order._id !== orderId))
    } else {
      setOrders((prevOrders) => prevOrders.map((order) =>
        order._id === orderId ? { ...order, status: newStatus } : order
      ))
    }
    setDashboardData((prev) => ({
      ...prev,
      pendingOrdersCount: prev.pendingOrdersCount - (newStatus === 'pending' ? 0 : 1),
    }))
  }

  if (isLoading) {
    return null
  }

  if (userRole !== 'admin') {
    return <Navigate to="/shop" replace />
  }

  const statCards = [
    { label: 'Products', value: dashboardData.productsCount },
    { label: 'Pending Orders', value: dashboardData.pendingOrdersCount },
    { label: 'Users', value: dashboardData.usersCount },
    { label: 'Low Stock', value: dashboardData.lowStockCount },
  ]

  return (
    <section className="admin-dashboard">
      <header className="admin-dashboard__header">
        <p className="admin-dashboard__eyebrow">Control Center</p>
        <h1>Admin Dashboard</h1>
        <p>Manage your catalog, orders, and user activity from one place.</p>
      </header>

      {fetchError && <p className="admin-dashboard__error">{fetchError}</p>}

      <div className="admin-dashboard__stats">
        {statCards.map((card) => (
          <article className="admin-dashboard__card" key={card.label}>
            <p>{card.label}</p>
            <strong>{isFetching ? '...' : card.value}</strong>
          </article>
        ))}
      </div>



      <div className="admin-dashboard__panels">

        <article className="admin-dashboard__panel">
          <h2>Today Summary</h2>
          <p>New orders: {isFetching ? '...' : dashboardData.newOrdersToday}</p>
          <p>Products updated: {isFetching ? '...' : dashboardData.productsUpdatedToday}</p>
          <p>New users: {isFetching ? '...' : dashboardData.newUsersToday}</p>
          <p>Revenue: {isFetching ? '...' : `${dashboardData.revenue.toFixed(2)} EUR`}</p>
        </article>
      </div>

      {userActionError && <p className="admin-dashboard__error">{userActionError}</p>}

      <div className="admin-dashboard__tables-grid">
        {isFetching && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
            <motion.div
              className="admin-dashboard__tables-loading"
              initial={{ opacity: 0.5, scale: 0.98 }}
              animate={{ opacity: [0.5, 1, 0.5], scale: [0.98, 1.02, 0.98] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ background: 'rgba(165, 149, 149, 0.9)', borderRadius: 16, boxShadow: '0 2px 16px rgba(0,0,0,0.08)', padding: '2.5rem 3.5rem', fontSize: 22, fontWeight: 600, color: '#222', pointerEvents: 'auto' }}
            >
              Loading tables...
            </motion.div>
          </div>
        )}
        <div className="admin-dashboard__table admin-dashboard__table--products">
          <AdminProductTable
            products={products}
            isLoading={isFetching}
            error={fetchError}
            onUpdateProduct={handleUpdateProduct}
          />
        </div>
        <div className="admin-dashboard__table admin-dashboard__table--orders">
          <AdminOrderTable
            orders={orders}
            onStatusChange={handleOrderStatusChange}
          />
        </div>
        <div className="admin-dashboard__table admin-dashboard__table--users">
          <AdminUserTable
            users={users}
            isLoading={isFetching}
            error={fetchError}
            onDeleteUser={handleDeleteUser}
            deletingUserId={deletingUserId}
            currentUserId={userId}
          />
        </div>
        <div className="admin-dashboard__table admin-dashboard__table--newsletter">
          <AdminNewsletterTable />
        </div>
      </div>
    </section>
  )
}

export default AdminDashboard