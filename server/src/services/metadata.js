require('dotenv').config();
const axios = require('axios');
const { getMovieGenreMap } = require('./genreMap');
const { fetchMovieCountry } = require('./details');

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';

async function fetchMetadata(title, year) {
  try {
    const genreMap = await getMovieGenreMap();

    const response = await axios.get(`${TMDB_BASE_URL}/search/movie`, {
      params: {
        api_key: TMDB_API_KEY,
        query: title,
        year: year || undefined,
      },
    });

    const results = response.data.results;

    if (!results || results.length === 0) {
      return null;
    }

    const match = results[0];

    const genreNames = (match.genre_ids || []).map((id) => genreMap[id]).filter(Boolean);
    const country = await fetchMovieCountry(match.id);

    return {
      tmdbId: match.id,
      title: match.title,
      year: match.release_date ? match.release_date.substring(0, 4) : null,
      overview: match.overview,
      posterUrl: match.poster_path ? `${TMDB_IMAGE_BASE}${match.poster_path}` : null,
      backdropUrl: match.backdrop_path ? `${TMDB_IMAGE_BASE}${match.backdrop_path}` : null,
      rating: match.vote_average,
      genres: genreNames.join(', '),
      country,
    };
  } catch (err) {
    console.error(`Failed to fetch metadata for "${title}":`, err.message);
    return null;
  }
}

module.exports = { fetchMetadata };