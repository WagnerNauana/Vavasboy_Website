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

test('English is the default language and EN/PT controls are present', () => {
  assert.match(html, /<html lang="en"/);
  assert.match(html, /data-language="en"/);
  assert.match(html, /data-language="pt"/);
  const script = fs.readFileSync(path.join(root, 'script.js'), 'utf8');
  assert.match(script, /localStorage\.setItem\('vavasboy-language'/);
});

test('audio preview section and floating mini-player are removed', () => {
  assert.doesNotMatch(html, /id="sec-listen"/);
  assert.doesNotMatch(html, /id="miniPlayer"/);
  assert.doesNotMatch(html, /data-carousel-target="listenTrack"/);
  const script = fs.readFileSync(path.join(root, 'script.js'), 'utf8');
  assert.doesNotMatch(script, /const TRACKS\s*=/);
  assert.doesNotMatch(script, /new Audio\(\)/);
});

test('language switching translates dynamically inserted catalogue content and common attributes', () => {
  const script = fs.readFileSync(path.join(root, 'script.js'), 'utf8');
  assert.match(script, /new MutationObserver/);
  assert.match(script, /translateSubtree\(node\)/);
  assert.match(script, /translatableAttributes = \['placeholder', 'title', 'aria-label', 'alt'\]/);
  assert.match(script, /Platform links are being updated/);
  assert.match(script, /Send booking enquiry/);
});

test('booking event date prevents selecting a past date', () => {
  const script = fs.readFileSync(path.join(root, 'script.js'), 'utf8');
  assert.match(script, /eventDateInput\.min = localToday/);
  assert.match(script, /getTimezoneOffset\(\)/);
});

test('booking and newsletter submissions use Netlify Forms rather than mailto drafts', () => {
  for (const formName of ['booking', 'newsletter']) {
    const form = html.match(new RegExp(`<form[^>]+name=\"${formName}\"[^>]*>`))?.[0] || '';
    assert.match(form, /method=\"POST\"/);
    assert.match(form, /data-netlify=\"true\"/);
    assert.match(html, new RegExp(`<input type=\"hidden\" name=\"form-name\" value=\"${formName}\"`));
  }
  assert.match(html, /data-netlify-honeypot=\"bot-field\"/);
  const script = fs.readFileSync(path.join(root, 'script.js'), 'utf8');
  assert.ok(script.includes("fetch('/', {"));
  assert.match(script, /new URLSearchParams\(\)/);
  assert.match(script, /response\.ok/);
  assert.doesNotMatch(script, /window\.location\.href = `mailto:/);
  assert.match(script, /translateSubtree\(status\)/);
});

test('booking and newsletter fields have visible premium focus treatment', () => {
  const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  assert.match(css, /booking-form input:focus-visible/);
  assert.match(css, /newsletter-form input\[type="email"\]:focus-visible/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});


test('mobile layout has safe-area spacing, touch-sized actions and compact hero controls', () => {
  const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  assert.match(css, /padding-bottom: max\(24px, env\(safe-area-inset-bottom\)\)/);
  assert.match(css, /\.platform-btn \{ min-height: 40px; \}/);
  assert.match(css, /\.hero-top-bar \{\s*display: grid;/);
  assert.match(css, /@media \(max-width: 360px\)/);
});

test('mobile navigation remains horizontally scrollable with a visual edge cue', () => {
  const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  assert.match(css, /\.quick-nav-wrap::after/);
  assert.match(css, /\.quick-nav \{ scroll-snap-type: x proximity; \}/);
  assert.match(css, /scroll-margin-top: 76px/);
});

test('mobile booking and newsletter controls remain full-width and readable', () => {
  const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  assert.match(css, /\.booking-form-submit \.action-chip \{ width: 100%; min-height: 48px; \}/);
  assert.match(css, /\.newsletter-input-row input \{ min-height: 46px; \}/);
  assert.match(css, /\.newsletter-consent \{ grid-template-columns: 18px minmax\(0, 1fr\); \}/);
});


test('Netlify form setup documentation explains dashboard capture and notification setup', () => {
  const guide = fs.readFileSync(path.join(root, 'NETLIFY-FORMS-SETUP.md'), 'utf8');
  assert.match(guide, /Forms/);
  assert.match(guide, /email notification/i);
  assert.match(guide, /newsletter/i);
});


test('newsletter copy does not claim automated delivery before a mailing-list provider is connected', () => {
  assert.match(html, /O envio automático de newsletters ainda não está ativado/);
  assert.match(html, /Autorizo o registo do meu email/);
  const guide = fs.readFileSync(path.join(root, 'NETLIFY-FORMS-SETUP.md'), 'utf8');
  assert.match(guide, /not an active subscription/i);
});


test('accessibility includes a keyboard skip link, named section navigation and dialog state', () => {
  assert.match(html, /class="skip-link" href="#main-content"/);
  assert.match(html, /<main class="epk-sheet" id="main-content" tabindex="-1">/);
  assert.match(html, /<nav class="quick-nav"[^>]*aria-label="Main sections"/);
  assert.match(html, /id="lightboxModal"[^>]*aria-hidden="true"/);
  const script = fs.readFileSync(path.join(root, 'script.js'), 'utf8');
  assert.match(script, /setAttribute\('aria-hidden', 'false'\)/);
  assert.match(script, /setAttribute\('aria-hidden', 'true'\)/);
});

test('performance hints prioritize the hero image and font swapping', () => {
  assert.match(html, /rel="preload" as="image"[^>]*fetchpriority="high"/);
  assert.match(html, /fonts\.googleapis\.com[^\n]*display=swap/);
});

test('Netlify security headers are included in the published build', () => {
  const headers = fs.readFileSync(path.join(root, '_headers'), 'utf8');
  for (const header of ['X-Content-Type-Options: nosniff', 'Referrer-Policy:', 'X-Frame-Options: DENY', 'Permissions-Policy:', 'Strict-Transport-Security:']) assert.ok(headers.includes(header));
  const build = fs.readFileSync(path.join(root, 'build.js'), 'utf8');
  assert.match(build, /'_headers'/);
});


test('production build retains both Netlify Forms definitions and their names', () => {
  const builtHtml = fs.readFileSync(path.join(root, 'dist', 'index.html'), 'utf8');
  for (const formName of ['booking', 'newsletter']) {
    assert.match(builtHtml, new RegExp(`<form[^>]+name="${formName}"[^>]+data-netlify="true"`));
    assert.match(builtHtml, new RegExp(`<input type="hidden" name="form-name" value="${formName}"`));
  }
  assert.match(builtHtml, /data-netlify-honeypot="bot-field"/);
});

test('project documentation no longer describes the current forms as mailto-only', () => {
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  const notes = fs.readFileSync(path.join(root, 'DEVELOPMENT-NOTES.md'), 'utf8');
  assert.match(readme, /Netlify Forms enquiry form/i);
  assert.match(readme, /active mailing-list subscription/i);
  assert.match(notes, /use Netlify Forms/i);
  assert.doesNotMatch(readme, /opens the visitor.s configured email application/i);
});

test('publication documentation accurately describes Netlify Forms and pending live verification', () => {
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  assert.match(readme, /Booking e Newsletter usam Netlify Forms/i);
  assert.doesNotMatch(readme, /Não inclui backend, painel de administração nem formulário de booking com envio para servidor/i);
  const formsGuide = fs.readFileSync(path.join(root, 'NETLIFY-FORMS-SETUP.md'), 'utf8');
  assert.match(formsGuide, /only active after the updated site has been deployed/i);
});

test('privacy draft and pre-publication checklist disclose owner details still required', () => {
  const privacy = fs.readFileSync(path.join(root, 'PRIVACY-NOTICE-DRAFT.md'), 'utf8');
  const checklist = fs.readFileSync(path.join(root, 'PRE-PUBLISH-CHECKLIST.md'), 'utf8');
  assert.match(privacy, /NOT READY TO PUBLISH/);
  assert.match(privacy, /INSERT THE LEGAL NAME/);
  assert.match(privacy, /DEFINE A REALISTIC RETENTION PERIOD/);
  assert.match(checklist, /When a custom domain is purchased/);
  assert.match(checklist, /No GitHub push, Netlify deployment/);
});


test('selected Netlify subdomain is consistently configured for SEO and sitemap', () => {
  const expected = 'https://vavasboy.netlify.app/';
  assert.match(html, new RegExp(`<link rel="canonical" href="${expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
  assert.ok(html.includes(`<meta property="og:url" content="${expected}" />`));
  assert.ok(html.includes(`"url": "${expected}"`));
  const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
  assert.ok(robots.includes(`Sitemap: ${expected}sitemap.xml`));
  const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
  assert.ok(sitemap.includes(`<loc>${expected}</loc>`));
});

test('production build includes sitemap.xml', () => {
  const builtSitemap = fs.readFileSync(path.join(root, 'dist', 'sitemap.xml'), 'utf8');
  assert.match(builtSitemap, /https:\/\/vavasboy\.netlify\.app\//);
});
