async function loadTopRated() {
  const [moviesRes, showsRes] = await Promise.all([
    fetch('/api/movies'),
    fetch('/api/shows'),
  ]);

  const movies = (await moviesRes.json()).map((m) => ({ ...m, type: 'movie', displayName: m.title }));
  const shows = (await showsRes.json()).map((s) => ({ ...s, type: 'show', displayName: s.name }));

  const combined = [...movies, ...shows]
    .filter((item) => item.rating) // only items with a rating
    .sort((a, b) => b.rating - a.rating); // highest first

  const grid = document.getElementById('top-grid');

  combined.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'card';

    const posterSrc = item.poster_url || 'https://via.placeholder.com/160x240?text=No+Poster';

    card.innerHTML = `
      <img src="${posterSrc}" alt="${item.displayName}">
      <p>${item.displayName} ★ ${item.rating.toFixed(1)}</p>
    `;

    card.addEventListener('click', () => {
      window.location.href = `${item.type}.html?id=${item.id}`;
    });

    grid.appendChild(card);
  });
}

loadTopRated();