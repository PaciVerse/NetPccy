require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const db = require('./db/database');
const streamRoutes = require('./routes/stream');
const transcodeRoutes = require('./routes/transcode');
const showRoutes = require('./routes/shows');
const streamEpisodeRoutes = require('./routes/streamEpisode');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve frontend static files
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/movies', (req, res) => {
  const movies = db.prepare('SELECT * FROM movies ORDER BY title ASC').all();
  res.json(movies);
});

app.get('/api/movies/:id', (req, res) => {
  const movie = db.prepare('SELECT * FROM movies WHERE id = ?').get(req.params.id);

  if (!movie) {
    return res.status(404).json({ error: 'Movie not found' });
  }

  res.json(movie);
});

app.use('/api/stream', streamRoutes);
app.use('/api/transcode', transcodeRoutes);
app.use('/api/shows', showRoutes);
app.use('/api/stream-episode', streamEpisodeRoutes);

app.listen(PORT, () => {
  console.log(`netpccy server running on http://localhost:${PORT}`);
});