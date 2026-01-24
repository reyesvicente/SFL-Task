import React, { useState, useEffect } from 'react';
import Timer from './components/Timer';
import SoundMixer from './components/SoundMixer';
import TaskList from './components/TaskList';

function App() {
  const [globalStats, setGlobalStats] = useState(0);

  // Fetch initial stats
  useEffect(() => {
    fetch('http://localhost:3001/api/public-stats')
      .then(res => res.json())
      .then(data => {
        if (data.totalFocusMinutes) setGlobalStats(data.totalFocusMinutes);
      })
      .catch(err => console.error("Failed to fetch stats:", err));
  }, []);

  const handleSessionComplete = (minutes) => {
    // Optimistic update
    setGlobalStats(prev => prev + minutes);

    // Sync with backend
    fetch('http://localhost:3001/api/focus-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ minutes })
    }).catch(err => console.error("Failed to save session:", err));
  };

  return (
    <div className="container" style={{ width: '100%', maxWidth: '1200px', padding: '2rem', margin: '0 auto' }}>
      <header className="fade-in" style={{ marginBottom: '3rem', textAlign: 'center', position: 'relative' }}>
        <h1 style={{ fontSize: '3.5rem', fontWeight: '300', letterSpacing: '-2px', marginBottom: '0.5rem' }}>
          lo-fi <span style={{ color: 'var(--primary-color)', fontWeight: '600' }}>focus</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', fontWeight: '300' }}>
          vibecode your workflow
        </p>

        <div style={{ position: 'absolute', top: '0', right: '0', textAlign: 'right', display: 'none' /* Hidden on mobile */ }} className="desktop-only">
          <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)' }}>Global Focus</div>
          <div style={{ fontSize: '1.5rem', fontVariantNumeric: 'tabular-nums' }}>{globalStats.toLocaleString()} min</div>
        </div>
      </header>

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
