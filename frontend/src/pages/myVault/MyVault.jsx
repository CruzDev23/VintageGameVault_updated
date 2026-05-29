import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../../services/api";
import cloudinaryService from "../../services/cloudinary";
import GameGrid from "../../components/gameGrid/GameGrid";
import userGameService from "../../services/userGameService";
import { useAuth } from "../../context/authContext";
import "./MyVault.css";

const MyVault = () => {
  const { isLoading: isAuthLoading, userRole } = useAuth();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [userGames, setUserGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingImg, setEditingImg] = useState(false);
  const [newImg, setNewImg] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [imgError, setImgError] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [gamesError, setGamesError] = useState("");

  if (isAuthLoading) {
    return null;
  }

  if (userRole === "admin") {
    return <Navigate to="/admin" replace />;
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userRes, ordersRes, gamesRes] = await Promise.all([
          api.get("/users/profile"),
          api.get("/orders"),
          userGameService.getUserGames(),
        ]);
        setUser(userRes.data.user);
        setNewImg(userRes.data.user.img || "");
        setOrders(ordersRes.data || []);
        const games = Array.isArray(gamesRes) ? gamesRes : [];
        setUserGames(games);
      } catch {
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

  const handleSaveImg = async () => {
    setImgError("");
    setUploading(true);
    try {
      let urlToSave = newImg;
      if (selectedFile) {
        urlToSave = await cloudinaryService.uploadImage(selectedFile);
      }
      const res = await api.put("/users/update", { img: urlToSave });
      setUser(res.data.user);
      setNewImg(urlToSave);
      setEditingImg(false);
      setSelectedFile(null);
    } catch (err) {
      setImgError(err.response?.data?.message || "Failed to update image");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteUserGame = async (id) => {
    setGamesError("");
    setDeletingId(id);
    try {
      await userGameService.deleteUserGame(id);
      setUserGames((prev) => prev.filter((game) => game._id !== id));
    } catch (err) {
      setGamesError(err.response?.data?.message || "Failed to delete game");
    } finally {
      setDeletingId("");
    }
  };

  const wishlistedGames = userGames.filter((userGame) => userGame.status === "wishlisted");
  const myGameList = userGames.filter((userGame) => userGame.status !== "wishlisted");

  if (loading) {
    return (
      <section className="my-vault my-vault--state">
        <h1 className="my-vault__title">My Vault</h1>
        <GameGrid isLoading />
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
              {imgError && <p className="my-vault__message my-vault__message--error">{imgError}</p>}
              <button className="my-vault__button" onClick={handleSaveImg} disabled={uploading || (!selectedFile && !newImg)}>
                {uploading ? "Saving..." : "Save"}
              </button>
              <button className="my-vault__button my-vault__button--secondary" onClick={() => { setEditingImg(false); setImgError(""); }}>Cancel</button>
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

      <div className="my-vault__games-parallel">
        <div className="my-vault__games-column">
          <h2 className="my-vault__section-title">Wishlisted Games</h2>
          {wishlistedGames.length === 0 ? (
            <p className="my-vault__message">No wishlisted games yet.</p>
          ) : (
            <ul className="my-vault__orders my-vault__orders--single-column">
              {wishlistedGames.map((userGame) => (
                <li className="my-vault__order-item" key={userGame._id}>
                  <p className="my-vault__line"><strong>Title:</strong> {(userGame.productId || userGame.gameId)?.title || "Unknown game"}</p>
                  <p className="my-vault__line"><strong>Platform:</strong> {(userGame.productId || userGame.gameId)?.platform || "-"}</p>
                  <p className="my-vault__line"><strong>Status:</strong> Wishlisted</p>
                  <div className="my-vault__actions">
                    <button
                      className="my-vault__button my-vault__button--delete"
                      onClick={() => handleDeleteUserGame(userGame._id)}
                      disabled={deletingId === userGame._id}
                    >
                      {deletingId === userGame._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="my-vault__games-column">
          <h2 className="my-vault__section-title">My Game List</h2>
          {gamesError && <p className="my-vault__message my-vault__message--error">{gamesError}</p>}
          {myGameList.length === 0 ? (
            <p className="my-vault__message">You have not added games to your list yet.</p>
          ) : (
            <ul className="my-vault__orders my-vault__orders--single-column">
              {myGameList.map((userGame) => (
                <li className="my-vault__order-item" key={userGame._id}>
                  <p className="my-vault__line"><strong>Title:</strong> {(userGame.productId || userGame.gameId)?.title || "Unknown game"}</p>
                  <p className="my-vault__line"><strong>Platform:</strong> {(userGame.productId || userGame.gameId)?.platform || "-"}</p>
                  <p className="my-vault__line"><strong>Status:</strong> Selling</p>
                  <div className="my-vault__actions">
                    <button
                      className="my-vault__button my-vault__button--delete"
                      onClick={() => handleDeleteUserGame(userGame._id)}
                      disabled={deletingId === userGame._id}
                    >
                      {deletingId === userGame._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
};

export default MyVault;