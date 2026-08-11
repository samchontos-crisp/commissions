const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const path = require('path');
const store = require('./store');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'change-this-secret-before-deploying',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 * 30, // 30 days
    secure: process.env.NODE_ENV === 'production' // requires HTTPS in production
  }
}));

function requireAuth(req, res, next) {
  if (req.session && req.session.username) return next();
  return res.status(401).json({ error: 'Not logged in' });
}

// ---------- auth routes ----------
app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }
  const user = store.getUser(username);
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Incorrect username or password.' });
  }
  req.session.username = username;
  req.session.displayName = user.displayName || username;
  res.json({ ok: true, displayName: req.session.displayName });
});

app.post('/api/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.get('/api/session', (req, res) => {
  if (req.session && req.session.username) {
    res.json({ loggedIn: true, username: req.session.username, displayName: req.session.displayName });
  } else {
    res.json({ loggedIn: false });
  }
});

// ---------- data routes (all require login; always scoped to req.session.username) ----------
app.get('/api/config', requireAuth, (req, res) => {
  res.json({ config: store.getConfig(req.session.username) });
});

app.post('/api/config', requireAuth, (req, res) => {
  try {
    store.setConfig(req.session.username, req.body.config || {});
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/months', requireAuth, (req, res) => {
  res.json({ months: store.getMonths(req.session.username) });
});

app.post('/api/months/:key', requireAuth, (req, res) => {
  try {
    store.setMonth(req.session.username, req.params.key, req.body || {});
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ---------- static pages ----------
app.use('/static', express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  if (req.session && req.session.username) return res.redirect('/app.html');
  return res.redirect('/login.html');
});

app.get('/login.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'), err => { if (err) res.status(404).end(); });
});

app.get('/app.html', (req, res) => {
  if (!(req.session && req.session.username)) return res.redirect('/login.html');
  res.sendFile(path.join(__dirname, 'public', 'app.html'), err => { if (err) res.status(404).end(); });
});

app.listen(PORT, () => {
  console.log(`Sales comp calculator running on http://localhost:${PORT}`);
});
