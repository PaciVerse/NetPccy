function loadPlayer() {
  const params = new URLSearchParams(window.location.search);
  const type = params.get('type'); // 'movie' or 'episode'
  const id = params.get('id');

  const video = document.getElementById('video-player');

  if (type === 'movie') {
    video.src = `/api/stream/${id}`;
  } else if (type === 'episode') {
    video.src = `/api/stream-episode/${id}`;
  } else {
    document.querySelector('main').innerHTML = '<p>Invalid video request.</p>';
  }
}

loadPlayer();