const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('all internal section links point to an existing unique ID', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, 'HTML contains duplicate IDs');
  const targets = [...html.matchAll(/href="#([^"#]+)"/g)].map(match => match[1]);
  for (const target of targets) assert.ok(ids.includes(target), `Missing section target: ${target}`);
});

test('deferred playlist is not exposed as a broken navigation item', () => {
  assert.doesNotMatch(html, /href="#sec-playlist"/);
  assert.doesNotMatch(html, /id="sec-playlist"/);
});

test('booking contact is configured and unconfirmed agency placeholders are absent', () => {
  assert.match(html, /vavasboy111@gmail\.com/);
  assert.doesNotMatch(html, /NOME DA AGÊNCIA|LINK DO SITE OU CONTATO DA AGÊNCIA|TELEFONE \/ WHATSAPP/);
});

test('local assets referenced by the page exist', () => {
  const scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(match => match[1]);
  const styles = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)].map(match => match[1]);
  for (const file of [...scripts, ...styles].filter(file => !/^https?:/i.test(file))) {
    assert.ok(fs.existsSync(path.join(root, file)), `Missing local asset: ${file}`);
  }
});

test('images have alternative text and external new-tab links are protected', () => {
  const images = [...html.matchAll(/<img\b([^>]*)>/g)].map(match => match[1]);
  for (const image of images) assert.match(image, /\balt=/, 'Image without alt text');
  const links = [...html.matchAll(/<a\b([^>]*)>/g)].map(match => match[1]);
  for (const link of links.filter(value => /target="_blank"/.test(value))) {
    assert.match(link, /rel="[^"]*noopener[^"]*"/, 'Unsafe target=_blank link');
  }
});
