/* ==========================================================================
   Vertical Films — Pages « Secteurs d'activités » (template CMS)
   Chargé en `defer` dans le <head> de la page via jsDelivr : dist/secteur.min.js
   ========================================================================== */

/* ---------- Page (ancien embed « js ») ---------- */
(() => {
  const root = document.querySelector('[data-vf="root"]');
  if (!root || root.dataset.vfReady) return;
  root.dataset.vfReady = '1';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(hover: none)').matches;
  const q = (s, c = root) => c.querySelector(s);
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /* Safari n'autorise la lecture automatique que si les attributs muted et playsinline
     sont présents dans le HTML, pas seulement posés en JavaScript. */
  const silent = (v) => {
    v.muted = true; v.defaultMuted = true; v.playsInline = true;
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');
    return v;
  };

  /* ---------- 1. Titre H1 : on souligne le mot choisi dans le CMS ---------- */
  const h1 = q('[data-vf="h1"]');
  const word = ((h1 && h1.getAttribute('data-highlight')) || '').trim();
  if (h1 && word) {
    const full = h1.textContent;
    const i = full.toLowerCase().indexOf(word.toLowerCase());
    if (i >= 0) {
      const span = document.createElement('span');
      span.className = 'vfs-hl-wave';
      span.textContent = full.slice(i, i + word.length);
      h1.textContent = '';
      h1.append(full.slice(0, i), span, full.slice(i + word.length));
    }
  }

  /* ---------- 2. Chargement du lecteur Vimeo, une seule fois ---------- */
  let vimeoState = 0;
  const vimeoWaiting = [];
  const loadVimeo = (cb) => {
    const ok = () => !!(window.Vimeo && window.Vimeo.Player);
    if (vimeoState === 2) return cb(ok());
    vimeoWaiting.push(cb);
    if (vimeoState) return;
    vimeoState = 1;
    const s = document.createElement('script');
    s.src = 'https://player.vimeo.com/api/player.js';
    s.async = true;
    const done = () => { vimeoState = 2; vimeoWaiting.splice(0).forEach((f) => f(ok())); };
    s.onload = done; s.onerror = done;
    document.head.appendChild(s);
  };

  /* Image de couverture identique à celle de Vimeo (oEmbed public). Une seule requête par vidéo.
     hash : code d'accès d'une vidéo non répertoriée. */
  const coverCache = {};
  const vimeoCover = (id, hash) => {
    const key = id + '/' + (hash || '');
    if (coverCache[key]) return coverCache[key];
    const page = 'https://vimeo.com/' + id + (hash ? '/' + hash : '');
    return (coverCache[key] = fetch('https://vimeo.com/api/oembed.json?width=1280&url=' + encodeURIComponent(page))
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => (d && d.thumbnail_url) || null)
      .catch(() => null));
  };
  /* Pose l'image dans la vignette, en créant la balise si la fiche CMS n'avait pas d'image. */
  const setPoster = (frame, url) => {
    if (!url) return;
    let img = frame.querySelector('.vfs-poster');
    if (!img) {
      img = document.createElement('img');
      img.className = 'vfs-poster';
      img.alt = '';
      img.decoding = 'async';
      frame.insertBefore(img, frame.firstChild);
    }
    img.src = url;
  };

  /* ---------- 3. Vidéo du héro ---------- */
  const heroBox = q('[data-vf="hero"]');
  const heroData = q('[data-vf="hero-src"]');
  if (heroBox && heroData) {
    const src = (heroData.getAttribute('data-src') || '').trim();
    const vimeo = (heroData.getAttribute('data-vimeo') || '').trim();
    let started = false;
    const startHero = () => {
      if (started || (!src && !vimeo)) return;
      started = true;
      if (vimeo && window.Vimeo && window.Vimeo.Player) {
        const f = document.createElement('iframe');
        f.allow = 'autoplay; fullscreen; picture-in-picture';
        f.title = 'Vidéo de présentation';
        f.setAttribute('aria-hidden', 'true');
        f.src = 'https://player.vimeo.com/video/' + vimeo + '?background=1&autoplay=1&loop=1&muted=1&autopause=0&dnt=1';
        heroBox.prepend(f);
        new Vimeo.Player(f).on('play', () => f.classList.add('vfs-ready'));
        return;
      }
      if (!src) return;
      const v = silent(document.createElement('video'));
      v.src = src; v.loop = true; v.autoplay = true; v.preload = 'auto';
      v.setAttribute('loop', '');
      v.setAttribute('autoplay', '');
      v.setAttribute('aria-hidden', 'true');
      heroBox.prepend(v);
      v.play().catch(() => {});
      document.addEventListener('visibilitychange', () => { if (!document.hidden) v.play().catch(() => {}); });
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); startHero(); } }, { rootMargin: '200px' });
      io.observe(heroBox);
    } else { startHero(); }
  }

  /* ---------- 4. Bouton e-mail : copie l'adresse ---------- */
  const pill = document.getElementById('vfs-mail-pill');
  const copied = document.getElementById('vfs-copied');
  if (pill && copied) {
    pill.addEventListener('click', () => {
      const addr = (pill.getAttribute('href') || '').replace('mailto:', '');
      const show = () => { copied.classList.add('vfs-show'); setTimeout(() => copied.classList.remove('vfs-show'), 1800); };
      try { navigator.clipboard.writeText(addr).then(show).catch(() => {}); } catch (e) {}
    });
  }

  /* ---------- 5. Les films viennent de la Collection List ---------- */
  const filmsSection = q('[data-vf="films"]');
  const FILMS = [].slice.call(root.querySelectorAll('.vfs-film-src')).map((n) => {
    const img = n.querySelector('img');
    const t = n.querySelector('.vfs-film-title');
    const at = (k) => (n.getAttribute(k) || '').trim();
    return {
      title: t ? t.textContent.trim() : '',
      src: at('data-src'),
      vimeo: at('data-vimeo'),
      vvimeo: at('data-vvimeo'),
      vhash: at('data-vhash'),
      poster: img ? (img.getAttribute('src') || img.currentSrc || '') : ''
    };
  }).filter((f) => f.src || f.vimeo || f.vvimeo);

  if (!FILMS.length) { if (filmsSection) filmsSection.hidden = true; return; }

  /* La valeur du champ CMS « Mise en page des films » est recopiée dans data-films.
     Tout libellé contenant « vertical » bascule sur les trois vidéos 9:16. */
  const vertical = /ertical/i.test(root.getAttribute('data-films') || '');
  if (vertical) buildVertical(); else buildCarousel();

  /* ================= Mise en page A : carrousel 16:9 ================= */
  function buildCarousel() {
    const stage = q('[data-vf="stage"]');
    if (!stage) return;

    const reps = Math.max(1, Math.ceil(5 / FILMS.length));
    const items = Array.from({ length: FILMS.length * reps }, (_, i) => FILMS[i % FILMS.length]);
    const N = items.length;
    let center = Math.min(1, N - 1);
    let expandedCard = null;
    let dragX = 0, dragging = false, dragMoved = false;

    const live = document.createElement('p');
    live.className = 'vfs-sr-only';
    live.setAttribute('aria-live', 'polite');
    stage.after(live);

    const cards = items.map((f) => {
      const card = document.createElement('div');
      card.className = 'vfs-card';
      card.tabIndex = -1;
      card.setAttribute('role', 'button');
      card.dataset.title = f.title;
      card._film = f;
      card.innerHTML =
        '<span class="vfs-frame">' +
        (f.poster ? '<img class="vfs-poster" src="' + esc(f.poster) + '" alt="" loading="lazy" decoding="async">' : '') +
        '<span class="vfs-play"></span>' +
        '<span class="vfs-sound-hint">Cliquez pour agrandir avec le son</span>' +
        '<button class="vfs-close" type="button" aria-label="Réduire la vidéo">×</button>' +
        '</span><span class="vfs-label">' + esc(f.title) + '</span>';
      stage.appendChild(card);
      return card;
    });

    const nativeMedia = (card) => {
      const f = card._film, frame = card.querySelector('.vfs-frame');
      let v = null;
      const mount = () => {
        if (v || !f.src) return v;
        v = silent(document.createElement('video'));
        v.src = f.src; v.loop = true; v.preload = 'metadata';
        v.setAttribute('loop', '');
        if (f.poster) v.poster = f.poster;
        frame.insertBefore(v, frame.querySelector('.vfs-play'));
        return v;
      };
      return {
        play: () => { const el = mount(); if (!el) return Promise.resolve(); el.muted = true; return el.play(); },
        pause: () => { if (v) v.pause(); },
        expand: (restart) => {
          const el = mount(); if (!el) return;
          if (restart) { try { el.currentTime = 0; } catch (e) {} }
          el.muted = false; el.controls = true;
          el.play().catch(() => { el.muted = true; el.play().catch(() => {}); });
        },
        collapse: () => { if (!v) return; v.pause(); v.muted = true; v.controls = false; }
      };
    };

    const vimeoMedia = (card) => {
      const f = card._film, frame = card.querySelector('.vfs-frame');
      let iframe = null, player = null, lastTime = 0, wantPlay = false;
      const clear = () => { if (iframe) { iframe.remove(); iframe = null; player = null; } };
      const mount = (full, t) => {
        clear();
        iframe = document.createElement('iframe');
        iframe.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        iframe.title = f.title;
        iframe.src = full
          ? 'https://player.vimeo.com/video/' + f.vimeo + '?autoplay=1&muted=0&badge=0&autopause=0&byline=0&title=0&portrait=0&dnt=1#t=' + Math.floor(t || 0) + 's'
          : 'https://player.vimeo.com/video/' + f.vimeo + '?background=1&autopause=0&dnt=1';
        if (full) iframe.classList.add('vfs-full');
        frame.insertBefore(iframe, frame.querySelector('.vfs-play'));
        player = new Vimeo.Player(iframe);
        const p = player, el = iframe;
        p.ready().then(() => {
          if (!full) { if (lastTime) p.setCurrentTime(lastTime).catch(() => {}); if (!wantPlay) p.pause().catch(() => {}); }
          p.on('play', () => el.classList.add('vfs-ready'));
          if (!full) p.on('pause', () => el.classList.remove('vfs-ready'));
          if (full || wantPlay) el.classList.add('vfs-ready');
        }).catch(() => {});
        p.on('timeupdate', (d) => { lastTime = d.seconds; });
      };
      return {
        play: () => { wantPlay = true; if (!iframe || iframe.classList.contains('vfs-full')) mount(false); else if (player) player.play().catch(() => {}); return Promise.resolve(); },
        pause: () => { wantPlay = false; if (player) player.pause().catch(() => {}); },
        expand: (restart) => { wantPlay = false; mount(true, restart ? 0 : lastTime); },
        collapse: () => { wantPlay = false; clear(); }
      };
    };

    cards.forEach((c) => { c._media = nativeMedia(c); });

    if (FILMS.some((f) => f.vimeo)) {
      loadVimeo((ok) => {
        if (!ok) return;
        cards.forEach((c) => {
          if (!c._film.vimeo) return;
          const old = c.querySelector('video');
          if (old) { old.pause(); old.removeAttribute('src'); old.load(); old.remove(); }
          c._media = vimeoMedia(c);
        });
        /* Sur ordinateur, la vignette reprend l'image de couverture de Vimeo. */
        if (innerWidth > 640) {
          cards.forEach((c) => {
            const f = c._film;
            if (f.vimeo) vimeoCover(f.vimeo).then((u) => setPoster(c.querySelector('.vfs-frame'), u));
          });
        }
      });
    }

    const offsetOf = (i) => { let d = ((i - center) % N + N) % N; if (d > N / 2) d -= N; return d; };
    const posOf = (d) => (Math.abs(d) <= 2 ? String(d) : 'far');

    function layout(animate) {
      cards.forEach((card, i) => {
        const d = offsetOf(i);
        const next = posOf(d);
        const prev = card.dataset.pos;
        const hidden = !animate || (prev && (prev === 'far' || Math.abs(+prev) === 2) && (next === 'far' || Math.abs(+next) === 2));
        if (hidden) card.classList.add('vfs-no-anim');
        card.dataset.pos = next;
        const visible = Math.abs(d) <= 1;
        card.tabIndex = visible ? 0 : -1;
        card.setAttribute('aria-hidden', visible ? 'false' : 'true');
        card.setAttribute('aria-label', d === 0 ? card.dataset.title + ' : agrandir et lire avec le son' : 'Afficher ' + card.dataset.title + ' au centre');
      });
      void stage.offsetWidth;
      cards.forEach((c) => c.classList.remove('vfs-no-anim'));
    }

    const stopPreview = (card) => { card._media.pause(); card.classList.remove('vfs-is-playing'); };
    const playCentre = () => {
      const c = cards[center];
      if (!c || expandedCard) return;
      const p = c._media.play();
      if (p && p.then) p.then(() => c.classList.add('vfs-is-playing')).catch(() => {});
    };

    function goTo(index) {
      index = ((index % N) + N) % N;
      if (index === center) return;
      const wasExpanded = !!expandedCard;
      if (wasExpanded) collapse(true);
      cards.forEach(stopPreview);
      center = index;
      layout(true);
      live.textContent = cards[center].dataset.title + ', film ' + ((center % FILMS.length) + 1) + ' sur ' + FILMS.length;
      if (wasExpanded) expand(cards[center], false);
      else if (coarse && !reduce) playCentre();
    }
    const go = (dir) => goTo(center + dir);

    function expand(card, scroll) {
      expandedCard = card;
      stage.classList.add('vfs-expanded');
      card._media.expand(scroll === false);
      card.classList.add('vfs-is-playing');
      if (scroll !== false) setTimeout(() => stage.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }), 120);
    }
    function collapse(keepStage) {
      if (!expandedCard) return;
      expandedCard._media.collapse();
      expandedCard.classList.remove('vfs-is-playing');
      expandedCard = null;
      if (!keepStage) stage.classList.remove('vfs-expanded');
    }

    const prevBtn = q('[data-vf="prev"]'), nextBtn = q('[data-vf="next"]');
    if (prevBtn) prevBtn.addEventListener('click', () => go(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => go(1));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && expandedCard) { collapse(false); return; }
      if (!expandedCard && !(document.activeElement && document.activeElement.closest('[data-vf="carousel"]'))) return;
      if (e.target.tagName === 'VIDEO' || e.target.tagName === 'IFRAME') return;
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    });

    document.addEventListener('click', (e) => {
      if (expandedCard && !e.target.closest('.vfs-card[data-pos="0"]') && !e.target.closest('.vfs-arrow')) collapse(false);
    });

    cards.forEach((card, i) => {
      const start = () => {
        if (expandedCard || ['-1', '0', '1'].indexOf(card.dataset.pos) === -1) return;
        const p = card._media.play();
        if (p && p.then) p.then(() => card.classList.add('vfs-is-playing')).catch(() => {});
      };
      const stop = () => { if (expandedCard !== card) stopPreview(card); };
      card.addEventListener('mouseenter', start);
      card.addEventListener('mouseleave', stop);
      card.addEventListener('focus', start);
      card.addEventListener('blur', stop);
      card.querySelector('.vfs-close').addEventListener('click', (e) => { e.stopPropagation(); collapse(false); card.focus({ preventScroll: true }); });
      const activate = (e) => {
        if (card.dataset.pos === '0') { if (!expandedCard) { e.stopPropagation(); expand(card, true); } }
        else { e.stopPropagation(); goTo(i); }
      };
      card.addEventListener('click', (e) => { if (!dragMoved) activate(e); });
      card.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target === card) { e.preventDefault(); activate(e); }
      });
    });

    stage.addEventListener('pointerdown', (e) => {
      if (expandedCard || e.pointerType === 'mouse') return;
      dragging = true; dragMoved = false; dragX = e.clientX;
      stage.dataset.dragging = 'true';
    });
    stage.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false; delete stage.dataset.dragging;
      const dx = e.clientX - dragX;
      if (Math.abs(dx) > 40) { dragMoved = true; go(dx < 0 ? 1 : -1); setTimeout(() => { dragMoved = false; }, 60); }
    });
    stage.addEventListener('pointercancel', () => { dragging = false; delete stage.dataset.dragging; });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { if (coarse && !reduce) playCentre(); }
          else { cards.forEach(stopPreview); }
        });
      }, { threshold: 0.35 });
      io.observe(stage);
    }

    layout(false);
  }

  /* ================= Mise en page B : trois vidéos verticales 9:16 ================= */
  function buildVertical() {
    const row = q('[data-vf="vrow"]');
    if (!row) return;
    let openCard = null, playerEl = null;

    const idOf = (f) => f.vvimeo || f.vimeo;
    const vimeoUrl = (f, params) =>
      'https://player.vimeo.com/video/' + idOf(f) + '?' + (f.vvimeo && f.vhash ? 'h=' + f.vhash + '&' : '') + params;

    const cards = FILMS.map((f) => {
      const card = document.createElement('div');
      card.className = 'vfs-vcard';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', f.title + ' : agrandir et lire avec le son');
      card._film = f;
      card.innerHTML =
        '<span class="vfs-box"><span class="vfs-frame">' +
        '<span class="vfs-play"></span>' +
        '<span class="vfs-sound-hint">Cliquez pour agrandir avec le son</span>' +
        '</span></span><span class="vfs-label">' + esc(f.title) + '</span>';
      row.appendChild(card);
      return card;
    });

    /* Aperçu muet dans la vignette : Vimeo si un identifiant existe, sinon le fichier Bunny. */
    const preview = (card) => {
      const f = card._film, frame = card.querySelector('.vfs-frame');
      let node = null, player = null, lastTime = 0, wantPlay = false;
      const mount = () => {
        if (node) return;
        if (idOf(f) && window.Vimeo && window.Vimeo.Player) {
          /* La vignette affiche l'image de couverture de Vimeo (la fiche CMS n'a qu'une image 16:9). */
          vimeoCover(idOf(f), f.vvimeo ? f.vhash : '').then((u) => setPoster(frame, u));
          node = document.createElement('iframe');
          node.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
          node.referrerPolicy = 'strict-origin-when-cross-origin';
          node.title = f.title;
          node.src = vimeoUrl(f, 'background=1&autopause=0&dnt=1');
          frame.insertBefore(node, frame.querySelector('.vfs-play'));
          player = new Vimeo.Player(node);
          const el = node, p = player;
          p.ready().then(() => {
            if (!wantPlay) p.pause().catch(() => {});
            /* Sur ordinateur, l'image de couverture reste visible tant que la vidéo ne joue pas. */
            if (innerWidth <= 640) el.classList.add('vfs-ready');
            else {
              p.on('play', () => el.classList.add('vfs-ready'));
              p.on('pause', () => el.classList.remove('vfs-ready'));
              if (wantPlay) el.classList.add('vfs-ready');
            }
          }).catch(() => {});
          player.on('timeupdate', (d) => { lastTime = d.seconds; });
        } else if (f.src) {
          node = silent(document.createElement('video'));
          node.src = f.src; node.loop = true; node.preload = 'metadata';
          node.setAttribute('loop', '');
          frame.insertBefore(node, frame.querySelector('.vfs-play'));
          node.addEventListener('loadeddata', () => node.classList.add('vfs-ready'));
        }
      };
      return {
        mount,
        play: () => { wantPlay = true; mount(); if (player) player.play().catch(() => {}); else if (node && node.play) node.play().catch(() => {}); },
        pause: () => { wantPlay = false; if (player) player.pause().catch(() => {}); else if (node && node.pause) node.pause(); },
        time: () => lastTime || (node && node.currentTime) || 0
      };
    };
    cards.forEach((c) => { c._p = preview(c); });

    /* Les trois lecteurs ne se montent qu'à l'approche de la rangée. */
    const mountAll = () => loadVimeo(() => cards.forEach((c) => c._p.mount()));
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); mountAll(); } }, { rootMargin: '300px' });
      io.observe(row);
    } else { mountAll(); }

    function geometry(card) {
      const b = card.querySelector('.vfs-box').getBoundingClientRect();
      const rr = row.getBoundingClientRect();
      const mobile = innerWidth <= 640;
      const sc = mobile
        ? Math.max(1, Math.min((rr.width * 0.82) / b.width, (innerHeight * 0.72) / b.height))
        : Math.max(1, Math.min(1.4, (innerHeight * 0.86) / b.height));
      return { sc: sc, w: b.width * sc, top: b.top - rr.top + b.height / 2, dx: (b.left + b.width / 2) - (rr.left + rr.width / 2) };
    }

    function mountFull(card, target) {
      const f = card._film;
      if (idOf(f) && window.Vimeo && window.Vimeo.Player) {
        const el = document.createElement('iframe');
        el.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
        el.referrerPolicy = 'strict-origin-when-cross-origin';
        el.title = f.title;
        el.src = vimeoUrl(f, 'autoplay=1&muted=0&badge=0&autopause=0&byline=0&title=0&portrait=0&dnt=1') + '#t=' + Math.floor(card._p.time()) + 's';
        target.insertBefore(el, target.firstChild);
      } else if (f.src) {
        const v = document.createElement('video');
        v.src = f.src; v.controls = true; v.playsInline = true; v.autoplay = true;
        v.setAttribute('playsinline', '');
        v.setAttribute('controls', '');
        target.insertBefore(v, target.firstChild);
        v.play().catch(() => { v.muted = true; v.setAttribute('muted', ''); v.play().catch(() => {}); });
      }
    }

    function expand(card) {
      if (openCard) collapse(true);
      openCard = card;
      cards.forEach((c) => { c._p.pause(); c.classList.remove('vfs-is-playing'); });
      row.classList.add('vfs-expanded');
      const g = geometry(card);
      playerEl = document.createElement('div');
      playerEl.className = 'vfs-vplayer';
      playerEl.innerHTML = '<button class="vfs-close" type="button" aria-label="Réduire la vidéo">×</button>';
      playerEl.style.width = g.w + 'px';
      playerEl.style.top = g.top + 'px';
      playerEl.style.transform = 'translate(calc(-50% + ' + g.dx + 'px), -50%) scale(' + (1 / g.sc) + ')';
      playerEl.style.opacity = '.6';
      row.appendChild(playerEl);
      playerEl.querySelector('.vfs-close').addEventListener('click', (e) => {
        e.stopPropagation(); const c = openCard; collapse(false); if (c) c.focus({ preventScroll: true });
      });
      mountFull(card, playerEl);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (!playerEl) return;
        playerEl.style.transform = 'translate(-50%, -50%)';
        playerEl.style.opacity = '1';
      }));
      setTimeout(() => row.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }), 80);
    }

    function collapse(instant) {
      if (!openCard) return;
      const c = openCard, el = playerEl;
      openCard = null; playerEl = null;
      row.classList.remove('vfs-expanded');
      if (!el) return;
      const media = el.querySelector('iframe, video');
      if (media) media.remove();
      if (instant) { el.remove(); return; }
      const g = geometry(c);
      el.style.transform = 'translate(calc(-50% + ' + g.dx + 'px), -50%) scale(' + (1 / g.sc) + ')';
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 450);
    }

    addEventListener('resize', () => {
      if (!openCard || !playerEl) return;
      const g = geometry(openCard);
      playerEl.style.width = g.w + 'px';
      playerEl.style.top = g.top + 'px';
    });
    document.addEventListener('click', (e) => { if (openCard && !e.target.closest('.vfs-vplayer')) collapse(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && openCard) { const c = openCard; collapse(false); c.focus({ preventScroll: true }); }
    });

    cards.forEach((card) => {
      const start = () => { if (openCard) return; card._p.play(); card.classList.add('vfs-is-playing'); };
      const stop = () => { if (openCard === card) return; card._p.pause(); card.classList.remove('vfs-is-playing'); };
      card.addEventListener('mouseenter', start);
      card.addEventListener('mouseleave', stop);
      card.addEventListener('focus', start);
      card.addEventListener('blur', stop);
      const activate = (e) => { e.stopPropagation(); if (openCard !== card) expand(card); else collapse(false); };
      card.addEventListener('click', activate);
      card.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target === card) { e.preventDefault(); activate(e); }
      });
    });
  }
})();

