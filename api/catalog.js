const seed = require('../data/catalog.json');

const json = (res, status, body) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=21600, stale-while-revalidate=3600');
  res.end(JSON.stringify(body));
};

const FETCH_TIMEOUT_MS = 10000;

function fetchWithTimeout(url, options = {}, timeoutMs = FETCH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error('Request timed out')), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal })
    .finally(() => clearTimeout(timer));
}

async function getJSON(url, options = {}) {
  const response = await fetchWithTimeout(url, { ...options, headers: { Accept: 'application/json', ...(options.headers || {}) } });
  if (!response.ok) throw new Error(`HTTP ${response.status} from ${new URL(url).hostname}`);
  return response.json();
}

function decodeXml(value = '') {
  return String(value)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .trim();
}

function xmlTag(block, tag) {
  const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = block.match(new RegExp(`<${escaped}\\b[^>]*>([\\s\\S]*?)<\\/${escaped}>`, 'i'));
  return match ? decodeXml(match[1]) : '';
}

function xmlAttribute(block, tag, attribute) {
  const escapedTag = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escapedAttribute = attribute.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tagMatch = block.match(new RegExp(`<${escapedTag}\\b([^>]*)\\/?\\s*>`, 'i'));
  if (!tagMatch) return '';
  const attrMatch = tagMatch[1].match(new RegExp(`${escapedAttribute}=["']([^"']+)["']`, 'i'));
  return attrMatch ? decodeXml(attrMatch[1]) : '';
}

async function soundCloudRSS(feedUrl) {
  if (!feedUrl) return [];
  const response = await fetchWithTimeout(feedUrl, { headers: { Accept: 'application/rss+xml, application/xml, text/xml' } });
  if (!response.ok) throw new Error(`RSS returned HTTP ${response.status}`);
  const xml = await response.text();
  const itemBlocks = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  return itemBlocks.map((block, index) => {
    const title = xmlTag(block, 'title') || 'Untitled';
    const rawUrl = xmlTag(block, 'link') || xmlTag(block, 'guid');
    let url = '';
    try { const parsed = new URL(rawUrl); if (parsed.protocol === 'https:' && ['soundcloud.com', 'www.soundcloud.com', 'on.soundcloud.com'].includes(parsed.hostname)) url = parsed.href; } catch (_) {}
    const publishedAt = xmlTag(block, 'pubDate') || '';
    const artwork = xmlAttribute(block, 'itunes:image', 'href') ||
      xmlAttribute(block, 'media:thumbnail', 'url') ||
      xmlAttribute(block, 'image', 'href');
    const description = xmlTag(block, 'description');
    const isSet = /\b(dj\s*set|dj\s*mix|live\s*session|radio\s*show|podcast|b2b|full\s*set|live\s*mix)\b/i.test(`${title} ${description}`);
    return {
      id: `sc-rss-${index}-${url}`,
      title,
      artist: "Vava's Boy",
      releaseType: isSet ? 'DJ Set' : 'Single / Remix',
      releaseDate: publishedAt,
      publishedAt,
      cover: artwork,
      url,
      platform: 'SoundCloud',
      links: { soundcloud: url }
    };
  }).filter(item => item.url);
}

function classifyYouTubeTitle(title = '') {
  const value = String(title).toLowerCase();
  const session = /\b(dj\s*set|dj\s*mix|live\s*session|radio\s*show|podcast|b2b|full\s*set|live\s*mix|performance|boiler\s*room|guest\s*mix)\b/i;
  const release = /\b(official\s*audio|official\s*video|music\s*video|visuali[sz]er|lyrics?|original\s*mix|extended\s*mix|radio\s*edit|remix|out\s*now|premiere|track\s*preview)\b/i;
  if (session.test(value)) return 'session';
  if (release.test(value)) return 'release';
  return 'unclassified';
}

