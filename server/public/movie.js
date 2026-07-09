let player = null; // will hold reference to the YouTube player

async function loadMovieDetail() {
  const params = new URLSearchParams(window.location.search);
  const movieId = params.get('id');

  const res = await fetch(`/api/movies/${movieId}`);

  if (!res.ok) {
    document.getElementById('movie-detail').innerHTML = '<p>Movie not found.</p>';
    return;
  }

  const movie = await res.json();

  const container = document.getElementById('movie-detail');
  const posterSrc = movie.poster_url || 'https://via.placeholder.com/300x450?text=No+Poster';

  container.innerHTML = `
    <div class="trailer-bg" id="trailer-bg"></div>
    <div class="trailer-overlay"></div>
    <div class="detail-layout">
      <img src="${posterSrc}" alt="${movie.title}" class="detail-poster">
      <div class="detail-info">
        <h2>${movie.title} ${movie.year ? `(${movie.year})` : ''}</h2>
        <p class="overview">${movie.overview || 'No description available.'}</p>
        ${movie.rating ? `<p class="rating">Rating: ${movie.rating.toFixed(1)} / 10</p>` : ''}
        <div class="detail-buttons">
          <button id="play-btn">▶ Play</button>
          <button id="mute-btn" style="display:none;">🔇 Unmute</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('play-btn').addEventListener('click', () => {
    window.location.href = `player.html?type=movie&id=${movie.id}`;
  });

  loadTrailerBackground(movieId, 'movie');
}

function loadTrailerBackground(id, type) {
  fetch(`/api/trailer/${type}/${id}`)
    .then((res) => res.json())
    .then((data) => {
      if (!data.youtubeKey) return;

      const bg = document.getElementById('trailer-bg');
      bg.innerHTML = `<div id="yt-player"></div>`;

      // Load the YouTube iframe API script if it's not already loaded
      if (!window.YT) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.body.appendChild(tag);
        window.onYouTubeIframeAPIReady = () => createPlayer(data.youtubeKey);
      } else {
        createPlayer(data.youtubeKey);
      }
    })
    .catch((err) => console.error('Failed to load trailer:', err));
}

function createPlayer(videoKey) {
  player = new YT.Player('yt-player', {
    videoId: videoKey,
    playerVars: {
      autoplay: 1,
      mute: 1,
      loop: 1,
      playlist: videoKey,
      controls: 0,
      showinfo: 0,
      modestbranding: 1,
      rel: 0,
      iv_load_policy: 3,
    },
    events: {
      onReady: () => {
        document.getElementById('mute-btn').style.display = 'inline-block';
      },
    },
  });
}

document.addEventListener('click', (e) => {
  if (e.target && e.target.id === 'mute-btn') {
    if (!player) return;

    const isMuted = player.isMuted();
    if (isMuted) {
      player.unMute();
      e.target.textContent = '🔊 Mute';
    } else {
      player.mute();
      e.target.textContent = '🔇 Unmute';
    }
  }
});

loadMovieDetail();