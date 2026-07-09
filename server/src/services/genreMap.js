require('dotenv').config();
const axios = require('axios');

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

let movieGenreMap = null;
let tvGenreMap = null;

async function getMovieGenreMap() {
  if (movieGenreMap) return movieGenreMap;

  const response = await axios.get(`${TMDB_BASE_URL}/genre/movie/list`, {
    params: { api_key: TMDB_API_KEY },
  });

  movieGenreMap = {};
  response.data.genres.forEach((g) => {
    movieGenreMap[g.id] = g.name;
  });

  return movieGenreMap;
}

async function getTvGenreMap() {
  if (tvGenreMap) return tvGenreMap;

  const response = await axios.get(`${TMDB_BASE_URL}/genre/tv/list`, {
    params: { api_key: TMDB_API_KEY },
  });

  tvGenreMap = {};
  response.data.genres.forEach((g) => {
    tvGenreMap[g.id] = g.name;
  });

  return tvGenreMap;
}

module.exports = { getMovieGenreMap, getTvGenreMap };