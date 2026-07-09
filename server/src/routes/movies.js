const express = require('express');
const db = require('../db/database');

const router = express.Router();

// Get all movies
router.get('/', (req, res) => {
  const movies = db.prepare('SELECT * FROM movies ORDER BY title ASC').all();
  res.json(movies);
});

// Get one movie by id
router.get('/:id', (req, res) => {
  const movie = db.prepare('SELECT * FROM movies WHERE id = ?').get(req.params.id);

  if (!movie) {
    return res.status(404).json({ error: 'Movie not found' });
  }

  res.json(movie);
});

// Update a movie's metadata (used by the fix-metadata tool)
router.put('/:id', (req, res) => {
  const { tmdb_id, title, year, overview, poster_url, backdrop_url, rating } = req.body;

  const existing = db.prepare('SELECT * FROM movies WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Movie not found' });
  }

  db.prepare(`
    UPDATE movies
    SET tmdb_id = ?, title = ?, year = ?, overview = ?, poster_url = ?, backdrop_url = ?, rating = ?
    WHERE id = ?
  `).run(tmdb_id, title, year, overview, poster_url, backdrop_url, rating, req.params.id);

  const updated = db.prepare('SELECT * FROM movies WHERE id = ?').get(req.params.id);
  res.json(updated);
});

module.exports = router;