const { scanMoviesFolder } = require('./services/scanner');
const { fetchMetadata } = require('./services/metadata');

const MOVIES_PATH = 'D:\\';

async function main() {
  console.log('Scanning for movies...');
  const movies = await scanMoviesFolder(MOVIES_PATH);
  console.log(`Found ${movies.length} movie file(s). Fetching metadata...\n`);

  // Only process the first 5 for this test, so we don't hammer the API or wait too long
  const sample = movies.slice(0, 5);

  for (const movie of sample) {
    const metadata = await fetchMetadata(movie.title, movie.year);

    if (metadata) {
      console.log(`✅ Matched: "${movie.title}" -> "${metadata.title}" (${metadata.year})`);
      console.log(`   Poster: ${metadata.posterUrl}`);
    } else {
      console.log(`❌ No match found for: "${movie.title}" (${movie.year})`);
    }
    console.log('---');
  }
}

main();