/* ---------- Apparitions au défilement (ancien footer de la page) ---------- */
(() => {
  const r = document.querySelector('[data-vf="root"]');
  if (!r || !('IntersectionObserver' in window)) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const targets = [];
  const mark = (el, delay) => {
    if (!el) return;
    el.setAttribute('data-rev', '');
    if (delay) el.style.setProperty('--rd', delay + 'ms');
    targets.push(el);
  };

  mark(r.querySelector('.vfs-logo'), 150);
  mark(r.querySelector('[data-vf="h1"]'), 0);
  r.querySelectorAll('.vfs-needs li').forEach((li, i) => mark(li, 90 + i * 90));
  mark(r.querySelector('[data-vf="hook"]'), 150);
  mark(r.querySelector('[data-vf="carousel"]'), 0);
  mark(r.querySelector('[data-vf="vrow"]'), 0);
  mark(r.querySelector('[data-vf="seoh2"]'), 0);
  mark(r.querySelector('[data-vf="seotext"]'), 100);
  mark(r.querySelector('.vfs-cta'), 0);
  mark(r.querySelector('.vfs-footer-card'), 0);

  const reveal = (el) => el.classList.add('vfs-rev-in');
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); }
    }
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
  targets.forEach((el) => io.observe(el));

  /* Filet de sécurité : on ne révèle que ce qui est déjà à l'écran. */
  setTimeout(() => {
    targets.forEach((el) => {
      if (el.classList.contains('vfs-rev-in')) return;
      const b = el.getBoundingClientRect();
      if (b.top < innerHeight && b.bottom > 0) { reveal(el); io.unobserve(el); }
    });
  }, 1200);
})();
