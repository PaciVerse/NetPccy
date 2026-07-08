const { fetchShowMetadata } = require('./services/tvMetadata');

async function main() {
  const result = await fetchShowMetadata('Designated Survivor');
  console.log(result);
}

main();