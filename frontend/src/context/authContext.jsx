import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

function AuthProvider({ children }) {
	const [token, setToken] = useState(null);
	const [isAuthenticated, setIsAuthenticated] = useState(false);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const storedToken = localStorage.getItem("token");

		if (storedToken) {
			setToken(storedToken);
			setIsAuthenticated(true);
		}

		setIsLoading(false);
	}, []);

	const login = (newToken) => {
		localStorage.setItem("token", newToken);
		setToken(newToken);
		setIsAuthenticated(true);
	};

	const logout = () => {
		localStorage.removeItem("token");
		setToken(null);
		setIsAuthenticated(false);
	};

	return (
		<AuthContext.Provider
			value={{
				token,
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
