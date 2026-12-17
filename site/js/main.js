(function () {
  /* ---------- Réglages d'intégration ---------- */
  var CONFIG = window.KMD_CONFIG || {};
  var NIGHT_FROM = CONFIG.nightFrom != null ? CONFIG.nightFrom : 18; // heure de bascule nuit
  var NIGHT_TO = CONFIG.nightTo != null ? CONFIG.nightTo : 7;        // heure de retour jour
  var SLIDE_MS = CONFIG.slideMs != null ? CONFIG.slideMs : 5500;     // durée d'une activité dans le slider (= durée de hs-fill en CSS)
  var AUTOPLAY_MUSIC = CONFIG.autoplayMusic !== false;               // le son démarre tout seul (voir startMusic)
  var VILLE = CONFIG.ville || '';                                    // ville du programme au chargement : '' (aucune : message « Choisis ta ville », liste masquée), 'all' (Tout) ou un id de data/dates.json
  var SLIDES = 7;
  var root = document.getElementById('kmd');
  var hero = document.getElementById('top');
  var audio = document.getElementById('kmd-audio');
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var state = { mode: 'auto', rain: false, playing: false, ville: null, slide: 0, paused: false, menu: false };
  function $all(sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
  function isNight() {
    if (state.mode === 'night') return true;
    if (state.mode === 'day') return false;
    var h = new Date().getHours();
    return h < NIGHT_TO || h >= NIGHT_FROM;
  }
  function render() {
    root.className = 'kmd ' + (isNight() ? 'is-night' : 'is-day') + (state.rain ? ' is-rain' : '') + (state.playing ? ' is-playing' : '') + (state.menu ? ' is-menu' : '');
    $all('button[data-mode]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === state.mode)); });
    $all('button[data-act="rain"]').forEach(function (b) { b.setAttribute('aria-pressed', String(state.rain)); });
    $all('button[data-act="music"]').forEach(function (b) { b.setAttribute('aria-pressed', String(state.playing)); });
    $all('button[data-act="menu"]').forEach(function (b) { b.setAttribute('aria-expanded', String(state.menu)); b.setAttribute('aria-label', state.menu ? 'Fermer le menu' : 'Ouvrir le menu'); });
    $all('select[data-ville-select]').forEach(function (s) { if (state.ville) s.value = state.ville; });
    var shown = 0;
    $all('li.row[data-ville]').forEach(function (li) {
      li.hidden = !state.ville || (state.ville !== 'all' && li.getAttribute('data-ville') !== state.ville);
      if (!li.hidden) shown++;
    });
    $all('[data-prog-vide]').forEach(function (e) { e.hidden = !state.ville || shown > 0; });
    $all('[data-prog-choix]').forEach(function (e) { e.hidden = state.ville !== ''; }); // aucune ville choisie : invitation à choisir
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
  function setVille(v) { state.ville = v; render(); }

  /* ---------- Programme : animations de la semaine, par ville ----------
     Données : data/dates.json, généré depuis le planning xlsx (sources/dates/planning_to_json.py),
     rangé par semaine : semaines.s1 … s7 → jours → animations { ville, site, type }.
     La semaine affichée est écrite en dur dans index.html : <section id="programme" data-semaine="1"> (1 à 7).
     Seules ses lignes sont construites ; render() n'affiche que celles de la ville choisie (« Tout » = 'all'). Au chargement, aucune ville : liste masquée, message [data-prog-choix]. */
  var JOURS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  var MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function buildProgramme(data) {
    var select = root.querySelector('select[data-ville-select]');
    var list = document.getElementById('kmd-prog');
    var noms = {};
    select.textContent = '';
    var choix = el('option', null, 'Choisis ta ville'); choix.value = ''; choix.disabled = true; select.appendChild(choix); // affichée au chargement, pas sélectionnable ensuite
    var tout = el('option', null, 'Tout'); tout.value = 'all'; select.appendChild(tout);
    data.villes.forEach(function (v) { noms[v.id] = v.nom; var o = el('option', null, v.nom); o.value = v.id; select.appendChild(o); });
    var s = 's' + (document.getElementById('programme').getAttribute('data-semaine') || '1');
    if (!data.semaines[s]) throw new Error('Semaine inconnue : ' + s);
    data.semaines[s].jours.forEach(function (j) {
      var p = j.date.split('-'), d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
      j.animations.forEach(function (a) {
        var li = el('li', 'row'); li.setAttribute('data-ville', a.ville); li.setAttribute('data-type', a.type);
        var date = el('p', 'prog-date', JOURS[d.getDay()] + ' ' + d.getDate() + ' '); date.appendChild(el('span', null, MOIS[d.getMonth()]));
        var main = el('div', 'prog-main');
        main.appendChild(el('p', 'prog-titre', data.types[a.type] || a.type));
        main.appendChild(el('p', 'prog-lieu', 'McDonald’s ' + a.site));
        li.appendChild(date); li.appendChild(main);
        li.appendChild(el('p', 'prog-cite', noms[a.ville] || a.ville));
        list.appendChild(li);
      });
    });
    var v = state.ville || VILLE;
    state.ville = v === 'all' || noms[v] ? v : '';
    select.value = state.ville;
    select.disabled = false;
    select.addEventListener('change', function () { setVille(select.value); });
    render();
  }
  if (window.fetch) {
    fetch('data/dates.json')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(buildProgramme)
      .catch(function (err) {
        if (window.console) console.error('Programme non chargé :', err && err.message); // ex. data-semaine hors de 1 à 7
        $all('[data-prog-msg]').forEach(function (e) { e.hidden = false; });
      });
  }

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

  /* menu sous 1250 px : se ferme au choix d'une rubrique, avec Échap, ou au clic en dehors de la barre */
  function setMenu(on) { if (state.menu === on) return; state.menu = on; render(); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state.menu) { setMenu(false); var m = root.querySelector('[data-act="menu"]'); if (m) m.focus(); } });
  root.addEventListener('click', function (e) {
    if (state.menu && (e.target.closest('a.nav') || !e.target.closest('nav'))) setMenu(false);
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-mode')) setMode(b.getAttribute('data-mode'));
    else if (b.hasAttribute('data-go')) goTo(Number(b.getAttribute('data-go')));
    else if (b.getAttribute('data-act') === 'hs-prev') goTo(state.slide - 1);
    else if (b.getAttribute('data-act') === 'hs-next') goTo(state.slide + 1);
    else if (b.getAttribute('data-act') === 'rain') setRain(!state.rain);
    else if (b.getAttribute('data-act') === 'music') toggleMusic();
    else if (b.getAttribute('data-act') === 'menu') setMenu(!state.menu);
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
  /* API pour l'app hôte : KMD.setRain(true), KMD.setMode('night'), KMD.toggleMusic(), KMD.goTo(3), KMD.setVille('rabat-sale') */
  window.KMD = { setRain: setRain, setMode: setMode, toggleMusic: toggleMusic, goTo: goTo, setVille: setVille };
  render();
})();
