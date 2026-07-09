require('dotenv').config();
const axios = require('axios');

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

async function fetchMovieCountry(tmdbId) {
  if (!tmdbId) return null;

  try {
    const response = await axios.get(`${TMDB_BASE_URL}/movie/${tmdbId}`, {
      params: { api_key: TMDB_API_KEY },
    });

    const countries = response.data.production_countries;
    if (!countries || countries.length === 0) return null;

    return countries[0].name; // just take the primary country
  } catch (err) {
    console.error(`Failed to fetch movie details for tmdbId ${tmdbId}:`, err.message);
    return null;
  }
}

async function fetchShowCountry(tmdbId) {
  if (!tmdbId) return null;

  try {
    const response = await axios.get(`${TMDB_BASE_URL}/tv/${tmdbId}`, {
      params: { api_key: TMDB_API_KEY },
    });

    const countries = response.data.production_countries;
    if (!countries || countries.length === 0) return null;

    return countries[0].name;
  } catch (err) {
    console.error(`Failed to fetch show details for tmdbId ${tmdbId}:`, err.message);
    return null;
  }
}

module.exports = { fetchMovieCountry, fetchShowCountry };