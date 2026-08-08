require('dotenv').config();
const axios = require('axios');

const OS_API_KEY = process.env.OPENSUBTITLES_API_KEY;
const OS_USERNAME = process.env.OPENSUBTITLES_USERNAME;
const OS_PASSWORD = process.env.OPENSUBTITLES_PASSWORD;
const OS_BASE_URL = 'https://api.opensubtitles.com/api/v1';

let authToken = null; // cached login token, reused across requests

async function login() {
  if (authToken) return authToken;

  try {
    const res = await axios.post(
      `${OS_BASE_URL}/login`,
      { username: OS_USERNAME, password: OS_PASSWORD },
      {
        headers: {
          'Api-Key': OS_API_KEY,
          'User-Agent': 'netpccy v1.0',
          'Content-Type': 'application/json',
        },
      }
    );

    authToken = res.data.token;
    return authToken;
  } catch (err) {
    console.error('OpenSubtitles login failed:', err.message);
    return null;
  }
}

// Retries a request a few times if it hits a 503, since OpenSubtitles'
// download endpoint is known to intermittently fail with "Service unavailable"
async function requestWithRetry(fn, retries = 3, delayMs = 1000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const status = err.response?.status;
      if (status === 503 && attempt < retries) {
        console.log(`OpenSubtitles 503, retrying (${attempt}/${retries})...`);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }
      throw err;
    }
  }
}

async function searchSubtitle(tmdbId, type) {
  if (!tmdbId || !OS_API_KEY) return null;

  try {
    const token = await login();
    if (!token) return null;

    const params = { languages: 'en' };
    if (type === 'movie') {
      params.tmdb_id = tmdbId;
    } else {
      params.parent_tmdb_id = tmdbId;
    }

    const searchRes = await requestWithRetry(() =>
      axios.get(`${OS_BASE_URL}/subtitles`, {
        params,
        headers: {
          'Api-Key': OS_API_KEY,
          'User-Agent': 'netpccy v1.0',
          Authorization: `Bearer ${token}`,
        },
      })
    );

    const results = searchRes.data.data;
    if (!results || results.length === 0) return null;

    const fileId = results[0]?.attributes?.files?.[0]?.file_id;
    if (!fileId) return null;

    const downloadRes = await requestWithRetry(() =>
      axios.post(
        `${OS_BASE_URL}/download`,
        { file_id: fileId },
        {
          headers: {
            'Api-Key': OS_API_KEY,
            'User-Agent': 'netpccy v1.0',
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      )
    );

    const downloadUrl = downloadRes.data.link;
    if (!downloadUrl) return null;

    const fileRes = await requestWithRetry(() => axios.get(downloadUrl));
    return fileRes.data;
  } catch (err) {
    console.error('OpenSubtitles fetch failed:', err.message);
    return null;
  }
}

module.exports = { searchSubtitle };