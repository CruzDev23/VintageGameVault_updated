import { useEffect, useState } from "react";
import subscriptionService from "../../services/subscriptionService";
import toast from 'react-hot-toast';
import "./AdminNewsletterTable.css";


const AdminNewsletterTable = () => {
	const [subscriptions, setSubscriptions] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [deletingId, setDeletingId] = useState("");

	const fetchSubscriptions = async () => {
		try {
			setLoading(true);
			setError("");
			const response = await subscriptionService.getAllSubscriptions();
			setSubscriptions(response);
		} catch (err) {
			setError("No se pudieron cargar los suscriptores.");
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchSubscriptions();
	}, []);


	const handleDelete = (sub) => {
		toast((toastInstance) => (
			<div className="admin-newsletter-table__delete-toast">
				<p className="admin-newsletter-table__delete-toast-text">
					¿Eliminar "{sub.email}"?
				</p>
				<div className="admin-newsletter-table__delete-toast-actions">
					<button
						type="button"
						className="admin-newsletter-table__delete-toast-button admin-newsletter-table__delete-toast-button--cancel"
						onClick={() => toast.dismiss(toastInstance.id)}
					>
						Cancelar
					</button>
					<button
						type="button"
						className="admin-newsletter-table__delete-toast-button admin-newsletter-table__delete-toast-button--confirm"
						onClick={async () => {
							setDeletingId(sub._id);
							toast.dismiss(toastInstance.id);
							try {
								await subscriptionService.deleteSubscription(sub._id);
								setSubscriptions((subs) => subs.filter((s) => s._id !== sub._id));
							} catch (err) {
								setError("No se pudo eliminar el suscriptor.");
							} finally {
								setDeletingId("");
							}
						}}
						disabled={deletingId === sub._id}
					>
						{deletingId === sub._id ? 'Eliminando...' : 'Eliminar'}
					</button>
				</div>
			</div>
		), { duration: 6000 });
	};

		return (
			<section className="admin-newsletter-table">
				<h2 className="admin-newsletter-table__title">Newsletter Subscribers</h2>
				<div className="admin-newsletter-table__wrapper">
					{loading ? (
						<p className="admin-newsletter-table__message">Loading subscribers...</p>
					) : error ? (
						<p className="admin-newsletter-table__message admin-newsletter-table__message--error">{error}</p>
					) : subscriptions.length === 0 ? (
						<p className="admin-newsletter-table__message">No subscribers found.</p>
					) : (
						<table className="admin-newsletter-table__table">
							<thead>
								<tr>
									<th>Email</th>
									<th>Subscribed</th>
									<th>Action</th>
								</tr>
							</thead>
							<tbody>
								{subscriptions.map((sub) => (
									<tr key={sub._id}>
										<td>{sub.email}</td>
										<td>{new Date(sub.createdAt).toLocaleDateString()}</td>
										<td>
											<button
												className="admin-newsletter-table__button"
												onClick={() => handleDelete(sub)}
												disabled={deletingId === sub._id}
											>
												{deletingId === sub._id ? 'Eliminando...' : 'Eliminar'}
											</button>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					)}
				</div>
			</section>
		);
};

export default AdminNewsletterTable;
