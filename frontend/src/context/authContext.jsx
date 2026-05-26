import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

const decodeToken = (token) => {
	try {
		const parts = token.split('.');
		const payload = parts[1];

		const decodedPayload = atob(payload);

		const data = JSON.parse(decodedPayload);

		return data;
	} catch (error) {
		console.error('Error decodificando token:', error);
		return null;
	}
};

function AuthProvider({ children }) {
	const [token, setToken] = useState(null);
	const [userRole, setUserRole] = useState(null);
	const [userId, setUserId] = useState(null);
	const [isAuthenticated, setIsAuthenticated] = useState(false);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const storedToken = localStorage.getItem("token");

		if (storedToken) {
			setToken(storedToken);
			setIsAuthenticated(true);
			const decoded = decodeToken(storedToken);
			setUserRole(decoded?.role || null);
			setUserId(decoded?.userId || null);
		}

		setIsLoading(false);
	}, []);

	const login = (newToken) => {
		localStorage.setItem("token", newToken);
		setToken(newToken);
		setIsAuthenticated(true);
		const decoded = decodeToken(newToken);
		setUserRole(decoded?.role || null);
		setUserId(decoded?.userId || null);
	};

	const logout = () => {
		localStorage.removeItem("token");
		setToken(null);
		setUserRole(null);
		setUserId(null);
		setIsAuthenticated(false);
	};

	return (
		<AuthContext.Provider
			value={{
				token,
				userRole,
				userId,
				isAuthenticated,
				isLoading,
				login,
				logout,
			}}
		>
			{children}
		</AuthContext.Provider>
	);
}

const useAuth = () => {
	const context = useContext(AuthContext);

	if (!context) {
		throw new Error("useAuth must be used within an AuthProvider");
	}

	return context;
}

export { AuthProvider, useAuth };
export default AuthContext;
