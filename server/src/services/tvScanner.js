const path = require('path');
const fg = require('fast-glob');

const VIDEO_EXTENSIONS = ['mp4', 'mkv', 'avi', 'mov', 'wmv', 'flv', 'webm'];

const IGNORE_PATTERNS = [
  '**/Recovery/**',
  '**/System Volume Information/**',
  '**/$RECYCLE.BIN/**',
];

const TV_SHOW_PATTERN = /[Ss](\d{1,2})[Ee](\d{1,2})/;

function parseTvFilename(filename) {
  const ext = path.extname(filename).slice(1).toLowerCase();
  const nameWithoutExt = path.basename(filename, path.extname(filename));

  const match = nameWithoutExt.match(TV_SHOW_PATTERN);

  if (!match) {
    return null;
  }

  const season = parseInt(match[1], 10);
  const episode = parseInt(match[2], 10);

  let showName = nameWithoutExt.substring(0, match.index);
  showName = showName.replace(/[\._]/g, ' ').trim();

  // Extract a trailing year, e.g. "Avatar The Last Airbender 2024" -> "Avatar The Last Airbender" + 2024
  let year = null;
  const yearMatch = showName.match(/\s(\d{4})$/);
  if (yearMatch) {
    year = parseInt(yearMatch[1], 10);
    showName = showName.substring(0, yearMatch.index).trim();
  }

  return { showName, year, season, episode, ext };
}

async function scanTvShowsFolder(folderPath) {
  const pattern = `**/*.{${VIDEO_EXTENSIONS.join(',')}}`;

  const files = await fg(pattern, {
    cwd: folderPath,
    absolute: true,
    caseSensitiveMatch: false,
    ignore: IGNORE_PATTERNS,
    suppressErrors: true,
  });

  const episodes = files
    .map((filepath) => {
      const filename = path.basename(filepath);
      const parsed = parseTvFilename(filename);

      if (!parsed) return null;

      return {
        filename,
        filepath,
        showName: parsed.showName,
        year: parsed.year,
        season: parsed.season,
        episode: parsed.episode,
        extension: parsed.ext,
      };
    })
    .filter(Boolean);

  return episodes;
}

module.exports = { scanTvShowsFolder, parseTvFilename };