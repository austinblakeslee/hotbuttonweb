// Shared banner, left menu and footer. Edit the lists below and every page updates.
// Each page needs <body data-page="home|episodes|about|series|multiparters|movies|goty|collections"> (leave it off for no highlighted link)
// and <script src="js/layout.js"></script> right after <body>. The footer is added at the end of the page automatically.
(function () {
  var SITE_NAME = 'Hot Button';
  var LOGO = 'logo.png';
  var TOPIC_FORM = 'https://forms.gle/N2KYedWy4iYANC5h9';
  var TOPIC_LABEL = 'Suggest a topic';

  var NAV = [
    { id: 'home', label: 'Home', href: 'index.html' },
    { id: 'episodes', label: 'Episodes', href: 'episodes.html' },
    { id: 'about', label: 'About', href: 'about.html' }
  ];
  var COLLECTIONS = [
    { id: 'series', label: 'Series', href: 'series.html' },
    { id: 'multiparters', label: 'Multiparters', href: 'multiparters.html' },
    { id: 'movies', label: 'Movie Commentaries', href: 'movies.html' },
    { id: 'goty', label: 'Game of the Year', href: 'goty.html' }
  ];
  var LISTEN = [
    { name: 'Apple Podcasts', href: 'https://podcasts.apple.com/us/podcast/hot-button/id1442963939' },
    { name: 'Spotify', href: 'https://open.spotify.com/show/4jkujORG04LBpAP2Fp2qnE' },
    { name: 'YouTube', href: 'https://www.youtube.com/channel/UCA81VoFvgVcnvHvsCK2SN3Q' },
    { name: 'Podbean', href: 'https://hotbutton.podbean.com' },
    { name: 'RSS', href: 'https://feed.podbean.com/hotbutton/feed.xml' }
  ];
  var FOLLOW = [
    { name: 'Twitter', href: 'https://x.com/HotButtonCast' },
    { name: 'Facebook', href: 'https://www.facebook.com/hotbuttoncast' },
    { name: 'Instagram', href: 'https://www.instagram.com/hotbuttoncast' }
  ];

  var page = document.body.getAttribute('data-page') || '';
  document.body.classList.add('has-side');

  function link(n) {
    return n.id === page ? '<a class="current" aria-current="page">' + n.label + '</a>' : '<a href="' + n.href + '">' + n.label + '</a>';
  }
  function externalLinks(list) {
    return list.map(function (x) { return '<a href="' + x.href + '" target="_blank" rel="noopener">' + x.name + '</a>'; }).join('');
  }
  function box(title, links) {
    return '<nav class="side-box"><h3>' + title + '</h3><div class="side-links">' + links + '</div></nav>';
  }

  var header = '<header class="nav" id="menu"><div class="wrap">' +
    '<a class="brand" href="index.html"><img src="' + LOGO + '" alt="' + SITE_NAME + ' logo"><span>' + SITE_NAME + '</span></a>' +
    '<button type="button" class="btn btn-sm menu-btn" aria-expanded="false" aria-controls="site-menu">Menu</button>' +
    '</div></header>';

  var side = '<aside class="side" id="site-menu" aria-label="Site menu"><div class="side-in">' +
    box('Navigation', NAV.map(link).join('')) +
    box('Collections', COLLECTIONS.map(link).join('')) +
    box('Listen &amp; Subscribe', externalLinks(LISTEN)) +
    box('Follow', externalLinks(FOLLOW)) +
    '<div class="side-box side-topic"><h3>' + TOPIC_LABEL + '</h3><div class="side-topic-in"><p>Know a video game story that deserves an episode?</p>' +
    '<a class="btn btn-sm" href="' + TOPIC_FORM + '" target="_blank" rel="noopener">' + TOPIC_LABEL + '</a></div></div>' +
    '</div></aside>';

  var footer = '<div class="stripe" aria-hidden="true"></div>' +
    '<footer><div class="wrap"><div class="foot-bottom">' +
    '<div class="copy">&copy; ' + new Date().getFullYear() + ' ' + SITE_NAME + '.<br>All rights reserved.</div>' +
    '<a class="foot-logo" href="#menu" aria-label="' + SITE_NAME + ' home"><img src="' + LOGO + '" alt="' + SITE_NAME + ' logo"></a>' +
    '</div></div></footer>';

  // The banner and menu go in right where this script tag sits, so they never flash in late.
  document.currentScript.insertAdjacentHTML('beforebegin', header + side);

  // On phones the menu is hidden until the Menu button in the banner is tapped.
  var menuBtn = document.querySelector('.menu-btn');
  menuBtn.addEventListener('click', function () {
    var open = document.body.classList.toggle('menu-open');
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.textContent = open ? 'Close' : 'Menu';
  });
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelector('main').insertAdjacentHTML('afterend', footer);
  });
})();
