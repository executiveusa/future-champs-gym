(() => {
  const esc = v => String(v ?? '').replace(/[&<>'"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[c]));

  const isEs = () => document.documentElement.lang === 'es';
  const isDirectVideo = url => /\.(mp4|webm|mov)(\?.*)?$/i.test(String(url || ''));

  const CAT_ES = {
    'Start Here': 'Empieza Aquí',
    'In Their Corner': 'En Su Esquina',
    'The Work': 'El Trabajo',
    'Ringside': 'Al Pie del Ring'
  };

  function locTitle(v) {
    return (isEs() && v.title_es) ? v.title_es : v.title;
  }

  function locDek(v) {
    return (isEs() && v.dek_es) ? v.dek_es : v.dek;
  }

  function locCat(cat) {
    return (isEs() && CAT_ES[cat]) ? CAT_ES[cat] : cat;
  }

  function renderMedia(v, ratioClass) {
    const poster = v.poster_url ? ' poster="' + esc(v.poster_url) + '"' : '';
    const aria = esc(locTitle(v) || 'Future Champs video');
    if (isDirectVideo(v.video_url)) {
      const track = v.captions_url
        ? '<track kind="captions" src="' + esc(v.captions_url) + '" srclang="en" label="English" default>'
        : '';
      return '<div class="video-frame ' + ratioClass + '">' +
        '<video controls playsinline preload="metadata"' + poster + ' aria-label="' + aria + '">' +
        '<source src="' + esc(v.video_url) + '" type="video/mp4">' +
        track +
        '</video></div>';
    }
    return '<div class="video-frame ' + ratioClass + ' video-frame--link">' +
      (v.poster_url ? '<img src="' + esc(v.poster_url) + '" alt="' + aria + '" loading="lazy">' : '') +
      '<a class="btn btn-primary video-link-cta" href="' + esc(v.video_url) + '" target="_blank" rel="noopener noreferrer">' +
      (isEs() ? 'Ver video' : 'Watch video') + '</a></div>';
  }

  function renderBadges(v) {
    const parts = [];
    if (v.category) parts.push('<span class="lane-tag">' + esc(locCat(v.category)) + '</span>');
    if (v.gym_name) parts.push('<span class="video-gym-tag">' + esc(v.gym_name) + '</span>');
    if (v.duration) parts.push('<span class="date-tag">' + esc(v.duration) + '</span>');
    if (v.bilingual) parts.push('<span class="video-lang-tag">EN + ES</span>');
    return '<div class="video-meta-row">' + parts.join('') + '</div>';
  }

  function renderShortCard(v) {
    const dek = locDek(v);
    return '<article class="short-card">' +
      renderMedia(v, 'video-frame--9x16') +
      renderBadges(v) +
      '<h4>' + esc(locTitle(v)) + '</h4>' +
      (dek ? '<p class="fine" style="margin-top:4px;">' + esc(dek) + '</p>' : '') +
      '</article>';
  }

  function renderAnchorCard(v) {
    const dek = locDek(v);
    return '<article class="watch-anchor-card">' +
      renderMedia(v, v.format === 'short' ? 'video-frame--9x16' : 'video-frame--16x9') +
      renderBadges(v) +
      '<h3>' + esc(locTitle(v)) + '</h3>' +
      (dek ? '<p class="body-copy">' + esc(dek) + '</p>' : '') +
      '</article>';
  }

  function renderPlaceholderShort(idx, title, label) {
    return '<article class="short-card">' +
      '<div class="drop-slot drop-slot--dark drop-slot--9x16" role="img" aria-label="Short ' + idx + ' video slot, 9:16">' +
      '<div class="drop-slot-head"><span class="drop-slot-badge' + (idx === '01' ? ' drop-slot-badge--red' : '') + '">Short ' + idx + '</span><span class="drop-slot-ratio">9:16</span></div>' +
      '<div class="drop-slot-body"><span class="drop-slot-title">' + esc(title) + '</span><span class="drop-slot-meta">' +
      (isEs() ? 'Video en revisión' : 'Video in review') + '</span></div></div>' +
      '<h4>' + esc(label) + '</h4>' +
      '</article>';
  }

  let cachedItems = [];
  let activeLane = 'all';
  let activeGym = 'all';
  let watchInitialHtml = null;

  function hydrateHome(items) {
    const grid = document.getElementById('home-watch-grid');
    if (!grid) return;
    const pub = items.filter(x => x && x.status === 'published' && x.video_url);
    if (!pub.length) return;

    const anchor = pub.find(x => x.format === 'anchor') || null;
    const shorts = pub.filter(x => x.format === 'short').slice(0, 3);

    const anchorHtml = anchor
      ? renderAnchorCard(anchor)
      : '<article class="watch-anchor-card">' +
        '<div class="drop-slot drop-slot--dark drop-slot--16x9" role="img" aria-label="First cut video slot, 16:9">' +
        '<div class="drop-slot-head"><span class="drop-slot-badge drop-slot-badge--red">' +
        (isEs() ? 'Video &middot; En Revisión' : 'Video &middot; In Review') + '</span><span class="drop-slot-ratio">16:9</span></div>' +
        '<div class="drop-slot-body"><span class="drop-slot-title">' +
        (isEs() ? 'Primer Corte: Peleadores Principiantes' : 'First Cut: Beginning Fighters') + '</span><span class="drop-slot-meta">' +
        (isEs() ? 'Video en revisión' : 'Video in review') + '</span></div></div>' +
        '<h3>' + (isEs() ? 'Primer Corte (En Revisión)' : 'First Cut (In Review)') + '</h3>' +
        '<p class="body-copy">' + (isEs() ? 'Filmado en un gimnasio de Washington.' : 'Filmed in a Washington gym.') + '</p></article>';

    const fallbacks = [
      ['01', 'Why They Walked In', 'Start Here Cut'],
      ['02', 'Coach Wrapping Hands', 'In Their Corner'],
      ['03', 'Gym Floor Training', 'The Work Cut']
    ];
    const shortCards = [];
    for (let i = 0; i < 3; i++) {
      if (shorts[i]) shortCards.push(renderShortCard(shorts[i]));
      else shortCards.push(renderPlaceholderShort(fallbacks[i][0], fallbacks[i][1], fallbacks[i][2]));
    }

    grid.innerHTML = anchorHtml +
      '<div><span class="meta" style="display:block;margin-bottom:12px;">' +
      (isEs() ? 'Cortos Verticales' : 'Vertical Shorts') + '</span>' +
      '<div class="shorts-strip">' + shortCards.join('') + '</div></div>';
  }

  function renderWatchDesk(items) {
    const grid = document.getElementById('watch-grid');
    if (!grid) return;
    if (watchInitialHtml === null) watchInitialHtml = grid.innerHTML;

    const pub = items.filter(x => x && x.status === 'published' && x.video_url);
    let list = pub;
    if (activeLane !== 'all') list = list.filter(x => x.lane === activeLane);
    if (activeGym !== 'all') list = list.filter(x => x.gym === activeGym);

    if (!list.length) {
      if (activeLane === 'all' && activeGym === 'all' && !pub.length) {
        grid.innerHTML = watchInitialHtml;
        return;
      }
      grid.className = 'watch-empty';
      grid.innerHTML = '<p class="fine">' + (isEs()
        ? 'Todavía no hay videos publicados en este filtro. Los cortes aprobados aparecen aquí automáticamente.'
        : 'No public videos are published for this filter yet. Approved cuts appear here after rights and editorial review.') + '</p>';
      return;
    }

    const anchors = list.filter(x => x.format === 'anchor');
    const shorts = list.filter(x => x.format !== 'anchor');

    if (anchors.length && shorts.length) {
      grid.className = 'watch-shelf';
      grid.innerHTML =
        '<div class="watch-anchors-stack">' + anchors.map(renderAnchorCard).join('') + '</div>' +
        '<div><span class="meta" style="display:block;margin-bottom:12px;">' +
        (isEs() ? 'Cortos Verticales' : 'Vertical Shorts') + '</span>' +
        '<div class="shorts-strip">' + shorts.map(renderShortCard).join('') + '</div></div>';
    } else if (shorts.length) {
      grid.className = 'shorts-strip shorts-strip--wide';
      grid.innerHTML = shorts.map(renderShortCard).join('');
    } else {
      grid.className = 'watch-anchors-grid';
      grid.innerHTML = anchors.map(renderAnchorCard).join('');
    }
  }

  function hydrateGymClips(items) {
    const containers = document.querySelectorAll('[data-gym-watch]');
    if (!containers.length) return;
    containers.forEach(el => {
      const gymSlug = el.dataset.gymWatch;
      const list = items.filter(x => x && x.status === 'published' && x.video_url && x.gym === gymSlug);
      if (!list.length) return;
      el.innerHTML = '<div class="gym-clips-grid">' +
        list.map(v => v.format === 'short' ? renderShortCard(v) : renderAnchorCard(v)).join('') +
        '</div>';
    });
  }

  function renderAll() {
    hydrateHome(cachedItems);
    renderWatchDesk(cachedItems);
    hydrateGymClips(cachedItems);
  }

  document.querySelectorAll('[data-vlane]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeLane = btn.dataset.vlane || 'all';
      document.querySelectorAll('[data-vlane]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      renderWatchDesk(cachedItems);
    });
  });

  document.querySelectorAll('[data-vgym]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeGym = btn.dataset.vgym || 'all';
      document.querySelectorAll('[data-vgym]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      renderWatchDesk(cachedItems);
    });
  });

  window.addEventListener('fc:langchange', () => {
    if (cachedItems.length) renderAll();
  });

  fetch('/watch/videos.json')
    .then(r => (r.ok ? r.json() : []))
    .then(data => {
      cachedItems = Array.isArray(data) ? data : [];
      renderAll();
    })
    .catch(() => {});
})();
