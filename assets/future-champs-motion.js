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
    // Navigation & Global Chrome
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
    'Publication': 'Publicación',
    'Organization': 'Organización',
    'Our Story': 'Nuestra Historia',
    'Social Purpose': 'Propósito Social',
    'Work With Us': 'Colabora',
    'Watch opening film': 'Ver video inicial',
    'Rights & participation': 'Derechos y participación',
    'Social purpose & governance': 'Propósito social y gobernanza',
    'Seattle boxing stories and independent Washington gyms.': 'Historias de boxeo en Seattle y gimnasios independientes de Washington.',
    'Listings are independent. Contact each gym directly.': 'Los listados son independientes. Contacta a cada gimnasio directamente.',
    'Skip to content': 'Ir al contenido',

    // Home
    'Every fighter starts somewhere.': 'Todo peleador empieza en algún lugar.',
    'Beginning fighters, coaches, and independent Washington gyms.': 'Peleadores principiantes, entrenadores y gimnasios independientes de Washington.',
    'Read The Corner': 'Leer La Esquina',
    'Explore gyms': 'Ver gimnasios',
    'Explore WA gyms': 'Ver gimnasios de WA',
    'All': 'Todos',
    'All Topics': 'Todos los Temas',
    'All Gyms': 'Todos los Gimnasios',
    'All Washington': 'Todo Washington',
    'Start Here': 'Empieza Aquí',
    'In Their Corner': 'En Su Esquina',
    'The Work': 'El Trabajo',
    'Ringside': 'Al Pie del Ring',
    'Read story': 'Leer historia',
    'All stories': 'Todas las historias',
    'All Stories': 'Todas las Historias',
    'Read': 'Leer',
    'Submit tip': 'Enviar idea',
    'Open video desk': 'Ver videos',
    'Washington Gyms': 'Gimnasios de Washington',
    'All gyms & coaches': 'Todos los gimnasios y entrenadores',
    'All Washington gyms': 'Todos los gimnasios de Washington',
    'Back to all Washington gyms': 'Volver a todos los gimnasios de Washington',
    'Profile': 'Perfil',
    'About Glenn': 'Sobre Glenn',
    'Our origin': 'Nuestro origen',
    'Get the dispatch.': 'Recibe las historias.',
    'New stories when they drop. 18+ only.': 'Nuevas historias cuando salgan. Solo mayores de 18.',
    'Join': 'Unirme',
    'Suggest a story or partner with us': 'Sugerir una historia o colaborar',
    'Why We Document the Beginning': 'Por Qué Documentamos el Comienzo',
    'Most boxing coverage shows up after the highlight reel. We start at the gym door.': 'Casi toda la cobertura del boxeo llega hasta después de las luces. Nosotros empezamos en la puerta del gimnasio.',
    'How We Protect Young Fighters on Camera': 'Cómo Protegemos a los Jóvenes Peleadores en Cámara',
    'Our consent, guardian approval, and privacy rules before a single frame goes public.': 'Nuestras reglas de consentimiento, permiso de tutores y privacidad antes de publicar una sola toma.',
    'How Future Champs Works': 'Cómo Funciona Future Champs',
    'Independent Seattle boxing coverage built around real gyms, local coaches, and the latest up and coming fighters in Washington.': 'Cobertura independiente de boxeo en Seattle hecha alrededor de gimnasios reales, entrenadores locales y nuevos peleadores en Washington.',
    'Know a Gym or Coach?': '¿Conoces un Gimnasio o Entrenador?',
    'Send us a Washington fighter, coach, or gym worth filming.': 'Mándanos un peleador, entrenador o gimnasio de Washington que valga la pena filmar.',
    'First Cut (In Review)': 'Primer Corte (En Revisión)',
    'Filmed in a Washington gym.': 'Filmado en un gimnasio de Washington.',
    'Vertical Shorts': 'Cortos Verticales',
    'Photo pending review': 'Foto en revisión',
    'Video in review': 'Video en revisión',
    'Open for verified stories': 'Espacio abierto para historias verificadas',
    'See Boxing & Beignets': 'Ver Boxing & Beignets',
    'Dedicated to his father, Glenn "TOJO" Singleton Sr., and Muhammad Ali.': 'Dedicado a su padre, Glenn "TOJO" Singleton Sr., y a Muhammad Ali.',
    '"I always grew up around boxing, especially since my pops was close with Muhammad Ali. It was always in my blood."': '"Siempre crecí rodeado del boxeo, sobre todo porque mi papá era muy cercano a Muhammad Ali. Siempre lo llevé en la sangre."',
    'Coach Bret Summers. Amateur, pro, and Parkinson\'s boxing.': 'Coach Bret Summers. Boxeo amateur, profesional y programa para Parkinson.',
    'Sylvester "Doc" Barron & Michelle Damrill. Junior and adult training. First interview clip live.': 'Sylvester "Doc" Barron y Michelle Damrill. Clases para jóvenes y adultos. Primer clip de entrevista disponible.',
    'Coach Manny Dunham. Youth mentorship, women\'s, and adult boxing. First clip live; Coach Manny interview coming soon.': 'Coach Manny Dunham. Mentoría juvenil, boxeo femenil y adultos. Primer clip disponible; entrevista con Coach Manny próximamente.',

    // Watch
    'Interviews, short clips, and Washington gym videos.': 'Entrevistas, cortos y videos de gimnasios en Washington.',
    'Now Playing': 'Ya Disponible',
    'First cuts live.': 'Primeros cortes disponibles.',
    'Bilingual cuts from Barron\'s Boxing and Nomad Boxing Club are live below. More Washington gyms and interviews publish as they clear review.': 'Los cortes bilingües de Barron\'s Boxing y Nomad Boxing Club ya están disponibles abajo. Más gimnasios y entrevistas se publican al aprobarse.',
    'Play opening film': 'Ver video inicial',
    'Topics': 'Temas',
    'Videos & Shorts': 'Videos y Cortos',
    'Filter by topic or Washington gym.': 'Filtra por tema o gimnasio de Washington.',
    'Filter by topic.': 'Filtra por tema.',

    // Gyms Directory & Profiles
    'Northwest Washington': 'Noroeste de Washington',
    'Independent boxing gyms across Northwest Washington. Contact each gym directly to train.': 'Gimnasios independientes de boxeo en el noroeste de Washington. Contacta a cada gimnasio directamente para entrenar.',
    'Independent Directory': 'Directorio Independiente',
    'Read gym profile': 'Ver perfil del gimnasio',
    'Train Direct': 'Entrena Directo',
    'Future Champs does not take bookings or sell memberships. Contact each gym directly for classes and schedules.': 'Future Champs no vende membresías ni agenda clases. Contacta directamente a cada gimnasio para horarios.',
    'Meet the coaches': 'Conoce a los entrenadores',
    'Direct gym details': 'Datos directos del gimnasio',
    'Location': 'Ubicación',
    'Phone': 'Teléfono',
    'City': 'Ciudad',
    'Founded': 'Fundado',
    'Co-Owner': 'Copropietaria',
    'Interview': 'Entrevista',
    'Source': 'Fuente',
    'From the gym\'s website': 'Del sitio oficial del gimnasio',
    'Films & Clips': 'Videos y Cortos',
    'Future Champs Films & Clips': 'Videos y Cortos de Future Champs',

    // Barron's Boxing
    'Junior, adult, and private boxing training in Burlington with Sylvester "Doc" Barron and Michelle Damrill.': 'Entrenamiento de boxeo juvenil, para adultos y sesiones privadas en Burlington con Sylvester "Doc" Barron y Michelle Damrill.',
    'Founder & Coach': 'Fundador y Entrenador',
    'Sylvester "Doc" Barron is a U.S. Marine Corps veteran and former professional heavyweight boxer. After his fighting career, he founded Barron\'s Boxing in Burlington, where he coaches beginners and experienced athletes across Skagit Valley and North Washington.': 'Sylvester "Doc" Barron es veterano de los Marines de EE. UU. y exboxeador profesional de peso completo. Después de su carrera en el ring fundó Barron\'s Boxing en Burlington, donde entrena a principiantes y peleadores con experiencia en Skagit Valley y el norte de Washington.',
    'Co-owned with Michelle Damrill, Barron\'s offers junior and adult classes, open-gym sessions, private coaching, and multi-gym sparring sessions that give northern Washington fighters live ring experience.': 'Junto con la copropietaria Michelle Damrill, Barron\'s ofrece clases juveniles y para adultos, gimnasio abierto, entrenamiento privado y sesiones de sparring entre gimnasios del norte de Washington.',
    'Co-owned with Michelle Damrill, Barron\'s offers junior and adult classes, open-gym hours, private coaching, and multi-gym sparring sessions that give northern Washington fighters live ring experience.': 'Junto con la copropietaria Michelle Damrill, Barron\'s ofrece clases juveniles y para adultos, gimnasio abierto, entrenamiento privado y sesiones de sparring entre gimnasios del norte de Washington.',
    'Visit Barron\'s Boxing': 'Visitar Barron\'s Boxing',
    'Contact Barron\'s directly': 'Contacta a Barron\'s directo',
    'Contact Barron\'s Boxing directly for classes and hours.': 'Contacta a Barron\'s Boxing directamente para clases y horarios.',
    'Published (Dec 2026)': 'Publicada (Dic 2026)',
    'Filmed at Barron\'s Boxing in Burlington, Washington.': 'Filmado en Barron\'s Boxing en Burlington, Washington.',
    'Future Champs interview status: published (watch clip on profile).': 'Entrevista Future Champs: publicada (mira los clips en el perfil).',

    // Nomad Boxing Club
    'Youth mentorship, women\'s, and adult boxing in Seattle with Coach Manny Dunham.': 'Mentoría juvenil, boxeo femenil y para adultos en Seattle con Coach Manny Dunham.',
    'Manuel "Manny" Dunham founded Nomad Boxing Club in 2019. According to Nomad\'s own biography, he spent 27 years in boxing and brings that experience into coaching people with a wide range of fitness, youth mentorship, and competition goals.': 'Manuel "Manny" Dunham fundó Nomad Boxing Club en 2019. Según la biografía del club, suma 27 años en el boxeo formando jóvenes, mujeres y adultos en Seattle.',
    'Nomad\'s coaching staff also includes Coaches Gato and Isaiah, both mentored by Coach Bumblebee. Contact Nomad directly for class schedules.': 'El equipo de Nomad también incluye a los entrenadores Gato e Isaiah, formados por Coach Bumblebee. Contacta a Nomad directamente para horarios.',
    'Visit Nomad Boxing Club': 'Visitar Nomad Boxing Club',
    'Coaching biographies': 'Biografías de entrenadores',
    'Contact Nomad directly': 'Contacta a Nomad directo',
    'Contact Nomad Boxing Club directly for classes and hours.': 'Contacta a Nomad Boxing Club directamente para clases y horarios.',
    'Coming soon (Coach Manny Dunham)': 'Próximamente (Coach Manny Dunham)',
    'Portrait coming soon': 'Retrato próximamente',
    'First gym-floor and ringside clip from Seattle. Full Coach Manny Dunham interview coming soon.': 'Primer clip del gimnasio y al pie del ring en Seattle. Entrevista completa con Coach Manny Dunham próximamente.',
    'First gym clip live on profile. Coach Manny interview coming soon.': 'Primer clip del gimnasio disponible en el perfil. Entrevista con Coach Manny próximamente.',
    'In the News': 'En las Noticias',
    'Local TV stories and club videos from KING 5 and Nomad Boxing Club.': 'Reportajes locales de KING 5 y videos del club Nomad Boxing Club.',
    'Watch at original source': 'Ver en la fuente original',
    'View on Nomad\'s website': 'Ver en el sitio de Nomad',
    'Explore event coverage': 'Ver cobertura del evento',

    // Summers Boxing Club
    'Amateur, pro, and Parkinson\'s boxing in Arlington with Coach Bret Summers.': 'Boxeo amateur, profesional y programa para Parkinson en Arlington con Coach Bret Summers.',
    'Visit Summers Boxing Club': 'Visitar Summers Boxing Club',
    'Contact Summers directly': 'Contacta a Summers directo',
    'Contact Summers Boxing Club directly for classes and hours.': 'Contacta a Summers Boxing Club directamente para clases y horarios.',
    'Not yet filmed': 'Aún sin filmar',
    'Future Champs interview status: not yet published.': 'Entrevista Future Champs: aún no publicada.',

    // Events (Boxing & Beignets)
    'Glenn Singleton Jr.\'s recurring Pacific Northwest pop-up pairing fresh New Orleans beignets and chicory coffee from Taste of Nawlins with local Washington boxing gyms and interviews in The Corner.': 'El encuentro comunitario de Glenn Singleton Jr. en el noroeste del Pacífico que reúne beignets frescos y café de achicoria de Taste of Nawlins con gimnasios locales de Washington y entrevistas para La Esquina.',
    'Next Pop-Up': 'Próximo Encuentro',
    'Next Drop Coming Soon': 'Próxima Fecha Muy Pronto',
    'Taste of Nawlins pulls up with fresh beignets, chicory coffee, and red beans while Future Champs films coaches and fighters and brings community awareness to local Washington gyms.': 'Taste of Nawlins llega con beignets frescos, café de achicoria y frijoles rojos mientras Future Champs filma a entrenadores y peleadores para dar visibilidad a los gimnasios locales.',
    'Date & Time': 'Fecha y Hora',
    'Date TBA': 'Fecha por confirmar',
    'Host Gym / Location': 'Gimnasio Anfitrión / Ubicación',
    'Washington Gym TBA': 'Gimnasio en Washington por confirmar',
    'Food Partner': 'Aliado Gastronómico',
    'Visit Taste of Nawlins': 'Visitar Taste of Nawlins',
    'Host at your gym': 'Recíbelo en tu gimnasio',
    'How It Works': 'Cómo Funciona',
    'Two distinct brands, one community table': 'Dos proyectos distintos, una misma mesa comunitaria',
    'For Washington Gyms': 'Para Gimnasios de Washington',
    'Host a Pop-Up': 'Organiza un Encuentro',
    'Run a boxing gym in Seattle, Arlington, Burlington, or Puget Sound and want to host a Boxing & Beignets morning? Reach out directly.': '¿Diriges un gimnasio de boxeo en Seattle, Arlington, Burlington o Puget Sound y quieres recibir una mañana de Boxing & Beignets? Escríbenos directo.',
    'Contact Glenn & team': 'Contactar a Glenn y equipo',
    'Food & Catering': 'Comida y Catering',
    'See where Taste of Nawlins is cooking next, check the menu, or request catering for your own event.': 'Consulta dónde estará cocinando Taste of Nawlins, revisa el menú o pide catering para tu evento.',
    'Open Taste of Nawlins': 'Abrir Taste of Nawlins',

    // Founder, About, Get Involved, Coaches, Fighters, Blog
    'Founder & host of Future Champs. Seattle, Washington.': 'Fundador y conductor de Future Champs. Seattle, Washington.',
    'Family origin': 'Origen familiar',
    'About Future Champs': 'Sobre Future Champs',
    'About Future Champs.': 'Sobre Future Champs.',
    'Meet the coaches.': 'Conoce a los entrenadores.',
    'The coaches running local boxing gyms in Arlington, Burlington, and Seattle.': 'Los entrenadores al frente de gimnasios locales en Arlington, Burlington y Seattle.',
    'Work with Future Champs': 'Colabora con Future Champs',
    'Work with Future Champs.': 'Colabora con Future Champs.',
    'Suggest a Washington gym or coach to film, ask about episode sponsorship with MACS Digital Media, or connect as a local partner.': 'Sugiere un gimnasio o entrenador de Washington para filmar, pregunta por patrocinio de episodios con MACS Digital Media o conéctate como aliado local.',
    'How to Connect': 'Cómo Conectar',
    'List Your Gym': 'Registra Tu Gimnasio',
    'Suggest a Story': 'Sugerir una Historia',
    'Sponsor an Episode': 'Patrocina un Episodio',
    'Local Partners': 'Aliados Locales',
    'Send a message.': 'Envía un mensaje.',
    'Messages go directly to Glenn Singleton Jr. and MACS Digital Media.': 'Los mensajes llegan directo a Glenn Singleton Jr. y MACS Digital Media.',
    'Youth Safety': 'Seguridad Juvenil',
    '18+ inquiries only': 'Solo consultas para mayores de 18',
    'Full name': 'Nombre completo',
    'Email address': 'Correo electrónico',
    'How are you connecting?': '¿Cómo quieres conectar?',
    'Washington area': 'Zona de Washington',
    'Gym or organization (optional)': 'Gimnasio u organización (opcional)',
    'Your message or story suggestion': 'Tu mensaje o sugerencia de historia',
    'Submit inquiry': 'Enviar mensaje',
    'How We Work': 'Cómo Trabajamos',
    'What We Cover': 'Qué Cubrimos',
    'Current Status': 'Estado Actual',
    'Read founder profile': 'Ver perfil del fundador',
    'Read our story': 'Leer nuestra historia',
    'Up and coming boxers across Washington State.': 'Boxeadores emergentes en todo el estado de Washington.',
    'Consent first': 'Consentimiento primero',
    'Verified fighters only.': 'Solo peleadores verificados.',
    'No stock photos. No made-up names or records. Every fighter here is verified and approved.': 'Sin fotos de banco. Sin nombres ni récords inventados. Cada peleador aquí está verificado y aprobado.',
    'Fighter Profiles': 'Perfiles de Peleadores',
    'Profiles appear here once cleared with the fighter, coach, and family.': 'Los perfiles aparecen aquí una vez aprobados por el peleador, su entrenador y su familia.',
    'Stories, interviews, and notes from Washington boxing gyms.': 'Historias, entrevistas y crónicas desde gimnasios de boxeo en Washington.',
    'Featured Story': 'Historia Destacada',
    'Editorial Note': 'Nota Editorial',
    'Every story here is verified with the gym, coach, or fighter before it goes live.': 'Cada historia se verifica con el gimnasio, entrenador o peleador antes de publicarse.',
    'Visit video desk': 'Ir a videos',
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
    const targets = document.querySelectorAll('a, button, h1, h2, h3, h4, p, span, dt, dd, label, blockquote');
    targets.forEach(el => {
      if (el.hasAttribute('data-theme-toggle') || el.hasAttribute('data-lang-toggle')) return;
      if (el.children.length > 1) return;
      const raw = el.dataset.enText || el.textContent.replace(/\s+/g, ' ').trim();
      if (!el.dataset.enText && ES_MAP[raw]) {
        el.dataset.enText = raw;
      }
      if (el.dataset.enText && ES_MAP[el.dataset.enText]) {
        el.textContent = l === 'es' ? ES_MAP[el.dataset.enText] : el.dataset.enText;
      }
    });
    document.querySelectorAll('[data-lang-toggle]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(l === 'es'));
      btn.textContent = l === 'es' ? 'EN' : 'ES';
      btn.setAttribute('aria-label', l === 'es' ? 'Switch to English' : 'Cambiar a Español');
    });
    try { localStorage.setItem('fc_lang', l); } catch (_) {}
    window.dispatchEvent(new CustomEvent('fc:langchange', { detail: { lang: l } }));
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

  // Responsive Hero Video (Desktop 16:9 vs Mobile 9:16)
  const heroVid = document.querySelector('[data-hero-video]');
  if (heroVid) {
    const mq = window.matchMedia('(max-width: 768px)');
    const syncHeroVideo = () => {
      const mobile = mq.matches;
      const targetSrc = mobile ? heroVid.dataset.srcMobile : heroVid.dataset.srcDesktop;
      const targetPoster = mobile ? heroVid.dataset.posterMobile : heroVid.dataset.posterDesktop;
      const srcEl = heroVid.querySelector('source');
      if (targetPoster) heroVid.setAttribute('poster', targetPoster);
      if (srcEl && targetSrc && srcEl.getAttribute('src') !== targetSrc) {
        srcEl.setAttribute('src', targetSrc);
        heroVid.load();
        heroVid.play().catch(() => {});
      }
    };
    syncHeroVideo();
    if (mq.addEventListener) mq.addEventListener('change', syncHeroVideo);
  }
})();