async function youtubeChannelRSS(channelId) {
  if (!channelId) return [];
  const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
  const response = await fetchWithTimeout(feedUrl, { headers: { Accept: 'application/atom+xml, application/xml, text/xml' } });
  if (!response.ok) throw new Error(`YouTube channel feed returned HTTP ${response.status}`);
  const xml = await response.text();
  const entryBlocks = xml.match(/<entry\b[\s\S]*?<\/entry>/gi) || [];
  return entryBlocks.map((block, index) => {
    const title = xmlTag(block, 'title') || 'Untitled';
    const rawVideoId = xmlTag(block, 'yt:videoId') || xmlTag(block, 'videoId');
    const videoId = /^[A-Za-z0-9_-]{6,20}$/.test(rawVideoId) ? rawVideoId : '';
    const publishedAt = xmlTag(block, 'published') || xmlTag(block, 'updated') || '';
    const link = xmlAttribute(block, 'link', 'href');
    const thumbnail = xmlAttribute(block, 'media:thumbnail', 'url');
    const url = videoId ? `https://youtu.be/${videoId}` : link;
    if (!url) return null;
    const contentType = classifyYouTubeTitle(title);
    // Do not pollute Releases with unrelated uploads. Ambiguous videos can be added
    // through a curated playlist or explicitly reviewed in the catalogue JSON.
    if (contentType === 'unclassified') return null;
    return {
      id: `yt-${videoId || index}`, title, artist: "Vava's Boy",
      releaseType: contentType === 'release' ? 'YouTube Music Video' : undefined,
      publishedAt, releaseDate: publishedAt, cover: thumbnail,
      videoId: videoId || '', url, platform: 'YouTube',
      contentType, links: { youtube: url }
    };
  }).filter(Boolean);
}

async function youtubePlaylistRSS(feedUrl, contentType) {
  if (!feedUrl) return [];
  const response = await fetchWithTimeout(feedUrl, { headers: { Accept: 'application/atom+xml, application/xml, text/xml' } });
  if (!response.ok) throw new Error(`YouTube RSS returned HTTP ${response.status}`);
  const xml = await response.text();
  const entryBlocks = xml.match(/<entry\b[\s\S]*?<\/entry>/gi) || [];
  return entryBlocks.map((block, index) => {
    const title = xmlTag(block, 'title') || 'Untitled';
    const rawVideoId = xmlTag(block, 'yt:videoId') || xmlTag(block, 'videoId');
    const videoId = /^[A-Za-z0-9_-]{6,20}$/.test(rawVideoId) ? rawVideoId : '';
    const publishedAt = xmlTag(block, 'published') || xmlTag(block, 'updated') || '';
    const link = xmlAttribute(block, 'link', 'href');
    const thumbnail = xmlAttribute(block, 'media:thumbnail', 'url');
    const url = videoId ? `https://youtu.be/${videoId}` : link;
    if (!url) return null;
    return {
      id: `yt-${videoId || index}`,
      title,
      artist: "Vava's Boy",
      releaseType: contentType === 'release' ? 'Single / Music Video' : undefined,
      publishedAt,
      releaseDate: publishedAt,
      cover: thumbnail,
      videoId: videoId || '',
      url,
      platform: 'YouTube',
      links: { youtube: url }
    };
  }).filter(Boolean);
}

async function youtubeChannelUploads(channelId, apiKey) {
  if (!channelId || !apiKey) return { releases: [], sessions: [] };
  const channelParams = new URLSearchParams({ part: 'contentDetails', id: channelId, key: apiKey });
  const channelData = await getJSON(`https://youtube.googleapis.com/youtube/v3/channels?${channelParams}`);
  const uploadsId = channelData.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsId) throw new Error('YouTube did not return the channel uploads playlist');

  const items = [];
  let pageToken = '';
  for (let page = 0; page < 10; page += 1) {
    const params = new URLSearchParams({ part: 'snippet,contentDetails', playlistId: uploadsId, maxResults: '50', key: apiKey });
    if (pageToken) params.set('pageToken', pageToken);
    const data = await getJSON(`https://youtube.googleapis.com/youtube/v3/playlistItems?${params}`);
    for (const entry of data.items || []) {
      const snippet = entry.snippet || {};
      const videoId = snippet.resourceId?.videoId;
      if (!videoId) continue;
      const title = snippet.title || 'Untitled';
      const contentType = classifyYouTubeTitle(title);
      if (contentType === 'unclassified') continue;
      const url = `https://youtu.be/${videoId}`;
      const item = {
        id: `yt-${videoId}`, title, artist: snippet.videoOwnerChannelTitle || "Vava's Boy",
        releaseType: contentType === 'release' ? 'YouTube Music Video' : undefined,
        publishedAt: snippet.publishedAt || '', releaseDate: snippet.publishedAt || '',
        cover: snippet.thumbnails?.maxres?.url || snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || '',
        videoId, url, platform: 'YouTube', contentType, links: { youtube: url }
      };
      items.push(item);
    }
    pageToken = data.nextPageToken || '';
    if (!pageToken) break;
  }
  return {
    releases: items.filter(item => item.contentType === 'release'),
    sessions: items.filter(item => item.contentType === 'session')
  };
}

