// Helpers shared by the home, episodes, episode and group pages.
// Exposes one global: window.HB
(function () {
  var FEED = 'https://feed.podbean.com/hotbutton/feed.xml';
  var CHANNEL_ART = 'https://pbcdn1.podbean.com/imglogo/image-logo/3841530/HB_SQUARE_1400x1400.png';
  var LABELS = { GOTY: 'Game of the Year', FILM: 'Movie commentary', AWARDS: 'Game Awards', E3: 'E3', GUEST: 'Guest', SPECIAL: 'Special' };

  // "https://hotbutton.podbean.com/e/some-slug/" -> "some-slug"
  function slugOf(link) {
    var m = String(link).match(/\/e\/([^\/?#]+)/);
    return m ? m[1] : '';
  }

  // Splits "Episode 12: Title" into a short tag ("#12"), a long label ("Episode 12") and the title.
  // Anything else is tagged by keyword (GOTY, FILM, AWARDS, E3, GUEST) or SPECIAL.
  function tagFor(full) {
    var m = full.match(/^Episode (\d+):\s*(.*)$/);
    if (m) return { tag: '#' + m[1], label: 'Episode ' + m[1], title: m[2] };
    var tag = 'SPECIAL';
    if (/Game of the Year/.test(full)) tag = 'GOTY';
    else if (/Movie Commentary|The Commentary/.test(full)) tag = 'FILM';
    else if (/Game Awards/.test(full)) tag = 'AWARDS';
    else if (/E3/.test(full)) tag = 'E3';
    else if (/Interview/.test(full)) tag = 'GUEST';
    return { tag: tag, label: LABELS[tag], title: full };
  }

  // Episode description HTML -> one line of plain text
  function plain(html) {
    if (!html) return '';
    var cleaned = String(html).replace(/<(script|style)[\s\S]*?<\/\1>/gi, '').replace(/<\/(p|div|li|h[1-6])>|<br\s*\/?>/gi, ' $&');
    var d = new DOMParser().parseFromString(cleaned, 'text/html');
    return (d.body.textContent || '').replace(/\s+/g, ' ').trim();
  }

  // Podbean RSS text -> episodes, newest first
  function parseFeed(xmlText) {
    var doc = new DOMParser().parseFromString(xmlText, 'text/xml');
    var out = Array.prototype.slice.call(doc.querySelectorAll('item')).map(function (it) {
      var title = (it.querySelector('title') || {}).textContent || '';
      var link = (it.querySelector('link') || {}).textContent || '';
      var d = new Date((it.querySelector('pubDate') || {}).textContent || '');
      if (!title || !link || isNaN(d)) return null;
      var enc = it.querySelector('enclosure');
      var imgEl = it.getElementsByTagName('itunes:image')[0];
      return {
        ts: d.getTime(),
        image: imgEl ? (imgEl.getAttribute('href') || '') : '',
        audio: enc ? (enc.getAttribute('url') || '') : '',
        description: ((it.getElementsByTagName('content:encoded')[0] || it.querySelector('description') || {}).textContent || '').trim(),
        title: title.trim(),
        link: link.trim(),
        date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
      };
    }).filter(Boolean);
    out.sort(function (a, b) { return b.ts - a.ts; });
    return out;
  }

  // 1) Show the saved list (episodes.json) right away: onSaved(list).  If it can't be read: onFail().
  // 2) Then try the live feed (the browser may block it; then the saved list simply stays): onLive(list).
  function loadEpisodes(onSaved, onLive, onFail) {
    return fetch('episodes.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (list) { if (list && list.length) onSaved(list); })
      .catch(onFail)
      .then(function () {
        return fetch(FEED, { cache: 'no-cache' })
          .then(function (r) { return r.ok ? r.text() : Promise.reject(); })
          .then(function (xml) {
            var live = parseFeed(xml);
            if (live.length > 20) onLive(live);
          });
      })
      .catch(function () { });
  }

  // Use the show artwork when an episode image fails to load
  function fallbackArt(img) {
    img.addEventListener('error', function () { if (img.src !== CHANNEL_ART) img.src = CHANNEL_ART; });
  }

  window.HB = { CHANNEL_ART: CHANNEL_ART, FEED: FEED, slugOf: slugOf, tagFor: tagFor, plain: plain, parseFeed: parseFeed, loadEpisodes: loadEpisodes, fallbackArt: fallbackArt };
})();
