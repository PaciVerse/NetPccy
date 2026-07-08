async function loadMovies() {
  const res = await fetch('/api/movies');
  const movies = await res.json();

  const grid = document.getElementById('movies-grid');

  movies.forEach((movie) => {
    const card = document.createElement('div');
    card.className = 'card';

    const posterSrc = movie.poster_url || 'https://via.placeholder.com/160x240?text=No+Poster';

    card.innerHTML = `
      <img src="${posterSrc}" alt="${movie.title}">
      <p>${movie.title}</p>
    `;

    grid.appendChild(card);
  });
}

async function loadShows() {
  const res = await fetch('/api/shows');
  const shows = await res.json();

  const grid = document.getElementById('shows-grid');

  shows.forEach((show) => {
    const card = document.createElement('div');
    card.className = 'card';

    const posterSrc = show.poster_url || 'https://via.placeholder.com/160x240?text=No+Poster';

    card.innerHTML = `
      <img src="${posterSrc}" alt="${show.name}">
      <p>${show.name}</p>
    `;

    grid.appendChild(card);
  });
}

loadMovies();
loadShows();