import React, { useState, useEffect } from 'react';

const Timer = ({ onComplete }) => {
  // For testing purposes, default to 1 minute. In prod, change back to 25.
  const FOCUS_DURATION = 25;
  const BREAK_DURATION = 1;

  const [minutes, setMinutes] = useState(FOCUS_DURATION);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState('focus'); // 'focus' or 'break'

  useEffect(() => {
    let interval = null;

    if (isActive) {
      interval = setInterval(() => {
        if (seconds === 0) {
          if (minutes === 0) {
            clearInterval(interval);
            setIsActive(false);
            if (onComplete && mode === 'focus') onComplete(FOCUS_DURATION); // Log actual session length

            // Play notification sound
            try {
              const audio = new Audio('/sounds/alarm.ogg');
              audio.play().catch(e => console.log('Alarm play failed:', e));
            } catch (err) {
              console.error("Audio init failed", err);
            }

            return;
          }
          setMinutes(minutes - 1);
          setSeconds(59);
        } else {
          setSeconds(seconds - 1);
        }
      }, 1000);
    } else if (!isActive && seconds !== 0) {
      clearInterval(interval);
    }

    return () => clearInterval(interval);
  }, [isActive, seconds, minutes, onComplete, mode]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setMinutes(mode === 'focus' ? FOCUS_DURATION : BREAK_DURATION);
    setSeconds(0);
  };

  const setFocusMode = () => {
    setMode('focus');
    setMinutes(FOCUS_DURATION);
    setSeconds(0);
    setIsActive(false);
  };

  const setBreakMode = () => {
    setMode('break');
    setMinutes(BREAK_DURATION);
    setSeconds(0);
    setIsActive(false);
  };

  // Calculate progress for ring
  const totalSeconds = mode === 'focus' ? FOCUS_DURATION * 60 : BREAK_DURATION * 60;
  const currentSeconds = minutes * 60 + seconds;
  const progress = ((totalSeconds - currentSeconds) / totalSeconds) * 283; // 283 is approx circumference of r=45

  return (
    <div className="glass-panel" style={{ textAlign: 'center', width: '100%', maxWidth: '400px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <button
          className={`btn-primary ${mode === 'focus' ? '' : 'inactive'}`}
          onClick={setFocusMode}
          style={{ opacity: mode === 'focus' ? 1 : 0.5, background: mode === 'focus' ? '' : 'transparent', border: '1px solid var(--text-secondary)' }}
        >
          Focus
        </button>
        <button
          className={`btn-primary ${mode === 'break' ? '' : 'inactive'}`}
          onClick={setBreakMode}
          style={{ opacity: mode === 'break' ? 1 : 0.5, background: mode === 'break' ? '' : 'transparent', border: '1px solid var(--text-secondary)' }}
        >
          Break
        </button>
      </div>

      <div style={{ position: 'relative', width: '250px', height: '250px', margin: '0 auto 2rem' }}>
        {/* SVG Ring */}
        <svg className="progress-ring" width="250" height="250">
          <circle
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="8"
            fill="transparent"
            r="110"
            cx="125"
            cy="125"
          />
          <circle
            stroke="var(--primary-color)"
            strokeWidth="8"
            fill="transparent"
            r="110"
            cx="125"
            cy="125"
            style={{
              strokeDasharray: '691', // 2 * pi * 110
              strokeDashoffset: (691 * (1 - (currentSeconds / totalSeconds))),
              transition: 'stroke-dashoffset 1s linear',
              transform: 'rotate(-90deg)',
              transformOrigin: '50% 50%'
            }}
          />
        </svg>

        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
          <h2 style={{ fontSize: '4rem', fontWeight: '300', fontVariantNumeric: 'tabular-nums' }}>
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </h2>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem' }}>
        <button className="btn-icon" onClick={resetTimer} title="Reset">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74-2.74L3 12" />
          </svg>
        </button>

        <button className="btn-icon active" onClick={toggleTimer} style={{ width: '64px', height: '64px' }}>
          {isActive ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" />
              <rect x="14" y="4" width="4" height="16" />
            </svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: '4px' }}>
              <path d="M5 3l14 9-14 9V3z" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
};

export default Timer;
