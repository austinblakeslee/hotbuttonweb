// Episodes page: search box, type filter and pager. The state lives in the URL (?q=&type=&page=).
(function () {
  var PER_PAGE = 10;
  var rowsEl = document.getElementById('rows');
  var pagerEl = document.getElementById('pager');
  var countEl = document.getElementById('count');
  var qEl = document.getElementById('q');
  var typeEl = document.getElementById('type');
  var TYPES = { all: 1, main: 1, film: 1, awards: 1, special: 1 };
  var list = [];
  var state = { q: '', type: 'all', page: 1 };

  function typeOf(tag) {
    if (tag.charAt(0) === '#') return 'main';
    if (tag === 'FILM') return 'film';
    if (tag === 'GOTY') return 'awards';
    return 'special';
  }
  function prep(data) {
    return data.map(function (ep) {
      var t = HB.tagFor(ep.title);
      ep._t = t; ep._type = typeOf(t.tag);
      ep._desc = HB.plain(ep.description);
      ep._hay = (ep.title + ' ' + t.tag + ' ' + ep.date + ' ' + ep._desc).toLowerCase();
      return ep;
    });
  }
  function stateFromUrl() {
    var u = new URLSearchParams(location.search);
    var n = parseInt(u.get('page'), 10);
    state.page = isNaN(n) || n < 1 ? 1 : n;
    state.q = u.get('q') || '';
    var t = u.get('type') || 'all';
    state.type = TYPES[t] ? t : 'all';
    qEl.value = state.q;
    typeEl.value = state.type;
  }
  function urlFromState() {
    var u = new URLSearchParams();
    if (state.q) u.set('q', state.q);
    if (state.type !== 'all') u.set('type', state.type);
    if (state.page > 1) u.set('page', state.page);
    var s = u.toString();
    return 'episodes.html' + (s ? '?' + s : '');
  }
  function filtered() {
    var words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    return list.filter(function (ep) {
      if (state.type !== 'all' && ep._type !== state.type) return false;
      for (var i = 0; i < words.length; i++) { if (ep._hay.indexOf(words[i]) < 0) return false; }
      return true;
    });
  }

  function renderRows(items) {
    var start = (state.page - 1) * PER_PAGE;
    var slice = items.slice(start, start + PER_PAGE);
    var frag = document.createDocumentFragment();
    if (!items.length) {
      var e = document.createElement('p'); e.className = 'empty';
      e.textContent = 'No episodes match your search.';
      var clear = document.createElement('button'); clear.type = 'button'; clear.className = 'chip'; clear.textContent = 'Clear search and filters';
      clear.addEventListener('click', function () { state = { q: '', type: 'all', page: 1 }; qEl.value = ''; typeEl.value = 'all'; update(true, false); });
      e.appendChild(clear); frag.appendChild(e);
    }
    slice.forEach(function (ep) {
      var t = ep._t;
      var a = document.createElement('a');
      a.className = 'row';
      a.href = 'episode.html?e=' + encodeURIComponent(HB.slugOf(ep.link));
      var img = document.createElement('img');
      img.alt = ''; img.loading = 'lazy'; img.width = 126; img.height = 126;
      img.src = ep.image || HB.CHANNEL_ART;
      HB.fallbackArt(img);
      var main = document.createElement('div'); main.className = 'row-main';
      var meta = document.createElement('div'); meta.className = 'row-meta';
      var tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = t.tag;
      var date = document.createElement('span'); date.className = 'date'; date.textContent = ep.date;
      meta.appendChild(tag); meta.appendChild(date);
      var title = document.createElement('div'); title.className = 'row-title'; title.textContent = t.title;
      main.appendChild(meta); main.appendChild(title);
      if (ep._desc) { var desc = document.createElement('p'); desc.className = 'row-desc'; desc.textContent = ep._desc; main.appendChild(desc); }
      var go = document.createElement('span'); go.className = 'lgo'; go.textContent = '\u25B6 Listen';
      a.appendChild(img); a.appendChild(main); a.appendChild(go);
      frag.appendChild(a);
    });
    rowsEl.replaceChildren(frag);
    var narrowed = state.q || state.type !== 'all';
    if (!items.length) countEl.textContent = '0 episodes found';
    else countEl.textContent = 'Showing ' + (start + 1) + ' to ' + (start + slice.length) + ' of ' + items.length + (narrowed ? ' matching episodes' : ' episodes');
    document.title = (state.page > 1 ? 'Page ' + state.page + ' | ' : '') + 'All Episodes | Hot Button';
  }

  function pgBtn(label, target, opts) {
    opts = opts || {};
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'pg'; b.textContent = label;
    if (opts.aria) b.setAttribute('aria-label', opts.aria);
    if (opts.current) b.setAttribute('aria-current', 'page');
    if (opts.disabled) b.disabled = true;
    else if (!opts.current) b.addEventListener('click', function () { state.page = target; update(true, true); });
    return b;
  }
  function renderPager(total) {
    var frag = document.createDocumentFragment();
    if (total > 1) {
      frag.appendChild(pgBtn('Previous', state.page - 1, { disabled: state.page <= 1, aria: 'Previous page' }));
      var prev = 0;
      for (var i = 1; i <= total; i++) {
        if (!(i === 1 || i === total || Math.abs(i - state.page) <= 1)) continue;
        if (prev && i - prev > 1) { var g = document.createElement('span'); g.className = 'gap'; g.textContent = '...'; frag.appendChild(g); }
        frag.appendChild(pgBtn(String(i), i, { current: i === state.page, aria: 'Page ' + i }));
        prev = i;
      }
      frag.appendChild(pgBtn('Next', state.page + 1, { disabled: state.page >= total, aria: 'Next page' }));
    }
    pagerEl.replaceChildren(frag);
  }

  // push: add a history entry; scroll: jump to the top of the list
  function update(push, scroll) {
    var items = filtered();
    var total = Math.max(1, Math.ceil(items.length / PER_PAGE));
    state.page = Math.min(Math.max(1, state.page), total);
    typeEl.value = state.type;
    renderRows(items); renderPager(items.length ? total : 0);
    if (push === true) history.pushState(null, '', urlFromState());
    else if (push === 'replace') history.replaceState(null, '', urlFromState());
    if (scroll) rowsEl.scrollIntoView({ block: 'start' });
  }

  var typing;
  qEl.addEventListener('input', function () {
    clearTimeout(typing);
    typing = setTimeout(function () { state.q = qEl.value.trim(); state.page = 1; update('replace', false); }, 150);
  });
  typeEl.addEventListener('change', function () { state.type = typeEl.value; state.page = 1; update(true, false); });
  window.addEventListener('popstate', function () { stateFromUrl(); update(false, false); });

  stateFromUrl();
  HB.loadEpisodes(
    function (data) { list = prep(data); update(false, false); },
    function (live) { list = prep(live); update(false, false); },
    function () { countEl.textContent = 'Episodes are on Podbean.'; }
  );
})();
