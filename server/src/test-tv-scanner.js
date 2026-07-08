const { scanTvShowsFolder } = require('./services/tvScanner');

const MOVIES_PATH = 'D:\\';

async function main() {
  const episodes = await scanTvShowsFolder(MOVIES_PATH);
  console.log(`Found ${episodes.length} TV episode file(s):\n`);
  console.log(episodes);
}

main();