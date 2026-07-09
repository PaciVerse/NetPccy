let vjsPlayer = null;
let currentShowId = null;
let currentEpisodes = [];
let currentEpisodeId = null;

async function loadPlayer() {
  const params = new URLSearchParams(window.location.search);
  const type = params.get('type'); // 'movie' or 'episode'
  const id = params.get('id');

  if (type !== 'movie' && type !== 'episode') {
    document.querySelector('main').innerHTML = '<p>Invalid video request.</p>';
    return;
  }

  const src = type === 'movie' ? `/api/stream/${id}` : `/api/stream-episode/${id}`;

  vjsPlayer = videojs('video-player', {
    autoplay: true,
    fluid: true,
    playbackRates: [0.5, 1, 1.25, 1.5, 2],
  });

  vjsPlayer.src({ src, type: 'video/mp4' });

  // Check if a subtitle file exists for this video, and add it if so
  const subtitleUrl = `/api/subtitles/${type}/${id}`;
  fetch(subtitleUrl)
    .then((res) => {
      if (res.ok) {
        vjsPlayer.addRemoteTextTrack(
          {
            kind: 'subtitles',
            src: subtitleUrl,
            srclang: 'en',
            label: 'English',
            default: true,
          },
          false
        );
      }
    })
    .catch(() => {
      // no subtitle available, silently skip
    });

  if (type === 'episode') {
    currentEpisodeId = parseInt(id, 10);
    await setupEpisodePicker(currentEpisodeId);
  }
}

async function setupEpisodePicker(episodeId) {
  // We don't have a direct "get episode by id" endpoint, but we can find
  // which show it belongs to by checking all shows' episode lists.
  const showsRes = await fetch('/api/shows');
  const shows = await showsRes.json();

  for (const show of shows) {
    const showDetailRes = await fetch(`/api/shows/${show.id}`);
    const showDetail = await showDetailRes.json();

    const match = showDetail.episodes.find((ep) => ep.id === episodeId);
    if (match) {
      currentShowId = show.id;
      currentEpisodes = showDetail.episodes;
      renderEpisodePicker();
      setupNextEpisodeBanner();
      return;
    }
  }
}

function renderEpisodePicker() {
  const wrapper = document.getElementById('episode-picker-wrapper');
  const list = document.getElementById('episode-picker-list');
  wrapper.style.display = 'block';

  // Group by season for readability
  const seasons = {};
  currentEpisodes.forEach((ep) => {
    if (!seasons[ep.season]) seasons[ep.season] = [];
    seasons[ep.season].push(ep);
  });

  const seasonNumbers = Object.keys(seasons).sort((a, b) => a - b);

  list.innerHTML = seasonNumbers
    .map((seasonNum) => {
      const episodesHtml = seasons[seasonNum]
        .sort((a, b) => a.episode - b.episode)
        .map((ep) => {
          const isCurrent = ep.id === currentEpisodeId;
          return `
            <div class="episode-picker-item ${isCurrent ? 'current' : ''}" data-id="${ep.id}">
              Episode ${ep.episode}${isCurrent ? ' (Playing)' : ''}
            </div>
          `;
        })
        .join('');

      return `<div class="episode-picker-season"><h4>Season ${seasonNum}</h4>${episodesHtml}</div>`;
    })
    .join('');

  document.querySelectorAll('.episode-picker-item').forEach((el) => {
    el.addEventListener('click', () => {
      const newId = el.getAttribute('data-id');
      if (parseInt(newId, 10) === currentEpisodeId) return; // already playing this one
      window.location.href = `player.html?type=episode&id=${newId}`;
    });
  });
}

function findNextEpisode() {
  if (!currentEpisodes || currentEpisodes.length === 0) return null;

  const current = currentEpisodes.find((ep) => ep.id === currentEpisodeId);
  if (!current) return null;

  // Look for the next episode number within the same season
  const sameSeasonEpisodes = currentEpisodes
    .filter((ep) => ep.season === current.season)
    .sort((a, b) => a.episode - b.episode);

  const currentIndex = sameSeasonEpisodes.findIndex((ep) => ep.id === current.id);

  if (currentIndex !== -1 && currentIndex < sameSeasonEpisodes.length - 1) {
    return sameSeasonEpisodes[currentIndex + 1];
  }

  // No more episodes this season - check for season + 1, episode 1
  const nextSeasonEpisodes = currentEpisodes
    .filter((ep) => ep.season === current.season + 1)
    .sort((a, b) => a.episode - b.episode);

  if (nextSeasonEpisodes.length > 0) {
    return nextSeasonEpisodes[0];
  }

  return null; // truly the last episode
}

function setupNextEpisodeBanner() {
  const nextEp = findNextEpisode();
  if (!nextEp) return; // this is the last episode, nothing to show

  const banner = document.getElementById('next-episode-banner');
  const label = document.getElementById('next-episode-label');
  const btn = document.getElementById('next-episode-btn');

  label.textContent = `Next: Season ${nextEp.season}, Episode ${nextEp.episode}`;

  btn.addEventListener('click', () => {
    window.location.href = `player.html?type=episode&id=${nextEp.id}`;
  });

  vjsPlayer.on('timeupdate', () => {
    const duration = vjsPlayer.duration();
    const currentTime = vjsPlayer.currentTime();

    if (duration && currentTime && duration - currentTime <= 30) {
      banner.style.display = 'flex';
    }
  });

  // Also auto-advance if the video actually ends
  vjsPlayer.on('ended', () => {
    window.location.href = `player.html?type=episode&id=${nextEp.id}`;
  });
}

document.getElementById('episode-picker-toggle').addEventListener('click', () => {
  const list = document.getElementById('episode-picker-list');
  const toggle = document.getElementById('episode-picker-toggle');
  const isOpen = list.classList.toggle('open');
  toggle.textContent = isOpen ? '📺 Episodes ▼' : '📺 Episodes ▲';
});

loadPlayer();