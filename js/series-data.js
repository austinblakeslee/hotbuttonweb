// Edit this file to change the Series, Multiparters, Movie Commentaries and Game of the Year pages.
// "eps" lists episode numbers (like 17) or words from an episode title (like "The King of Kong").
// Parts show oldest first. Keep the commas and quotes exactly as they are.
window.SERIES_DATA = {
  "multiparters": [
    {
      "name": "Formation of the ESRB",
      "eps": [17, 18, 19]
    },
    {
      "name": "Brown v. Entertainment Merchants Association",
      "eps": [20, 21]
    },
    {
      "name": "The Origin of Halo",
      "eps": [23, 24]
    },
    {
      "name": "History of Sega Consoles",
      "eps": [27, 28]
    },
    {
      "name": "Destiny",
      "eps": [32, 33]
    },
    {
      "name": "Super Mario Bros. Movie",
      "eps": [35, 36, "Movie Commentary: Super Mario"]
    },
    {
      "name": "Development of the PlayStation",
      "eps": [38, 39]
    },
    {
      "name": "Gearbox & Randy Pitchford",
      "eps": [41, 42]
    },
    {
      "name": "History of Tetris",
      "eps": [54, 55, 57, 58]
    },
    {
      "name": "History of Valve",
      "eps": [61, 63, 112, 113]
    },
    {
      "name": "StarCraft Match Fixing",
      "eps": [67, 68]
    },
    {
      "name": "History of Night Trap",
      "eps": [81, 82]
    },
    {
      "name": "Billy Mitchell & Twin Galaxies",
      "eps": [83, 84, "The King of Kong"]
    },
    {
      "name": "Super Columbine Massacre RPG!",
      "eps": [14, 15]
    },
    {
      "name": "Video Game Contests",
      "eps": [3, 4, 5]
    },
    {
      "name": "I Have No Mouth, and I Must Scream",
      "eps": [90, 91]
    },
    {
      "name": "History of GoldenEye 007",
      "eps": [97, 98, 99, "Alyse Knorr"]
    },
    {
      "name": "Street Fighter: The Movie",
      "eps": [101, 102, "Street Fighter: The Movie: The Commentary"]
    }
  ],
  "series": [
    {
      "name": "Console Launches",
      "blurb": "History of the hardware that plays our games.",
      "eps": [6, 11, 12, 27, 28, 38, 39, 69, 71, 77, 89, 100, 111]
    },
    {
      "name": "Government",
      "blurb": "The government vs. video games.",
      "eps": [17, 18, 19, 20, 21, 37]
    },
    {
      "name": "Halloween",
      "blurb": "Spooky Stories from the world of games.",
      "eps": [43, 44, 46, 47, 73, 75, 76, 120]
    },
    {
      "name": "Microtransactions",
      "blurb": "Smaller bitesized stories.",
      "eps": [40, 52, 66, 79, 94, 114]
    }
  ],
  "movies": [
    { "name": "All movie commentaries", "blurb": "Every Hot Button Movie Commentary.", "eps": ["Movie Commentary", "The Commentary"] }
  ],
  "goty": [
    { "name": "2025", "eps": ["2025 Game of the Year"] },
    { "name": "2024", "eps": ["2024 Game of the Year"] },
    { "name": "2023", "eps": ["2023 Game of the Year"] },
    { "name": "2022", "eps": ["2022 Game of the Year"] },
    { "name": "2021", "eps": ["2021 Game of the Year"] }
  ]
};

// ---- Helpers (no need to edit below this line) ----
window.SERIES_DATA.slug = function (kind, name) {
  return kind + '-' + String(name).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
};
window.SERIES_DATA.has = function (group, title) {
  var m = String(title).match(/^Episode (\d+):/), num = m ? +m[1] : null;
  return group.eps.some(function (r) { return typeof r === 'number' ? r === num : String(title).indexOf(r) !== -1; });
};
// What each page is called and what its episode-page button says
window.SERIES_DATA.meta = {
  series: { page: 'series.html', tag: ' EPISODES', btn: 'Series: ' },
  multiparters: { page: 'multiparters.html', tag: ' PARTS', btn: 'Multiparter: ' },
  movies: { page: 'movies.html', tag: ' EPISODES', btn: 'Movie commentaries' },
  goty: { page: 'goty.html', tag: ' EPISODES', btn: 'Game of the Year: ' }
};
// Which series and collections an episode title belongs to: [{kind, name, id}]
window.SERIES_DATA.groupsFor = function (title) {
  var d = window.SERIES_DATA, out = [];
  ['series', 'multiparters', 'movies', 'goty'].forEach(function (k) {
    (d[k] || []).forEach(function (g) {
      if (d.has(g, title)) out.push({ kind: k, name: g.name, id: d.slug(k, g.name) });
    });
  });
  return out;
};
