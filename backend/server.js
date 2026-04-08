const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const API_BASE = 'https://www.sankavollerei.com/anime/samehadaku';
const DONGHUA_BASE = 'https://www.sankavollerei.com/anime/donghua';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));
app.use('/assets', express.static(path.join(__dirname, '..', 'assets')));

// ─── Simple JSON File Database ──────────────────────────────────────────────
const DB_PATH = process.env.VERCEL ? '/tmp/db.json' : path.join(__dirname, 'db.json');

function loadDB() {
  try {
    if (fs.existsSync(DB_PATH)) {
      return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    }
  } catch (e) {
    console.error('Error loading DB:', e);
  }
  return { comments: {}, ratings: {}, bookmarks: [] };
}

function saveDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

if (!fs.existsSync(DB_PATH)) {
  saveDB({ comments: {}, ratings: {}, bookmarks: [] });
}

// ─── API Proxy (Anime - Samehadaku) ────────────────────────────────────────
async function proxyRequest(apiPath) {
  const url = `${API_BASE}${apiPath}`;
  const response = await fetch(url, {
    headers: { 'Accept': 'application/json' }
  });
  if (!response.ok) throw new Error(`API responded with status ${response.status}`);
  return response.json();
}

// ─── API Proxy (Donghua) ───────────────────────────────────────────────────
async function donghuaProxy(apiPath) {
  const url = `${DONGHUA_BASE}${apiPath}`;
  const response = await fetch(url, {
    headers: { 'Accept': 'application/json' }
  });
  if (!response.ok) throw new Error(`Donghua API responded with status ${response.status}`);
  return response.json();
}

// ═══════════════════════════════════════════════════════════════════════════
// ANIME (Samehadaku) Endpoints
// ═══════════════════════════════════════════════════════════════════════════

