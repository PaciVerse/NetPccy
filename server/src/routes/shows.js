const express = require('express');
const db = require('../db/database');

const router = express.Router();

// Get all shows
router.get('/', (req, res) => {
  const shows = db.prepare('SELECT * FROM shows ORDER BY name ASC').all();
  res.json(shows);
});

// Get one show by id, including its episodes grouped by season
router.get('/:id', (req, res) => {
  const show = db.prepare('SELECT * FROM shows WHERE id = ?').get(req.params.id);

  if (!show) {
    return res.status(404).json({ error: 'Show not found' });
  }

  const episodes = db
    .prepare('SELECT * FROM episodes WHERE show_id = ? ORDER BY season ASC, episode ASC')
    .all(req.params.id);

  res.json({ ...show, episodes });
});

// Update a show's metadata (used by the fix-metadata tool)
router.put('/:id', (req, res) => {
  const { tmdb_id, name, first_air_year, overview, poster_url, backdrop_url, rating } = req.body;

  const existing = db.prepare('SELECT * FROM shows WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Show not found' });
  }

  db.prepare(`
    UPDATE shows
    SET tmdb_id = ?, name = ?, first_air_year = ?, overview = ?, poster_url = ?, backdrop_url = ?, rating = ?
    WHERE id = ?
  `).run(tmdb_id, name, first_air_year, overview, poster_url, backdrop_url, rating, req.params.id);

  const updated = db.prepare('SELECT * FROM shows WHERE id = ?').get(req.params.id);
  res.json(updated);
});

module.exports = router;