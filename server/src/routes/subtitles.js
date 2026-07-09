const express = require('express');
const fs = require('fs');
const path = require('path');
const db = require('../db/database');

const router = express.Router();

// Converts SRT format to WebVTT format (what browsers require)
function srtToVtt(srtContent) {
  let vtt = 'WEBVTT\n\n';

  vtt += srtContent
    .replace(/\r+/g, '') // remove carriage returns
    .replace(/^\d+\s*$/gm, '') // remove the numeric sequence lines SRT uses
    .replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2'); // SRT uses commas for milliseconds, VTT uses periods

  return vtt;
}

function findSubtitleFile(videoFilepath) {
  const dir = path.dirname(videoFilepath);
  const baseName = path.basename(videoFilepath, path.extname(videoFilepath));

  const srtPath = path.join(dir, `${baseName}.srt`);

  if (fs.existsSync(srtPath)) {
    return srtPath;
  }

  return null;
}

function serveSubtitle(filepath, res) {
  const srtPath = findSubtitleFile(filepath);

  if (!srtPath) {
    return res.status(404).json({ error: 'No subtitle file found' });
  }

  const srtContent = fs.readFileSync(srtPath, 'utf-8');
  const vttContent = srtToVtt(srtContent);

  res.setHeader('Content-Type', 'text/vtt');
  res.send(vttContent);
}

// Subtitle for a movie
router.get('/movie/:id', (req, res) => {
  const movie = db.prepare('SELECT * FROM movies WHERE id = ?').get(req.params.id);

  if (!movie) {
    return res.status(404).json({ error: 'Movie not found' });
  }

  serveSubtitle(movie.filepath, res);
});

// Subtitle for an episode
router.get('/episode/:id', (req, res) => {
  const episode = db.prepare('SELECT * FROM episodes WHERE id = ?').get(req.params.id);

  if (!episode) {
    return res.status(404).json({ error: 'Episode not found' });
  }

  serveSubtitle(episode.filepath, res);
});

module.exports = router;