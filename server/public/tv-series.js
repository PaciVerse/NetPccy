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

    card.addEventListener('click', () => {
      window.location.href = `show.html?id=${show.id}`;
    });

    grid.appendChild(card);
  });
}

loadShows();