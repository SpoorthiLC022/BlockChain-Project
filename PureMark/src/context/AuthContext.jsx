import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      setUser(authService.getCurrentUser());
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    // authService.login() now throws ServiceError on failure (no longer returns null)
    const loggedInUser = await authService.login(email, password);
    setUser(loggedInUser);
    return true;
  };

  const loginWithWallet = async () => {
    const loggedInUser = await authService.loginWithWallet();
    if (loggedInUser) {
      setUser(loggedInUser);
      return true;
    }
    return false;
  };

  const signup = async (userData) => {
    try {
      const newUser = await authService.signup(userData);
      if (newUser) {
        setUser(newUser);
        return { success: true };
      }
      return { success: false, error: 'Registration failed.' };
    } catch (err) {
      return { success: false, error: err.message || 'Failed to create account.' };
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const updateUser = (updatedData) => {
    const merged = { ...user, ...updatedData };
    // NOTE: Ideally this should delegate to authService for persistence encapsulation
    localStorage.setItem('puremark_user', JSON.stringify(merged));
    setUser(merged);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, loginWithWallet, signup, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
