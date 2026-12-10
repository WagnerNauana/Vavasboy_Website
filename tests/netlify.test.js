const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { handler } = require('../netlify/functions/catalog.cjs');
const root = path.join(__dirname, '..');

test('Netlify build publishes the static site and excludes server source', () => {
  const dist = path.join(root, 'dist');
  assert.ok(fs.existsSync(path.join(dist, 'index.html')));
  assert.ok(fs.existsSync(path.join(dist, 'styles.css')));
  assert.ok(fs.existsSync(path.join(dist, 'script.js')));
  assert.ok(fs.existsSync(path.join(dist, 'data', 'catalog.json')));
  assert.ok(fs.existsSync(path.join(dist, 'assets', 'favicon.svg')));
  assert.equal(fs.existsSync(path.join(dist, 'api')), false);
  assert.equal(fs.existsSync(path.join(dist, 'netlify')), false);
});

test('Netlify catalogue function adapts the existing API and returns JSON', async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => ({ ok: false, status: 503 });
  try {
    const result = await handler({ httpMethod: 'GET', headers: { accept: 'application/json' } });
    assert.equal(result.statusCode, 200);
    assert.match(result.headers['Content-Type'], /application\/json/);
    const body = JSON.parse(result.body);
    assert.ok(Array.isArray(body.releases));
    assert.ok(Array.isArray(body.sessions));
    assert.equal(body.releases.length, 8);
    assert.equal(body.sources.spotify, 'error');
  } finally {
    global.fetch = originalFetch;
  }
});

test('Netlify catalogue function rejects non-GET requests', async () => {
  const result = await handler({ httpMethod: 'POST' });
  assert.equal(result.statusCode, 405);
  assert.equal(JSON.parse(result.body).error, 'Method not allowed');
});

test('Netlify configuration routes the catalogue API and schedules its refresh', () => {
  const config = fs.readFileSync(path.join(root, 'netlify.toml'), 'utf8');
  assert.match(config, /from\s*=\s*"\/api\/catalog"/);
  assert.match(config, /to\s*=\s*"\/.netlify\/functions\/catalog"/);
  assert.match(config, /schedule\s*=\s*"0 3 \* \* \*"/);
});
