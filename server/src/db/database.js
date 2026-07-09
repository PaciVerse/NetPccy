const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = path.join(__dirname, '..', '..', 'data', 'netpccy.db');

const db = new Database(DB_PATH);

// Create the movies table if it doesn't already exist
db.exec(`
  CREATE TABLE IF NOT EXISTS movies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL,
    filepath TEXT NOT NULL UNIQUE,
    extension TEXT,
    guessed_title TEXT,
    guessed_year INTEGER,
    tmdb_id INTEGER,
    title TEXT,
    year TEXT,
    overview TEXT,
    poster_url TEXT,
    backdrop_url TEXT,
    rating REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Create the shows table if it doesn't already exist
db.exec(`
  CREATE TABLE IF NOT EXISTS shows (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    tmdb_id INTEGER,
    overview TEXT,
    first_air_year TEXT,
    poster_url TEXT,
    backdrop_url TEXT,
    rating REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Create the episodes table if it doesn't already exist
db.exec(`
  CREATE TABLE IF NOT EXISTS episodes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    show_id INTEGER NOT NULL,
    filename TEXT NOT NULL,
    filepath TEXT NOT NULL UNIQUE,
    extension TEXT,
    season INTEGER,
    episode INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (show_id) REFERENCES shows(id)
  )
`);

// Add genres column to movies table if it doesn't already exist
const movieColumns = db.prepare(`PRAGMA table_info(movies)`).all();
const hasMovieGenres = movieColumns.some((col) => col.name === 'genres');
if (!hasMovieGenres) {
  db.exec(`ALTER TABLE movies ADD COLUMN genres TEXT`);
}

// Add genres column to shows table if it doesn't already exist
const showColumns = db.prepare(`PRAGMA table_info(shows)`).all();
const hasShowGenres = showColumns.some((col) => col.name === 'genres');
if (!hasShowGenres) {
  db.exec(`ALTER TABLE shows ADD COLUMN genres TEXT`);
}

// Add country column to movies table if it doesn't already exist
const hasMovieCountry = movieColumns.some((col) => col.name === 'country');
if (!hasMovieCountry) {
  db.exec(`ALTER TABLE movies ADD COLUMN country TEXT`);
}

// Add country column to shows table if it doesn't already exist
const hasShowCountry = showColumns.some((col) => col.name === 'country');
if (!hasShowCountry) {
  db.exec(`ALTER TABLE shows ADD COLUMN country TEXT`);
}
module.exports = db;