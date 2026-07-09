require('dotenv').config();
const express = require('express');
const axios = require('axios');
const db = require('../db/database');

const router = express.Router();

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

async function getTrailerKey(tmdbId, mediaType) {
  if (!tmdbId) return null;

  try {
    const response = await axios.get(`${TMDB_BASE_URL}/${mediaType}/${tmdbId}/videos`, {
      params: { api_key: TMDB_API_KEY },
    });

    const videos = response.data.results || [];

    // Prefer an official YouTube trailer, fall back to any YouTube video
    const trailer =
      videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer') ||
      videos.find((v) => v.site === 'YouTube');

    return trailer ? trailer.key : null;
  } catch (err) {
    console.error(`Failed to fetch trailer for tmdbId ${tmdbId}:`, err.message);
    return null;
  }
}

// Movie trailer
router.get('/movie/:id', async (req, res) => {
  const movie = db.prepare('SELECT * FROM movies WHERE id = ?').get(req.params.id);

  if (!movie) {
    return res.status(404).json({ error: 'Movie not found' });
  }

  const key = await getTrailerKey(movie.tmdb_id, 'movie');
  res.json({ youtubeKey: key });
});

// Show trailer
router.get('/show/:id', async (req, res) => {
  const show = db.prepare('SELECT * FROM shows WHERE id = ?').get(req.params.id);

  if (!show) {
    return res.status(404).json({ error: 'Show not found' });
  }

  const key = await getTrailerKey(show.tmdb_id, 'tv');
  res.json({ youtubeKey: key });
});

module.exports = router;