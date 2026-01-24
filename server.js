const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const fs = require('fs-extra');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const USERS_FILE = path.join(__dirname, 'data/users.json');
const JWT_SECRET = 'lofi-vibe-secret-key-change-in-prod'; // Simple secret for demo

// Helper to interact with JSON DB
const getUsers = async () => {
  try {
    await fs.ensureFile(USERS_FILE);
    const data = await fs.readJson(USERS_FILE, { throws: false });
    return data || [];
  } catch (err) {
    return [];
  }
};

const saveUsers = async (users) => {
  await fs.writeJson(USERS_FILE, users);
};

// Auth Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token == null) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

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

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Missing fields' });

  const users = await getUsers();
  if (users.find(u => u.username === username)) {
    return res.status(400).json({ error: 'Username taken' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = {
    username,
    password: hashedPassword,
    focusMinutes: 0
  };

  users.push(newUser);
  await saveUsers(users);

  res.status(201).json({ message: 'User created' });
});

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  const users = await getUsers();
  const user = users.find(u => u.username === username);

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(400).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign({ username: user.username }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ token, username: user.username, focusMinutes: user.focusMinutes });
});

app.get('/api/user/me', authenticateToken, async (req, res) => {
  const users = await getUsers();
  const user = users.find(u => u.username === req.user.username);
  if (!user) return res.sendStatus(404);
  res.json({ username: user.username, focusMinutes: user.focusMinutes });
});

app.post('/api/focus-session', async (req, res) => {
  const { minutes } = req.body;
  if (!minutes || typeof minutes !== 'number') {
    return res.status(400).json({ error: 'Invalid minutes' });
  }

  // Always update global stats
  totalFocusMinutes += minutes;

  // Check for Auth Token manually (optional auth)
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token) {
    jwt.verify(token, JWT_SECRET, async (err, decoded) => {
      if (!err && decoded) {
        const users = await getUsers();
        const userIndex = users.findIndex(u => u.username === decoded.username);
        if (userIndex !== -1) {
          users[userIndex].focusMinutes += minutes;
          await saveUsers(users);
          // Also return updated personal stats
          return res.json({ success: true, totalFocusMinutes, personalMinutes: users[userIndex].focusMinutes });
        }
      }
      // If token invalid or user not found, just return global
      res.json({ success: true, totalFocusMinutes });
    });
  } else {
    res.json({ success: true, totalFocusMinutes });
  }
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
