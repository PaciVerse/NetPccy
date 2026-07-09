const db = require('./db/database');
const { scanMoviesFolder } = require('./services/scanner');
const { fetchMetadata } = require('./services/metadata');

const MOVIES_PATH = 'D:\\';

const insertMovie = db.prepare(`
  INSERT INTO movies (
    filename, filepath, extension, guessed_title, guessed_year,
    tmdb_id, title, year, overview, poster_url, backdrop_url, rating, genres, country
  ) VALUES (
    @filename, @filepath, @extension, @guessed_title, @guessed_year,
    @tmdb_id, @title, @year, @overview, @poster_url, @backdrop_url, @rating, @genres, @country
  )
`);

const checkExists = db.prepare(`SELECT id FROM movies WHERE filepath = ?`);

async function main() {
  console.log('Scanning for movies...');
  const movies = await scanMoviesFolder(MOVIES_PATH);
  console.log(`Found ${movies.length} movie file(s).\n`);

  let added = 0;
  let skipped = 0;
  let failed = 0;

  for (const movie of movies) {
    const existing = checkExists.get(movie.filepath);

    if (existing) {
      console.log(`⏭️  Already in library: ${movie.filename}`);
      skipped++;
      continue;
    }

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

    if (metadata) {
      console.log(`✅ Added: ${movie.filename} -> "${metadata.title}"`);
      added++;
    } else {
      console.log(`⚠️  Added without metadata: ${movie.filename}`);
      added++;
    }
  }

  console.log(`\nDone. Added: ${added}, Skipped (already existed): ${skipped}`);
}

main();