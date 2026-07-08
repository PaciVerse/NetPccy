const { scanMoviesFolder } = require('./services/scanner');

// Change this path to wherever your movies actually are on disk
const MOVIES_PATH = 'D:\\';

async function main() {
  console.log('Starting scan...');
  console.log('Looking in:', MOVIES_PATH);

  try {
    const movies = await scanMoviesFolder(MOVIES_PATH);
    console.log(`Found ${movies.length} movie file(s):\n`);
    console.log(movies);
  } catch (err) {
    console.error('Scan failed with error:');
    console.error(err);
  }
}

main();