import toast from 'react-hot-toast'
import './AdminUserTable.css'

const formatDate = (value) => {
	if (!value) return '-'

	const date = new Date(value)
	if (Number.isNaN(date.getTime())) return '-'

	return date.toLocaleDateString()
}


const AdminUserTable = ({
	users = [],
	isLoading = false,
	error = '',
	onDeleteUser,
	deletingUserId = '',
	currentUserId = '',
}) => {
	if (isLoading) {
		toast.loading('Loading users...', { id: 'users-loading', duration: 1200 })
		return <p className="admin-user-table__message">Loading users...</p>
	}

	if (error) {
		toast.error(error, { id: 'users-error', duration: 3000 })
		return <p className="admin-user-table__message admin-user-table__message--error">{error}</p>
	}

	if (!users.length) {
		toast('No users found.', { id: 'users-empty', duration: 2000 })
		return <p className="admin-user-table__message">No users found.</p>
	}

	const handleDeleteRequest = (user) => {
		if (!onDeleteUser || currentUserId === user._id) {
			return
		}
		toast((toastInstance) => (
			<div className="admin-user-table__delete-toast">
				<p className="admin-user-table__delete-toast-text">
					Delete "{user.username || user.email || 'this user'}"?
				</p>
				<div className="admin-user-table__delete-toast-actions">
					<button
						type="button"
						className="admin-user-table__delete-toast-button admin-user-table__delete-toast-button--cancel"
						onClick={() => toast.dismiss(toastInstance.id)}
					>
						Cancel
					</button>
					<button
						type="button"
						className="admin-user-table__delete-toast-button admin-user-table__delete-toast-button--confirm"
						onClick={async () => {
							toast.dismiss(toastInstance.id)
							await onDeleteUser(user._id)
						}}
					>
						Delete
					</button>
				</div>
			</div>
		), { duration: 6000 })
	}

	return (
		<section className="admin-user-table">
			<h2 className="admin-user-table__title">Users in Platform</h2>

			<div className="admin-user-table__wrapper">
				<table className="admin-user-table__table">
					<thead>
						<tr>
							<th>Username</th>
							<th>Email</th>
							<th>Role</th>
							<th>Status</th>
							<th>Created</th>
							<th>Action</th>
						</tr>
					</thead>
					<tbody>
						{users.map((user) => (
							<tr key={user._id}>
								<td>{user.username || '-'}</td>
								<td>{user.email || '-'}</td>
								<td>{user.role || 'user'}</td>
								<td>{user.isActive === false ? 'Inactive' : 'Active'}</td>
								<td>{formatDate(user.createdAt)}</td>
								<td>
									<button
										className="admin-user-table__button"
										type="button"
										onClick={() => handleDeleteRequest(user)}
										disabled={
											!onDeleteUser ||
											deletingUserId === user._id ||
											currentUserId === user._id
										}
									>
										{deletingUserId === user._id ? 'Deleting...' : 'Delete'}
									</button>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</section>
	)
}

export default AdminUserTable
