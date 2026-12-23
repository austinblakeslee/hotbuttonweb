// Home page: the newest episodes, as a plain list.
(function () {
  var track = document.getElementById('ep-track');
  var countEl = document.getElementById('ep-count');

  var SHOW = 5; // how many of the newest episodes to list
  function render(list) {
    var frag = document.createDocumentFragment();
    list.slice(0, SHOW).forEach(function (ep) {
      var t = HB.tagFor(ep.title);
      var row = document.createElement('a');
      row.className = 'lrow';
      row.href = 'episode.html?e=' + encodeURIComponent(HB.slugOf(ep.link));
      var art = document.createElement('img'); art.alt = ''; art.loading = 'lazy'; art.width = 72; art.height = 72;
      art.src = ep.image || HB.CHANNEL_ART;
      HB.fallbackArt(art);
      var main = document.createElement('div'); main.className = 'lmain';
      var meta = document.createElement('div'); meta.className = 'lmeta';
      var tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = t.tag;
      var date = document.createElement('span'); date.className = 'date'; date.textContent = ep.date;
      meta.appendChild(tag); meta.appendChild(date);
      var title = document.createElement('span'); title.className = 'ltitle'; title.textContent = t.title;
      main.appendChild(meta); main.appendChild(title);
      var desc = HB.plain(ep.description);
      if (desc) { var p = document.createElement('p'); p.className = 'ldesc'; p.textContent = desc; main.appendChild(p); }
      var go = document.createElement('span'); go.className = 'lgo'; go.textContent = '\u25B6 Listen';
      row.appendChild(art); row.appendChild(main); row.appendChild(go);
      frag.appendChild(row);
    });
    track.replaceChildren(frag);
    countEl.textContent = '' + Math.min(SHOW, list.length) + ' most recent episodes';
  }

  HB.loadEpisodes(render, render, function () { countEl.textContent = 'Episodes are on Podbean.'; });
})();
