const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// API Endpoints
// Start with a fun number to show it's "live"
let totalFocusMinutes = 420;

app.get('/api/status', (req, res) => {
  res.json({ status: 'ok', message: 'Vibe check passed' });
});

app.get('/api/public-stats', (req, res) => {
  // Simulate live updates slightly
  res.json({ totalFocusMinutes });
});

app.post('/api/focus-session', (req, res) => {
  const { minutes } = req.body;
  if (minutes && typeof minutes === 'number') {
    totalFocusMinutes += minutes;
  }
  res.json({ success: true, totalFocusMinutes });
});

// Serve frontend in production
// In development, Vite dev server handles the frontend
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'client/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/dist/index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
