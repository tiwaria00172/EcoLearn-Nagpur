import { createContext, useContext, useState, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ecolearn_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('ecolearn_token') || null);

  const login = useCallback((userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem('ecolearn_user', JSON.stringify(userData));
    localStorage.setItem('ecolearn_token', jwtToken);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('ecolearn_user');
    localStorage.removeItem('ecolearn_token');
  }, []);

  const addPoints = useCallback(async (pointsEarned) => {
    try {
      const res = await api.patch('/auth/points', { pointsEarned });
      const newTotal = res.data.totalPoints;
      setUser((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, totalPoints: newTotal };
        localStorage.setItem('ecolearn_user', JSON.stringify(updated));
        return updated;
      });
      return newTotal;
    } catch (err) {
      console.error('Failed to sync points:', err);
      // Fallback: update locally if API fails (optimistic)
      setUser((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, totalPoints: prev.totalPoints + pointsEarned };
        localStorage.setItem('ecolearn_user', JSON.stringify(updated));
        return updated;
      });
    }
  }, []);

  const updatePoints = useCallback((newPoints) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, totalPoints: newPoints };
      localStorage.setItem('ecolearn_user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, updatePoints, addPoints }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
