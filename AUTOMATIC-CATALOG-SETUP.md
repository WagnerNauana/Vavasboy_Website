# Automatic music catalogue — setup guide

The website now has a unified catalogue renderer and a Netlify serverless endpoint. The curated catalogue in `data/catalog.json` remains as a fallback and preserves the currently known releases and two video sessions.

## What is already implemented

- One Releases catalogue and one DJ Sets / Live Sessions catalogue.
- SoundCloud public RSS and YouTube server-side connectors, activated by environment variables. The SoundCloud RSS route does not require Artist Pro API credentials.
- Merge of matching releases into one card. ISRC is preferred; title matching is the fallback.
- Platform links are collected on the same release card.
- Newest release is labelled `NEW RELEASE`.
- Netlify cache headers and a daily scheduled refresh plus six-hour cache revalidation when visitors request the catalogue.
- API credentials are read only on the server; they are not placed in HTML or browser JavaScript.

## 1. SoundCloud RSS (already supplied)

The artist's public RSS feed is configured as:

`https://feeds.soundcloud.com/users/soundcloud:users:681775235/sounds.rss`

The feed contains public tracks that SoundCloud includes in RSS. It is one feed for the account, not separate release and DJ-set playlists. The catalogue classifies obvious DJ-set titles (for example, containing “DJ Set”, “Mix”, “Live Session”, “Radio Show” or “B2B”) into the Live Sessions section; other items are treated as releases. Use clear titles when uploading sets. Only public tracks included in the feed can be imported; SoundCloud documents a 500-item feed limit. See the official help page: https://help.soundcloud.com/hc/en-us/articles/115003451347-Adding-tracks-to-your-RSS-feed.

In SoundCloud Content Settings, enable “Include in RSS feed” under Upload Defaults if that option is available. For existing tracks, enable it individually or use the batch editor. If the setting is unavailable in the desktop app, use the website in a browser.

## 2. YouTube channel feed (configured with the supplied Channel ID)

The channel ID is configured as `UCNXRmdlR6Wgqtr7WoaWwHaw`. The server reads the public channel Atom feed at `https://www.youtube.com/feeds/videos.xml?channel_id=UCNXRmdlR6Wgqtr7WoaWwHaw` without an API key. It imports recent public uploads. Titles containing clear DJ-set terms (DJ Set, Mix, Live Session, Radio Show, B2B, etc.) are routed to DJ Sets / Live Sessions; other uploads are routed to Releases for review. This is the simplest free option and does not scrape the `/releases` or `/videos` HTML pages.

Important: the channel feed is a recent-uploads feed, not a complete export of the special `/releases` tab. It cannot reliably know YouTube's internal music-release grouping. For precise categorization, use clear titles or later connect the official YouTube Data API / curated public playlists.

## 3. Optional: Create two public playlists on YouTube

Create these playlists on the Vava's Boy YouTube channel and set each to **Public**:

1. `Vava's Boy — Official Releases`
2. `Vava's Boy — DJ Sets & Live Sessions`

Add the corresponding videos to each playlist. Keep the two categories separate.

## 4. Get the public YouTube playlist feeds (optional alternative)

For each public playlist, copy its playlist ID: it is the value after `list=` in the playlist URL. Build the feed address by replacing `PLAYLIST_ID` below with that exact value:

`https://www.youtube.com/feeds/videos.xml?playlist_id=PLAYLIST_ID`

This is a public Atom feed. The site reads it server-side, so there is no browser CORS issue and no YouTube API key is needed. The feed is suitable for lightweight recent-video updates; for full playlist history and richer metadata, the optional YouTube Data API integration remains available.

## 5. Add environment variables in Netlify

In Netlify: Project → Settings → Environment Variables. Add:

- `SOUNDCLOUD_RSS_URL` (already supplied above)
- `YOUTUBE_CHANNEL_ID=UCNXRmdlR6Wgqtr7WoaWwHaw` (already configured in `.env.example`; no API key needed for the public channel feed)
- `YOUTUBE_RELEASES_RSS_URL` (full feed URL for Official Releases)
- `YOUTUBE_DJSETS_RSS_URL` (full feed URL for DJ Sets & Live Sessions)

Optional alternative if you prefer the official API: set `YOUTUBE_API_KEY`, `YOUTUBE_RELEASES_PLAYLIST_ID`, and `YOUTUBE_DJSETS_PLAYLIST_ID` instead of the two RSS variables. Never put credentials in `index.html`, `script.js`, or a public GitHub repository. Redeploy after adding the variables.

## 4. Add environment variables in Netlify

In Netlify: Project → Settings → Environment Variables. Add the values listed in `.env.example`:

- `SOUNDCLOUD_RSS_URL` (already supplied above)
- `YOUTUBE_CHANNEL_ID=UCNXRmdlR6Wgqtr7WoaWwHaw` (already configured in `.env.example`; no API key needed for the public channel feed)
- `YOUTUBE_API_KEY`
- `YOUTUBE_RELEASES_PLAYLIST_ID`
- `YOUTUBE_DJSETS_PLAYLIST_ID`

