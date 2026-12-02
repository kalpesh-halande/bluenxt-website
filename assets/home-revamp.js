/* ============================================================================
   bluenxt — Flagship Interactive Homepage Engine
   All data, videos, images, links, and forms powered by real local assets.
   ============================================================================ */
(() => {
  const docEl = document.documentElement;

  const isMotionOff = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    docEl.getAttribute('data-motion') === 'off';

  /* --------------------------------------------------------------------------
     1. Header Scroll, Mobile Menu, Progress Bar, Motion Toggle
     -------------------------------------------------------------------------- */
  const header = document.querySelector('.site-header');
  const progressBar = document.querySelector('.progress-bar');
  const menuBtn = document.querySelector('.menu-btn');

  let scrollRaf = 0;
  function updateScroll() {
    scrollRaf = 0;
    const y = window.scrollY || 0;
    if (header) header.classList.toggle('scrolled', y > 20);
    if (progressBar) {
      const max = docEl.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
  }
  window.addEventListener(
    'scroll',
    () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScroll);
    },
    { passive: true }
  );
  updateScroll();

  const navBackdrop = document.getElementById('nav-backdrop');
  const drawerClose = document.getElementById('drawer-close');

  function setDrawerOpen(open) {
    if (!header) return;
    header.classList.toggle('open', open);
    document.body.classList.toggle('drawer-open', open);
    if (menuBtn) menuBtn.setAttribute('aria-expanded', String(open));
    if (navBackdrop) navBackdrop.classList.toggle('is-open', open);
  }

  if (menuBtn && header) {
    menuBtn.addEventListener('click', () => {
      setDrawerOpen(!header.classList.contains('open'));
    });
    if (drawerClose) {
      drawerClose.addEventListener('click', () => setDrawerOpen(false));
    }
    if (navBackdrop) {
      navBackdrop.addEventListener('click', () => setDrawerOpen(false));
    }
    header.querySelectorAll('nav a, nav .drawer-foot button').forEach((el) => {
      el.addEventListener('click', () => setDrawerOpen(false));
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && header.classList.contains('open')) {
        setDrawerOpen(false);
        menuBtn.focus();
      }
    });
  }

  const motionToggle = document.getElementById('motion-toggle');
  function syncMotionVideos() {
    const paused = isMotionOff();
    document.querySelectorAll('video[data-ambient]').forEach((v) => {
      if (paused) v.pause();
      else v.play().catch(() => {});
    });
    if (motionToggle) {
      motionToggle.setAttribute('aria-pressed', String(paused));
      motionToggle.textContent = paused ? 'Resume motion' : 'Pause motion';
    }
  }
  if (motionToggle) {
    motionToggle.addEventListener('click', () => {
      const nextOff = docEl.getAttribute('data-motion') !== 'off';
      docEl.setAttribute('data-motion', nextOff ? 'off' : 'on');
      syncMotionVideos();
    });
  }

  /* --------------------------------------------------------------------------
     2. Hero 10X Interactive Orbit Engine
     -------------------------------------------------------------------------- */
  const orbitWrap = document.getElementById('orbit-nodes');
  const ORBIT_WORDS = [
    { label: 'Collaborative', rx: 44, ry: 22, angle: 0.2, speed: 0.22 },
    { label: 'Personalised', rx: 44, ry: 22, angle: 1.5, speed: 0.22 },
    { label: 'Seamless', rx: 44, ry: 22, angle: 2.8, speed: 0.22 },
    { label: 'Continuous', rx: 44, ry: 22, angle: 4.1, speed: 0.22 },
    { label: 'Integrated', rx: 36, ry: 34, angle: 0.8, speed: -0.17 },
    { label: 'Anytime', rx: 36, ry: 34, angle: 2.9, speed: -0.17 },
    { label: 'Anywhere', rx: 36, ry: 34, angle: 5.0, speed: -0.17 },
  ];

  if (orbitWrap) {
    const nodes = ORBIT_WORDS.map((item) => {
      const el = document.createElement('span');
      el.className = 'orbit-node';
      el.textContent = item.label;
      orbitWrap.appendChild(el);
      return { ...item, el };
    });

    let t0 = performance.now();
    let tiltX = 0;
    let tiltY = 0;

    const stage = document.querySelector('.hero-stage');
    if (stage && window.matchMedia('(hover: hover)').matches) {
      stage.addEventListener(
        'pointermove',
        (ev) => {
          const r = stage.getBoundingClientRect();
          tiltX = ((ev.clientX - r.left) / r.width - 0.5) * 14;
          tiltY = ((ev.clientY - r.top) / r.height - 0.5) * 14;
        },
        { passive: true }
      );
      stage.addEventListener('pointerleave', () => {
        tiltX = 0;
        tiltY = 0;
      });
    }

    function renderOrbit(now) {
      const dt = (now - t0) / 1000;
      t0 = now;
      const move = !isMotionOff();
      const compact = window.innerWidth <= 640 ? 0.78 : 1;
      for (const n of nodes) {
        if (move) n.angle += n.speed * dt;
        const x = 50 + Math.cos(n.angle) * n.rx * compact;
        const y = 50 + Math.sin(n.angle) * n.ry;
        const depth = (Math.sin(n.angle) + 1) / 2; // 0..1
        const scale = 0.86 + depth * 0.2;
        const opacity = 0.62 + depth * 0.38;
        n.el.style.left = `${x.toFixed(2)}%`;
        n.el.style.top = `${y.toFixed(2)}%`;
        n.el.style.opacity = opacity.toFixed(2);
        n.el.style.transform = `translate(calc(-50% + ${(tiltX * (depth - 0.3)).toFixed(1)}px), calc(-50% + ${(tiltY * (depth - 0.3)).toFixed(1)}px)) scale(${scale.toFixed(3)})`;
      }
      requestAnimationFrame(renderOrbit);
    }
    requestAnimationFrame(renderOrbit);
  }

  /* --------------------------------------------------------------------------
     3. Section 1 — Four Shifts + 41s Sound Video Sync
     -------------------------------------------------------------------------- */
  const shiftVideo = document.getElementById('foundations-video');
  const shiftSoundBtn = document.getElementById('foundations-sound');
  const shiftPlayBtn = document.getElementById('foundations-play');
  const shiftProgress = document.getElementById('foundations-progress');
  const shiftItems = [...document.querySelectorAll('.shift-item')];
  let activeShift = 0;
  let shiftUserLocked = false;

  function setShift(idx) {
    activeShift = idx % shiftItems.length;
    shiftItems.forEach((el, i) => {
      el.classList.toggle('is-active', i === activeShift);
      el.setAttribute('aria-current', i === activeShift ? 'true' : 'false');
    });
  }

  shiftItems.forEach((el, idx) => {
    el.addEventListener('click', () => {
      shiftUserLocked = true;
      setShift(idx);
    });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        shiftUserLocked = true;
        setShift(idx);
      }
    });
  });

  if (shiftVideo) {
    shiftVideo.addEventListener('timeupdate', () => {
      if (shiftVideo.duration && shiftProgress) {
        const pct = (shiftVideo.currentTime / shiftVideo.duration) * 100;
        shiftProgress.style.width = `${pct.toFixed(1)}%`;
        if (!shiftUserLocked) {
          const idx = Math.min(shiftItems.length - 1, Math.floor((pct / 100) * shiftItems.length));
          if (idx !== activeShift) setShift(idx);
        }
      }
    });

    if (shiftSoundBtn) {
      shiftSoundBtn.addEventListener('click', () => {
        if (shiftVideo.muted) {
          shiftVideo.muted = false;
          shiftVideo.currentTime = 0;
          shiftVideo.play().catch(() => {});
          shiftSoundBtn.textContent = 'Mute sound';
          if (shiftPlayBtn) shiftPlayBtn.textContent = 'Pause';
        } else {
          shiftVideo.muted = true;
          shiftSoundBtn.textContent = 'Play with sound';
        }
      });
    }

    if (shiftPlayBtn) {
      shiftPlayBtn.addEventListener('click', () => {
        if (shiftVideo.paused) {
          shiftVideo.play().catch(() => {});
          shiftPlayBtn.textContent = 'Pause';
        } else {
          shiftVideo.pause();
          shiftPlayBtn.textContent = 'Play';
        }
      });
    }
  }

  setInterval(() => {
    if (!shiftUserLocked && !isMotionOff() && shiftItems.length) {
      setShift(activeShift + 1);
    }
  }, 4800);

  /* --------------------------------------------------------------------------
     4. Section 3 — HR Reboot 5-Shift Concentric Orbital Stage
     -------------------------------------------------------------------------- */
  const rebootRows = [...document.querySelectorAll('.reboot-row')];
  const rbRingGroups = [...document.querySelectorAll('.rb2-ring-group')];
  const rbHub = document.getElementById('rb2-hub');
  const rbStep = document.getElementById('rb2-step');
  const rbLabel = document.getElementById('rb2-label');
  let activeReboot = 0;
  let rebootManual = false;

  function setReboot(idx) {
    if (!rebootRows.length) return;
    activeReboot = idx % rebootRows.length;
    const activeBtn = rebootRows[activeReboot];
    const targetRing = activeBtn.getAttribute('data-ring') || 'outcomes';
    const labelText = activeBtn.getAttribute('data-label') || '';

    rebootRows.forEach((btn, i) => {
      const on = i === activeReboot;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });

    rbRingGroups.forEach((group) => {
      group.classList.toggle('is-lit', group.getAttribute('data-ring-group') === targetRing);
    });

    if (rbHub) {
      const hubLit = targetRing === 'hub';
      rbHub.style.transform = hubLit ? 'translate(-50%, -50%) scale(1.07)' : 'translate(-50%, -50%)';
      rbHub.style.boxShadow = hubLit
        ? '0 0 0 2px rgba(127, 230, 255, 0.9), 0 0 72px rgba(0, 180, 236, 0.58)'
        : '0 0 0 1px rgba(127, 230, 255, 0.56), 0 0 56px rgba(0, 180, 236, 0.36)';
    }

    if (rbStep) rbStep.textContent = `0${activeReboot + 1} / 05`;
    if (rbLabel && labelText) rbLabel.textContent = labelText;
  }

  rebootRows.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      rebootManual = true;
      setReboot(idx);
    });
  });

  setReboot(0);

  setInterval(() => {
    if (!rebootManual && !isMotionOff() && rebootRows.length) {
      setReboot(activeReboot + 1);
    }
  }, 4400);

  /* --------------------------------------------------------------------------
     5. Section 4 — Five Connected Capabilities Interactive Studio
     -------------------------------------------------------------------------- */
  const CAPABILITIES = [
    {
      id: 'consulting',
      title: 'Transformation Consulting 365',
      summary:
        'Diagnose · Architect · Enable · Embed · Execute. Strategy, organisation design, talent, rewards, and digital AI HR technology designed as one connected operating model.',
      href: 'transformation-consulting-365-2026.html',
      video: 'assets/v2/films/consulting-365-minute.mp4',
      poster: 'assets/v2/films/consulting-365-minute-poster.jpg',
      filmKey: 'consulting',
      sublinks: [
        { label: 'Strategy & Value', href: 'consulting-365-strategy-value.html' },
        { label: 'Organisation, Work & Workforce', href: 'consulting-365-organisation-work-workforce.html' },
        { label: 'Talent, Performance & Rewards', href: 'consulting-365-talent-performance-rewards.html' },
        { label: 'Engagement & Experience', href: 'consulting-365-engagement-experience.html' },
        { label: 'Digital, AI & HR Technology', href: 'consulting-365-digital-ai-hr-technology.html' },
      ],
    },
    {
      id: 'wios',
      title: 'Work Intelligence OS',
      summary:
        'Visible · Connected · Intelligent. One structured foundation connecting work architecture, skills, roles, talent intelligence, and real-time analytics across six modules.',
      href: 'work-intelligence-platform-2026.html',
      video: 'assets/v2/films/os-hero-loop.mp4',
      poster: 'assets/v2/films/os-hero-loop-poster.jpg',
      filmKey: 'os',
      sublinks: [
        { label: 'HRMS', href: 'os-hrms.html' },
        { label: 'inHRsight', href: 'os-inhrsight.html' },
        { label: 'OneClickHR', href: 'os-oneclickhr.html' },
        { label: 'Orbit', href: 'os-orbit.html' },
        { label: 'Pioneers', href: 'os-pioneers.html' },
        { label: 'TalentXler', href: 'os-talentxler.html' },
      ],
    },
    {
      id: 'agentic',
      title: 'Agentic HR',
      summary:
        'Augment · Integrate · Orchestrate. Redesign tasks and decisions first, then deploy governed digital colleagues and HR digital buddies directly into the flow of work.',
      href: 'agentic-hr-2026.html',
      video: 'assets/v2/films/digital-colleague.mp4',
      poster: 'assets/v2/films/digital-colleague-poster.jpg',
      filmKey: 'agentic',
      sublinks: [
        { label: 'Use Case & Value', href: 'agentic-hr-use-case-value.html' },
        { label: 'Work & Task Redesign', href: 'agentic-hr-work-task-redesign.html' },
        { label: 'HR Digital Buddy', href: 'agentic-hr-hr-digital-buddy.html' },
        { label: 'Custom Agent Build', href: 'agentic-hr-custom-agent-build.html' },
        { label: 'Digital Colleagues Integration', href: 'agentic-hr-digital-colleagues-integration.html' },
      ],
    },
    {
      id: 'academy',
      title: 'Academy',
      summary:
        'Know · Plan · Show · Do. Practical capability-building labs where HR teams learn design thinking, reinvent real processes, and build live HR AI agents.',
      href: 'academy-2026.html',
      video: 'assets/v2/films/academy-inside.mp4',
      poster: 'assets/v2/films/academy-inside-poster.jpg',
      filmKey: 'academy',
      sublinks: [
        { label: 'Building HR AI Agents', href: 'academy-building-hr-ai-agents.html' },
        { label: 'Design Thinking for HR', href: 'academy-design-thinking-for-hr.html' },
        { label: 'Process Reinvention Lab', href: 'academy-process-reinvention-lab.html' },
        { label: 'Transformation Capability', href: 'academy-transformation-capability.html' },
        { label: 'Enterprise Academies', href: 'academy-enterprise-academies.html' },
      ],
    },
    {
      id: 'ngs',
      title: 'Next Gen Services',
      summary:
        'Deliver · Improve · Scale. Specialist HR delivery models combining human practitioners and AI agents — from GCCs and co-sourcing to Agents-as-a-Service.',
      href: 'next-gen-services.html',
      video: 'assets/home2/os-motion.mp4',
      poster: 'assets/home2/os-motion-end.jpg',
      filmKey: 'os-motion',
      sublinks: [
        { label: 'GCC for HR', href: 'ngs-gcc-for-hr.html' },
        { label: 'Agents as a Service', href: 'ngs-agents-as-a-service.html' },
        { label: 'HR Talent as a Service', href: 'ngs-hr-talent-as-a-service.html' },
        { label: 'Managed Services', href: 'ngs-managed-services.html' },
        { label: 'Co-Source', href: 'ngs-co-source.html' },
        { label: 'Insource', href: 'ngs-insource.html' },
        { label: 'Medical Insurance', href: 'ngs-medical-insurance.html' },
      ],
    },
  ];

  const capCards = [...document.querySelectorAll('.cap-card')];
  const capStudioTitle = document.getElementById('cap-studio-title');
  const capStudioDesc = document.getElementById('cap-studio-desc');
  const capStudioLinks = document.getElementById('cap-studio-links');
  const capStudioCta = document.getElementById('cap-studio-cta');
  const capStudioVideo = document.getElementById('cap-studio-video');
  const capStudioTheatreBtn = document.getElementById('cap-studio-theatre');

  function selectCapability(idx) {
    const cap = CAPABILITIES[idx];
    if (!cap) return;
    capCards.forEach((c, i) => c.classList.toggle('is-selected', i === idx));
    if (capStudioTitle) capStudioTitle.textContent = cap.title;
    if (capStudioDesc) capStudioDesc.textContent = cap.summary;
    if (capStudioCta) {
      capStudioCta.setAttribute('href', cap.href);
      capStudioCta.querySelector('.cap-cta-text').textContent = `Explore ${cap.title}`;
    }
    if (capStudioTheatreBtn) {
      capStudioTheatreBtn.setAttribute('data-film', cap.filmKey);
    }
    if (capStudioLinks) {
      capStudioLinks.innerHTML = cap.sublinks
        .map((s) => `<a href="${s.href}">${s.label} ↗</a>`)
        .join('');
    }
    if (capStudioVideo && capStudioVideo.getAttribute('data-src') !== cap.video) {
      capStudioVideo.setAttribute('data-src', cap.video);
      capStudioVideo.poster = cap.poster;
      capStudioVideo.src = cap.video;
      if (!isMotionOff()) capStudioVideo.play().catch(() => {});
    }
  }

  capCards.forEach((card, idx) => {
    card.addEventListener('mouseenter', () => selectCapability(idx));
    card.addEventListener('focusin', () => selectCapability(idx));
  });
  selectCapability(0);

  /* --------------------------------------------------------------------------
     6. Section 6 — Who We Are (Vision / Mission / Purpose Switcher)
     -------------------------------------------------------------------------- */
  const whoTabs = [...document.querySelectorAll('.who-tab')];
  const whoImgs = [...document.querySelectorAll('.who-photo-card img')];
  const whoCapK = document.getElementById('who-cap-k');
  const whoCapT = document.getElementById('who-cap-t');
  const WHO_ITEMS = [
    { k: 'Our vision', t: 'People, work and intelligence thrive together.' },
    { k: 'Our mission', t: 'Create possibilities every day.' },
    { k: 'Our purpose', t: 'Architect intelligence that creates outcomes.' },
  ];

  let activeWho = 0;
  let whoManual = false;
  function setWho(idx) {
    activeWho = idx % whoTabs.length;
    whoTabs.forEach((btn, i) => {
      btn.classList.toggle('is-active', i === activeWho);
      btn.setAttribute('aria-pressed', String(i === activeWho));
    });
    whoImgs.forEach((img, i) => img.classList.toggle('is-active', i === activeWho));
    if (whoCapK) whoCapK.textContent = WHO_ITEMS[activeWho].k;
    if (whoCapT) whoCapT.textContent = WHO_ITEMS[activeWho].t;
  }

  whoTabs.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      whoManual = true;
      setWho(idx);
    });
  });

  setInterval(() => {
    if (!whoManual && !isMotionOff() && whoTabs.length) {
      setWho(activeWho + 1);
    }
  }, 5200);

  /* --------------------------------------------------------------------------
     8. Section 7 — Animated Metric Counters & Partnership Selector
     -------------------------------------------------------------------------- */
  const counterEls = [...document.querySelectorAll('[data-count]')];
  if (counterEls.length && typeof IntersectionObserver !== 'undefined') {
    const countIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          countIO.unobserve(el);
          const target = Number(el.getAttribute('data-count')) || 0;
          const suffix = el.getAttribute('data-suffix') || '';
          if (isMotionOff()) {
            el.textContent = target.toLocaleString() + suffix;
            continue;
          }
          const duration = 1100;
          const start = performance.now();
          const tick = (now) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            const val = Math.round(target * eased);
            el.textContent = val.toLocaleString() + suffix;
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.2 }
    );
    counterEls.forEach((el) => countIO.observe(el));
  }

  const partnerCards = [...document.querySelectorAll('.partner-card')];
  const partnerSummary = document.getElementById('partner-summary');
  const partnerBtn = document.getElementById('partner-cta-btn');

  partnerCards.forEach((card) => {
    card.addEventListener('click', () => {
      partnerCards.forEach((c) => {
        const on = c === card;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', String(on));
      });
      const name = card.getAttribute('data-model') || '';
      const desc = card.getAttribute('data-desc') || '';
      if (partnerSummary) {
        partnerSummary.innerHTML = `<strong>${name}</strong> — ${desc}`;
      }
      if (partnerBtn) {
        partnerBtn.setAttribute('data-message', `I would like to explore the ${name} partnership model.`);
      }
    });
  });

  /* --------------------------------------------------------------------------
     9. Section 9 — Knowledge Hub powered by window.blueNxtResources
     -------------------------------------------------------------------------- */
  const RES_IMAGES = [
    'assets/v2/home/res-1.webp',
    'assets/v2/home/res-2.webp',
    'assets/v2/home/res-3.webp',
    'assets/v2/home/res-4.webp',
    'assets/v2/home/res-5.webp',
    'assets/v2/home/res-6.webp',
  ];

  const resGrid = document.getElementById('res-grid');
  const resCount = document.getElementById('res-count');
  const filterTabs = [...document.querySelectorAll('.filter-tab')];
  const readerDialog = document.getElementById('reader-dialog');

  function openResource(id) {
    const list = window.blueNxtResources || [];
    const item = list.find((r) => r.id === id);
    if (!item || !readerDialog) return;

    const img = readerDialog.querySelector('#reader-img');
    const badge = readerDialog.querySelector('#reader-badge');
    const title = readerDialog.querySelector('#reader-title');
    const byline = readerDialog.querySelector('#reader-byline');
    const summary = readerDialog.querySelector('#reader-summary');
    const sections = readerDialog.querySelector('#reader-sections');
    const discussBtn = readerDialog.querySelector('#reader-discuss');

    if (img) {
      img.src = RES_IMAGES[item.image] || RES_IMAGES[0];
      img.alt = item.alt || item.title;
    }
    if (badge) badge.textContent = item.badge;
    if (title) title.textContent = item.title;
    if (byline) byline.textContent = `${item.byline} · 1 min read`;
    if (summary) summary.textContent = item.summary;
    if (sections) {
      sections.innerHTML = (item.sections || [])
        .map((s) => `<div><h3>${s.title}</h3><p>${s.text}</p></div>`)
        .join('');
    }
    if (discussBtn) {
      discussBtn.setAttribute('data-interest', item.interest || 'Transformation Consulting 365');
      discussBtn.setAttribute('data-message', `I just read "${item.title}" and would like to discuss how this applies to our organisation.`);
    }
    readerDialog.showModal();
  }

  function renderResources(cat = 'all') {
    const list = window.blueNxtResources || [];
    const filtered = cat === 'all' ? list : list.filter((r) => r.category === cat);
    if (resCount) {
      resCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'resource' : 'resources'} shown`;
    }
    if (!resGrid) return;
    resGrid.innerHTML = filtered
      .map(
        (r) => `
      <li class="res-card">
        <button class="res-card-btn" type="button" data-open-resource="${r.id}">
          <span class="res-img">
            <img src="${RES_IMAGES[r.image] || RES_IMAGES[0]}" alt="${r.alt || r.title}" loading="lazy" width="640" height="400">
          </span>
          <span class="res-body">
            <span class="res-meta">${r.badge}</span>
            <h3>${r.title}</h3>
            <p>${r.summary}</p>
            <span class="res-foot">
              <span>${r.byline} · 1 min read</span>
              <span aria-hidden="true">↗</span>
            </span>
          </span>
        </button>
      </li>`
      )
      .join('');

    resGrid.querySelectorAll('[data-open-resource]').forEach((btn) => {
      btn.addEventListener('click', () => openResource(btn.getAttribute('data-open-resource')));
    });
  }

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      filterTabs.forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));
      renderResources(tab.getAttribute('data-cat') || 'all');
    });
  });
  renderResources('all');

  /* --------------------------------------------------------------------------
     10. Interactive Film Theatre Modal (Multi-Film Playlist)
     -------------------------------------------------------------------------- */
  const FILMS = {
    foundations: {
      title: 'Why HR must change · 41s',
      src: 'assets/home2/home-foundations-v2.mp4',
      poster: 'assets/home2/home-foundations-v2.jpg',
    },
    reboot: {
      title: 'HR Reboot Film',
      src: 'assets/home2/hr-reboot-film.mp4',
      poster: 'assets/home2/hr-reboot-film.jpg',
    },
    consulting: {
      title: 'Transformation Consulting 365 in a minute',
      src: 'assets/v2/films/consulting-365-minute.mp4',
      poster: 'assets/v2/films/consulting-365-minute-poster.jpg',
    },
    os: {
      title: 'Work Intelligence OS',
      src: 'assets/v2/films/os-hero-loop.mp4',
      poster: 'assets/v2/films/os-hero-loop-poster.jpg',
    },
    agentic: {
      title: 'Digital Colleagues in Agentic HR',
      src: 'assets/v2/films/digital-colleague.mp4',
      poster: 'assets/v2/films/digital-colleague-poster.jpg',
    },
    academy: {
      title: 'Inside bluenxt Academy',
      src: 'assets/v2/films/academy-inside.mp4',
      poster: 'assets/v2/films/academy-inside-poster.jpg',
    },
    'os-motion': {
      title: 'Work Intelligence Motion Architecture',
      src: 'assets/home2/os-motion.mp4',
      poster: 'assets/home2/os-motion-end.jpg',
    },
  };

  const theatreDialog = document.getElementById('theatre-dialog');
  const theatreVideo = document.getElementById('theatre-video');
  const theatreTitle = document.getElementById('theatre-title');
  const theatreChips = [...document.querySelectorAll('.theatre-chip')];

  function loadTheatreFilm(key) {
    const f = FILMS[key] || FILMS.foundations;
    if (theatreTitle) theatreTitle.textContent = f.title;
    if (theatreVideo) {
      theatreVideo.poster = f.poster;
      theatreVideo.src = f.src;
      theatreVideo.muted = false;
      theatreVideo.play().catch(() => {});
    }
    theatreChips.forEach((c) => {
      c.setAttribute('aria-pressed', String(c.getAttribute('data-film') === key));
    });
  }

  document.addEventListener('click', (ev) => {
    const trigger = ev.target.closest('[data-film]');
    if (!trigger) return;
    const key = trigger.getAttribute('data-film');
    if (trigger.classList.contains('theatre-chip')) {
      loadTheatreFilm(key);
      return;
    }
    if (theatreDialog) {
      loadTheatreFilm(key);
      theatreDialog.showModal();
    }
  });

  if (theatreDialog && theatreVideo) {
    theatreDialog.addEventListener('close', () => {
      theatreVideo.pause();
    });
  }

  /* --------------------------------------------------------------------------
     11. Contact & Privacy Dialogs + Real FormSubmit Integration
     -------------------------------------------------------------------------- */
  const contactDialog = document.getElementById('contact-dialog');
  const privacyDialog = document.getElementById('privacy-dialog');
  const contactForm = document.getElementById('contact-form');
  const contactStatus = document.getElementById('contact-status');

  document.addEventListener('click', (ev) => {
    const cBtn = ev.target.closest('[data-contact]');
    if (cBtn && contactDialog) {
      if (readerDialog && readerDialog.open) readerDialog.close();
      const interest = cBtn.getAttribute('data-interest');
      const msg = cBtn.getAttribute('data-message');
      const sel = contactDialog.querySelector('select[name="interest"]');
      const ta = contactDialog.querySelector('textarea[name="message"]');
      if (sel && interest) sel.value = interest;
      if (ta && msg) ta.value = msg;
      if (contactStatus) contactStatus.textContent = '';
      contactDialog.showModal();
      return;
    }
    const dBtn = ev.target.closest('[data-dialog="privacy"]');
    if (dBtn && privacyDialog) {
      privacyDialog.showModal();
    }
  });

  document.querySelectorAll('dialog.modal').forEach((dlg) => {
    dlg.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => dlg.close());
    });
    dlg.addEventListener('click', (ev) => {
      if (ev.target === dlg) dlg.close();
    });
  });

  if (contactForm) {
    contactForm.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const fd = new FormData(contactForm);
      const data = Object.fromEntries(fd.entries());
      const ref = 'BN-' + Date.now().toString(36).toUpperCase().slice(-6);
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      if (contactStatus) contactStatus.textContent = 'Sending your conversation request…';

      try {
        const res = await fetch('https://formsubmit.co/ajax/connect@bluenxt.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            ...data,
            reference: ref,
            page: document.title,
            url: location.href,
            _subject: `bluenxt website: ${data.interest || 'Conversation request'} · ${ref}`,
            _template: 'table',
            _captcha: 'false',
          }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || String(json.success) !== 'true') throw new Error('send-failed');
        if (contactStatus) {
          contactStatus.textContent = `Thank you — your request (${ref}) has been sent to connect@bluenxt.com.`;
        }
        contactForm.reset();
      } catch (_err) {
        const mailto = `mailto:connect@bluenxt.com?subject=${encodeURIComponent(
          `bluenxt enquiry: ${data.interest || 'Conversation'} (${ref})`
        )}&body=${encodeURIComponent(
          `Name: ${data.name || ''}\nWork email: ${data.email || ''}\nOrganisation: ${data.organisation || ''}\nArea: ${data.interest || ''}\n\n${data.message || ''}`
        )}`;
        if (contactStatus) {
          contactStatus.innerHTML = `Ready to send directly via email: <a href="${mailto}" style="text-decoration:underline;color:#7fe6ff">Open pre-filled email to connect@bluenxt.com ↗</a>`;
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  /* --------------------------------------------------------------------------
     12. Scroll Reveals & Viewport Video Playback Management
     -------------------------------------------------------------------------- */
  const rvNodes = [...document.querySelectorAll('.rv')];
  if (rvNodes.length && !isMotionOff() && typeof IntersectionObserver !== 'undefined') {
    const rvIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            rvIO.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 }
    );
    rvNodes.forEach((n) => rvIO.observe(n));
  } else {
    rvNodes.forEach((n) => n.classList.add('in'));
  }

  // Play ambient section videos only when visible (performance-friendly)
  const ambientVideos = [...document.querySelectorAll('video[data-ambient]')];
  if (ambientVideos.length && typeof IntersectionObserver !== 'undefined') {
    const vidIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const v = entry.target;
          if (entry.isIntersecting && !isMotionOff()) {
            v.play().catch(() => {});
          } else {
            v.pause();
          }
        }
      },
      { threshold: 0.15 }
    );
    ambientVideos.forEach((v) => vidIO.observe(v));
  }

  syncMotionVideos();
})();
