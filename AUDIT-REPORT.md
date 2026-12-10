# Vava's Boy website — pre-publication audit

Audit performed against the project archive `vavas-boy-site-animations.zip` and updated in this build.

## Checks completed

- JavaScript syntax checks: passed (`node --check api/catalog.js`, `node --check script.js`).
- Automated tests: passed (6 catalogue/API unit tests plus 5 static-site checks).
- CSS syntax: parsed successfully with PostCSS.
- JSON syntax: `data/catalog.json` and `presskit-links.json` parsed successfully.
- HTML structure checks: no duplicate IDs, no missing in-page anchor targets, all images have `alt`, and all `_blank` links include `noopener`.
- Local stylesheet and script references: files exist.
- Spotify album order: all eight supplied album IDs remain newest-first in `data/catalog.json`.
- Press Kit links: centralized in `presskit-config.js`; missing optional files remain blank and are hidden.
- Playlist: removed from page navigation and content until the artist creates one.
- Booking: direct email remains configured; unconfirmed agency and phone placeholders removed.
- Audio preview controls: disabled until authorized MP3 previews are supplied.
- Unused duplicate media configuration/rendering files removed; `presskit-config.js` is the single source of truth.
- Catalogue-generated platform links now enforce HTTPS and known platform hosts; feed video IDs are validated before embedding.
- Unconfirmed personal name reference removed from public-facing biography/tagline/footer.

## Not verified live

This environment has no outbound DNS/network access. Therefore the following were **not** tested against the live providers:

- Dropbox image delivery and public sharing permissions.
- Spotify oEmbed responses, album titles and artwork.
- SoundCloud RSS availability/content.
- YouTube channel feed availability and classification against current uploads.
- External Spotify, YouTube, SoundCloud and Beatport embeds/links.
- Actual rendering in external social link previews.

## Required before public launch

1. Deploy to Vercel and set `SOUNDCLOUD_RSS_URL` and `YOUTUBE_CHANNEL_ID` in Vercel project environment variables (the values in `.env.example` are examples only; they are not deployed automatically).
2. Verify Dropbox links are publicly viewable and test each image on the deployed domain. For reliability/performance, consider moving authorized image assets into the site's own `assets/images/` folder.
3. Verify Spotify oEmbed returns the correct titles/covers for all eight album URLs. If a response is unavailable, the site retains the Spotify link and neutral fallback title.
4. Add authorized MP3 previews before enabling the Listen Now controls.
5. Write and publish a real privacy policy and determine whether any non-essential cookies/analytics are used. Legal links are not presented as completed policies in this build.
6. Confirm the final domain before adding canonical URL, `og:url`, and final sitemap host.
7. Run a browser-based visual and responsive check on the deployed version (desktop, tablet and mobile), including keyboard/lightbox and reduced-motion behavior.
8. Configure an email delivery provider/server endpoint if booking and newsletter requests should be sent/stored automatically. Current forms open the visitor's email application and do not submit to a server.

## Known product limitations

- Spotify metadata integration is implemented server-side through the public oEmbed endpoint, but live provider responses were not reachable during this audit.
- SoundCloud and YouTube automatic catalog ingestion require Vercel environment variables and a deployed serverless function.
- Beatport remains a direct profile/release link integration; no Beatport API access is configured.
- No playlist section is shown until a real playlist link exists.
