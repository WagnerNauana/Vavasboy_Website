# Development Batch 07 — SEO, accessibility and performance

## Implemented
- Keyboard skip link and focusable main landmark.
- Named navigation landmark for the horizontal section navigation.
- Explicit `aria-hidden` state management for the photo lightbox.
- `aria-atomic` for live status announcements.
- Hero image preload and `fetchpriority="high"`.
- Google Fonts `display=swap` remains enabled.
- Netlify `_headers` with baseline security headers, copied into `dist/` by the build.
- SEO deployment checklist expanded; canonical URL and sitemap intentionally deferred until the final domain is confirmed.

## Validation
- `npm run check`: passed.
- `npm test`: 30 tests passed, 0 failed.
- Build output includes `_headers`.
- ZIP archive integrity checked separately.

## Not claimed / still pending
- No Lighthouse score or field Core Web Vitals were measured.
- No live screen-reader/device audit was performed.
- Security headers and Netlify Forms must be verified after deployment.
- Canonical URL and sitemap require the confirmed final public domain.
- No GitHub or Netlify deployment was performed in this batch.
