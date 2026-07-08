const path = require('path');
const fg = require('fast-glob');

const VIDEO_EXTENSIONS = ['mp4', 'mkv', 'avi', 'mov', 'wmv', 'flv', 'webm'];

// Folders to skip - Windows system folders that will cause permission errors
const IGNORE_PATTERNS = [
  '**/Recovery/**',
  '**/System Volume Information/**',
  '**/$RECYCLE.BIN/**',
];

// Matches TV show episode patterns like S03E20, s03e20, 3x20, etc.
const TV_SHOW_PATTERN = /[Ss]\d{1,2}[Ee]\d{1,2}|\d{1,2}x\d{1,2}/;

function isTvShow(filename) {
  return TV_SHOW_PATTERN.test(filename);
}

function parseFilename(filename) {
  const ext = path.extname(filename).slice(1).toLowerCase();
  const nameWithoutExt = path.basename(filename, path.extname(filename));

  const yearMatch = nameWithoutExt.match(/[\.\s\(](\d{4})[\.\s\)]/);
  const year = yearMatch ? parseInt(yearMatch[1], 10) : null;

  let title;
  if (yearMatch) {
    title = nameWithoutExt.substring(0, yearMatch.index);
  } else {
    title = nameWithoutExt;
  }

  title = title.replace(/[\._]/g, ' ').trim();

  return { title, year, ext };
}

async function scanMoviesFolder(folderPath) {
  const pattern = `**/*.{${VIDEO_EXTENSIONS.join(',')}}`;

  const files = await fg(pattern, {
    cwd: folderPath,
    absolute: true,
    caseSensitiveMatch: false,
    ignore: IGNORE_PATTERNS,
    suppressErrors: true,
  });

  const movies = files
    .filter((filepath) => !isTvShow(path.basename(filepath))) // skip TV episodes
    .map((filepath) => {
      const filename = path.basename(filepath);
      const parsed = parseFilename(filename);

      return {
        filename,
        filepath,
        title: parsed.title,
        year: parsed.year,
        extension: parsed.ext,
      };
    });

  return movies;
}

module.exports = { scanMoviesFolder, parseFilename, isTvShow };