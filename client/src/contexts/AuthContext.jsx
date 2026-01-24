import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('vibe-token'));
  const [loading, setLoading] = useState(true);

  // Initialize auth state
  useEffect(() => {
    if (token) {
      fetch('https://sfl-task.onrender.com/api/user/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => {
          if (res.ok) return res.json();
          throw new Error('Invalid token');
        })
        .then(userData => setUser(userData))
        .catch(() => logout())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (username, password) => {
    const res = await fetch('https://sfl-task.onrender.com/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');

    localStorage.setItem('vibe-token', data.token);
    setToken(data.token);
    setUser({ username: data.username, focusMinutes: data.focusMinutes });
    return data;
  };

  const register = async (username, password) => {
    const res = await fetch('https://sfl-task.onrender.com/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Registration failed');
    return data; // Returns success message, user still needs to login
  };

  const logout = () => {
    localStorage.removeItem('vibe-token');
    setToken(null);
    setUser(null);
  };

  const updateUserStats = (addedMinutes) => {
    if (user) {
      setUser(prev => ({ ...prev, focusMinutes: prev.focusMinutes + addedMinutes }));
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading, updateUserStats }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
