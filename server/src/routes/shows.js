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

module.exports = router;