const test = require('node:test');
const assert = require('node:assert/strict');
const { classifyYouTubeTitle, normalizeTitle, mergeReleases } = require('../api/catalog');

test('classifies DJ sets separately from music releases', () => {
  assert.equal(classifyYouTubeTitle('Afro House DJ Set — Vava\'s Boy'), 'session');
  assert.equal(classifyYouTubeTitle('Vava\'s Boy - Time Machine (Official Audio)'), 'release');
});

test('does not assume every channel upload is a music release', () => {
  assert.equal(classifyYouTubeTitle('Behind the scenes in India'), 'unclassified');
});

test('normalizes common release suffixes for matching', () => {
  assert.equal(normalizeTitle('Vava\'s Boy - Time Machine (Original Mix)', "Vava's Boy"), 'time machine');
  assert.equal(normalizeTitle('Time Machine Official Audio', "Vava's Boy"), 'time machine');
});

test('merges matching platform entries into one release card', () => {
  const merged = mergeReleases([
    { id: 'sc-1', title: 'Time Machine (Original Mix)', artist: "Vava's Boy", releaseDate: '2025-01-01', links: { soundcloud: 'https://soundcloud.com/example' } },
    { id: 'yt-1', title: 'Time Machine Official Audio', artist: "Vava's Boy", releaseDate: '2025-01-02', links: { youtube: 'https://youtu.be/example' } }
  ]);
  assert.equal(merged.length, 1);
  assert.ok(merged[0].links.soundcloud);
  assert.ok(merged[0].links.youtube);
});

test('keeps the eight user-supplied Spotify albums in the requested newest-first order', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const catalogue = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'catalog.json'), 'utf8'));
  const ids = catalogue.releases.filter(item => item.catalogOrder).sort((a, b) => a.catalogOrder - b.catalogOrder).map(item => item.links.spotify.split('/album/')[1]);
  assert.deepEqual(ids, [
    '3uLl3cc1KETKReNbji2HpC',
    '7Kn0huqhuqY1ID1sOTsOlk',
    '2aAkEVThXJGq0U91VA3KNd',
    '2yBlG9GJLPesmX1Z3MzzBQ',
    '7FgrdeXOYnd5QispGYuhEm',
    '2H8rVTa7dHNmzDlxu35FjJ',
    '6kBGCouAlEfCTg95p855A5',
    '6pVThXDWdmD1HchgEoDCMH'
  ]);
});

test('resolves Spotify album titles and artwork through the public oEmbed endpoint', async () => {
  const { spotifyAlbumMetadata } = require('../api/catalog');
  const releases = [{
    id: 'spotify-test', title: 'Pending Spotify metadata', artist: "Vava's Boy",
    links: { spotify: 'https://open.spotify.com/album/3uLl3cc1KETKReNbji2HpC?si=test' }
  }];
  let requestedUrl = '';
  const status = await spotifyAlbumMetadata(releases, async (url) => {
    requestedUrl = url;
    return {
      ok: true,
      json: async () => ({ title: 'Example Album', thumbnail_url: 'https://i.scdn.co/image/example' })
    };
  });
  assert.equal(status, 'connected');
  assert.match(requestedUrl, /^https:\/\/open\.spotify\.com\/oembed\?url=/);
  assert.equal(releases[0].title, 'Example Album');
  assert.equal(releases[0].cover, 'https://i.scdn.co/image/example');
  assert.equal(releases[0].links.spotify, 'https://open.spotify.com/album/3uLl3cc1KETKReNbji2HpC?si=test');
});

test('external catalogue requests receive an abort signal to prevent hanging functions', async () => {
  const { fetchWithTimeout } = require('../api/catalog');
  const originalFetch = global.fetch;
  let receivedSignal = null;
  global.fetch = async (_url, options) => {
    receivedSignal = options.signal;
    return { ok: true, status: 200 };
  };
  try {
    const response = await fetchWithTimeout('https://example.com/feed');
    assert.equal(response.ok, true);
    assert.ok(receivedSignal instanceof AbortSignal);
  } finally {
    global.fetch = originalFetch;
  }
});
