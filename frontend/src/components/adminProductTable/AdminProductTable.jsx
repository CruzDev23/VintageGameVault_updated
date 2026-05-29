import { useEffect, useState } from 'react'
import './AdminProductTable.css'


const AdminProductTable = ({
	products = [],
	isLoading = false,
	error = '',
	onUpdateProduct,
}) => {
	const [editableRows, setEditableRows] = useState({})
	const [savingById, setSavingById] = useState({})
	const [tableError, setTableError] = useState('')

	useEffect(() => {
		const initialRows = {}

		products.forEach((product) => {
			initialRows[product._id] = {
				stock: String(product.stock ?? 0),
				price: String(product.price ?? 0),
			}
		})

		setEditableRows(initialRows)
	}, [products])

	const handleInputChange = (productId, field, value) => {
		setTableError('')
		setEditableRows((prev) => ({
			...prev,
			[productId]: {
				...prev[productId],
				[field]: value,
			},
		}))
	}

	const handleSave = async (productId) => {
		if (typeof onUpdateProduct !== 'function') {
			return
		}

		const row = editableRows[productId]
		const stock = Number(row?.stock)
		const price = Number(row?.price)

		if (!Number.isFinite(stock) || stock < 0) {
			setTableError('Stock must be a number greater than or equal to 0.')
			return
		}

		if (!Number.isFinite(price) || price <= 0) {
			setTableError('Price must be a number greater than 0.')
			return
		}

		try {
			setSavingById((prev) => ({ ...prev, [productId]: true }))
			await onUpdateProduct(productId, { stock, price })
		} catch (saveError) {
			const message = saveError?.response?.data?.message || 'Could not update the product.'
			setTableError(message)
		} finally {
			setSavingById((prev) => ({ ...prev, [productId]: false }))
		}
	}

	if (isLoading) {
		return <p className="admin-product-table__message">Loading products...</p>
	}

	if (error) {
		return <p className="admin-product-table__message admin-product-table__message--error">{error}</p>
	}

	if (!products.length) {
		return <p className="admin-product-table__message">No products found.</p>
	}

	return (
		<section className="admin-product-table">
			<h2 className="admin-product-table__title">Manage Products</h2>

			{tableError && (
				<p className="admin-product-table__message admin-product-table__message--error">
					{tableError}
				</p>
			)}

			<div className="admin-product-table__wrapper">
				<table className="admin-product-table__table">
					<thead>
						<tr>
							<th>Title</th>
							<th>Platform</th>
							<th>Stock</th>
							<th>Price</th>
							<th>Action</th>
						</tr>
					</thead>
					<tbody>
						{products.map((product) => (
							<tr key={product._id}>
								<td>{product.title}</td>
								<td>{product.platform}</td>
								<td>
									<input
										className="admin-product-table__input"
										type="number"
										min="0"
										value={editableRows[product._id]?.stock ?? ''}
										onChange={(event) =>
											handleInputChange(product._id, 'stock', event.target.value)
										}
									/>
								</td>
								<td>
									<input
										className="admin-product-table__input"
										type="number"
										min="0.01"
										step="0.01"
										value={editableRows[product._id]?.price ?? ''}
										onChange={(event) =>
											handleInputChange(product._id, 'price', event.target.value)
										}
									/>
								</td>
								<td>
									<button
										className="admin-product-table__button"
										type="button"
										onClick={() => handleSave(product._id)}
										disabled={savingById[product._id]}
									>
										{savingById[product._id] ? 'Saving...' : 'Save'}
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

export default AdminProductTable
