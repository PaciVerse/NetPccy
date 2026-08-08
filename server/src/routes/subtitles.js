const express = require('express');
const fs = require('fs');
const path = require('path');
const db = require('../db/database');
const { searchSubtitle } = require('../services/openSubtitles');

const router = express.Router();

function srtToVtt(srtContent) {
  let vtt = 'WEBVTT\n\n';

  vtt += srtContent
    .replace(/\r+/g, '')
    .replace(/^\d+\s*$/gm, '')
    .replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2');

  return vtt;
}

function findLocalSubtitleFile(videoFilepath) {
  const dir = path.dirname(videoFilepath);
  const baseName = path.basename(videoFilepath, path.extname(videoFilepath));
  const srtPath = path.join(dir, `${baseName}.srt`);

  return fs.existsSync(srtPath) ? srtPath : null;
}

async function serveSubtitle(item, type, res) {
  // 1. Try a local .srt file first
  const localPath = findLocalSubtitleFile(item.filepath);

  if (localPath) {
    const srtContent = fs.readFileSync(localPath, 'utf-8');
    res.setHeader('Content-Type', 'text/vtt');
    return res.send(srtToVtt(srtContent));
  }

  // 2. Fall back to OpenSubtitles using the item's TMDB id
  const tmdbId = item.tmdb_id;
  const srtContent = await searchSubtitle(tmdbId, type);

  if (srtContent) {
    res.setHeader('Content-Type', 'text/vtt');
    return res.send(srtToVtt(srtContent));
  }

  // 3. Nothing found anywhere
  return res.status(404).json({ error: 'No subtitle found' });
}

router.get('/movie/:id', async (req, res) => {
  const movie = db.prepare('SELECT * FROM movies WHERE id = ?').get(req.params.id);
  if (!movie) return res.status(404).json({ error: 'Movie not found' });

  await serveSubtitle(movie, 'movie', res);
});

router.get('/episode/:id', async (req, res) => {
  const episode = db.prepare('SELECT * FROM episodes WHERE id = ?').get(req.params.id);
  if (!episode) return res.status(404).json({ error: 'Episode not found' });

  const show = db.prepare('SELECT * FROM shows WHERE id = ?').get(episode.show_id);
  const itemWithTmdbId = { ...episode, tmdb_id: show ? show.tmdb_id : null };

  await serveSubtitle(itemWithTmdbId, 'show', res);
});

module.exports = router;