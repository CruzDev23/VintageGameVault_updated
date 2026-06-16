import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../../context/authContext";

function ProtectedRoutes({ requiredRole}) {
	const { isAuthenticated, isLoading, userRole } = useAuth();
	const location = useLocation();

	if (isLoading) {
		return null;
	}

	if (!isAuthenticated) {
		return <Navigate to="/login" replace state={{ from: location }} />;
	}

	if (requiredRole && userRole !== requiredRole){
		return <Navigate to="/shop" replace />;
	}

	return <Outlet />;
}

export default ProtectedRoutes;
