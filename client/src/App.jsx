import React, { useState, useEffect } from 'react';
import Timer from './components/Timer';
import SoundMixer from './components/SoundMixer';
import TaskList from './components/TaskList';
import AuthModal from './components/AuthModal';
import { useAuth } from './contexts/AuthContext';

function App() {
  const [globalStats, setGlobalStats] = useState(0);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { user, token, logout, updateUserStats } = useAuth();

  // Fetch initial stats
  useEffect(() => {
    fetch('https://sfl-task.onrender.com/api/public-stats')
      .then(res => res.json())
      .then(data => {
        if (data.totalFocusMinutes) setGlobalStats(data.totalFocusMinutes);
      })
      .catch(err => console.error("Failed to fetch stats:", err));
  }, []);

  const handleSessionComplete = (minutes) => {
    // Optimistic update for global
    setGlobalStats(prev => prev + minutes);

    // Optimistic update for user
    if (user) updateUserStats(minutes);

    // Sync with backend
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    fetch('https://sfl-task.onrender.com/api/focus-session', {
      method: 'POST',
      headers,
      body: JSON.stringify({ minutes })
    }).catch(err => console.error("Failed to save session:", err));
  };

  return (
    <div className="container" style={{ width: '100%', maxWidth: '1200px', padding: '2rem', margin: '0 auto' }}>
      <header className="fade-in" style={{ marginBottom: '3rem', textAlign: 'center', position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
        <h1 style={{ fontSize: '3.5rem', fontWeight: '300', letterSpacing: '-2px', marginBottom: '0.5rem' }}>
          lo-fi <span style={{ color: 'var(--primary-color)', fontWeight: '600' }}>focus</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', fontWeight: '300', marginBottom: '1.5rem' }}>
          vibecode your workflow
        </p>

        {/* User / Login Controls */}
        <div style={{ position: 'absolute', top: 0, right: 0 }}>
          {user ? (
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.9rem', color: 'var(--primary-color)', fontWeight: '600' }}>{user.username}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{user.focusMinutes}m focused</div>
              <button
                onClick={logout}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '0.25rem', cursor: 'pointer', textDecoration: 'underline' }}
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowAuthModal(true)}
              className="btn-primary"
              style={{ fontSize: '0.8rem', padding: '0.5rem 1.5rem' }}
            >
              Login / Join
            </button>
          )}
        </div>
      </header>

      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}

      <main style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem', alignItems: 'start' }}>

        {/* Left Col: Tasks */}
        <div className="fade-in" style={{ animationDelay: '0.1s' }}>
          <TaskList />
        </div>

        {/* Center: Timer */}
        <div className="fade-in" style={{ animationDelay: '0.2s' }}>
          <Timer onComplete={handleSessionComplete} />

          <div style={{ textAlign: 'center', marginTop: '2rem', opacity: 0.7 }}>
            <p style={{ fontSize: '0.9rem' }}>Global Community Focus: <strong style={{ color: 'var(--success-color)' }}>{globalStats.toLocaleString()} min</strong></p>
          </div>
        </div>

        {/* Right Col: Sounds */}
        <div className="fade-in" style={{ animationDelay: '0.3s' }}>
          <SoundMixer />
        </div>

      </main>

      <footer style={{ marginTop: '4rem', textAlign: 'center', opacity: 0.4, fontSize: '0.8rem' }}>
        lo-fi focus vibe • built for sfl assessment
      </footer>
    </div>
  );
}

export default App;
