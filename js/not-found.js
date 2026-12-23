// GitHub Pages shows 404.html for any address that does not exist. Old Squarespace addresses are sent to their new homes here.
(function () {
  var path = location.pathname.replace(/\/+$/, '');
  var m;
  var to = null;
  if ((m = path.match(/^\/(?:episodes|podcast)\/([^\/]+)$/))) to = 'episode.html?e=' + encodeURIComponent(m[1]);   // old episode pages
  else if (/^\/archive(\/.*)?$/.test(path)) to = 'episodes.html';
  else if (/^\/collections\/[^\/]+$/.test(path)) to = 'collections.html';
  else if (/^\/multiparters\/[^\/]+$/.test(path)) to = 'multiparters.html';
  else if (/^\/(?:episodes|podcast)(\/.*)?$/.test(path)) to = 'episodes.html';
  else if (/^\/(?:submit|submit-a-topic|topic)(\/.*)?$/.test(path)) to = 'https://forms.gle/N2KYedWy4iYANC5h9';
  if (to) location.replace(/^https?:/.test(to) ? to : '/' + to);
})();
