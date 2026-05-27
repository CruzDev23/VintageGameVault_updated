import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/authContext'
import api from '../../services/api'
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
  const { isLoading, userRole } = useAuth()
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

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsFetching(true)
        setFetchError('')

        const [usersResponse, ordersResponse, productsResponse] = await Promise.all([
          api.get('/users'),
          api.get('/orders'),
          api.get('/products'),
        ])

        const users = usersResponse.data?.users || []
        const orders = Array.isArray(ordersResponse.data) ? ordersResponse.data : []
        const products = productsResponse.data?.products || []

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
          <h2>Quick Actions</h2>
          <ul>
            {quickActions.map((action) => (
              <li key={action}>{action}</li>
            ))}
          </ul>
        </article>

        <article className="admin-dashboard__panel">
          <h2>Today Summary</h2>
          <p>New orders: {isFetching ? '...' : dashboardData.newOrdersToday}</p>
          <p>Products updated: {isFetching ? '...' : dashboardData.productsUpdatedToday}</p>
          <p>New users: {isFetching ? '...' : dashboardData.newUsersToday}</p>
          <p>Revenue: {isFetching ? '...' : `${dashboardData.revenue.toFixed(2)} EUR`}</p>
        </article>
      </div>
    </section>
  )
}

export default AdminDashboard