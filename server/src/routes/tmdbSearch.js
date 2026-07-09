require('dotenv').config();
const express = require('express');
const axios = require('axios');

const router = express.Router();

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';

// Search movies
router.get('/movie', async (req, res) => {
  const query = req.query.query;

  if (!query) {
    return res.status(400).json({ error: 'Missing query parameter' });
  }

  try {
    const response = await axios.get(`${TMDB_BASE_URL}/search/movie`, {
      params: { api_key: TMDB_API_KEY, query },
    });

    const results = response.data.results.slice(0, 8).map((m) => ({
      tmdbId: m.id,
      title: m.title,
      year: m.release_date ? m.release_date.substring(0, 4) : null,
      overview: m.overview,
      posterUrl: m.poster_path ? `${TMDB_IMAGE_BASE}${m.poster_path}` : null,
      backdropUrl: m.backdrop_path ? `${TMDB_IMAGE_BASE}${m.backdrop_path}` : null,
      rating: m.vote_average,
    }));

    res.json(results);
  } catch (err) {
    console.error('TMDB movie search failed:', err.message);
    res.status(500).json({ error: 'TMDB search failed' });
  }
});

// Search TV shows
router.get('/tv', async (req, res) => {
  const query = req.query.query;

  if (!query) {
    return res.status(400).json({ error: 'Missing query parameter' });
  }

  try {
    const response = await axios.get(`${TMDB_BASE_URL}/search/tv`, {
      params: { api_key: TMDB_API_KEY, query },
    });

    const results = response.data.results.slice(0, 8).map((s) => ({
      tmdbId: s.id,
      name: s.name,
      year: s.first_air_date ? s.first_air_date.substring(0, 4) : null,
      overview: s.overview,
      posterUrl: s.poster_path ? `${TMDB_IMAGE_BASE}${s.poster_path}` : null,
      backdropUrl: s.backdrop_path ? `${TMDB_IMAGE_BASE}${s.backdrop_path}` : null,
      rating: s.vote_average,
    }));

    res.json(results);
  } catch (err) {
    console.error('TMDB TV search failed:', err.message);
    res.status(500).json({ error: 'TMDB search failed' });
  }
});

module.exports = router;