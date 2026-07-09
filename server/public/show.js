let allEpisodes = [];
let player = null;

async function loadShowDetail() {
  const params = new URLSearchParams(window.location.search);
  const showId = params.get('id');

  const res = await fetch(`/api/shows/${showId}`);

  if (!res.ok) {
    document.getElementById('show-detail').innerHTML = '<p>Show not found.</p>';
    return;
  }

  const show = await res.json();
  allEpisodes = show.episodes;

  const container = document.getElementById('show-detail');
  const posterSrc = show.poster_url || 'https://via.placeholder.com/300x450?text=No+Poster';

  const seasonNumbers = [...new Set(allEpisodes.map((ep) => ep.season))].sort((a, b) => a - b);

  const seasonOptions = seasonNumbers
    .map((num) => `<option value="${num}">Season ${num}</option>`)
    .join('');

  container.innerHTML = `
    <div class="trailer-bg" id="trailer-bg"></div>
    <div class="trailer-overlay"></div>
    <div class="detail-layout">
      <img src="${posterSrc}" alt="${show.name}" class="detail-poster">
      <div class="detail-info">
        <h2>${show.name} ${show.first_air_year ? `(${show.first_air_year})` : ''}</h2>
        <p class="overview">${show.overview || 'No description available.'}</p>
        ${show.rating ? `<p class="rating">${show.rating.toFixed(1)} / 10</p>` : ''}
        <div class="detail-buttons">
          <button id="mute-btn" style="display:none;">🔇 Unmute</button>
        </div>
      </div>
    </div>

    <div class="episodes-section">
      <div class="season-select-wrapper">
        <label for="season-select">Season:</label>
        <select id="season-select">
          ${seasonOptions}
        </select>
      </div>
      <div class="episode-list" id="episode-list"></div>
    </div>
  `;

  document.getElementById('season-select').addEventListener('change', renderEpisodesForSeason);
  renderEpisodesForSeason();

  loadTrailerBackground(showId, 'show');
}

function renderEpisodesForSeason() {
  const selectedSeason = parseInt(document.getElementById('season-select').value, 10);

  const episodesForSeason = allEpisodes
    .filter((ep) => ep.season === selectedSeason)
    .sort((a, b) => a.episode - b.episode);

  const listContainer = document.getElementById('episode-list');

  listContainer.innerHTML = episodesForSeason
    .map((ep) => `<div class="episode-item" data-id="${ep.id}">Episode ${ep.episode}</div>`)
    .join('');

  document.querySelectorAll('.episode-item').forEach((el) => {
    el.addEventListener('click', () => {
      const episodeId = el.getAttribute('data-id');
      window.location.href = `player.html?type=episode&id=${episodeId}`;
    });
  });
}

function loadTrailerBackground(id, type) {
  fetch(`/api/trailer/${type}/${id}`)
    .then((res) => res.json())
    .then((data) => {
      if (!data.youtubeKey) return;

      const bg = document.getElementById('trailer-bg');
      bg.innerHTML = `<div id="yt-player"></div>`;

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

loadShowDetail();