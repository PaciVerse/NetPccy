const db = require('./db/database');
const { scanTvShowsFolder } = require('./services/tvScanner');
const { fetchShowMetadata } = require('./services/tvMetadata');

const MOVIES_PATH = 'D:\\';

const insertShow = db.prepare(`
  INSERT INTO shows (name, tmdb_id, overview, first_air_year, poster_url, backdrop_url, rating, genres, country)
  VALUES (@name, @tmdb_id, @overview, @first_air_year, @poster_url, @backdrop_url, @rating, @genres, @country)
`);

const findShowByTmdbId = db.prepare(`SELECT * FROM shows WHERE tmdb_id = ?`);
const findShowByNameLower = db.prepare(`SELECT * FROM shows WHERE LOWER(name) = LOWER(?)`);

const insertEpisode = db.prepare(`
  INSERT INTO episodes (show_id, filename, filepath, extension, season, episode)
  VALUES (@show_id, @filename, @filepath, @extension, @season, @episode)
`);

const checkEpisodeExists = db.prepare(`SELECT id FROM episodes WHERE filepath = ?`);

async function main() {
  console.log('Scanning for TV episodes...');
  const allEpisodes = await scanTvShowsFolder(MOVIES_PATH);
  console.log(`Found ${allEpisodes.length} episode file(s).\n`);

  // Cache metadata lookups per raw showName+year combo, so we don't
  // call TMDB multiple times for the same folder naming variant
  const metadataCache = {};

  let showsAdded = 0;
  let episodesAdded = 0;
  let episodesSkipped = 0;

  for (const ep of allEpisodes) {
    const existingEpisode = checkEpisodeExists.get(ep.filepath);
    if (existingEpisode) {
      episodesSkipped++;
      continue;
    }

    const cacheKey = `${ep.showName.toLowerCase()}|${ep.year || ''}`;

    let metadata = metadataCache[cacheKey];
    if (metadata === undefined) {
      console.log(`Fetching metadata for: "${ep.showName}"${ep.year ? ` (${ep.year})` : ''}...`);
      metadata = await fetchShowMetadata(ep.showName, ep.year);
      metadataCache[cacheKey] = metadata;
    }

    // Determine the canonical show record to attach this episode to.
    // Prefer matching by tmdb_id (most reliable); fall back to case-insensitive name match.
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

      show = { id: result.lastInsertRowid, name: metadata ? metadata.name : ep.showName };
      showsAdded++;

      if (metadata) {
        console.log(`✅ Added show: "${ep.showName}" -> "${metadata.name}"`);
      } else {
        console.log(`⚠️  Added show without metadata: "${ep.showName}"`);
      }
    }

    insertEpisode.run({
      show_id: show.id,
      filename: ep.filename,
      filepath: ep.filepath,
      extension: ep.extension,
      season: ep.season,
      episode: ep.episode,
    });
    episodesAdded++;
  }

  console.log(`\nDone.`);
  console.log(`Shows added: ${showsAdded}`);
  console.log(`Episodes added: ${episodesAdded}, skipped (already existed): ${episodesSkipped}`);
}

main();