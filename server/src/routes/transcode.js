const express = require('express');
const ffmpeg = require('fluent-ffmpeg');
const db = require('../db/database');

const router = express.Router();

router.get('/:id', (req, res) => {
  const movie = db.prepare('SELECT * FROM movies WHERE id = ?').get(req.params.id);

  if (!movie) {
    return res.status(404).json({ error: 'Movie not found' });
  }

  res.writeHead(200, {
    'Content-Type': 'video/mp4',
    'Transfer-Encoding': 'chunked',
  });

  const command = ffmpeg(movie.filepath)
    .videoCodec('libx264')
    .audioCodec('aac')
    .format('mp4')
    .outputOptions([
      '-movflags frag_keyframe+empty_moov',
      '-preset ultrafast',
    ])
    .on('error', (err) => {
      // "Output stream closed" happens when the client disconnects - not a real error, just noise
      if (err.message.includes('Output stream closed')) {
        console.log('Client disconnected, stopping transcode.');
      } else {
        console.error('Transcoding error:', err.message);
      }
    })
    .on('start', (commandLine) => {
      console.log('Started ffmpeg with command:', commandLine);
    });

  command.pipe(res, { end: true });

  // If the client disconnects (closes browser tab, etc.), kill the ffmpeg process
  req.on('close', () => {
    command.kill('SIGKILL');
  });
});

module.exports = router;