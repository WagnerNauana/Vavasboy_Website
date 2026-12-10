// Daily cache warm-up. The catalogue endpoint still resolves its sources on demand;
// this scheduled call keeps the published endpoint warm without storing user data.
export default async function handler() {
  const siteUrl = process.env.URL || process.env.DEPLOY_PRIME_URL;
  if (!siteUrl) {
    console.warn('Netlify site URL is unavailable; skipped catalogue warm-up.');
    return;
  }

  const response = await fetch(new URL('/api/catalog', siteUrl), {
    headers: { Accept: 'application/json' }
  });
  if (!response.ok) throw new Error(`Catalogue warm-up failed with HTTP ${response.status}`);
  const result = await response.json();
  console.log('Catalogue warm-up completed:', {
    releases: result.releases?.length || 0,
    sessions: result.sessions?.length || 0,
    sources: result.sources || {}
  });
}

