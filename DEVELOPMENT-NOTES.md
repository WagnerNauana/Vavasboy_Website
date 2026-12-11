# Vava's Boy — development batch

## Included in this batch
- Set English (`en`) as the initial document language.
- Added EN/PT selector; the selected language is stored in browser localStorage.
- Added English translations for the biography and key navigation, release, press, booking and newsletter interface text.
- Removed the Listen Now preview section, its disabled sample cards, the floating mini-player markup and the unused audio playback controller.
- Removed the Spotify-only embedded album player so the Releases area remains focused on release cards and verified platform links.
- Kept the eight supplied Spotify album references and their requested newest-first order.
- Kept the playlist section absent.

## Validation
- `npm run check` passes.
- `npm test` passes: 18 tests.
- `npm run build` creates `dist/` successfully.

## Not yet verified
- No live Spotify, SoundCloud, YouTube, Dropbox or Netlify production endpoint was tested in this local environment.
- The EN/PT dictionary is a first localization pass; a full visual/content proofread of every page state remains part of final QA.
- Booking and newsletter use Netlify Forms in the current source. Live capture and email notifications still require deployment and verification; newsletter marketing delivery is not configured.
