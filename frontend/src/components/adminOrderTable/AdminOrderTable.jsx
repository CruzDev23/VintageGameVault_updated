
import { useState } from 'react'
import orderService from '../../services/orderService'
import toast from 'react-hot-toast'
import './AdminOrderTable.css'

const STATUS_OPTIONS = [
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
]

const AdminOrderTable = ({ orders = [], onStatusChange }) => {
  const [updatingId, setUpdatingId] = useState('')

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId)
    try {
      await orderService.updateOrderStatus(orderId, newStatus)
      toast.success('Order status updated')
      onStatusChange?.(orderId, newStatus)
    } catch (err) {
      toast.error('Could not update order status')
    } finally {
      setUpdatingId('')
    }
  }

  return (
    <section className="admin-order-table">
      <h2 className="admin-order-table__title">Order placed</h2>
      <div className="admin-order-table__wrapper">
        <table className="admin-order-table__table">
          <thead>
            <tr>
              <th>ID</th>
              <th>User</th>
              <th>Products</th>
              <th>Total</th>
              <th>Status</th>
              <th>Fecha</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id}>
                <td>{order._id}</td>
                <td>{order.userId?.email || order.userId?.username || order.userId}</td>
                <td>
                  {order.products.map((p) => `${p.productId?.title || p.productId} x${p.quantity}`).join(', ')}
                </td>
                <td>{order.totalPrice} €</td>
                <td>{order.status}</td>
                <td>{new Date(order.createdAt || order.orderDate).toLocaleDateString()}</td>
                <td>
                  <select
                    value={order.status}
                    disabled={updatingId === order._id}
                    onChange={e => handleStatusChange(order._id, e.target.value)}
                  >
                    {STATUS_OPTIONS.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default AdminOrderTable
