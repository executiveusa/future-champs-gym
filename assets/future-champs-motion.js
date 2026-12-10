(() => {
  'use strict';

  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Dynamic copyright year
  document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = String(new Date().getFullYear());
  });

  // Progressive drop-in hydration for Glenn Singleton Jr.'s portrait, quote, and bio
  const founderFrames = [...document.querySelectorAll('[data-founder-portrait]')];
  const founderQuotes = [...document.querySelectorAll('[data-founder-quote]')];
  const founderBios = [...document.querySelectorAll('[data-founder-bio]')];
  if (founderFrames.length || founderQuotes.length || founderBios.length) {
    fetch('/founder/founder-data.json')
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (!data) return;
        if (data.portrait_url) {
          founderFrames.forEach(frame => {
            const img = document.createElement('img');
            img.src = data.portrait_url;
            img.alt = data.portrait_alt || 'Portrait of Glenn Singleton Jr.';
            img.className = 'founder-portrait-img';
            img.loading = 'lazy';
            frame.classList.add('has-photo');
            frame.replaceChildren(img);
          });
        }
        if (data.approved_by_founder && data.quote) {
          founderQuotes.forEach(el => { el.textContent = data.quote; });
        }
        if (data.approved_by_founder && Array.isArray(data.bio_paragraphs) && data.bio_paragraphs.length) {
          founderBios.forEach(box => {
            box.replaceChildren(...data.bio_paragraphs.map((text, idx) => {
              const p = document.createElement('p');
              p.className = 'body-copy';
              if (idx > 0) p.style.marginTop = '16px';
              p.textContent = text;
              return p;
            }));
          });
        }
      })
      .catch(() => {});
  }

  // Accessible mobile navigation drawer
  const toggleBtn = document.querySelector('[data-nav-toggle]');
  const drawer = document.querySelector('[data-mobile-drawer]');
  const closeBtn = document.querySelector('[data-nav-close]');
  const backdrop = document.querySelector('[data-nav-backdrop]');
  const mainEl = document.querySelector('main');
  const footerEl = document.querySelector('footer');

  const setDrawerState = open => {
    if (!drawer || !toggleBtn) return;
    drawer.hidden = !open;
    toggleBtn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('drawer-open', open);
    if (mainEl) mainEl.inert = open;
    if (footerEl) footerEl.inert = open;
    if (open) {
      closeBtn?.focus({ preventScroll: true });
    } else {
      toggleBtn.focus({ preventScroll: true });
    }
  };

  toggleBtn?.addEventListener('click', () => {
    const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    setDrawerState(!isOpen);
  });

  closeBtn?.addEventListener('click', () => setDrawerState(false));
  backdrop?.addEventListener('click', () => setDrawerState(false));

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && drawer && !drawer.hidden) {
      setDrawerState(false);
    }
  });

  // Editorial scroll reveal (bell -> cut -> breath -> impact -> stillness)
  // Content stays readable even before reveal; strictly honors prefers-reduced-motion.
  const revealItems = [...document.querySelectorAll('[data-reveal]')];
  if (!reducedMotion && 'IntersectionObserver' in window && revealItems.length) {
    root.classList.add('js-motion');
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-in'));
  }

  // Optional reading progress bar on long-form articles (rAF-throttled, no layout thrash)
  const progressBar = document.querySelector('[data-read-progress]');
  const articleEl = document.querySelector('[data-article-body]');
  if (progressBar && articleEl && !reducedMotion) {
    let ticking = false;
    const updateProgress = () => {
      ticking = false;
      const rect = articleEl.getBoundingClientRect();
      const total = Math.max(1, articleEl.offsetHeight - window.innerHeight * 0.6);
      const passed = Math.min(Math.max(-rect.top, 0), total);
      progressBar.style.transform = `scaleX(${(passed / total).toFixed(4)})`;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateProgress);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    updateProgress();
  }

  // Optional cinematic intro player (homepage only; knockdown beat revision deferred)
  const cinema = document.querySelector('[data-cinema]');
  const replay = document.querySelector('[data-replay]');
  const skip = document.querySelector('[data-skip]');
  const soundButton = document.querySelector('[data-sound]');
  const bell = document.querySelector('[data-bell]');
  const siteShell = document.querySelector('[data-site-shell]');

  if (cinema && siteShell) {
    const scenes = Object.fromEntries(
      [...cinema.querySelectorAll('[data-scene]')].map(el => [el.dataset.scene, el])
    );
    const videos = ['seattle', 'round', 'pickup']
      .map(key => scenes[key]?.querySelector('video'))
      .filter(Boolean);
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const saveData = Boolean(
      conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType || '') || conn?.effectiveType === 'slow-2g'
    );

    let timers = [];
    let running = false;
    let soundOn = false;

    const schedule = (fn, ms) => timers.push(setTimeout(fn, ms));
    const cancel = () => {
      timers.forEach(clearTimeout);
      timers = [];
    };
    const stopMedia = () => {
      for (const video of videos) {
        try {
          video.pause();
          video.currentTime = 0;
        } catch (_) {}
      }
      if (bell) {
        bell.pause();
        try {
          bell.currentTime = 0;
        } catch (_) {}
      }
    };
    const playBell = () => {
      if (!soundOn || !bell) return;
      bell.currentTime = 0;
      bell.play().catch(() => {});
    };
    const setScene = name => {
      for (const [key, el] of Object.entries(scenes)) {
        el.classList.toggle('active', key === name);
        el.setAttribute('aria-hidden', key === name ? 'false' : 'true');
      }
    };
    const finish = () => {
      if (!running) return;
      cancel();
      stopMedia();
      running = false;
      cinema.hidden = true;
      cinema.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-playing');
      siteShell.inert = false;
      siteShell.removeAttribute('aria-hidden');
      if (replay) replay.hidden = false;
      try {
        sessionStorage.setItem('fcIntroPlayed', '1');
      } catch (_) {}
    };
    const playSceneVideo = index => {
      const video = videos[index];
      if (!video || !running) return;
      video.muted = !soundOn;
      video.preload = 'auto';
      video.playsInline = true;
      try {
        video.load();
      } catch (_) {}
      video.play().catch(() => {
        if (running) finish();
      });
    };
    const play = ({ focusSkip = false } = {}) => {
      cancel();
      stopMedia();
      running = true;
      cinema.hidden = false;
      cinema.setAttribute('aria-hidden', 'false');
      siteShell.inert = true;
      siteShell.setAttribute('aria-hidden', 'true');
      document.body.classList.add('is-playing');
      setScene('seattle');
      playSceneVideo(0);
      if (focusSkip) skip?.focus({ preventScroll: true });

      schedule(() => {
        if (!running) return;
        videos[0]?.pause();
        setScene('round');
        playBell();
        playSceneVideo(1);
      }, 4200);
      schedule(() => {
        if (!running) return;
        videos[1]?.pause();
        setScene('pickup');
        playSceneVideo(2);
      }, 9500);
      schedule(() => {
        if (!running) return;
        videos[2]?.pause();
        setScene('title');
        playBell();
      }, 15700);
      schedule(finish, 18500);
    };

    skip?.addEventListener('click', finish);
    replay?.addEventListener('click', () => {
      soundOn = false;
      if (soundButton) {
        soundButton.setAttribute('aria-pressed', 'false');
        soundButton.textContent = 'Sound off';
      }
      play({ focusSkip: true });
    });
    soundButton?.addEventListener('click', () => {
      soundOn = !soundOn;
      soundButton.setAttribute('aria-pressed', String(soundOn));
      soundButton.textContent = soundOn ? 'Sound on' : 'Sound off';
      for (const video of videos) video.muted = !soundOn;
    });
    document.addEventListener('keydown', event => {
      if (running && event.key === 'Escape') finish();
    });

    // Auto-play cinematic intro (Seattle -> fight scene -> pickup -> Round 8 title)
    // once per session on first visit, or anytime via ?intro or footer Replay.
    // Still immediately skips for prefers-reduced-motion or Save-Data connections.
    let played = false;
    try {
      played = sessionStorage.getItem('fcIntroPlayed') === '1';
    } catch (_) {}
    if (!reducedMotion && !saveData && (!played || new URLSearchParams(window.location.search).has('intro'))) {
      play();
    } else if (replay) {
      replay.hidden = false;
    }
  }

  /* 6. Light / Dark Mode + English / Español Pill Toggles (All Pages) */
  const ES_MAP = {
    'The Corner': 'La Esquina',
    'Watch': 'Ver',
    'Gyms': 'Gimnasios',
    'Founder': 'Fundador',
    'About': 'Acerca de',
    'Home': 'Inicio',
    'Coaches': 'Entrenadores',
    'Fighters': 'Peleadores',
    'Menu': 'Menú',
    'Close': 'Cerrar',
    'Suggest a story': 'Sugerir historia',
    'Every fighter starts somewhere.': 'Todo peleador empieza en algún lugar.',
    'Beginning fighters, coaches, and independent Washington gyms.': 'Peleadores principiantes, entrenadores y gimnasios independientes de Washington.',
    'Read The Corner': 'Leer La Esquina',
    'Explore gyms': 'Ver gimnasios',
    'Explore WA gyms': 'Ver gimnasios de WA',
    'All': 'Todos',
    'Start Here': 'Empieza Aquí',
    'In Their Corner': 'En Su Esquina',
    'The Work': 'El Trabajo',
    'Ringside': 'Al Pie del Ring',
    'Read story': 'Leer historia',
    'All stories': 'Todas las historias',
    'Read': 'Leer',
    'Submit tip': 'Enviar idea',
    'Open video desk': 'Ver videos',
    'Washington Gyms': 'Gimnasios de Washington',
    'All gyms & coaches': 'Todos los gimnasios y entrenadores',
    'Profile': 'Perfil',
    'About Glenn': 'Sobre Glenn',
    'Our origin': 'Nuestro origen',
    'Get the dispatch.': 'Recibe las historias.',
    'New stories when they drop. 18+ only.': 'Nuevas historias cuando salgan. Solo mayores de 18.',
    'Join': 'Unirme',
    'Suggest a story or partner with us': 'Sugerir una historia o colaborar',
    'Publication': 'Publicación',
    'Organization': 'Organización',
    'Our Story': 'Nuestra Historia',
    'Social Purpose': 'Propósito Social',
    'Work With Us': 'Colabora',
    'Watch opening film': 'Ver video inicial',
    'Seattle boxing stories and independent Washington gyms.': 'Historias de boxeo en Seattle y gimnasios independientes de Washington.',
    'Why We Document the Beginning': 'Por Qué Documentamos el Comienzo',
    'How We Protect Young Fighters on Camera': 'Cómo Protegemos a los Jóvenes Peleadores en Cámara',
    'How Future Champs Works': 'Cómo Funciona Future Champs',
    'Know a Gym or Coach?': '¿Conoces un Gimnasio o Entrenador?',
    'First Cut (In Review)': 'Primer Corte (En Revisión)',
    'Filmed in a Washington gym.': 'Filmado en un gimnasio de Washington.',
    'Meet the coaches.': 'Conoce a los entrenadores.',
    'About Future Champs.': 'Sobre Future Champs.',
    'Work with Future Champs.': 'Colabora con Future Champs.',
    'The TOJO Legacy.': 'El Legado TOJO.',
    'Page not found.': 'Página no encontrada.',
    'Thank you for reaching out.': 'Gracias por escribirnos.'
  };

  const applyTheme = theme => {
    const t = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = t;
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(t === 'dark'));
      btn.textContent = t === 'dark' ? 'Light' : 'Dark';
    });
    try { localStorage.setItem('fc_theme', t); } catch (_) {}
  };

  const applyLang = lang => {
    const l = lang === 'es' ? 'es' : 'en';
    document.documentElement.lang = l;
    const targets = document.querySelectorAll('a, button, h1, h2, h3, p, span');
    targets.forEach(el => {
      if (el.hasAttribute('data-theme-toggle') || el.hasAttribute('data-lang-toggle')) return;
      if (el.children.length > 1) return;
      const orig = el.dataset.enText || el.textContent.trim();
      if (!el.dataset.enText && ES_MAP[orig]) {
        el.dataset.enText = orig;
      }
      if (el.dataset.enText) {
        el.textContent = l === 'es' ? ES_MAP[el.dataset.enText] : el.dataset.enText;
      }
    });
    document.querySelectorAll('[data-lang-toggle]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(l === 'es'));
      btn.textContent = l === 'es' ? 'EN' : 'ES';
      btn.setAttribute('aria-label', l === 'es' ? 'Switch to English' : 'Cambiar a Español');
    });
    try { localStorage.setItem('fc_lang', l); } catch (_) {}
  };

  const makeToggles = className => {
    const wrap = document.createElement('div');
    wrap.className = className;
    const langBtn = document.createElement('button');
    langBtn.type = 'button';
    langBtn.className = 'util-pill';
    langBtn.setAttribute('data-lang-toggle', '');
    langBtn.textContent = 'ES';

    const themeBtn = document.createElement('button');
    themeBtn.type = 'button';
    themeBtn.className = 'util-pill';
    themeBtn.setAttribute('data-theme-toggle', '');
    themeBtn.textContent = 'Dark';

    langBtn.addEventListener('click', () => {
      applyLang(document.documentElement.lang === 'es' ? 'en' : 'es');
    });
    themeBtn.addEventListener('click', () => {
      applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
    });

    wrap.append(langBtn, themeBtn);
    return wrap;
  };

  const headerActions = document.querySelector('.header-actions');
  if (headerActions) {
    headerActions.prepend(makeToggles('util-toggles'));
  }
  const drawerFoot = document.querySelector('.mobile-drawer-foot');
  if (drawerFoot) {
    drawerFoot.prepend(makeToggles('mobile-drawer-toggles'));
  }

  let savedTheme = 'light';
  let savedLang = 'en';
  try {
    savedTheme = localStorage.getItem('fc_theme') || 'light';
    savedLang = localStorage.getItem('fc_lang') || 'en';
  } catch (_) {}
  applyTheme(savedTheme);
  if (savedLang === 'es') applyLang('es');

  const headerEl = document.querySelector('.site-header');
  if (headerEl) {
    const syncScroll = () => headerEl.classList.toggle('is-scrolled', window.scrollY > 12);
    window.addEventListener('scroll', syncScroll, { passive: true });
    syncScroll();
  }
})();
