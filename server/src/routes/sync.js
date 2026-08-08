const express = require('express');
const fs = require('fs');
const db = require('../db/database');
const { scanMoviesFolder } = require('../services/scanner');
const { scanTvShowsFolder } = require('../services/tvScanner');
const { fetchMetadata } = require('../services/metadata');
const { fetchShowMetadata } = require('../services/tvMetadata');

const router = express.Router();

const MOVIES_PATH = 'D:\\';

router.post('/', async (req, res) => {
  const summary = {
    moviesAdded: 0,
    moviesRemoved: 0,
    episodesAdded: 0,
    episodesRemoved: 0,
    showsAdded: 0,
  };

  try {
    // ---- MOVIES ----
    const scannedMovies = await scanMoviesFolder(MOVIES_PATH);
    const scannedMoviePaths = new Set(scannedMovies.map((m) => m.filepath));

    const existingMovies = db.prepare('SELECT * FROM movies').all();
    const insertMovie = db.prepare(`
      INSERT INTO movies (
        filename, filepath, extension, guessed_title, guessed_year,
        tmdb_id, title, year, overview, poster_url, backdrop_url, rating, genres, country
      ) VALUES (
        @filename, @filepath, @extension, @guessed_title, @guessed_year,
        @tmdb_id, @title, @year, @overview, @poster_url, @backdrop_url, @rating, @genres, @country
      )
    `);
    const deleteMovie = db.prepare('DELETE FROM movies WHERE id = ?');

    // Remove movies whose file no longer exists on disk
    for (const movie of existingMovies) {
      if (!fs.existsSync(movie.filepath)) {
        deleteMovie.run(movie.id);
        summary.moviesRemoved++;
      }
    }

    // Add movies that are on disk but not yet in the database
    const existingPaths = new Set(existingMovies.map((m) => m.filepath));
    for (const movie of scannedMovies) {
      if (existingPaths.has(movie.filepath)) continue;

      const metadata = await fetchMetadata(movie.title, movie.year);

      insertMovie.run({
        filename: movie.filename,
        filepath: movie.filepath,
        extension: movie.extension,
        guessed_title: movie.title,
        guessed_year: movie.year,
        tmdb_id: metadata ? metadata.tmdbId : null,
        title: metadata ? metadata.title : movie.title,
        year: metadata ? metadata.year : movie.year,
        overview: metadata ? metadata.overview : null,
        poster_url: metadata ? metadata.posterUrl : null,
        backdrop_url: metadata ? metadata.backdropUrl : null,
        rating: metadata ? metadata.rating : null,
        genres: metadata ? metadata.genres : null,
        country: metadata ? metadata.country : null,
      });
      summary.moviesAdded++;
    }

    // ---- TV SHOWS ----
    const scannedEpisodes = await scanTvShowsFolder(MOVIES_PATH);

    const existingEpisodes = db.prepare('SELECT * FROM episodes').all();
    const deleteEpisode = db.prepare('DELETE FROM episodes WHERE id = ?');

    // Remove episodes whose file no longer exists on disk
    for (const ep of existingEpisodes) {
      if (!fs.existsSync(ep.filepath)) {
        deleteEpisode.run(ep.id);
        summary.episodesRemoved++;
      }
    }

    // Add new episodes (grouping by show, same logic as populate-tv-library.js)
    const existingEpisodePaths = new Set(
      db.prepare('SELECT filepath FROM episodes').all().map((e) => e.filepath)
    );

    const insertShow = db.prepare(`
      INSERT INTO shows (name, tmdb_id, overview, first_air_year, poster_url, backdrop_url, rating, genres, country)
      VALUES (@name, @tmdb_id, @overview, @first_air_year, @poster_url, @backdrop_url, @rating, @genres, @country)
    `);
    const findShowByTmdbId = db.prepare('SELECT * FROM shows WHERE tmdb_id = ?');
    const findShowByNameLower = db.prepare('SELECT * FROM shows WHERE LOWER(name) = LOWER(?)');
    const insertEpisode = db.prepare(`
      INSERT INTO episodes (show_id, filename, filepath, extension, season, episode)
      VALUES (@show_id, @filename, @filepath, @extension, @season, @episode)
    `);

    const metadataCache = {};

    for (const ep of scannedEpisodes) {
      if (existingEpisodePaths.has(ep.filepath)) continue;

      const cacheKey = `${ep.showName.toLowerCase()}|${ep.year || ''}`;
      let metadata = metadataCache[cacheKey];
      if (metadata === undefined) {
        metadata = await fetchShowMetadata(ep.showName, ep.year);
        metadataCache[cacheKey] = metadata;
      }

      let show = null;
      if (metadata) {
        show = findShowByTmdbId.get(metadata.tmdbId);
      }
      if (!show) {
        show = findShowByNameLower.get(metadata ? metadata.name : ep.showName);
      }

      if (!show) {
        const result = insertShow.run({
          name: metadata ? metadata.name : ep.showName,
          tmdb_id: metadata ? metadata.tmdbId : null,
          overview: metadata ? metadata.overview : null,
          first_air_year: metadata ? metadata.firstAirYear : null,
          poster_url: metadata ? metadata.posterUrl : null,
          backdrop_url: metadata ? metadata.backdropUrl : null,
          rating: metadata ? metadata.rating : null,
          genres: metadata ? metadata.genres : null,
          country: metadata ? metadata.country : null,
        });
        show = { id: result.lastInsertRowid };
        summary.showsAdded++;
      }

      insertEpisode.run({
        show_id: show.id,
        filename: ep.filename,
        filepath: ep.filepath,
        extension: ep.extension,
        season: ep.season,
        episode: ep.episode,
      });
      summary.episodesAdded++;
    }

    // Remove shows that ended up with zero episodes left (fully deleted shows)
    const orphanShows = db
      .prepare(`SELECT id FROM shows WHERE id NOT IN (SELECT DISTINCT show_id FROM episodes)`)
      .all();
    const deleteShow = db.prepare('DELETE FROM shows WHERE id = ?');
    orphanShows.forEach((s) => deleteShow.run(s.id));

    res.json(summary);
  } catch (err) {
    console.error('Sync failed:', err);
    res.status(500).json({ error: 'Sync failed', details: err.message });
  }
});

module.exports = router;    