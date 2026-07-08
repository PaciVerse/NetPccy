const { fetchMetadata } = require('./services/metadata');

async function main() {
  const result = await fetchMetadata('Inception', 2010);
  console.log(result);
}

main();