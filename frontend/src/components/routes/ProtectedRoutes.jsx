import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../../context/authContext";

function ProtectedRoutes() {
	const { isAuthenticated, isLoading } = useAuth();
	const location = useLocation();

	if (isLoading) {
		return null;
	}

	if (!isAuthenticated) {
		return <Navigate to="/login" replace state={{ from: location }} />;
	}

	return <Outlet />;
}

export default ProtectedRoutes;
