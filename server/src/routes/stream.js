const express = require('express');
const fs = require('fs');
const db = require('../db/database');

const router = express.Router();

router.get('/:id', (req, res) => {
  const movie = db.prepare('SELECT * FROM movies WHERE id = ?').get(req.params.id);

  if (!movie) {
    return res.status(404).json({ error: 'Movie not found' });
  }

  const filepath = movie.filepath;

  if (!fs.existsSync(filepath)) {
    return res.status(404).json({ error: 'Video file not found on disk' });
  }

  const stat = fs.statSync(filepath);
  const fileSize = stat.size;
  const range = req.headers.range;

  if (!range) {
    // No range requested - send the whole file (rare, but handle it)
    res.writeHead(200, {
      'Content-Length': fileSize,
      'Content-Type': 'video/mp4',
    });
    fs.createReadStream(filepath).pipe(res);
    return;
  }

  // Parse the range header, e.g. "bytes=0-"
  const parts = range.replace(/bytes=/, '').split('-');
  const start = parseInt(parts[0], 10);
  const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
  const chunkSize = end - start + 1;

  const stream = fs.createReadStream(filepath, { start, end });

  res.writeHead(206, {
    'Content-Range': `bytes ${start}-${end}/${fileSize}`,
    'Accept-Ranges': 'bytes',
    'Content-Length': chunkSize,
    'Content-Type': 'video/mp4',
  });

  stream.pipe(res);
});

module.exports = router;