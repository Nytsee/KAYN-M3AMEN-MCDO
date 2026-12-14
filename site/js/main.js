(function () {
  /* ---------- Réglages d'intégration ---------- */
  var CONFIG = window.KMD_CONFIG || {};
  var NIGHT_FROM = CONFIG.nightFrom != null ? CONFIG.nightFrom : 18; // heure de bascule nuit
  var NIGHT_TO = CONFIG.nightTo != null ? CONFIG.nightTo : 7;        // heure de retour jour
  var SLIDE_MS = CONFIG.slideMs != null ? CONFIG.slideMs : 5500;     // durée d'une activité dans le slider (= durée de hs-fill en CSS)
  var AUTOPLAY_MUSIC = CONFIG.autoplayMusic !== false;               // le son démarre tout seul (voir startMusic)
  var SLIDES = 7;
  var root = document.getElementById('kmd');
  var hero = document.getElementById('top');
  var audio = document.getElementById('kmd-audio');
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var state = { mode: 'auto', rain: false, playing: false, filter: 'all', rot: 0, spinning: false, slide: 0, paused: false };
  function $all(sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
  function isNight() {
    if (state.mode === 'night') return true;
    if (state.mode === 'day') return false;
    var h = new Date().getHours();
    return h < NIGHT_TO || h >= NIGHT_FROM;
  }
  function render() {
    root.className = 'kmd ' + (isNight() ? 'is-night' : 'is-day') + (state.rain ? ' is-rain' : '') + (state.playing ? ' is-playing' : '');
    $all('button[data-mode]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === state.mode)); });
    $all('button[data-act="rain"]').forEach(function (b) { b.setAttribute('aria-pressed', String(state.rain)); });
    $all('button[data-act="music"]').forEach(function (b) { b.setAttribute('aria-pressed', String(state.playing)); });
    $all('button[data-filter]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === state.filter)); });
    $all('li.row[data-type]').forEach(function (li) { li.hidden = !(state.filter === 'all' || li.getAttribute('data-type') === state.filter); });
    $all('[data-if="rain"]').forEach(function (e) { e.hidden = !state.rain; });
    $all('[data-if="playing"]').forEach(function (e) { e.hidden = !state.playing; });
    $all('[data-if="paused"]').forEach(function (e) { e.hidden = state.playing; });
    /* slider du hero */
    hero.classList.toggle('is-paused', state.paused);
    $all('[data-sl]').forEach(function (e) { e.classList.toggle('on', Number(e.getAttribute('data-sl')) === state.slide); });
    $all('.hs-tab').forEach(function (b) {
      var i = Number(b.getAttribute('data-go'));
      b.classList.toggle('on', i === state.slide);
      b.classList.toggle('done', i < state.slide);
      b.setAttribute('aria-current', i === state.slide ? 'true' : 'false');
    });
  }
  function setRain(on) { state.rain = !!on; render(); }
  function setMode(m) { state.mode = m; render(); }

  /* ---------- Slider des activités ---------- */
  var elapsed = 0, lastTick = Date.now();
  function goTo(i) { state.slide = (i + SLIDES) % SLIDES; elapsed = 0; render(); }
  setInterval(function () {
    var now = Date.now(), dt = now - lastTick; lastTick = now;
    if (reduced || state.paused || document.hidden) return;
    elapsed += Math.min(dt, 400);
    if (elapsed >= SLIDE_MS) goTo(state.slide + 1);
  }, 100);
  hero.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { state.paused = true; render(); } });
  hero.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { state.paused = false; render(); } });
  var touchX = null;
  hero.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', function (e) {
    if (touchX == null) return;
    var dx = e.changedTouches[0].clientX - touchX; touchX = null;
    if (Math.abs(dx) > 50) goTo(state.slide + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* ---------- Musique : démarre toute seule ----------
     Les navigateurs bloquent le son tant que la personne n'a pas touché la page.
     On tente donc au chargement, puis au premier clic ou toucher n'importe où.
     Dans l'app, la vue web peut autoriser le son sans geste
     (iOS : mediaTypesRequiringUserActionForPlayback = [], Android : setMediaPlaybackRequiresUserGesture(false)). */
  var userMuted = false;
  function startMusic(e) {
    if (userMuted || !audio.paused) return;
    if (e && e.target && e.target.closest && e.target.closest('[data-act="music"]')) return;
    var p = audio.play();
    if (p && p.then) p.then(function () { state.playing = true; render(); stopWaiting(); }).catch(function () {});
  }
  var GESTURES = ['pointerdown', 'pointerup', 'click', 'touchend'];
  function stopWaiting() { GESTURES.forEach(function (g) { document.removeEventListener(g, startMusic, true); }); }
  if (AUTOPLAY_MUSIC) {
    GESTURES.forEach(function (g) { document.addEventListener(g, startMusic, true); });
    startMusic();
  }
  function toggleMusic() {
    stopWaiting();
    if (audio.paused) {
      userMuted = false; state.playing = true; render();
      var p = audio.play();
      if (p && p.catch) p.catch(function () { state.playing = false; render(); });
    } else { userMuted = true; audio.pause(); state.playing = false; render(); }
  }

  /* ---------- Roue Spin & Win ---------- */
  var LOTS = ['un ticket siyara', 'un McFizz Tabasco', 'tes points x2', 'un Sundae Tabasco', 'la livraison offerte', 'un nouveau tour'];
  function spin() {
    /* Démo : dans l'app, remplacer par un lien profond vers le vrai Spin & Win (CONFIG.spinUrl). */
    if (CONFIG.spinUrl) { window.location.href = CONFIG.spinUrl; return; }
    if (state.spinning) return;
    var i = Math.floor(Math.random() * 6);
    state.rot = Math.ceil(state.rot / 360) * 360 + 360 * 5 + (360 - (i * 60 + 30));
    state.spinning = true;
    document.getElementById('kmd-wheel').style.transform = 'rotate(' + state.rot + 'deg)';
    var out = document.getElementById('kmd-result');
    out.textContent = 'Ça tourne…';
    setTimeout(function () { state.spinning = false; out.textContent = 'Mabrouk ! Rbe7ti ' + LOTS[i] + '.'; }, 4300);
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-mode')) setMode(b.getAttribute('data-mode'));
    else if (b.hasAttribute('data-filter')) { state.filter = b.getAttribute('data-filter'); render(); }
    else if (b.hasAttribute('data-go')) goTo(Number(b.getAttribute('data-go')));
    else if (b.getAttribute('data-act') === 'hs-prev') goTo(state.slide - 1);
    else if (b.getAttribute('data-act') === 'hs-next') goTo(state.slide + 1);
    else if (b.getAttribute('data-act') === 'rain') setRain(!state.rain);
    else if (b.getAttribute('data-act') === 'music') toggleMusic();
    else if (b.getAttribute('data-act') === 'spin') spin();
  });
  audio.addEventListener('pause', function () { if (state.playing) { state.playing = false; render(); } });
  setInterval(function () { if (state.mode === 'auto') render(); }, 60000); // suit l'heure sans rechargement

  /* Météo réelle (optionnelle, désactivée par défaut) : KMD_CONFIG = { weather: true, lat: 33.57, lon: -7.59 } */
  if (CONFIG.weather && CONFIG.lat != null && CONFIG.lon != null && window.fetch) {
    fetch('https://api.open-meteo.com/v1/forecast?latitude=' + CONFIG.lat + '&longitude=' + CONFIG.lon + '&current=precipitation,rain')
      .then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.current && (d.current.rain > 0 || d.current.precipitation > 0)) setRain(true); })
      .catch(function () {});
  }
  /* API pour l'app hôte : KMD.setRain(true), KMD.setMode('night'), KMD.toggleMusic(), KMD.goTo(3) */
  window.KMD = { setRain: setRain, setMode: setMode, toggleMusic: toggleMusic, goTo: goTo };
  render();
})();
