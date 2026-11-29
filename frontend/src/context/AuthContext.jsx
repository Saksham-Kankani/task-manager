// Keeps the logged-in user available to every component
import { createContext, useContext, useEffect, useState } from 'react';
import { TOKEN_KEY } from '../services/axios';
import { getMe, loginUser, logoutUser, registerUser } from '../services/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Only "loading" if there is a saved token to check
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  // On page refresh, use the saved token to load the user again
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    getMe()
      .then(setUser)
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  const saveSession = ({ user, token }) => {
    localStorage.setItem(TOKEN_KEY, token);
    setUser(user);
  };

  const login = async (credentials) => saveSession(await loginUser(credentials));

  const register = async (details) => saveSession(await registerUser(details));

  const logout = async () => {
    try {
      await logoutUser();
    } catch {
      // Even if the server call fails we still log out locally
    }
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
