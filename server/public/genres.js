let allItems = [];

async function loadAll() {
  const [moviesRes, showsRes] = await Promise.all([
    fetch('/api/movies'),
    fetch('/api/shows'),
  ]);

  const movies = (await moviesRes.json()).map((m) => ({ ...m, type: 'movie', displayName: m.title }));
  const shows = (await showsRes.json()).map((s) => ({ ...s, type: 'show', displayName: s.name }));

  allItems = [...movies, ...shows];

  renderGenreButtons();
}

function renderGenreButtons() {
  // Collect every unique genre name across all items
  const genreSet = new Set();

  allItems.forEach((item) => {
    if (item.genres) {
      item.genres.split(',').forEach((g) => genreSet.add(g.trim()));
    }
  });

  const genres = [...genreSet].sort();

  const container = document.getElementById('genre-buttons');
  container.innerHTML = genres
    .map((genre) => `<button class="genre-btn" data-genre="${genre}">${genre}</button>`)
    .join('');

  document.querySelectorAll('.genre-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.genre-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      showGenreResults(btn.getAttribute('data-genre'));
    });
  });
}

function showGenreResults(genre) {
  const heading = document.getElementById('results-heading');
  heading.style.display = 'block';
  heading.textContent = genre;

  const matching = allItems.filter((item) => {
    if (!item.genres) return false;
    return item.genres.split(',').map((g) => g.trim()).includes(genre);
  });

  const grid = document.getElementById('genre-results');
  grid.innerHTML = '';

  matching.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'card';

    const posterSrc = item.poster_url || 'https://via.placeholder.com/160x240?text=No+Poster';

    card.innerHTML = `
      <img src="${posterSrc}" alt="${item.displayName}">
      <p>${item.displayName}</p>
    `;

    card.addEventListener('click', () => {
      window.location.href = `${item.type}.html?id=${item.id}`;
    });

    grid.appendChild(card);
  });
}

loadAll();