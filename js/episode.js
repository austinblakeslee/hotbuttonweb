// Episode page: the audio player, the description, series links and the previous/next episodes.
(function () {
  var wanted = new URLSearchParams(location.search).get('e') || '';

  var $ = function (id) { return document.getElementById(id); };
  var audio = $('audio'), player = $('player'), playBtn = $('play'), seek = $('seek');
  var speeds = [1, 1.25, 1.5, 1.75, 2], speedIdx = 0;
  var scrubbing = false;

  function fmt(s) {
    if (!isFinite(s) || s < 0) return '--:--';
    s = Math.floor(s);
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    return h ? h + ':' + pad(m) + ':' + pad(x) : m + ':' + pad(x);
  }

  /* ---------- player ---------- */
  function setPlaying(on) {
    player.classList.toggle('playing', on);
    playBtn.setAttribute('aria-label', on ? 'Pause' : 'Play');
  }
  function paintSeek() {
    var d = audio.duration;
    var pct = isFinite(d) && d > 0 ? (audio.currentTime / d) * 100 : 0;
    seek.style.setProperty('--p', pct + '%');
    if (!scrubbing) seek.value = Math.round(pct * 10);
    $('cur').textContent = fmt(audio.currentTime);
    $('dur').textContent = fmt(d);
  }
  playBtn.addEventListener('click', function () {
    if (audio.paused) { audio.play().catch(function () { setPlaying(false); }); }
    else { audio.pause(); }
  });
  audio.addEventListener('play', function () { setPlaying(true); });
  audio.addEventListener('pause', function () { setPlaying(false); });
  audio.addEventListener('ended', function () { setPlaying(false); });
  audio.addEventListener('timeupdate', paintSeek);
  audio.addEventListener('loadedmetadata', paintSeek);
  audio.addEventListener('durationchange', paintSeek);
  $('back15').addEventListener('click', function () { audio.currentTime = Math.max(0, audio.currentTime - 15); });
  $('fwd15').addEventListener('click', function () {
    var d = isFinite(audio.duration) ? audio.duration : audio.currentTime + 15;
    audio.currentTime = Math.min(d, audio.currentTime + 15);
  });
  var volEl = $('vol'), muteEl = $('mute');
  function paintVol() {
    volEl.style.setProperty('--p', (audio.muted ? 0 : audio.volume * 100) + '%');
    volEl.value = audio.muted ? 0 : Math.round(audio.volume * 100);
    muteEl.classList.toggle('muted', audio.muted || audio.volume === 0);
    muteEl.setAttribute('aria-pressed', audio.muted ? 'true' : 'false');
  }
  volEl.addEventListener('input', function () {
    audio.volume = volEl.value / 100;
    audio.muted = audio.volume === 0;
    paintVol();
  });
  muteEl.addEventListener('click', function () {
    if (audio.muted || audio.volume === 0) { audio.muted = false; if (audio.volume === 0) audio.volume = 0.5; }
    else audio.muted = true;
    paintVol();
  });
  paintVol();
  $('speed').addEventListener('click', function () {
    speedIdx = (speedIdx + 1) % speeds.length;
    audio.playbackRate = speeds[speedIdx];
    $('speed').textContent = speeds[speedIdx] + 'x';
  });
  seek.addEventListener('input', function () {
    scrubbing = true;
    var d = audio.duration;
    if (isFinite(d)) {
      audio.currentTime = (seek.value / 1000) * d;
    }
    seek.style.setProperty('--p', (seek.value / 10) + '%');
  });
  seek.addEventListener('change', function () { scrubbing = false; });

  function showAudio(url) {
    if (url) {
      if (audio.getAttribute('src') !== url) audio.src = url;
      player.hidden = false; $('nolisten').hidden = true; $('podbean-link2').hidden = false;
    } else {
      player.hidden = true; $('nolisten').hidden = false; $('podbean-link2').hidden = false;
    }
  }

  /* ---------- description (cleaned so only simple text, links and lists remain) ---------- */
  var ALLOWED = { P: 1, BR: 1, A: 1, STRONG: 1, B: 1, EM: 1, I: 1, UL: 1, OL: 1, LI: 1 };
  var SKIP = { SCRIPT: 1, STYLE: 1, IFRAME: 1, OBJECT: 1, EMBED: 1, FORM: 1 };
  function walk(src, dst) {
    Array.prototype.forEach.call(src.childNodes, function (n) {
      if (n.nodeType === 3) { dst.appendChild(document.createTextNode(n.nodeValue)); return; }
      if (n.nodeType !== 1 || SKIP[n.tagName]) return;
      if (ALLOWED[n.tagName]) {
        var el = document.createElement(n.tagName.toLowerCase());
        if (n.tagName === 'A') {
          var h = n.getAttribute('href') || '';
          if (/^(https?:|mailto:)/i.test(h)) { el.href = h; el.target = '_blank'; el.rel = 'noopener noreferrer'; }
        }
        walk(n, el); dst.appendChild(el);
      } else { walk(n, dst); }
    });
  }
  function showDesc(raw) {
    var box = $('desc'), sec = $('desc-sec');
    if (!raw || !String(raw).trim()) { sec.hidden = true; return; }
    box.textContent = '';
    if (!/<[a-z][\s\S]*>/i.test(raw)) {
      String(raw).trim().split(/\n{2,}/).forEach(function (para) {
        var p = document.createElement('p'); p.textContent = para.trim(); box.appendChild(p);
      });
    } else {
      var doc = new DOMParser().parseFromString('<div>' + raw + '</div>', 'text/html');
      walk(doc.body.firstChild, box);
    }
    sec.hidden = !box.textContent.trim();
  }

  /* ---------- page ---------- */
  function neighbor(el, ep) {
    if (!ep) { el.classList.add('gone'); el.setAttribute('aria-hidden', 'true'); el.removeAttribute('href'); return; }
    var t = HB.tagFor(ep.title);
    if (el.tagName === 'A') el.href = 'episode.html?e=' + encodeURIComponent(HB.slugOf(ep.link));
    el.querySelector('.t').textContent = t.title;
    el.querySelector('.d').textContent = t.label + ' · ' + ep.date;
    var im = el.querySelector('.pimg');
    if (im) { HB.fallbackArt(im); im.src = ep.image || HB.CHANNEL_ART; }
    el.classList.remove('gone'); el.removeAttribute('aria-hidden');
  }
  // Links to the series and collections this episode belongs to (data lives in series-data.js)
  function showGroups(title) {
    var box = $('groups'), D = window.SERIES_DATA;
    box.textContent = '';
    if (!D || !D.groupsFor) return;
    D.groupsFor(title).forEach(function (g) {
      var m = D.meta[g.kind], a = document.createElement('a');
      a.className = 'btn btn-yellow';
      a.href = m.page + '#' + g.id;
      a.textContent = g.kind === 'movies' ? m.btn : m.btn + g.name;
      box.appendChild(a);
    });
  }
  var shown = false;
  function render(list) {
    var i = -1;
    for (var k = 0; k < list.length; k++) { if (HB.slugOf(list[k].link) === wanted) { i = k; break; } }
    if (i < 0) {
      $('ep-title').textContent = 'We could not find that episode.';
      $('ep-tag').hidden = true;
      player.hidden = true; $('nolisten').hidden = true;
      $('ep-art').src = HB.CHANNEL_ART;
      return;
    }
    var ep = list[i], t = HB.tagFor(ep.title);
    document.title = t.title + ' | Hot Button';
    $('ep-tag').hidden = false;
    $('ep-tag').textContent = t.label;
    $('ep-date').textContent = ep.date;
    $('ep-title').textContent = ep.title;
    var art = $('ep-art');
    var src = ep.image || HB.CHANNEL_ART;
    if (art.getAttribute('src') === HB.CHANNEL_ART || !art.getAttribute('src') || !shown) art.src = src;
    art.onerror = function () { if (art.src !== HB.CHANNEL_ART) art.src = HB.CHANNEL_ART; };
    $('podbean-link2').href = ep.link;
    showAudio(ep.audio);
    showDesc(ep.description);
    showGroups(ep.title);
    neighbor($('newer'), list[i - 1]);
    neighbor($('older'), list[i + 1]);
    neighbor($('now'), ep);
    $('more').hidden = !(list[i - 1] || list[i + 1]);
    shown = true;
  }

  var saved = [];
  HB.loadEpisodes(
    function (list) { saved = list; render(saved); },
    function (live) {
      // Only fill gaps (audio, artwork) so a refresh never interrupts playback.
      var hit = null;
      live.forEach(function (e) { if (HB.slugOf(e.link) === wanted) hit = e; });
      if (!hit) return;
      if (hit.audio && !audio.getAttribute('src')) showAudio(hit.audio);
      if (hit.description && $('desc-sec').hidden) showDesc(hit.description);
      var art = $('ep-art');
      if (hit.image && art.getAttribute('src') === HB.CHANNEL_ART) art.src = hit.image;
      if (!saved.length) render(live);
    },
    function () { $('ep-title').textContent = 'Episode list not found.'; }
  );
})();
