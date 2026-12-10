/* VAVA'S BOY — site interactions
   Replace the marked content placeholders in index.html before publishing. */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Press Kit: links centrais em presskit-config.js. Não usar a URL da página
  // Dropbox como src de imagem: raw=1 solicita a imagem, sujeito à disponibilidade
  // e permissões de partilha do Dropbox.
  const presskit = window.VAVAS_PRESSKIT || {};
  const toImageUrl = (sharedLink) => {
    if (!sharedLink) return '';
    try {
      const url = new URL(sharedLink);
      if (url.hostname !== 'www.dropbox.com' && url.hostname !== 'dropbox.com') return '';
      if (!url.pathname.startsWith('/scl/fi/')) return '';
      url.searchParams.delete('st');
      url.searchParams.delete('dl');
      url.searchParams.set('raw', '1');
      return url.toString();
    } catch (_) { return ''; }
  };
  $$('[data-presskit-image]').forEach((img) => {
    const key = img.dataset.presskitImage;
    const source = toImageUrl(presskit[key]);
    if (!source) {
      if (key.startsWith('pressPhoto')) img.closest('.press-photo-btn')?.remove();
      return;
    }
    img.src = source;
    img.addEventListener('error', () => {
      if (key.startsWith('pressPhoto')) img.closest('.press-photo-btn')?.remove();
    });
  });
  $$('[data-presskit-link]').forEach((link) => {
    const url = presskit[link.dataset.presskitLink];
    if (typeof url === 'string' && /^https:\/\/www\.dropbox\.com\//.test(url)) {
      link.href = url;
    } else {
      link.hidden = true;
      const card = link.classList.contains('media-card') ? link : link.closest('.media-card');
      if (card) card.remove();
    }
  });
  const downloadsTrack = $('#storeTrack');
  if (downloadsTrack && !downloadsTrack.querySelector('.media-card')) downloadsTrack.hidden = true;
  const ogImage = document.querySelector('meta[property="og:image"]');
  if (ogImage && presskit.hero) ogImage.content = toImageUrl(presskit.hero);

  // Theme: dark is the artist site's default; remember the visitor's choice.
  const root = document.documentElement;
  const themeBtn = $('#themeToggleBtn');
  const themeLabel = $('#themeLabel');
  const themeIcon = $('#themeIcon');
  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    if (themeLabel) themeLabel.textContent = theme === 'dark' ? 'Modo Claro' : 'Modo Escuro';
    if (themeIcon) themeIcon.textContent = theme === 'dark' ? '☼' : '◐';
    try { localStorage.setItem('vavasboy-theme', theme); } catch (_) {}
  };
  let savedTheme = 'dark';
  try { savedTheme = localStorage.getItem('vavasboy-theme') || 'dark'; } catch (_) {}
  applyTheme(savedTheme === 'light' ? 'light' : 'dark');
  themeBtn?.addEventListener('click', () => applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

  // Replace visual placeholders for images; this does not turn placeholder links into real links.
  const makePlaceholder = (label, width = 600, height = 600) => {
    const safe = String(label || 'Imagem').replace(/[<>&"']/g, '').slice(0, 70);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="#1b1b1b"/><rect x="18" y="18" width="${width-36}" height="${height-36}" fill="none" stroke="#c6a36b" stroke-opacity=".65" stroke-dasharray="7 7"/><text x="50%" y="50%" fill="#d7c6a8" font-family="Arial,sans-serif" font-size="18" text-anchor="middle" dominant-baseline="middle">${safe}</text></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  };
  $$('img').forEach((img) => {
    const raw = img.getAttribute('src') || '';
    if (raw.startsWith('[') && raw.endsWith(']')) img.src = makePlaceholder(img.alt || 'Imagem por adicionar');
    img.addEventListener('error', () => {
      if (!img.dataset.fallbackApplied) {
        img.dataset.fallbackApplied = 'true';
        img.src = makePlaceholder(img.alt || 'Imagem indisponível');
      }
    }, { once: true });
  });

  // Prevent unfinished placeholder URLs from navigating to invalid destinations.
  $$('a[href]').forEach((link) => {
    const href = link.getAttribute('href') || '';
    if (href.includes('[') && href.includes(']')) {
      link.classList.add('is-disabled-link');
      link.setAttribute('aria-disabled', 'true');
      link.addEventListener('click', (event) => event.preventDefault());
      link.removeAttribute('target');
      link.removeAttribute('href');
      link.tabIndex = -1;
    }
  });

  // Unified music catalogue: live API when deployed on Netlify, curated JSON in local preview.
  const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const platformNames = { spotify: 'Spotify', soundcloud: 'SoundCloud', beatport: 'Beatport', youtube: 'YouTube' };
  const platformOrder = ['spotify', 'soundcloud', 'beatport', 'youtube'];
  const platformHosts = {
    spotify: ['open.spotify.com'],
    soundcloud: ['soundcloud.com', 'www.soundcloud.com', 'on.soundcloud.com'],
    beatport: ['beatport.com', 'www.beatport.com'],
    youtube: ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be']
  };
  function safePlatformUrl(value, platform) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && platformHosts[platform]?.includes(url.hostname.toLowerCase()) ? url.href : '';
    } catch (_) { return ''; }
  }
  function safeImageUrl(value) {
    try { const url = new URL(value); return url.protocol === 'https:' ? url.href : ''; }
    catch (_) { return ''; }
  }
  const releaseHost = $('#releaseCatalog');
  const sessionHost = $('#sessionCatalog');
  const releaseStatus = $('#releaseCatalogStatus');
  const sessionStatus = $('#sessionCatalogStatus');

  function releaseCard(item, index, newestId) {
    const cover = safeImageUrl(item.cover) || makePlaceholder(item.title || 'Release', 600, 600);
    const links = platformOrder.map((key) => ({ key, url: safePlatformUrl(item.links?.[key], key) }))
      .filter((entry) => entry.url).map(({ key, url }) =>
        `<a class="platform-btn" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${platformNames[key]}</a>`
      ).join('');
    const label = [item.releaseType, item.label, item.releaseDate ? new Date(item.releaseDate).getFullYear() : ''].filter(Boolean).join(' · ');
    return `<article class="release-card" data-release-id="${escapeHTML(item.id || index)}">
      <div class="release-cover"><img loading="lazy" decoding="async" src="${escapeHTML(cover)}" alt="${escapeHTML(item.title)}" /></div>
      <div class="release-meta">${item.id === newestId ? '<span class="release-new-tag">NEW RELEASE</span>' : ''}
        <h3 class="release-title">${escapeHTML(item.title)}</h3><p class="release-label">${escapeHTML(item.artist || "Vava's Boy")}${label ? ' · ' + escapeHTML(label) : ''}</p>
      </div><div class="platform-links">${links || '<span class="release-label">Links das plataformas em atualização</span>'}</div></article>`;
  }

  function sessionCard(item) {
    const isYouTube = item.platform === 'YouTube' || Boolean(item.videoId);
    const validVideoId = /^[A-Za-z0-9_-]{6,20}$/.test(String(item.videoId || ''));
    const soundCloudUrl = safePlatformUrl(item.url, 'soundcloud');
    const youtubeUrl = safePlatformUrl(item.url, 'youtube');
    const media = isYouTube && validVideoId
      ? `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(item.videoId)}" title="${escapeHTML(item.title)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`
      : soundCloudUrl
        ? `<iframe scrolling="no" title="SoundCloud player — ${escapeHTML(item.title)}" frameborder="no" loading="lazy" allow="autoplay" src="https://w.soundcloud.com/player/?url=${encodeURIComponent(soundCloudUrl)}&color=%23c6a36b&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&visual=true"></iframe>`
        : '';
    const externalUrl = isYouTube ? (youtubeUrl || (validVideoId ? `https://youtu.be/${item.videoId}` : '')) : soundCloudUrl;
    const platformLink = externalUrl ? `<a class="platform-btn" href="${escapeHTML(externalUrl)}" target="_blank" rel="noopener noreferrer">Abrir no ${escapeHTML(item.platform || 'site')}</a>` : '';
    return `<article class="session-card"><div class="video-16-9">${media}</div><div class="session-body">
      <div class="session-top"><div><h3 class="session-title">${escapeHTML(item.title)}</h3><p class="session-location">${escapeHTML(item.artist || "Vava's Boy")}${item.location ? ' · ' + escapeHTML(item.location) : ''}</p></div></div>
      <div class="platform-links">${platformLink}</div></div></article>`;
  }

  async function loadMusicCatalog() {
    let catalogue;
    try {
      const live = await fetch('/api/catalog', { headers: { 'Accept': 'application/json' } });
      if (!live.ok) throw new Error('API indisponível');
      catalogue = await live.json();
    } catch (_) {
      try {
        const fallback = await fetch('data/catalog.json');
        if (!fallback.ok) throw new Error('Catálogo local indisponível');
        catalogue = await fallback.json();
      } catch (_) {
        if (releaseStatus) releaseStatus.textContent = 'Não foi possível carregar o catálogo neste momento.';
        if (sessionStatus) sessionStatus.textContent = 'Não foi possível carregar as sessões neste momento.';
        return;
      }
    }
    const releases = Array.isArray(catalogue.releases) ? catalogue.releases : [];
    const sessions = Array.isArray(catalogue.sessions) ? catalogue.sessions : [];
    releases.sort((a, b) => {
      if (a.catalogOrder && b.catalogOrder) return a.catalogOrder - b.catalogOrder;
      if (a.catalogOrder) return -1;
      if (b.catalogOrder) return 1;
      return new Date(b.releaseDate || b.publishedAt || 0) - new Date(a.releaseDate || a.publishedAt || 0);
    });
    const newestId = releases[0]?.id || null;
    if (releaseHost) releaseHost.innerHTML = releases.map((item, index) => releaseCard(item, index, newestId)).join('');
    if (sessionHost) sessionHost.innerHTML = sessions.map(sessionCard).join('');
    const sourceValues = Object.values(catalogue.sources || {});
    // Beatport is intentionally a manually linked platform, not an automatic feed.
    const automaticSources = ['spotify', 'soundcloud', 'youtube'];
    const integrationsReady = automaticSources.every((source) => catalogue.sources?.[source] === 'connected');
    const integrationsPartial = sourceValues.includes('connected') || sourceValues.includes('partial');
    const syncNote = integrationsReady ? ' · Sincronização automática ativa' : integrationsPartial ? ' · Integração parcialmente configurada' : ' · Catálogo de reserva; falta ligar as APIs';
    if (releaseStatus) releaseStatus.textContent = releases.length ? `${releases.length} lançamento(s) no catálogo${catalogue.updatedAt ? ' · Atualizado: ' + new Date(catalogue.updatedAt).toLocaleString('pt-PT') : ''}${syncNote}` : 'Ainda não existem lançamentos para apresentar.';
    if (sessionStatus) sessionStatus.textContent = sessions.length ? `${sessions.length} DJ Set(s) / Live Session(s)${integrationsReady ? ' · Sincronização automática ativa' : integrationsPartial ? ' · Integração parcial' : ' · Catálogo de reserva'}` : 'Ainda não existem sessões para apresentar.';
  }
  loadMusicCatalog();

  // Tracklists: expose state to assistive technologies.
  $$('[data-tracklist-btn]').forEach((button) => {
    const panel = document.getElementById(button.dataset.tracklistBtn);
    button.setAttribute('aria-expanded', 'false');
    if (panel) button.setAttribute('aria-controls', panel.id);
    button.addEventListener('click', () => {
      if (!panel) return;
      const open = panel.classList.toggle('open');
      button.setAttribute('aria-expanded', String(open));
      button.textContent = open ? 'Tracklist ▴' : 'Tracklist ▾';
    });
  });

  // Press-photo lightbox: keyboard support, focus return and scroll lock.
  const photoButtons = $$('.press-photo-btn');
  const lightbox = $('#lightboxModal');
  const lightboxImg = $('#lightboxImg');
  const lightboxCaption = $('#lightboxCaption');
  const lightboxClose = $('#lightboxClose');
  let photoIndex = 0;
  let previousFocus = null;
  function showPhoto(index) {
    if (!photoButtons.length || !lightbox) return;
    photoIndex = (index + photoButtons.length) % photoButtons.length;
    const button = photoButtons[photoIndex];
    const image = $('img', button);
    const caption = $('.press-photo-caption span', button)?.textContent || image?.alt || 'Press photo';
    lightboxImg.src = image?.src || '';
    lightboxImg.alt = image?.alt || caption;
    lightboxCaption.textContent = `${caption} (${photoIndex + 1} / ${photoButtons.length})`;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    lightboxClose?.focus();
  }
  function closePhoto() {
    lightbox?.classList.remove('open');
    document.body.style.overflow = '';
    previousFocus?.focus?.();
  }
  photoButtons.forEach((button, index) => button.addEventListener('click', () => {
    previousFocus = document.activeElement;
    showPhoto(index);
  }));
  lightboxClose?.addEventListener('click', closePhoto);
  $('#lightboxPrev')?.addEventListener('click', () => showPhoto(photoIndex - 1));
  $('#lightboxNext')?.addEventListener('click', () => showPhoto(photoIndex + 1));
  lightbox?.addEventListener('click', (event) => { if (event.target === lightbox) closePhoto(); });

  // Real audio previews only. No synthetic substitute: a missing MP3 is clearly reported.
  const TRACKS = [
    { title: 'Want You (Original Mix)', artist: "Vava's Boy", card: 0, audioUrl: "[1. URL DO ARQUIVO MP3 DE PRÉVIA - WANT YOU]" },
    { title: 'Loving U (Original Mix)', artist: "Vava's Boy x DUPH x KIHUR", card: 1, audioUrl: "[2. URL DO ARQUIVO MP3 DE PRÉVIA - LOVING U]" },
    { title: 'Time Machine (Original Mix)', artist: "Vava's Boy", card: 2, audioUrl: "[3. URL DO ARQUIVO MP3 DE PRÉVIA - TIME MACHINE]" }
  ];
  const player = $('#miniPlayer');
  const miniCover = $('#miniCover');
  const miniTitle = $('#miniTitle');
  const progress = $('#miniProgressBar');
  const toggle = $('#miniToggleBtn');
  let audio = new Audio();
  audio.preload = 'none';
  let currentTrack = -1;
  function validAudio(url) { return Boolean(url && !url.startsWith('[') && (/^https?:\/\//i.test(url) || !/^[a-z]+:/i.test(url))); }
  function updatePlayerButtons() {
    $$('.track-card').forEach((card) => {
      const active = Number(card.dataset.trackIndex) === currentTrack && !audio.paused && !audio.ended;
      card.classList.toggle('is-playing', active);
      const cover = $('.cover-play-btn', card);
      const pill = $('.pill-play-btn', card);
      if (cover) cover.textContent = active ? '❚❚' : '▶';
      if (pill) pill.textContent = active ? '❚❚ Pausar' : '▶ Play';
    });
    if (toggle) toggle.textContent = audio.paused ? '▶ Tocar' : '❚❚ Pausar';
  }
  function setProgress() {
    const percent = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
    if (progress) progress.style.width = `${Math.min(100, Math.max(0, percent))}%`;
  }
  async function playTrack(index) {
    const track = TRACKS[index];
    if (!track || !player || !validAudio(track.audioUrl)) return;
    player.classList.add('visible');
    currentTrack = index;
    const card = $(`[data-track-index="${index}"]`);
    const cover = $('img', $('.track-cover-wrap', card) || card);
    if (miniCover && cover) miniCover.src = cover.src;
    if (!validAudio(track.audioUrl)) {
      audio.pause();
      miniTitle.textContent = `${track.title} — prévia de áudio ainda não adicionada`;
      if (progress) progress.style.width = '0%';
      updatePlayerButtons();
      return;
    }
    if (audio.src !== new URL(track.audioUrl, location.href).href) {
      audio.pause();
      audio.src = track.audioUrl;
      audio.load();
    }
    try {
      await audio.play();
      miniTitle.textContent = `${track.title} — ${track.artist}`;
    } catch (error) {
      miniTitle.textContent = 'Não foi possível reproduzir esta prévia. Verifica o ficheiro de áudio.';
    }
    updatePlayerButtons();
  }
  function pauseTrack() { audio.pause(); updatePlayerButtons(); }
  $$('.track-card').forEach((card) => {
    const index = Number(card.dataset.trackIndex);
    $$('.cover-play-btn, .pill-play-btn', card).forEach((button) => button.addEventListener('click', () => {
      if (currentTrack === index && !audio.paused) pauseTrack();
      else playTrack(index);
    }));
  });
  toggle?.addEventListener('click', () => {
    if (currentTrack < 0) return;
    if (audio.paused) playTrack(currentTrack); else pauseTrack();
  });
  $('#miniCloseBtn')?.addEventListener('click', () => {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    currentTrack = -1;
    player?.classList.remove('visible');
    if (progress) progress.style.width = '0%';
    updatePlayerButtons();
  });
  audio.addEventListener('timeupdate', setProgress);
  audio.addEventListener('play', updatePlayerButtons);
  audio.addEventListener('pause', updatePlayerButtons);
  audio.addEventListener('ended', () => { if (progress) progress.style.width = '0%'; updatePlayerButtons(); });
  audio.addEventListener('error', () => {
    if (currentTrack >= 0 && miniTitle) miniTitle.textContent = 'Erro ao carregar o áudio. Confirma o URL ou o ficheiro MP3.';
    updatePlayerButtons();
  });

  // Horizontal carousel controls; touch scrolling remains native on mobile.
  $$('[data-carousel-target]').forEach((button) => button.addEventListener('click', () => {
    const track = document.getElementById(button.dataset.carouselTarget);
    const direction = Number(button.dataset.dir) || 1;
    track?.scrollBy({ left: direction * 300, behavior: 'smooth' });
  }));

  // Copy booking email with a fallback for browsers without Clipboard API.
  const copyButton = $('#copyEmailBtn');
  const emailText = $('#bookingEmailText');
  copyButton?.addEventListener('click', async () => {
    const email = emailText?.textContent.trim() || '';
    if (!email || email.startsWith('[')) {
      copyButton.textContent = 'Adicionar email primeiro';
      return;
    }
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(email);
      else {
        const field = document.createElement('textarea');
        field.value = email; field.style.position = 'fixed'; field.style.opacity = '0';
        document.body.appendChild(field); field.select();
        const copied = document.execCommand('copy'); field.remove();
        if (!copied) throw new Error('Copy unavailable');
      }
      copyButton.textContent = '✓ Copiado';
    } catch (_) { copyButton.textContent = 'Copia manualmente o email'; }
    window.setTimeout(() => { copyButton.textContent = 'Copiar'; }, 2200);
  });

  // Booking enquiry: prepare an email locally (no third-party form service or server storage).
  const bookingForm = $('#bookingForm');
  bookingForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!bookingForm.reportValidity()) return;
    const data = new FormData(bookingForm);
    const fields = [
      ['Name / Organization', data.get('name')],
      ['Contact email', data.get('email')],
      ['Country', data.get('country')],
      ['City', data.get('city')],
      ['Event date', data.get('eventDate') || 'Not specified'],
      ['Event type', data.get('eventType')],
      ['Budget / Fee', data.get('budget') || 'Not specified'],
      ['Message', data.get('message')]
    ];
    const subject = `Booking Enquiry — Vava's Boy — ${data.get('name')}`;
    const body = fields.map(([label, value]) => `${label}:\n${value}`).join('\n\n');
    const status = $('#bookingFormStatus');
    if (status) status.textContent = 'A abrir o teu programa de email. Confirma e envia a mensagem para concluir o pedido.';
    window.location.href = `mailto:vavasboy111@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  // Newsletter request: opens a pre-filled email; no mailing list is stored yet.
  const newsletterForm = $('#newsletterForm');
  newsletterForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!newsletterForm.reportValidity()) return;
    const email = String(new FormData(newsletterForm).get('email') || '').trim();
    const subject = "Newsletter Subscription Request — Vava's Boy";
    const body = `Please add this address to Vava's Boy updates, if a mailing list is available:\n\n${email}\n\nI agree to receive updates about new music, DJ sets and events.`;
    const status = $('#newsletterStatus');
    if (status) status.textContent = 'A abrir o teu programa de email. Envia a mensagem para concluir o pedido; ainda não foi criada uma subscrição automática.';
    window.location.href = `mailto:vavasboy111@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  // Active navigation state while scrolling.
  const navPills = $$('.nav-pill');
  const observedSections = navPills.map((link) => $(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = `#${entry.target.id}`;
        navPills.forEach((link) => link.classList.toggle('active', link.getAttribute('href') === target));
      });
    }, { rootMargin: '-25% 0px -60% 0px', threshold: 0.05 });
    observedSections.forEach((section) => observer.observe(section));
  }

  // Motion system: reveal sections/cards as they enter the viewport.
  // If IntersectionObserver is unavailable, content remains fully visible.
  const motionTargets = [
    ...$$('.epk-section'),
    ...$$('.section-header'),
    ...$$('.track-card, .press-photo-btn, .media-card, .feature-card, .booking-card, .newsletter-card')
  ];
  const uniqueMotionTargets = [...new Set(motionTargets)].filter((element) => !element.closest('.hero'));
  uniqueMotionTargets.forEach((element, index) => {
    element.classList.add('motion-reveal');
    if (element.matches('.track-card, .press-photo-btn, .media-card, .feature-card')) {
      element.classList.add('motion-scale');
      element.style.setProperty('--motion-delay', `${(index % 4) * 65}ms`);
    }
  });
  if (uniqueMotionTargets.length && 'IntersectionObserver' in window &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('motion-ready');
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    uniqueMotionTargets.forEach((element) => revealObserver.observe(element));
  } else {
    uniqueMotionTargets.forEach((element) => element.classList.add('is-visible'));
  }

  document.addEventListener('keydown', (event) => {
    if (lightbox?.classList.contains('open')) {
      if (event.key === 'Escape') closePhoto();
      if (event.key === 'ArrowLeft') showPhoto(photoIndex - 1);
      if (event.key === 'ArrowRight') showPhoto(photoIndex + 1);
    }
  });
})();
