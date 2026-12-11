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
    return `<article class="release-card catalog-enter" style="--card-index:${index}" data-release-id="${escapeHTML(item.id || index)}">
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
    return `<article class="session-card catalog-enter" style="--card-index:${Number(item.catalogOrder || 0) % 8}"><div class="video-16-9">${media}</div><div class="session-body">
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
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lightboxClose?.focus();
  }
  function closePhoto() {
    lightbox?.classList.remove('open');
    lightbox?.setAttribute('aria-hidden', 'true');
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
      if (typeof translateSubtree === 'function') translateSubtree(copyButton);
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
      if (typeof translateSubtree === 'function') translateSubtree(copyButton);
    } catch (_) { copyButton.textContent = 'Copia manualmente o email'; }
    if (typeof translateSubtree === 'function') translateSubtree(copyButton);
    window.setTimeout(() => { copyButton.textContent = 'Copiar'; if (typeof translateSubtree === 'function') translateSubtree(copyButton); }, 2200);
  });

  // Submit forms through Netlify Forms (server-side capture, no visitor email app required).
  const bookingForm = $('#bookingForm');
  const newsletterForm = $('#newsletterForm');
  const eventDateInput = bookingForm?.elements?.namedItem('eventDate');
  if (eventDateInput) {
    const today = new Date();
    const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    eventDateInput.min = localToday;
  }

  const submitNetlifyForm = async (form, status, successMessage, errorMessage) => {
    if (!form || !status || !form.reportValidity()) return;
    const submitButton = form.querySelector('[type="submit"]');
    const originalButtonText = submitButton?.textContent || '';
    if (submitButton) { submitButton.disabled = true; submitButton.setAttribute('aria-busy', 'true'); }
    status.textContent = 'A enviar…';
    if (typeof translateSubtree === 'function') translateSubtree(status);
    try {
      const payload = new URLSearchParams();
      for (const [key, value] of new FormData(form).entries()) {
        if (typeof value === 'string') payload.append(key, value);
      }
      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: payload.toString()
      });
      if (!response.ok) throw new Error(`Form submission failed (${response.status})`);
      status.textContent = successMessage;
      form.reset();
      if (form === bookingForm && eventDateInput) {
        const today = new Date();
        eventDateInput.min = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      }
    } catch (error) {
      status.textContent = errorMessage;
    } finally {
      if (submitButton) { submitButton.disabled = false; submitButton.removeAttribute('aria-busy'); submitButton.textContent = originalButtonText; }
      if (typeof translateSubtree === 'function') translateSubtree(status);
      if (submitButton && typeof translateSubtree === 'function') translateSubtree(submitButton);
    }
  };

  bookingForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    submitNetlifyForm(
      bookingForm, $('#bookingFormStatus'),
      "Pedido enviado com sucesso. A equipa de Vava's Boy recebeu os teus dados.",
      "Não foi possível enviar o pedido. Verifica a ligação e tenta novamente, ou contacta vavasboy111@gmail.com."
    );
  });

  newsletterForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    submitNetlifyForm(
      newsletterForm, $('#newsletterStatus'),
      "Pedido registado com sucesso. Obrigado pelo teu interesse!",
      "Não foi possível registar a inscrição. Verifica a ligação e tenta novamente."
    );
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

  // EN is the default language. The visitor's choice is remembered locally.
  const translations = {
    'Sobre': 'About', 'Biografia & Press Info': 'Biography & Press Info',
    'Lançamentos': 'Releases', 'DJ Sets & Live Sessions': 'DJ Sets & Live Sessions',
    'Galeria de Imprensa': 'Press Gallery', 'Fotografias de Imprensa': 'Press Photos',
    'Materiais do Artista': 'Artist Materials', 'Contactos': 'Contact',
    'Shows, Clubes & Festivais': 'Shows, Clubs & Festivals',
    'Novos lançamentos • DJ Sets • Eventos': 'New Releases • DJ Sets • Events',
    'A carregar catálogo musical…': 'Loading music catalogue…',
    'Links das plataformas em atualização': 'Platform links are being updated',
    'Disponível em': 'Available on', 'NEW RELEASE': 'NEW RELEASE',
    'Sobre': 'About', 'Biografia & Press Info': 'Biography & Press Info',
    'Vava’s Boy é um artista de música eletrónica emergente, natural de Moçambique (África), que representa uma nova vaga de talento africano em constante movimento. Com raízes profundamente assentes em ritmos de inspiração africana, a sua sonoridade atravessa fronteiras, fundindo culturas e energias numa identidade sonora distinta.': 'Vava’s Boy is an emerging electronic music artist from Mozambique, representing a new wave of African talent in constant motion. Rooted in African-inspired rhythms, his sound crosses borders, blending cultures and energy into a distinctive sonic identity.',
    'Atualmente sediado em Kurukshetra, na Índia, o artista participa ativamente nas vibrantes cenas de música eletrónica de Nova Deli e Chandigarh, levando a sua sonoridade — em constante evolução — a diversos públicos urbanos.': 'Currently based in Kurukshetra, India, he is actively connected to the vibrant electronic music scenes of New Delhi and Chandigarh, bringing his evolving sound to diverse urban audiences.',
    'O seu estilo musical transita com fluidez entre o Tech House, o Afro House, o Deep House e o Minimal House, resultando em atuações imersivas. Seja em espaços mais intimistas ou em pistas de dança de grande intensidade, os seus sets destacam-se por uma seleção apurada, profundidade rítmica e uma forte ligação com o público.': 'His musical style moves fluidly between Tech House, Afro House, Deep House and Minimal House, creating immersive performances. From intimate venues to high-energy dancefloors, his sets stand out through thoughtful selection, rhythmic depth and a strong connection with the audience.',
    'Vava’s Boy personifica um espírito cosmopolita — um artista em transição, que absorve e se adapta às influências da cena eletrónica indiana, mantendo-se, contudo, fiel à sua essência africana. O seu percurso reflete não apenas uma deslocação geográfica, mas também uma evolução contínua ao nível do som, da identidade e da expressão artística.': 'Vava’s Boy embodies a cosmopolitan spirit — an evolving artist who absorbs and adapts to influences from India’s electronic scene while remaining true to his African essence. His journey reflects not only a geographical transition, but also a continuous evolution in sound, identity and artistic expression.',

    'Lançamentos, remixes e exclusivos': 'Releases, remixes & exclusives',
    'Materiais oficiais para promotores e parceiros': 'Official materials for promoters and partners',
    'Informação técnica e requisitos para eventos.': 'Technical information and event requirements.',
    'Materiais de imprensa': 'Press materials', 'Downloads oficiais': 'Official downloads',
    "Preenche os detalhes do evento. O teu programa de email abrirá uma mensagem pronta para enviares para a equipa de Vava's Boy.": "Enter your event details. Your email app will open a prepared message to Vava's Boy.",
    'O teu nome ou organização': 'Your name or organisation', 'País do evento': 'Event country',
    'Cidade do evento': 'Event city', 'Orçamento indicativo': 'Indicative budget',
    'Conta-nos mais sobre o evento, horário, line-up e requisitos...': 'Tell us about the event, schedule, line-up and requirements...',
    'Enviar pedido de booking ↗': 'Send booking enquiry ↗',
    'A enviar…': 'Submitting…',
    'Pedido enviado com sucesso. A equipa de Vava\'s Boy recebeu os teus dados.': 'Enquiry sent successfully. The Vava\'s Boy team has received your details.',
    'Não foi possível enviar o pedido. Verifica a ligação e tenta novamente, ou contacta vavasboy111@gmail.com.': 'The enquiry could not be sent. Check your connection and try again, or contact vavasboy111@gmail.com.',
    'Pedido registado com sucesso. Obrigado pelo teu interesse!': 'Request recorded successfully. Thank you for your interest!',
    'Não foi possível registar a inscrição. Verifica a ligação e tenta novamente.': 'The subscription could not be recorded. Check your connection and try again.',
    'O pedido será enviado com segurança e ficará disponível para a equipa de Vava\'s Boy.': 'Your enquiry will be submitted securely and made available to the Vava\'s Boy team.',
    'Recebe novidades sobre novos lançamentos, DJ sets e próximos eventos.': 'Get updates about new releases, DJ sets and upcoming events.',
    'O teu endereço de email': 'Your email address',
    "Concordo em enviar um pedido para receber atualizações de Vava's Boy.": "I agree to request updates from Vava's Boy.",
    'O pedido será registado. O envio automático de newsletters ainda não está ativado.': 'Your request will be recorded. Automated newsletter delivery is not enabled yet.',
    'Clique para ampliar em alta resolução': 'Click to view in high resolution',
    'A carregar catálogo musical…': 'Loading music catalogue…',
    'A carregar DJ Sets e Live Sessions…': 'Loading DJ sets and live sessions…',
    'Todos os direitos reservados.': 'All rights reserved.',

    'Clique para ampliar em alta resolução': 'Click to view in high resolution',
    'Downloads & Loja': 'Downloads & Store', 'Bookings': 'Bookings', 'Newsletter': 'Newsletter',
    'A carregar catálogo musical…': 'Loading music catalogue…',
    'A carregar DJ Sets e Live Sessions…': 'Loading DJ sets and live sessions…',
    'Não foi possível carregar o catálogo neste momento.': 'The catalogue could not be loaded right now.',
    'Não foi possível carregar as sessões neste momento.': 'Sessions could not be loaded right now.',
    'Ainda não existem lançamentos para apresentar.': 'There are no releases to display yet.',
    'Ainda não existem sessões para apresentar.': 'There are no sessions to display yet.',
    'Links das plataformas em atualização': 'Platform links being updated',
    'Faixa': 'Track', 'Stay Connected': 'Stay Connected',
    'Be the first to hear what\'s next.': 'Be the first to hear what\'s next.',
    'Recebe novidades sobre novos lançamentos, DJ sets e próximos eventos.': 'Get updates about new releases, DJ sets and upcoming events.',
    'O teu endereço de email': 'Your email address',
    'Autorizo o registo do meu email para receber futuras atualizações de Vava\'s Boy.': 'I consent to my email being recorded to receive future updates from Vava\'s Boy.',
    'O pedido será registado. O envio automático de newsletters ainda não está ativado.': 'Your request will be recorded. Automated newsletter delivery is not enabled yet.',
    'Todos os direitos reservados.': 'All rights reserved.',
    'Direct Bookings': 'Direct Bookings', 'Booking Enquiry': 'Booking Enquiry',
    'Preenche os detalhes do evento e envia o pedido diretamente através do website.': 'Enter your event details and submit the enquiry directly through the website.',
    'Nome / Organização': 'Name / Organisation', 'O teu nome ou organização': 'Your name or organisation',
    'Email de contacto': 'Contact email', 'País': 'Country', 'País do evento': 'Event country',
    'Cidade': 'City', 'Cidade do evento': 'Event city', 'Data do evento': 'Event date',
    'Tipo de evento': 'Event type', 'Orçamento / Fee (opcional)': 'Budget / Fee (optional)',
    'Orçamento indicativo': 'Indicative budget', 'Mensagem': 'Message',
    'Enviar pedido de booking ↗': 'Send booking enquiry ↗',
    'A enviar…': 'Submitting…',
    'Pedido enviado com sucesso. A equipa de Vava\'s Boy recebeu os teus dados.': 'Enquiry sent successfully. The Vava\'s Boy team has received your details.',
    'Não foi possível enviar o pedido. Verifica a ligação e tenta novamente, ou contacta vavasboy111@gmail.com.': 'The enquiry could not be sent. Check your connection and try again, or contact vavasboy111@gmail.com.',
    'Pedido registado com sucesso. Obrigado pelo teu interesse!': 'Request recorded successfully. Thank you for your interest!',
    'Não foi possível registar a inscrição. Verifica a ligação e tenta novamente.': 'The subscription could not be recorded. Check your connection and try again.',
    'O pedido será enviado com segurança e ficará disponível para a equipa de Vava\'s Boy.': 'Your enquiry will be submitted securely and made available to the Vava\'s Boy team.',
    'Sobre': 'About', 'VAVA\'S BOY UPDATES': 'VAVA\'S BOY UPDATES',
    'Modo Escuro': 'Dark Mode', 'Modo Claro': 'Light Mode',
    'Copiar': 'Copy', 'E-mail': 'Email', 'Baixar Press Kit Completo (Fotos HD + Logos)': 'Download Complete Press Kit (HD Photos + Logos)',
    "Logótipo oficial Vava\'s Boy · ficheiro PNG": "Official Vava\'s Boy logo · PNG file",
    'Informação técnica e requisitos para eventos.': 'Technical information and event requirements.',
    'Materiais promocionais e conteúdos autorizados.': 'Promotional materials and authorised content.',
    "O teu programa de email abrirá uma mensagem pronta para enviares para a equipa de Vava\'s Boy.": "Your email app will open a prepared message to Vava\'s Boy.",
    "O teu programa de email abrirá uma mensagem pronta para enviares para a equipa de Vava’s Boy.": "Your email app will open a prepared message to Vava’s Boy.",
    'O teu nome ou organização': 'Your name or organisation', 'País do evento': 'Event country',
    'Cidade do evento': 'Event city', 'Data do evento': 'Event date', 'Tipo de evento': 'Event type',
    'Orçamento indicativo': 'Indicative budget', 'Conta-nos mais sobre o evento, horário, line-up e requisitos...': 'Tell us about the event, schedule, line-up and requirements...',
    'O teu endereço de email': 'Your email address', "Concordo em enviar um pedido para receber atualizações de Vava\'s Boy.": "I agree to request updates from Vava\'s Boy.",
    'Baixar Press Kit Completo (Fotos HD + Logos)': 'Download Complete Press Kit (HD Photos + Logos)',
    'Abrir no YouTube': 'Open on YouTube', 'Abrir no SoundCloud': 'Open on SoundCloud',
    'Links das plataformas em atualização': 'Platform links are being updated',
    'Sincronização automática ativa': 'Automatic sync active', 'Integração parcialmente configurada': 'Integration partially configured',
    'Catálogo de reserva; falta ligar as APIs': 'Fallback catalogue; APIs still need to be connected',
    'Integração parcial': 'Partial integration', 'Catálogo de reserva': 'Fallback catalogue',
    'lançamento(s) no catálogo': 'release(s) in catalogue', 'DJ Set(s) / Live Session(s)': 'DJ Set(s) / Live Session(s)',
    'Não foi possível carregar o catálogo neste momento.': 'The catalogue could not be loaded right now.',
    'Não foi possível carregar as sessões neste momento.': 'Sessions could not be loaded right now.',
    'Ainda não existem lançamentos para apresentar.': 'There are no releases to display yet.',
    'Ainda não existem sessões para apresentar.': 'There are no sessions to display yet.',
    'NEW RELEASE': 'NEW RELEASE', 'Tracklist ▴': 'Tracklist ▴', 'Tracklist ▾': 'Tracklist ▾',
    'Baixar': 'Download', 'Fotografia oficial do artista': 'Official artist photograph'
  };
  const reverseTranslations = Object.fromEntries(Object.entries(translations).map(([pt, en]) => [en, pt]));
  const originalTextNodes = new WeakMap();
  const translatableAttributes = ['placeholder', 'title', 'aria-label', 'alt'];
  const originalAttributes = new WeakMap();
  let currentLanguage = 'en';
  function translateTextNode(node) {
    if (!originalTextNodes.has(node)) originalTextNodes.set(node, node.nodeValue);
    const originalValue = originalTextNodes.get(node);
    const original = originalValue.trim();
    if (!original) return;
    const translated = currentLanguage === 'en' ? (translations[original] || original) : (reverseTranslations[original] || original);
    const leading = originalValue.match(/^\s*/)?.[0] || '';
    const trailing = originalValue.match(/\s*$/)?.[0] || '';
    node.nodeValue = leading + translated + trailing;
  }
  function translateElementAttributes(element) {
    if (!(element instanceof Element)) return;
    translatableAttributes.forEach((attribute) => {
      if (!element.hasAttribute(attribute)) return;
      let saved = originalAttributes.get(element);
      if (!saved) { saved = {}; originalAttributes.set(element, saved); }
      if (!(attribute in saved)) saved[attribute] = element.getAttribute(attribute);
      const original = saved[attribute];
      const translated = currentLanguage === 'en' ? (translations[original] || original) : (reverseTranslations[original] || original);
      element.setAttribute(attribute, translated);
    });
  }
  function translateSubtree(root) {
    if (root.nodeType === Node.TEXT_NODE) { translateTextNode(root); return; }
    if (!(root instanceof Element || root === document.body)) return;
    if (root instanceof Element) translateElementAttributes(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) translateTextNode(node);
    if (root instanceof Element) root.querySelectorAll('*').forEach(translateElementAttributes);
  }
  function applyLanguage(language) {
    currentLanguage = language === 'pt' ? 'pt' : 'en';
    document.documentElement.lang = currentLanguage === 'pt' ? 'pt-PT' : 'en';
    translateSubtree(document.body);
    document.querySelectorAll('[data-language]').forEach((button) => {
      const active = button.dataset.language === currentLanguage;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    try { localStorage.setItem('vavasboy-language', currentLanguage); } catch (_) { /* private browsing */ }
  }
  const languageObserver = new MutationObserver((records) => {
    records.forEach((record) => record.addedNodes.forEach((node) => translateSubtree(node)));
  });
  languageObserver.observe(document.body, { childList: true, subtree: true });
  let preferredLanguage = 'en';
  try { preferredLanguage = localStorage.getItem('vavasboy-language') || 'en'; } catch (_) { /* private browsing */ }
  document.querySelectorAll('[data-language]').forEach((button) => button.addEventListener('click', () => applyLanguage(button.dataset.language)));
  applyLanguage(preferredLanguage);

  document.addEventListener('keydown', (event) => {
    if (lightbox?.classList.contains('open')) {
      if (event.key === 'Escape') closePhoto();
      if (event.key === 'ArrowLeft') showPhoto(photoIndex - 1);
      if (event.key === 'ArrowRight') showPhoto(photoIndex + 1);
    }
  });
})();