Never put credentials in `index.html`, `script.js`, or a public GitHub repository. Redeploy after adding the variables.

## 5. Verify

After deployment, open `/api/catalog` on the website. The JSON should show `sources.soundcloud` and `sources.youtube` as `connected`, and the releases/sessions arrays should contain the expected items. Then check the website cards.

## Important limitations

- Spotify and Beatport are preserved as manually curated links for each known release. Their automatic ingestion is not enabled yet; Spotify API access is subject to current developer restrictions and Beatport API access requires a separate application/approval.
- SoundCloud provides one RSS feed per account, not separate feeds for releases and DJ sets. Classification therefore uses title/description keywords and may need manual correction for unusual titles.
- Cross-platform matching without ISRC uses normalized titles. If different recordings share the same title, add ISRCs to avoid accidental merging.
- The Netlify Cron is scheduled once per day for compatibility with the free Hobby tier. The API cache revalidates every six hours when visitors request the catalogue. A more frequent scheduled refresh can be configured later if the hosting plan supports it.
- The local Live Server preview uses `data/catalog.json`; server integrations work after deployment to Netlify. The YouTube public playlist feed is read without an API key; the official API route is optional.


## 6. Spotify album metadata (automatic via oEmbed)

The eight Spotify album links supplied for Vava's Boy remain in the exact newest-first order (`catalogOrder` 1–8). On each request to `/api/catalog`, the server calls Spotify's public oEmbed endpoint for each album and updates the card title and artwork URL from the returned `title` and `thumbnail_url`. No Spotify Client ID, Client Secret, or Premium account is required for this oEmbed lookup. The original Spotify album URL remains the outbound link.

The website references Spotify's returned artwork URL directly; it does not download or rehost Spotify artwork. The first item in the curated order receives the `NEW RELEASE` badge. If one lookup fails, that album keeps its safe catalogue fallback and the other successful lookups still appear. If all lookups fail, the API reports Spotify as `error` and preserves the official links.

This integration is server-side, so it must be deployed to Netlify (or another host running the `/api/catalog` function) to populate metadata in the live site. Opening `index.html` directly or using a static-only preview cannot call the server function. Live Spotify responses could not be verified in this offline build environment; the automated test uses a mocked oEmbed response to verify URL construction, title/cover mapping, and link preservation.

Reference endpoint: `https://open.spotify.com/oembed?url=<Spotify album URL>`

## 7. Beatport (manual links retained; API pending approval)

The site keeps the official Beatport artist and per-release links already stored in `data/catalog.json`. Automatic Beatport ingestion is not enabled because API access requires a formal application and approval. Do not use undocumented/private endpoints or expose credentials in browser code. Official application guidance: https://support.beatport.com/hc/en-us/articles/56071880268820-How-to-Apply-for-Beatport-API-Access.

## 8. Engineering references used for the next development pass

The implementation is being compared against established open-source patterns, not copied blindly:

- `rbren/rss-parser` (https://github.com/rbren/rss-parser): reference for RSS/Atom parsing in Node.js.
- `DevXor-Team/yt-discord-notifier` (https://github.com/DevXor-Team/yt-discord-notifier): reference for channel upload detection and feed processing.
- `vllnt/convex-music` (https://github.com/vllnt/convex-music): reference for cached multi-provider music catalogues and ISRC-first matching.
- `Wilooper/OpenMusicMetadataResolver-OMMR` (https://github.com/Wilooper/OpenMusicMetadataResolver-OMMR): reference for cross-provider identity resolution and metadata provenance.

Official YouTube documentation remains the authority for API behavior. The channel's `relatedPlaylists.uploads` value is obtained through `channels.list(part=contentDetails)` and its items through `playlistItems.list`. The API connector now supports that official route when `YOUTUBE_API_KEY` is configured. Without the key, the public Atom feed remains a best-effort lightweight option; it is not verified live from this development environment.

The YouTube title classifier now has three outcomes: `session`, `release`, and `unclassified`. Unclassified uploads are intentionally excluded from both automatic sections to avoid turning unrelated channel videos into music releases. They can be curated manually or assigned through dedicated playlists later.

Local checks: `npm test` runs the built-in Node test suite; `npm run check` performs JavaScript syntax checks. These checks do not replace a live Netlify deployment test or a live check against the external feeds.

## Spotify links supplied by the artist (manual order)

Eight Spotify album links were added to `data/catalog.json` in the exact order supplied by the artist, newest first. The known IDs for `Loving U`, `Time Machine`, and `Want You` retain their existing titles and cross-platform SoundCloud/Beatport links. The other five entries are intentionally marked with temporary titles because their actual album names and release dates have not yet been verified. `catalogOrder` preserves the artist-provided sequence and places the first entry at the top with the NEW RELEASE marker. Replace the five temporary titles and dates only after confirming their metadata; do not infer dates from the order alone.
