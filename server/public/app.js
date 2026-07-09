let allMovies = [];
let allShows = [];
let heroSlides = [];
let currentSlideIndex = 0;
let slideInterval = null;

async function loadMovies() {
  const res = await fetch('/api/movies');
  allMovies = await res.json();
  renderMovies(allMovies);
  setupHero();
}

async function loadShows() {
  const res = await fetch('/api/shows');
  allShows = await res.json();
  renderShows(allShows);
}

function setupHero() {
  // Pick up to 5 random movies with a backdrop image for the slideshow
  const withBackdrops = allMovies.filter((m) => m.backdrop_url);
  const shuffled = [...withBackdrops].sort(() => Math.random() - 0.5);
  heroSlides = shuffled.slice(0, 5);

  if (heroSlides.length === 0) return;

  const container = document.getElementById('hero-slides');

  container.innerHTML = heroSlides
    .map(
      (movie, index) => `
      <div class="hero-slide" data-index="${index}" style="background-image: linear-gradient(to top, #0b0b0b 5%, rgba(11,11,11,0.2) 60%), url('${movie.backdrop_url}')">
        <div class="hero-content">
          <h2>${movie.title}</h2>
          <p>${(movie.overview || '').substring(0, 200)}${movie.overview && movie.overview.length > 200 ? '...' : ''}</p>
          <button onclick="window.location.href='movie.html?id=${movie.id}'">▶ View</button>
        </div>
      </div>
    `
    )
    .join('');

  showSlide(0);

  slideInterval = setInterval(() => {
    advanceSlide();
  }, 6000);
}

function showSlide(index) {
  const slides = document.querySelectorAll('.hero-slide');

  slides.forEach((slide, i) => {
    slide.classList.remove('active', 'exiting');
    if (i === index) {
      slide.classList.add('active');
    }
  });
}

function advanceSlide() {
  const slides = document.querySelectorAll('.hero-slide');
  if (slides.length <= 1) return;

  const current = slides[currentSlideIndex];
  current.classList.add('exiting');
  current.classList.remove('active');

  currentSlideIndex = (currentSlideIndex + 1) % heroSlides.length;

  const next = slides[currentSlideIndex];
  next.classList.add('active');

  // Clean up the exiting class after the transition finishes
  setTimeout(() => {
    current.classList.remove('exiting');
  }, 800);
}

function renderMovies(movies) {
  const grid = document.getElementById('movies-grid');
  grid.innerHTML = '';

  movies.forEach((movie) => {
    const card = document.createElement('div');
    card.className = 'card';

    const posterSrc = movie.poster_url || 'https://via.placeholder.com/160x240?text=No+Poster';

    card.innerHTML = `
      <img src="${posterSrc}" alt="${movie.title}">
      <p>${movie.title}</p>
    `;

    card.addEventListener('click', () => {
      window.location.href = `movie.html?id=${movie.id}`;
    });

    grid.appendChild(card);
  });
}

function renderShows(shows) {
  const grid = document.getElementById('shows-grid');
  grid.innerHTML = '';

  shows.forEach((show) => {
    const card = document.createElement('div');
    card.className = 'card';

    const posterSrc = show.poster_url || 'https://via.placeholder.com/160x240?text=No+Poster';

    card.innerHTML = `
      <img src="${posterSrc}" alt="${show.name}">
      <p>${show.name}</p>
    `;

    card.addEventListener('click', () => {
      window.location.href = `show.html?id=${show.id}`;
    });

    grid.appendChild(card);
  });
}


loadMovies();
loadShows();

function setupSearch() {
  const input = document.getElementById('search-input');
  const resultsBox = document.getElementById('search-results');

  input.addEventListener('input', () => {
    const query = input.value.trim().toLowerCase();

    if (query.length === 0) {
      resultsBox.innerHTML = '';
      resultsBox.classList.remove('visible');
      return;
    }

    const matchingMovies = allMovies
      .filter((m) => m.title.toLowerCase().includes(query))
      .map((m) => ({ ...m, type: 'movie', displayName: m.title }));

    const matchingShows = allShows
      .filter((s) => s.name.toLowerCase().includes(query))
      .map((s) => ({ ...s, type: 'show', displayName: s.name }));

    const combined = [...matchingMovies, ...matchingShows].slice(0, 8); // cap results shown

    if (combined.length === 0) {
      resultsBox.innerHTML = `<div class="search-empty">No results found.</div>`;
    } else {
      resultsBox.innerHTML = combined
        .map((item) => {
          const poster = item.poster_url || 'https://via.placeholder.com/40x60?text=?';
          return `
            <div class="search-result-item" data-type="${item.type}" data-id="${item.id}">
              <img src="${poster}" alt="${item.displayName}">
              <span>${item.displayName}</span>
            </div>
          `;
        })
        .join('');

      document.querySelectorAll('.search-result-item').forEach((el) => {
        el.addEventListener('click', () => {
          const type = el.getAttribute('data-type');
          const id = el.getAttribute('data-id');
          window.location.href = `${type}.html?id=${id}`;
        });
      });
    }

    resultsBox.classList.add('visible');
  });

  // Hide results when clicking elsewhere on the page
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-wrapper')) {
      resultsBox.classList.remove('visible');
    }
  });
}

setupSearch();