async function youtubePlaylist(playlistId, apiKey) {
  if (!playlistId || !apiKey) return [];
  const items = [];
  let pageToken = '';
  for (let page = 0; page < 4; page += 1) {
    const params = new URLSearchParams({ part: 'snippet,contentDetails', playlistId, maxResults: '50', key: apiKey });
    if (pageToken) params.set('pageToken', pageToken);
    const data = await getJSON(`https://youtube.googleapis.com/youtube/v3/playlistItems?${params}`);
    for (const entry of data.items || []) {
      const snippet = entry.snippet || {};
      const videoId = snippet.resourceId?.videoId;
      if (!videoId) continue;
      items.push({
        id: `yt-${videoId}`, title: snippet.title || 'Untitled', artist: snippet.videoOwnerChannelTitle || "Vava's Boy",
        publishedAt: snippet.publishedAt || '', releaseDate: snippet.publishedAt || '',
        cover: snippet.thumbnails?.maxres?.url || snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || '',
        videoId, url: `https://youtu.be/${videoId}`, platform: 'YouTube', links: { youtube: `https://youtu.be/${videoId}` }
      });
    }
    pageToken = data.nextPageToken || '';
    if (!pageToken) break;
  }
  return items;
}

// Spotify oEmbed is a public metadata endpoint: it resolves album titles and
// artwork without requiring a Spotify API client secret. Keep the original
// Spotify URL as the canonical outbound link; never download/rehost artwork.
async function spotifyAlbumMetadata(releases, fetcher = fetch) {
  const spotifyItems = releases.filter(item => {
    const link = item.links?.spotify || '';
    return /^https?:\/\/(open\.)?spotify\.com\/album\/[A-Za-z0-9]+(?:[/?#]|$)/i.test(link);
  });
  const outcomes = await Promise.all(spotifyItems.map(async item => {
    try {
      const spotifyUrl = item.links.spotify.split('?')[0];
      const endpoint = `https://open.spotify.com/oembed?url=${encodeURIComponent(spotifyUrl)}`;
      const response = await fetcher(endpoint, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const title = typeof data.title === 'string' ? data.title.trim() : '';
      const thumbnail = typeof data.thumbnail_url === 'string' ? data.thumbnail_url : '';
      if (!title && !thumbnail) throw new Error('Spotify não devolveu título nem capa');
      if (title) item.title = title;
      if (/^https:\/\//i.test(thumbnail)) item.cover = thumbnail;
      item.metadataSource = 'Spotify oEmbed';
      return 'ok';
    } catch (error) {
      return 'error';
    }
  }));
  if (!spotifyItems.length) return 'not_configured';
  const successCount = outcomes.filter(status => status === 'ok').length;
  if (successCount === spotifyItems.length) return 'connected';
  return successCount ? 'partial' : 'error';
}

function normalizeTitle(value, artist) {
  let title = String(value || '').toLowerCase();
  const artistName = String(artist || '').toLowerCase().trim();
  if (artistName && title.startsWith(artistName)) title = title.slice(artistName.length);
  return title
    .replace(/\b(official audio|official video|visualizer|lyrics?|original mix)\b/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}

function mergeReleases(items) {
  const groups = new Map();
  for (const item of items) {
    const key = item.isrc ? `isrc:${item.isrc.toUpperCase()}` : `title:${normalizeTitle(item.title, item.artist)}`;
    if (!key || key === 'title:') continue;
    const current = groups.get(key);
    if (!current) {
      groups.set(key, { ...item, links: { ...(item.links || {}) } });
      continue;
    }
    current.links = { ...current.links, ...(item.links || {}) };
    if ((!current.cover || current.cover.includes('soundcloud')) && item.cover) current.cover = item.cover;
    if (!current.isrc && item.isrc) current.isrc = item.isrc;
    if (new Date(item.releaseDate || item.publishedAt || 0) > new Date(current.releaseDate || current.publishedAt || 0)) {
      current.releaseDate = item.releaseDate || item.publishedAt;
    }
  }
  return [...groups.values()].sort((a, b) => {
    if (a.catalogOrder && b.catalogOrder) return a.catalogOrder - b.catalogOrder;
    if (a.catalogOrder) return -1;
    if (b.catalogOrder) return 1;
    return new Date(b.releaseDate || b.publishedAt || 0) - new Date(a.releaseDate || a.publishedAt || 0);
  });
}

async function catalogHandler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });

  const releases = seed.releases.map(item => ({ ...item, links: { ...(item.links || {}) } }));
  const sessions = seed.sessions.map(item => ({ ...item }));
  const sourceStatus = { soundcloud: 'not_configured', youtube: 'not_configured', spotify: 'not_configured', beatport: 'manual_links' };
  const errors = [];

  try {
    sourceStatus.spotify = await spotifyAlbumMetadata(releases);
    if (sourceStatus.spotify === 'error') errors.push('Spotify oEmbed: não foi possível obter metadados dos álbuns; os links oficiais continuam disponíveis.');
    else if (sourceStatus.spotify === 'partial') errors.push('Spotify oEmbed: alguns álbuns não devolveram metadados; os restantes foram atualizados.');
  } catch (error) { sourceStatus.spotify = 'error'; errors.push(`Spotify oEmbed: ${error.message}`); }

  try {
    const feedUrl = process.env.SOUNDCLOUD_RSS_URL;
    if (feedUrl) {
      const soundCloudItems = await soundCloudRSS(feedUrl);
      for (const item of soundCloudItems) {
        if (item.releaseType === 'DJ Set') sessions.push(item);
        else releases.push(item);
      }
      sourceStatus.soundcloud = 'connected';
    }
  } catch (error) { sourceStatus.soundcloud = 'error'; errors.push(`SoundCloud RSS: ${error.message}`); }

  try {
    const releasesFeed = process.env.YOUTUBE_RELEASES_RSS_URL;
    const sessionsFeed = process.env.YOUTUBE_DJSETS_RSS_URL;
    const channelId = process.env.YOUTUBE_CHANNEL_ID;
    if (!releasesFeed && !sessionsFeed && !process.env.YOUTUBE_API_KEY && channelId) {
      const channelItems = await youtubeChannelRSS(channelId);
      for (const item of channelItems) {
        if (item.contentType === 'session') sessions.push(item);
        else releases.push(item);
      }
      sourceStatus.youtube = 'connected';
    } else if (releasesFeed || sessionsFeed) {
      const [ytReleases, ytSessions] = await Promise.all([
        youtubePlaylistRSS(releasesFeed, 'release'),
        youtubePlaylistRSS(sessionsFeed, 'session')
      ]);
      releases.push(...ytReleases);
      sessions.push(...ytSessions);
      sourceStatus.youtube = releasesFeed && sessionsFeed ? 'connected' : 'partial';
    } else {
      const key = process.env.YOUTUBE_API_KEY;
      if (key) {
        const hasCuratedPlaylists = process.env.YOUTUBE_RELEASES_PLAYLIST_ID || process.env.YOUTUBE_DJSETS_PLAYLIST_ID;
        if (hasCuratedPlaylists) {
          const [ytReleases, ytSessions] = await Promise.all([
            youtubePlaylist(process.env.YOUTUBE_RELEASES_PLAYLIST_ID, key),
            youtubePlaylist(process.env.YOUTUBE_DJSETS_PLAYLIST_ID, key)
          ]);
          releases.push(...ytReleases);
          sessions.push(...ytSessions);
          sourceStatus.youtube = process.env.YOUTUBE_RELEASES_PLAYLIST_ID && process.env.YOUTUBE_DJSETS_PLAYLIST_ID ? 'connected' : 'partial';
        } else {
          const channelItems = await youtubeChannelUploads(channelId, key);
          releases.push(...channelItems.releases);
          sessions.push(...channelItems.sessions);
          sourceStatus.youtube = 'connected';
        }
      }
    }
  } catch (error) { sourceStatus.youtube = 'error'; errors.push(`YouTube: ${error.message}`); }


  const uniqueSessions = [...new Map(sessions.map(item => [item.videoId || item.url || item.id, item])).values()]
    .sort((a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0));
  const result = {
    updatedAt: new Date().toISOString(),
    sources: sourceStatus,
    errors,
    releases: mergeReleases(releases),
    sessions: uniqueSessions
  };
  return json(res, 200, result);
};


module.exports = catalogHandler;
module.exports.classifyYouTubeTitle = classifyYouTubeTitle;
module.exports.normalizeTitle = normalizeTitle;
module.exports.mergeReleases = mergeReleases;
module.exports.spotifyAlbumMetadata = spotifyAlbumMetadata;
module.exports.fetchWithTimeout = fetchWithTimeout;