// Home
app.get('/api/home', async (req, res) => {
  try { res.json(await proxyRequest('/home')); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// Recent
app.get('/api/recent', async (req, res) => {
  try {
    const page = req.query.page ? `?page=${req.query.page}` : '';
    res.json(await proxyRequest(`/recent${page}`));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Ongoing
app.get('/api/ongoing', async (req, res) => {
  try {
    const page = req.query.page ? `?page=${req.query.page}` : '';
    res.json(await proxyRequest(`/ongoing${page}`));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Completed
app.get('/api/completed', async (req, res) => {
  try {
    const page = req.query.page ? `?page=${req.query.page}` : '';
    res.json(await proxyRequest(`/completed${page}`));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Popular
app.get('/api/popular', async (req, res) => {
  try {
    const page = req.query.page ? `?page=${req.query.page}` : '';
    res.json(await proxyRequest(`/popular${page}`));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Movies
app.get('/api/movies', async (req, res) => {
  try {
    const page = req.query.page ? `?page=${req.query.page}` : '';
    res.json(await proxyRequest(`/movies${page}`));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Search
app.get('/api/search', async (req, res) => {
  try {
    const q = req.query.q || '';
    const page = req.query.page ? `&page=${req.query.page}` : '';
    res.json(await proxyRequest(`/search?q=${encodeURIComponent(q)}${page}`));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Anime detail
app.get('/api/anime/:animeId', async (req, res) => {
  try { res.json(await proxyRequest(`/anime/${req.params.animeId}`)); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// Episode detail
app.get('/api/episode/:episodeId', async (req, res) => {
  try { res.json(await proxyRequest(`/episode/${req.params.episodeId}`)); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// Server streaming URL
app.get('/api/server/:serverId', async (req, res) => {
  try { res.json(await proxyRequest(`/server/${req.params.serverId}`)); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// Schedule
app.get('/api/schedule', async (req, res) => {
  try { res.json(await proxyRequest('/schedule')); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// Genres list
app.get('/api/genres', async (req, res) => {
  try { res.json(await proxyRequest('/genres')); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// Genre anime
app.get('/api/genres/:genreId', async (req, res) => {
  try {
    const page = req.query.page ? `?page=${req.query.page}` : '';
    res.json(await proxyRequest(`/genres/${req.params.genreId}${page}`));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ═══════════════════════════════════════════════════════════════════════════
// DONGHUA Endpoints
// ═══════════════════════════════════════════════════════════════════════════

// Donghua Home
app.get('/api/donghua/home', async (req, res) => {
  try {
    const page = req.query.page || '1';
    res.json(await donghuaProxy(`/home/${page}`));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Donghua Latest
app.get('/api/donghua/latest', async (req, res) => {
  try {
    const page = req.query.page || '1';
    res.json(await donghuaProxy(`/latest/${page}`));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Donghua Ongoing
app.get('/api/donghua/ongoing', async (req, res) => {
  try {
    const page = req.query.page || '1';
    res.json(await donghuaProxy(`/ongoing/${page}`));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Donghua Completed
app.get('/api/donghua/completed', async (req, res) => {
  try {
    const page = req.query.page || '1';
    res.json(await donghuaProxy(`/completed/${page}`));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Donghua Schedule
app.get('/api/donghua/schedule', async (req, res) => {
  try { res.json(await donghuaProxy('/schedule')); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// Donghua Search
app.get('/api/donghua/search', async (req, res) => {
  try {
    const q = req.query.q || '';
    const page = req.query.page ? `/${req.query.page}` : '';
    res.json(await donghuaProxy(`/search/${encodeURIComponent(q)}${page}`));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Donghua Detail
app.get('/api/donghua/detail/:slug', async (req, res) => {
  try { res.json(await donghuaProxy(`/detail/${req.params.slug}`)); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// Donghua Episode
app.get('/api/donghua/episode/:slug', async (req, res) => {
  try { res.json(await donghuaProxy(`/episode/${req.params.slug}`)); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// Donghua Genres
app.get('/api/donghua/genres', async (req, res) => {
  try { res.json(await donghuaProxy('/genres')); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// Donghua Genre Detail
app.get('/api/donghua/genres/:slug', async (req, res) => {
  try {
    const page = req.query.page ? `/${req.query.page}` : '';
    res.json(await donghuaProxy(`/genres/${req.params.slug}${page}`));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─── Comments API ───────────────────────────────────────────────────────────
app.get('/api/comments/:animeId', (req, res) => {
  const db = loadDB();
  res.json({ status: 'success', data: db.comments[req.params.animeId] || [] });
});

app.post('/api/comments/:animeId', (req, res) => {
  const db = loadDB();
  const { username, text } = req.body;
  if (!username || !text) return res.status(400).json({ error: 'Username and text required' });
  if (!db.comments[req.params.animeId]) db.comments[req.params.animeId] = [];
  const comment = {
    id: Date.now().toString(),
    username, text,
    timestamp: new Date().toISOString(),
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(username)}`
  };
  db.comments[req.params.animeId].unshift(comment);
  saveDB(db);
  res.json({ status: 'success', data: comment });
});

// ─── Ratings API ────────────────────────────────────────────────────────────
app.get('/api/ratings/:animeId', (req, res) => {
  const db = loadDB();
  const r = db.ratings[req.params.animeId] || { total: 0, count: 0 };
  const avg = r.count > 0 ? (r.total / r.count).toFixed(1) : '0';
  res.json({ status: 'success', data: { average: parseFloat(avg), count: r.count } });
});

app.post('/api/ratings/:animeId', (req, res) => {
  const db = loadDB();
  const { rating } = req.body;
  if (!rating || rating < 1 || rating > 5) return res.status(400).json({ error: 'Rating 1-5' });
  if (!db.ratings[req.params.animeId]) db.ratings[req.params.animeId] = { total: 0, count: 0 };
  db.ratings[req.params.animeId].total += rating;
  db.ratings[req.params.animeId].count += 1;
  saveDB(db);
  const avg = db.ratings[req.params.animeId].total / db.ratings[req.params.animeId].count;
  res.json({ status: 'success', data: { average: parseFloat(avg.toFixed(1)), count: db.ratings[req.params.animeId].count } });
});

// ─── SPA Fallback ───────────────────────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`\n  ✨ Hikaru Watch running at http://localhost:${PORT}\n`);
  });
}

module.exports = app;
