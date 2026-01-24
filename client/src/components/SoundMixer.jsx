import React, { useState, useEffect, useRef } from 'react';

const SoundMixer = () => {
  const [volumes, setVolumes] = useState({
    rain: 50,
    cafe: 0,
    brownNoise: 0
  });

  // Audio refs
  const rainRef = useRef(null);
  const cafeRef = useRef(null);

  // Web Audio Context for Noise
  const audioContextRef = useRef(null);
  const brownNoiseNodeRef = useRef(null);
  const brownNoiseGainRef = useRef(null);

  // Initialize Audio Objects
  useEffect(() => {
    // Local Assets (Self-hosted for reliability)
    rainRef.current = new Audio('/sounds/rain.ogg');
    rainRef.current.loop = true;
    rainRef.current.volume = volumes.rain / 100;

    cafeRef.current = new Audio('/sounds/cafe.ogg');
    cafeRef.current.loop = true;
    cafeRef.current.volume = volumes.cafe / 100;

    // Cleanup
    return () => {
      if (rainRef.current) { rainRef.current.pause(); rainRef.current = null; }
      if (cafeRef.current) { cafeRef.current.pause(); cafeRef.current = null; }
      if (audioContextRef.current) { audioContextRef.current.close(); }
    };
  }, []);

  // Handle Volume Changes
  useEffect(() => {
    if (rainRef.current) {
      rainRef.current.volume = volumes.rain / 100;
      if (volumes.rain > 0 && rainRef.current.paused) rainRef.current.play().catch(e => console.log("Audio play failed:", e));
      if (volumes.rain === 0 && !rainRef.current.paused) rainRef.current.pause();
    }

    if (cafeRef.current) {
      cafeRef.current.volume = volumes.cafe / 100;
      if (volumes.cafe > 0 && cafeRef.current.paused) cafeRef.current.play().catch(e => console.log("Audio play failed:", e));
      if (volumes.cafe === 0 && !cafeRef.current.paused) cafeRef.current.pause();
    }

    // Web Audio API for Brown Noise (Smoother than White Noise)
    if (volumes.brownNoise > 0) {
      if (!audioContextRef.current) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioContextRef.current = new AudioContext();

        // Create Brown Noise Buffer
        const bufferSize = audioContextRef.current.sampleRate * 2; // 2 seconds
        const buffer = audioContextRef.current.createBuffer(1, bufferSize, audioContextRef.current.sampleRate);
        const data = buffer.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          data[i] = (lastOut + (0.02 * white)) / 1.02;
          lastOut = data[i];
          data[i] *= 3.5; // Compensate for gain
        }

        brownNoiseNodeRef.current = audioContextRef.current.createBufferSource();
        brownNoiseNodeRef.current.buffer = buffer;
        brownNoiseNodeRef.current.loop = true;

        brownNoiseGainRef.current = audioContextRef.current.createGain();
        brownNoiseNodeRef.current.connect(brownNoiseGainRef.current);
        brownNoiseGainRef.current.connect(audioContextRef.current.destination);
        brownNoiseNodeRef.current.start();
      }

      if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume();
      }

      if (brownNoiseGainRef.current) {
        brownNoiseGainRef.current.gain.value = (volumes.brownNoise / 100) * 0.5; // Scale down a bit
      }
    } else {
      if (audioContextRef.current && audioContextRef.current.state === 'running') {
        audioContextRef.current.suspend();
      }
    }

  }, [volumes]);

  const handleVolumeChange = (sound, value) => {
    setVolumes(prev => ({ ...prev, [sound]: parseInt(value) }));
  };

  const SoundSlider = ({ label, id, value }) => (
    <div style={{ marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
        <label htmlFor={id} style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{label}</label>
        <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>{value}%</span>
      </div>
      <input
        type="range"
        id={id}
        min="0"
        max="100"
        value={value}
        onChange={(e) => handleVolumeChange(id, e.target.value)}
        style={{
          width: '100%',
          accentColor: 'var(--primary-color)',
          height: '4px',
          background: 'rgba(255,255,255,0.1)',
          borderRadius: '2px',
          cursor: 'pointer'
        }}
      />
    </div>
  );

  return (
    <div className="glass-panel" style={{ height: '100%', minWidth: '300px' }}>
      <h3 style={{ marginBottom: '1.5rem', fontWeight: '400', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{ fontSize: '1.2rem' }}>🎧</span> Ambient Sounds
      </h3>

      <SoundSlider label="Light Rain" id="rain" value={volumes.rain} />
      <SoundSlider label="Coffee Shop" id="cafe" value={volumes.cafe} />
      <SoundSlider label="Brown Noise" id="brownNoise" value={volumes.brownNoise} />

      <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', fontSize: '0.8rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
        Tip: Adjust sliders to start playback. Browser may require interaction first.
      </div>
    </div>
  );
};

export default SoundMixer;
