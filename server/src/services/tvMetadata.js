require('dotenv').config();
const axios = require('axios');

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';

async function fetchShowMetadata(showName, year) {
  try {
    const response = await axios.get(`${TMDB_BASE_URL}/search/tv`, {
      params: {
        api_key: TMDB_API_KEY,
        query: showName,
        first_air_date_year: year || undefined,
      },
    });

    let results = response.data.results;

    if (!results || results.length === 0) {
      return null;
    }

    const match = results[0];

    return {
      tmdbId: match.id,
      name: match.name,
      firstAirYear: match.first_air_date ? match.first_air_date.substring(0, 4) : null,
      overview: match.overview,
      posterUrl: match.poster_path ? `${TMDB_IMAGE_BASE}${match.poster_path}` : null,
      backdropUrl: match.backdrop_path ? `${TMDB_IMAGE_BASE}${match.backdrop_path}` : null,
      rating: match.vote_average,
    };
  } catch (err) {
    console.error(`Failed to fetch TV metadata for "${showName}":`, err.message);
    return null;
  }
}

module.exports = { fetchShowMetadata };