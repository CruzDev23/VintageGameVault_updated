import { useEffect, useState } from "react";
import api from "../../services/api";
import uploadImageToCloudinary from "../../services/cloudinary";
import "./MyVault.css";

const MyVault = () => {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingImg, setEditingImg] = useState(false);
  const [newImg, setNewImg] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userRes, ordersRes] = await Promise.all([
          api.get("/users/profile"),
          api.get("/orders"),
        ]);
        setUser(userRes.data.user);
        setNewImg(userRes.data.user.img || "");
        setOrders(ordersRes.data || []);
      } catch (err) {
        setError("Failed to load vault data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUploadToCloudinary = async () => {
    if (!selectedFile) return;
    setUploading(true);
    try {
      const url = await uploadImageToCloudinary(selectedFile);
      setNewImg(url);
    } catch (err) {
      setError(err.message || "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleUpdateImg = async () => {
    try {
      const res = await api.put("/users", { img: newImg });
      setUser(res.data.user);
      setEditingImg(false);
      setSelectedFile(null);
    } catch {
      setError("Failed to update image");
    }
  };

  if (loading) {
    return (
      <section className="my-vault my-vault--state">
        <h1 className="my-vault__title">My Vault</h1>
		<p className="my-vault__message my-vault__message--loading">Loading...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="my-vault my-vault--state">
        <h1 className="my-vault__title">My Vault</h1>
        <p className="my-vault__message my-vault__message--error">{error}</p>
      </section>
    );
  }

  return (
    <section className="my-vault">
      <h1 className="my-vault__title">My Vault</h1>

      <h2 className="my-vault__section-title">Personal Info</h2>
      {user && (
        <div className="my-vault__card">
          {user.img && <img className="my-vault__avatar" src={user.img} alt="avatar" />}
          <p className="my-vault__line"><strong>Username:</strong> {user.username}</p>
          <p className="my-vault__line"><strong>Email:</strong> {user.email}</p>
          
          {editingImg ? (
            <div className="my-vault__actions">
              <input
                className="my-vault__input"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
              />
              <button className="my-vault__button" onClick={handleUploadToCloudinary} disabled={uploading || !selectedFile}>
                {uploading ? "Uploading..." : "Upload to Cloudinary"}
              </button>
              <input
                className="my-vault__input"
                type="url"
                value={newImg}
                onChange={(e) => setNewImg(e.target.value)}
                placeholder="Image URL"
              />
              <button className="my-vault__button" onClick={handleUpdateImg}>Save</button>
              <button className="my-vault__button my-vault__button--secondary" onClick={() => setEditingImg(false)}>Cancel</button>
            </div>
          ) : (
            <button className="my-vault__button" onClick={() => setEditingImg(true)}>Change Avatar</button>
          )}
        </div>
      )}

      <h2 className="my-vault__section-title">Recent Purchases</h2>
      {orders.length === 0 ? (
        <p className="my-vault__message">No purchases yet.</p>
      ) : (
        <ul className="my-vault__orders">
          {orders.map((order) => (
            <li className="my-vault__order-item" key={order._id}>
              <p className="my-vault__line"><strong>Order Date:</strong> {new Date(order.orderDate).toLocaleDateString()}</p>
              <p className="my-vault__line"><strong>Total:</strong> ${order.totalPrice}</p>
              <p className="my-vault__line"><strong>Status:</strong> {order.status}</p>
              <p className="my-vault__line"><strong>Items:</strong> {order.products.length}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default MyVault;