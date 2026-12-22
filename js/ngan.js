/* The wedding planner's page (ngan/index.html): first dance player + game link. */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const song = $('song');
  const play = $('play');
  const seek = $('seek');
  const problem = $('problem');
  let dragging = false;

  const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  function start() {
    // After a failed download the browser won't try again by itself.
    if (song.error) song.load();
    song.play().then(() => { problem.hidden = true; }, (err) => {
      if (err.name !== 'AbortError') problem.hidden = false;
    });
  }

  function showState() {
    const playing = !song.paused && !song.ended;
    play.classList.toggle('is-playing', playing);
    play.setAttribute('aria-label', playing ? 'Tạm dừng · Pause' : 'Phát nhạc · Play');
  }

  function showTime() {
    if (!dragging) seek.value = song.currentTime;
    $('time-now').textContent = clock(dragging ? Number(seek.value) : song.currentTime);
  }

  function showLength() {
    if (!Number.isFinite(song.duration)) return;
    seek.max = song.duration;
    $('time-total').textContent = clock(song.duration);
  }

  play.addEventListener('click', () => { if (song.paused) start(); else song.pause(); });
  $('restart').addEventListener('click', () => { song.currentTime = 0; showTime(); });
  seek.addEventListener('input', () => { dragging = true; showTime(); });
  seek.addEventListener('change', () => { song.currentTime = Number(seek.value); dragging = false; showTime(); });
  ['play', 'pause', 'ended'].forEach((e) => song.addEventListener(e, showState));
  song.addEventListener('timeupdate', showTime);
  song.addEventListener('durationchange', showLength);
  showLength();

  // Opening host.html again would start an empty room. If this browser hosted a
  // room in the last 12 hours (saved by host.js), go back to it and its scores.
  function linkGame() {
    let last = null;
    try { last = JSON.parse(localStorage.getItem('minhThyLastHostRoom')); } catch (e) { /* no storage */ }
    const recent = Boolean(last && /^[A-Z0-9]+$/.test(last.code) && Date.now() - last.at < 12 * 60 * 60 * 1000);
    $('game-link').href = recent ? `../host.html?room=${last.code}` : '../host.html';
    $('game-room').textContent = recent ? last.code : '';
    $('game-note').hidden = !recent;
  }

  linkGame();
  window.addEventListener('focus', linkGame);
  window.addEventListener('storage', linkGame);
  document.addEventListener('visibilitychange', linkGame);
})();
