require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const streamRoutes = require('./routes/stream');
const transcodeRoutes = require('./routes/transcode');
const showRoutes = require('./routes/shows');
const movieRoutes = require('./routes/movies');
const streamEpisodeRoutes = require('./routes/streamEpisode');
const tmdbSearchRoutes = require('./routes/tmdbSearch');
const syncRoutes = require('./routes/sync');
const trailerRoutes = require('./routes/trailer');
const subtitleRoutes = require('./routes/subtitles');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/movies', movieRoutes);
app.use('/api/shows', showRoutes);
app.use('/api/stream', streamRoutes);
app.use('/api/transcode', transcodeRoutes);
app.use('/api/stream-episode', streamEpisodeRoutes);
app.use('/api/tmdb-search', tmdbSearchRoutes);
app.use('/api/sync', syncRoutes);
app.use('/api/trailer', trailerRoutes);
app.use('/api/subtitles', subtitleRoutes);

app.listen(PORT, () => {
  console.log(`netpccy server running on http://localhost:${PORT}`);
});