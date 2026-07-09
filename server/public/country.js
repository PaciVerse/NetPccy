let allItems = [];

async function loadAll() {
  const [moviesRes, showsRes] = await Promise.all([
    fetch('/api/movies'),
    fetch('/api/shows'),
  ]);

  const movies = (await moviesRes.json()).map((m) => ({ ...m, type: 'movie', displayName: m.title }));
  const shows = (await showsRes.json()).map((s) => ({ ...s, type: 'show', displayName: s.name }));

  allItems = [...movies, ...shows];

  renderCountryButtons();
}

function renderCountryButtons() {
  const countrySet = new Set();

  allItems.forEach((item) => {
    if (item.country) {
      countrySet.add(item.country);
    }
  });

  const countries = [...countrySet].sort();

  const container = document.getElementById('country-buttons');
  container.innerHTML = countries
    .map((country) => `<button class="genre-btn" data-country="${country}">${country}</button>`)
    .join('');

  document.querySelectorAll('.genre-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.genre-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      showCountryResults(btn.getAttribute('data-country'));
    });
  });
}

function showCountryResults(country) {
  const heading = document.getElementById('results-heading');
  heading.style.display = 'block';
  heading.textContent = country;

  const matching = allItems.filter((item) => item.country === country);

  const grid = document.getElementById('country-results');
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