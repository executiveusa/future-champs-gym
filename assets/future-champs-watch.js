(() => {
  const esc = v => String(v ?? '').replace(/[&<>'"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[c]));

  const isDirectVideo = url => /\.(mp4|webm|mov)(\?.*)?$/i.test(String(url || ''));

  function renderMedia(v, ratioClass) {
    const poster = v.poster_url ? ' poster="' + esc(v.poster_url) + '"' : '';
    const aria = esc(v.title || 'Future Champs video');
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
      '<a class="btn btn-primary video-link-cta" href="' + esc(v.video_url) + '" target="_blank" rel="noopener noreferrer">Watch video</a>' +
      '</div>';
  }

  function renderBadges(v) {
    const parts = [];
    if (v.category) parts.push('<span class="lane-tag">' + esc(v.category) + '</span>');
    if (v.gym_name) parts.push('<span class="video-gym-tag">' + esc(v.gym_name) + '</span>');
    if (v.duration) parts.push('<span class="date-tag">' + esc(v.duration) + '</span>');
    if (v.bilingual) parts.push('<span class="video-lang-tag">EN + ES</span>');
    return '<div class="video-meta-row">' + parts.join('') + '</div>';
  }

  function renderShortCard(v) {
    return '<article class="short-card">' +
      renderMedia(v, 'video-frame--9x16') +
      renderBadges(v) +
      '<h4>' + esc(v.title) + '</h4>' +
      (v.dek ? '<p class="fine" style="margin-top:4px;">' + esc(v.dek) + '</p>' : '') +
      '</article>';
  }

  function renderAnchorCard(v) {
    return '<article class="watch-anchor-card">' +
      renderMedia(v, v.format === 'short' ? 'video-frame--9x16' : 'video-frame--16x9') +
      renderBadges(v) +
      '<h3>' + esc(v.title) + '</h3>' +
      (v.dek ? '<p class="body-copy">' + esc(v.dek) + '</p>' : '') +
      '</article>';
  }

  function renderPlaceholderShort(idx, title, label) {
    return '<article class="short-card">' +
      '<div class="drop-slot drop-slot--dark drop-slot--9x16" role="img" aria-label="Short ' + idx + ' video slot, 9:16">' +
      '<div class="drop-slot-head"><span class="drop-slot-badge' + (idx === '01' ? ' drop-slot-badge--red' : '') + '">Short ' + idx + '</span><span class="drop-slot-ratio">9:16</span></div>' +
      '<div class="drop-slot-body"><span class="drop-slot-title">' + esc(title) + '</span><span class="drop-slot-meta">Video in review</span></div>' +
      '</div>' +
      '<h4>' + esc(label) + '</h4>' +
      '</article>';
  }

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
        '<div class="drop-slot-head"><span class="drop-slot-badge drop-slot-badge--red">Video &middot; In Review</span><span class="drop-slot-ratio">16:9</span></div>' +
        '<div class="drop-slot-body"><span class="drop-slot-title">First Cut: Beginning Fighters</span><span class="drop-slot-meta">Video in review</span></div></div>' +
        '<h3>First Cut (In Review)</h3>' +
        '<p class="body-copy">Filmed in a Washington gym.</p></article>';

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
      '<div><span class="meta" style="display:block;margin-bottom:12px;">Vertical Shorts</span>' +
      '<div class="shorts-strip">' + shortCards.join('') + '</div></div>';
  }

  function hydrateWatchDesk(items) {
    const grid = document.getElementById('watch-grid');
    if (!grid) return;
    const initialHtml = grid.innerHTML;
    let lane = 'all';
    let gym = 'all';

    const render = () => {
      const pub = items.filter(x => x && x.status === 'published' && x.video_url);
      let list = pub;
      if (lane !== 'all') list = list.filter(x => x.lane === lane);
      if (gym !== 'all') list = list.filter(x => x.gym === gym);

      if (!list.length) {
        if (lane === 'all' && gym === 'all' && !pub.length) {
          grid.innerHTML = initialHtml;
          return;
        }
        grid.className = 'watch-empty';
        grid.innerHTML = '<p class="fine">No public videos are published for this filter yet. Approved cuts appear here after rights and editorial review.</p>';
        return;
      }

      const anchors = list.filter(x => x.format === 'anchor');
      const shorts = list.filter(x => x.format !== 'anchor');

      if (anchors.length && shorts.length) {
        grid.className = 'watch-shelf';
        grid.innerHTML =
          '<div class="watch-anchors-stack">' + anchors.map(renderAnchorCard).join('') + '</div>' +
          '<div><span class="meta" style="display:block;margin-bottom:12px;">Vertical Shorts</span>' +
          '<div class="shorts-strip">' + shorts.map(renderShortCard).join('') + '</div></div>';
      } else if (shorts.length) {
        grid.className = 'shorts-strip shorts-strip--wide';
        grid.innerHTML = shorts.map(renderShortCard).join('');
      } else {
        grid.className = 'watch-anchors-grid';
        grid.innerHTML = anchors.map(renderAnchorCard).join('');
      }
    };

    document.querySelectorAll('[data-vlane]').forEach(btn => {
      btn.addEventListener('click', () => {
        lane = btn.dataset.vlane || 'all';
        document.querySelectorAll('[data-vlane]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        render();
      });
    });

    document.querySelectorAll('[data-vgym]').forEach(btn => {
      btn.addEventListener('click', () => {
        gym = btn.dataset.vgym || 'all';
        document.querySelectorAll('[data-vgym]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        render();
      });
    });

    render();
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

  fetch('/watch/videos.json')
    .then(r => (r.ok ? r.json() : []))
    .then(data => {
      const items = Array.isArray(data) ? data : [];
      hydrateHome(items);
      hydrateWatchDesk(items);
      hydrateGymClips(items);
    })
    .catch(() => {});
})();
