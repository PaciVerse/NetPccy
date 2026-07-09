let libraryItems = []; // combined movies + shows
let selectedItem = null; // the movie/show currently being fixed

async function loadLibrary() {
  const [moviesRes, showsRes] = await Promise.all([
    fetch('/api/movies'),
    fetch('/api/shows'),
  ]);

  const movies = (await moviesRes.json()).map((m) => ({ ...m, type: 'movie', displayName: m.title }));
  const shows = (await showsRes.json()).map((s) => ({ ...s, type: 'show', displayName: s.name }));

  libraryItems = [...movies, ...shows];
  renderLibraryList(libraryItems);
}

function renderLibraryList(items) {
  const container = document.getElementById('library-list');

  container.innerHTML = items
    .map((item) => {
      const poster = item.poster_url || 'https://via.placeholder.com/40x60?text=?';
      const hasMetadata = item.tmdb_id ? '' : ' ⚠️ no metadata';
      return `
        <div class="library-item" data-type="${item.type}" data-id="${item.id}">
          <img src="${poster}" alt="${item.displayName}">
          <span>${item.displayName}${hasMetadata}</span>
        </div>
      `;
    })
    .join('');

  document.querySelectorAll('.library-item').forEach((el) => {
    el.addEventListener('click', () => {
      const type = el.getAttribute('data-type');
      const id = el.getAttribute('data-id');
      selectItem(type, id);
    });
  });
}

function selectItem(type, id) {
  selectedItem = libraryItems.find((item) => item.type === type && String(item.id) === String(id));

  document.getElementById('selected-item-label').textContent = `Fixing: ${selectedItem.displayName}`;

  const searchInput = document.getElementById('tmdb-search-input');
  searchInput.disabled = false;
  searchInput.value = selectedItem.displayName;
  searchInput.focus();

  // Trigger a search immediately using the current name
  performTmdbSearch(selectedItem.displayName);
}

async function performTmdbSearch(query) {
  if (!selectedItem || !query) return;

  const endpoint = selectedItem.type === 'movie' ? 'movie' : 'tv';
  const res = await fetch(`/api/tmdb-search/${endpoint}?query=${encodeURIComponent(query)}`);
  const results = await res.json();

  renderTmdbResults(results);
}

function renderTmdbResults(results) {
  const container = document.getElementById('tmdb-results');

  if (results.length === 0) {
    container.innerHTML = `<div class="search-empty">No results found.</div>`;
    return;
  }

  container.innerHTML = results
    .map((r, index) => {
      const poster = r.posterUrl || 'https://via.placeholder.com/40x60?text=?';
      const name = r.title || r.name;
      return `
        <div class="library-item" data-index="${index}">
          <img src="${poster}" alt="${name}">
          <span>${name} ${r.year ? `(${r.year})` : ''}</span>
        </div>
      `;
    })
    .join('');

  document.querySelectorAll('#tmdb-results .library-item').forEach((el) => {
    el.addEventListener('click', () => {
      const index = parseInt(el.getAttribute('data-index'), 10);
      applyFix(results[index]);
    });
  });
}

async function applyFix(tmdbResult) {
  if (!selectedItem) return;

  const isMovie = selectedItem.type === 'movie';

  const payload = isMovie
    ? {
        tmdb_id: tmdbResult.tmdbId,
        title: tmdbResult.title,
        year: tmdbResult.year,
        overview: tmdbResult.overview,
        poster_url: tmdbResult.posterUrl,
        backdrop_url: tmdbResult.backdropUrl,
        rating: tmdbResult.rating,
      }
    : {
        tmdb_id: tmdbResult.tmdbId,
        name: tmdbResult.name,
        first_air_year: tmdbResult.year,
        overview: tmdbResult.overview,
        poster_url: tmdbResult.posterUrl,
        backdrop_url: tmdbResult.backdropUrl,
        rating: tmdbResult.rating,
      };

  const endpoint = isMovie ? `/api/movies/${selectedItem.id}` : `/api/shows/${selectedItem.id}`;

  const res = await fetch(endpoint, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (res.ok) {
    alert(`Updated "${selectedItem.displayName}" successfully!`);
    loadLibrary(); // refresh the left list to show the change
  } else {
    alert('Failed to update. Check the console for details.');
  }
}

// Wire up filtering the left library list
document.getElementById('library-filter').addEventListener('input', (e) => {
  const query = e.target.value.toLowerCase();
  const filtered = libraryItems.filter((item) => item.displayName.toLowerCase().includes(query));
  renderLibraryList(filtered);
});

// Wire up live TMDB search as you type on the right
document.getElementById('tmdb-search-input').addEventListener('input', (e) => {
  performTmdbSearch(e.target.value);
});

document.getElementById('sync-btn').addEventListener('click', async () => {
  const statusEl = document.getElementById('sync-status');
  const btn = document.getElementById('sync-btn');

  btn.disabled = true;
  statusEl.textContent = 'Syncing... this may take a moment.';

  try {
    const res = await fetch('/api/sync', { method: 'POST' });
    const summary = await res.json();

    if (res.ok) {
      statusEl.textContent = `Done. Movies added: ${summary.moviesAdded}, removed: ${summary.moviesRemoved}. Episodes added: ${summary.episodesAdded}, removed: ${summary.episodesRemoved}. Shows added: ${summary.showsAdded}.`;
      loadLibrary(); // refresh the left-hand list
    } else {
      statusEl.textContent = 'Sync failed. Check server console for details.';
    }
  } catch (err) {
    statusEl.textContent = 'Sync failed. Check server console for details.';
  }

  btn.disabled = false;
});

loadLibrary();