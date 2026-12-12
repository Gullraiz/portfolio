/* ==========================================================================
   GULLRAIZ K. — LIQUID-GOLD INTERACTIVE ENGINE (SITE-WIDE STANDARD)
   Custom Cursor · Full-Site Three.js Gold Aura · Slot-Machine Odometers · Card Rims
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

  /* --------------------------------------------------------------------------
     1. ZERO-JS-OVERHEAD HARDWARE CURSOR + MAGNETIC CTA BUTTONS (60-144 FPS)
     -------------------------------------------------------------------------- */
  const luxCards = document.querySelectorAll('.lux-card');

  if (!prefersReducedMotion && hasFinePointer) {
    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      let raf = null;
      btn.addEventListener('pointermove', (e) => {
        if (raf) return;
        const cx = e.clientX;
        const cy = e.clientY;
        raf = requestAnimationFrame(() => {
          const rect = btn.getBoundingClientRect();
          const relX = cx - rect.left - rect.width / 2;
          const relY = cy - rect.top - rect.height / 2;
          btn.style.transform = `translate3d(${(relX * 0.15).toFixed(1)}px, ${(relY * 0.18).toFixed(1)}px, 0)`;
          raf = null;
        });
      }, { passive: true });
      btn.addEventListener('pointerleave', () => {
        if (raf) { cancelAnimationFrame(raf); raf = null; }
        btn.style.transform = 'translate3d(0, 0, 0)';
      }, { passive: true });
    });
  }

  /* --------------------------------------------------------------------------
     4. MECHANICAL SLOT-MACHINE / ODOMETER REELS ([data-odometer])
     -------------------------------------------------------------------------- */
  const odoElements = document.querySelectorAll('[data-odometer]');

  function buildOdometer(el) {
    const raw = (el.getAttribute('data-odometer') || el.textContent || '').trim();
    if (!raw || el.dataset.odoReady === '1') return;
    el.dataset.odoReady = '1';
    el.setAttribute('aria-label', raw);

    const wrap = document.createElement('span');
    wrap.className = 'odo-wrap';
    wrap.setAttribute('aria-hidden', 'true');

    let digitIndex = 0;
    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i];
      if (/\d/.test(ch)) {
        const targetDigit = parseInt(ch, 10);
        const col = document.createElement('span');
        col.className = 'odo-digit';

        const track = document.createElement('span');
        track.className = 'odo-track';

        // Build a 10+target vertical reel strip so it rolls like a slot machine!
        const spins = 10 + (digitIndex % 2) * 10 + targetDigit;
        for (let s = 0; s <= spins; s++) {
          const cell = document.createElement('span');
          cell.textContent = String(s % 10);
          track.appendChild(cell);
        }

        track.dataset.targetSteps = String(spins);
        track.style.transitionDelay = `${digitIndex * 75}ms`;
        col.appendChild(track);
        wrap.appendChild(col);
        digitIndex++;
      } else {
        const sym = document.createElement('span');
        sym.className = 'odo-sym';
        sym.textContent = ch;
        wrap.appendChild(sym);
      }
    }

    el.textContent = '';
    el.appendChild(wrap);
  }

  function spinOdometer(el) {
    if (prefersReducedMotion) return;
    const tracks = el.querySelectorAll('.odo-track');
    tracks.forEach((track) => {
      const steps = parseInt(track.dataset.targetSteps || '0', 10);
      track.style.transition = 'none';
      track.style.transform = 'translateY(0em)';
      // Force reflow so mechanical reel always spins smoothly from 0 -> target
      void track.offsetHeight;
      track.style.transition = '';
      track.style.transform = `translateY(-${steps * 1.06}em)`;
    });
  }

  odoElements.forEach(buildOdometer);

  if ('IntersectionObserver' in window) {
    const odoObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            spinOdometer(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    odoElements.forEach((el) => odoObserver.observe(el));
  } else {
    odoElements.forEach(spinOdometer);
  }

  // Re-spin numbers inside a card when hovered (throttled cleanly to 2.2s cooldown)
  luxCards.forEach((card) => {
    let lastSpin = 0;
    card.addEventListener('pointerenter', () => {
      const now = Date.now();
      if (now - lastSpin < 2200) return;
      lastSpin = now;
      card.querySelectorAll('[data-odometer]').forEach(spinOdometer);
    });
  });

  /* --------------------------------------------------------------------------
     5. MOBILE NAVIGATION DRAWER & SCROLL REVEAL
     -------------------------------------------------------------------------- */
  const menuToggle = document.getElementById('menuToggle');
  const primaryNav = document.getElementById('primaryNav');

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = primaryNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        primaryNav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* --------------------------------------------------------------------------
     6. EMAIL COPY, TOPIC PILLS, FORM & CLOCKS
     -------------------------------------------------------------------------- */
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.getAttribute('data-copy') || 'contact@gullraiz.com';
      try {
        await navigator.clipboard.writeText(email);
        const orig = copyEmailBtn.textContent;
        copyEmailBtn.textContent = 'Copied ✓';
        setTimeout(() => { copyEmailBtn.textContent = orig; }, 2000);
      } catch (_) {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(contactForm);
      const name = (formData.get('name') || '').toString().trim();
      const email = (formData.get('email') || '').toString().trim();
      const company = (formData.get('company') || '').toString().trim();
      const rawMessage = (formData.get('message') || '').toString().trim();
      const sourcePage = (formData.get('source_page') || window.location.href).toString().trim();
      const message = `Source Page: ${sourcePage}\n\n${rawMessage}`;

      if (!name || !email || !company) {
        if (formFeedback) formFeedback.textContent = 'Please fill in Name, Work Email, and Company.';
        return;
      }

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const btnTextSpan = submitBtn ? submitBtn.querySelector('span') : null;
      const origLabel = btnTextSpan ? btnTextSpan.textContent : 'Send Inquiry →';

      if (submitBtn) submitBtn.disabled = true;
      if (btnTextSpan) btnTextSpan.textContent = 'Sending...';
      if (formFeedback) formFeedback.textContent = 'Delivering your inquiry...';

      const sendClientBackup = async () => {
        const res = await fetch('https://formsubmit.co/ajax/contact@gullraiz.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            name,
            email,
            company,
            message,
            _subject: `[gullraiz.com Inquiry] ${name} - ${company}`,
            _replyto: email
          })
        });
        if (!res.ok) throw new Error('Backup failed');
        const json = await res.json().catch(() => ({}));
        if (json.success === false || json.success === 'false') throw new Error('Backup rejected');
      };

      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, company, message })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok) {
          if (formFeedback) {
            formFeedback.textContent = 'Inquiry sent! Delivered to contact@gullraiz.com.';
          }
          contactForm.reset();
        } else {
          // Client-side Backup 3: FormSubmit direct AJAX -> contact@gullraiz.com
          await sendClientBackup();
          if (formFeedback) {
            formFeedback.textContent = 'Inquiry sent via backup relay to contact@gullraiz.com!';
          }
          contactForm.reset();
        }
      } catch (_) {
        try {
          await sendClientBackup();
          if (formFeedback) {
            formFeedback.textContent = 'Inquiry sent via backup relay to contact@gullraiz.com!';
          }
          contactForm.reset();
        } catch (_2) {
          // Final Backup 4: Pre-filled mailto + WhatsApp prompt
          if (formFeedback) {
            formFeedback.textContent = 'Opening your email app (or click Contact Me for WhatsApp)...';
          }
          const subject = encodeURIComponent(`[Portfolio Inquiry] ${name} — ${company}`);
          const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nCompany: ${company}\n\n${message}`);
          window.location.href = `mailto:contact@gullraiz.com?subject=${subject}&body=${body}`;
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (btnTextSpan) btnTextSpan.textContent = origLabel;
      }
    });
  }

  const usClockEl = document.getElementById('usClock');
  const pkClockEl = document.getElementById('pkClock');
  function updateClocks() {
    const now = new Date();
    if (usClockEl) {
      usClockEl.textContent = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Chicago', hour: '2-digit', minute: '2-digit', hour12: true
      }).format(now);
    }
    if (pkClockEl) {
      pkClockEl.textContent = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit', hour12: true
      }).format(now);
    }
  }
  updateClocks();
  setInterval(updateClocks, 30000);

  /* --------------------------------------------------------------------------
     7. FULL-WEBSITE FIXED THREE.JS GOLDEN AURA WAVES & SPARSE EMBERS
     -------------------------------------------------------------------------- */
  function initGlobalThreeScene() {
    const canvas = document.getElementById('globalThreeCanvas');
    if (!canvas || typeof window.THREE === 'undefined') return;

    const THREE = window.THREE;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: false,
        powerPreference: 'high-performance'
      });
    } catch (_) {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / Math.max(window.innerHeight, 1), 0.1, 100);
    camera.position.set(0, 0, 14);

    function makeGlowTexture(innerRgba, midRgba) {
      const size = 128;
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      g.addColorStop(0, innerRgba);
      g.addColorStop(0.35, midRgba);
      g.addColorStop(0.72, 'rgba(232, 168, 73, 0.05)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
      const tex = new THREE.CanvasTexture(c);
      tex.needsUpdate = true;
      return tex;
    }

    const warmOrbTex = makeGlowTexture('rgba(255, 226, 158, 0.85)', 'rgba(232, 168, 73, 0.30)');
    const emberTex = makeGlowTexture('rgba(255, 244, 210, 1)', 'rgba(242, 178, 76, 0.55)');

    // Layer A: Soft Golden Ambient Light Orbs
    const orbsGroup = new THREE.Group();
    scene.add(orbsGroup);
    const orbData = [];
    const orbPalette = [0xe8a849, 0xffd27d, 0xd4882a, 0xf6c46a];

    for (let i = 0; i < 8; i++) {
      const mat = new THREE.SpriteMaterial({
        map: warmOrbTex,
        color: orbPalette[i % orbPalette.length],
        transparent: true,
        opacity: 0.11 + Math.random() * 0.15,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      const baseX = (Math.random() - 0.42) * 20;
      const baseY = (Math.random() - 0.5) * 11;
      const baseZ = (Math.random() - 0.5) * 8 - 1;
      const scale = 2.6 + Math.random() * 4.2;
      sprite.position.set(baseX, baseY, baseZ);
      sprite.scale.set(scale, scale, 1);
      orbsGroup.add(sprite);

      orbData.push({
        sprite, baseX, baseY, baseZ,
        baseOpacity: mat.opacity,
        baseScale: scale,
        speed: 0.28 + Math.random() * 0.38,
        phase: Math.random() * Math.PI * 2,
        ampX: 0.6 + Math.random() * 1.1,
        ampY: 0.45 + Math.random() * 0.85
      });
    }

    // Layer B: Silky 3D Flowing Golden Aura Waves Across Entire Viewport
    const ribbonsGroup = new THREE.Group();
    scene.add(ribbonsGroup);
    const ribbons = [];
    const segCount = 96;

    for (let r = 0; r < 5; r++) {
      const positions = new Float32Array(segCount * 3);
      const colors = new Float32Array(segCount * 3);
      const cGold = new THREE.Color(r % 2 === 0 ? 0xffd584 : 0xe8a849);

      for (let j = 0; j < segCount; j++) {
        const t = j / (segCount - 1);
        const edgeFade = Math.sin(t * Math.PI);
        colors[j * 3] = cGold.r * edgeFade;
        colors[j * 3 + 1] = cGold.g * edgeFade;
        colors[j * 3 + 2] = cGold.b * edgeFade;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const mat = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.23 - r * 0.03,
        blending: THREE.AdditiveBlending
      });

      const line = new THREE.Line(geo, mat);
      ribbonsGroup.add(line);
      ribbons.push({
        geo,
        offsetY: -2.0 + r * 0.95,
        offsetZ: -2.5 + r * 0.5,
        freq: 0.25 + r * 0.04,
        speed: 0.45 + r * 0.07,
        phase: r * 0.8
      });
    }

    // Layer C: Sparse Luminous Golden Embers (24 Particles Across Screen)
    const particleCount = 24;
    const pPositions = new Float32Array(particleCount * 3);
    const pMeta = [];

    for (let i = 0; i < particleCount; i++) {
      const x = (Math.random() - 0.5) * 24;
      const y = (Math.random() - 0.5) * 14;
      const z = (Math.random() - 0.5) * 10;
      pPositions[i * 3] = x;
      pPositions[i * 3 + 1] = y;
      pPositions[i * 3 + 2] = z;
      pMeta.push({
        x, y, z,
        riseSpeed: 0.007 + Math.random() * 0.015,
        swayAmp: 0.16 + Math.random() * 0.34,
        swayFreq: 0.45 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2
      });
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));

    const pMat = new THREE.PointsMaterial({
      map: emberTex,
      color: 0xffd98e,
      size: 0.27,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    scene.add(new THREE.Points(pGeo, pMat));

    function resizeRenderer() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
    }

    resizeRenderer();
    window.addEventListener('resize', resizeRenderer, { passive: true });

    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;
    let scrollProgress = 0;
    let smoothScroll = 0;

    if (!prefersReducedMotion) {
      window.addEventListener('pointermove', (e) => {
        targetMouseX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
        targetMouseY = -(e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      }, { passive: true });

      window.addEventListener('scroll', () => {
        const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        scrollProgress = window.scrollY / maxScroll;
      }, { passive: true });
    }

    const clock = new THREE.Clock();

    function renderFrame(elapsed) {
      currentMouseX += (targetMouseX - currentMouseX) * 0.04;
      currentMouseY += (targetMouseY - currentMouseY) * 0.04;
      smoothScroll += (scrollProgress - smoothScroll) * 0.05;

      camera.position.x = currentMouseX * 0.7;
      camera.position.y = currentMouseY * 0.4 - smoothScroll * 1.4;
      camera.lookAt(0, -smoothScroll * 1.1, 0);

      for (let i = 0; i < orbData.length; i++) {
        const o = orbData[i];
        const t = elapsed * o.speed + o.phase;
        o.sprite.position.x = o.baseX + Math.sin(t) * o.ampX;
        o.sprite.position.y = o.baseY + Math.cos(t * 0.85) * o.ampY - smoothScroll * 1.0;
        o.sprite.material.opacity = o.baseOpacity * (0.85 + 0.2 * Math.sin(t * 1.3));
      }

      const scrollPhase = smoothScroll * 4.2;
      for (let r = 0; r < ribbons.length; r++) {
        const rb = ribbons[r];
        const arr = rb.geo.attributes.position.array;
        for (let j = 0; j < segCount; j++) {
          const u = j / (segCount - 1);
          const x = (u - 0.5) * 25;
          const wave1 = Math.sin(x * rb.freq + elapsed * rb.speed + rb.phase + scrollPhase) * 1.15;
          const wave2 = Math.cos(x * 0.18 - elapsed * 0.35 + rb.phase) * 0.65;
          arr[j * 3] = x;
          arr[j * 3 + 1] = rb.offsetY + wave1 + wave2 - smoothScroll * 0.9;
          arr[j * 3 + 2] = rb.offsetZ + Math.sin(u * Math.PI * 2 + elapsed * 0.4) * 0.9;
        }
        rb.geo.attributes.position.needsUpdate = true;
      }

      const posArr = pGeo.attributes.position.array;
      for (let i = 0; i < particleCount; i++) {
        const m = pMeta[i];
        m.y += m.riseSpeed;
        if (m.y > 7.2) m.y = -7.2;
        posArr[i * 3] = m.x + Math.sin(elapsed * m.swayFreq + m.phase) * m.swayAmp;
        posArr[i * 3 + 1] = m.y - smoothScroll * 0.8;
      }
      pGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    }

    function animate() {
      if (!document.hidden) {
        renderFrame(clock.getElapsedTime());
      }
      if (!prefersReducedMotion) {
        requestAnimationFrame(animate);
      }
    }

    renderFrame(1.5);
    if (!prefersReducedMotion) {
      requestAnimationFrame(animate);
    }
  }

  const scheduleThreeInit = () => {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(initGlobalThreeScene, { timeout: 600 });
    } else {
      setTimeout(initGlobalThreeScene, 120);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleThreeInit);
  } else {
    scheduleThreeInit();
  }

  /* ==========================================================================
     10. INTERACTIVE WORK SHOWCASE: 60FPS DRAG SLIDERS, FILTERS & CASE MODAL
     ========================================================================== */
  function bindCompareSlider(stage) {
    if (!stage || stage.dataset.bound === '1') return;
    stage.dataset.bound = '1';

    let pos = parseFloat(stage.dataset.initial || '50');
    const setPos = (pct) => {
      pos = Math.max(4, Math.min(96, pct));
      stage.style.setProperty('--pos', pos.toFixed(2) + '%');
      stage.setAttribute('aria-valuenow', String(Math.round(pos)));
    };
    setPos(pos);

    const updateFromClientX = (clientX) => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width) return;
      setPos(((clientX - rect.left) / rect.width) * 100);
    };

    let dragging = false;
    stage.addEventListener('pointerdown', (e) => {
      dragging = true;
      stage.classList.add('is-dragging');
      if (stage.setPointerCapture) {
        try { stage.setPointerCapture(e.pointerId); } catch (_) {}
      }
      updateFromClientX(e.clientX);
    });

    stage.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      updateFromClientX(e.clientX);
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove('is-dragging');
    };
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);

    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); setPos(pos - 4); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); setPos(pos + 4); }
    });

    stage._setComparePos = setPos;
  }

  document.querySelectorAll('[data-compare-slider]').forEach(bindCompareSlider);

  // Category Filter Tabs
  const filterTabs = document.querySelectorAll('.filter-tab');
  const workCards = document.querySelectorAll('.work-card');
  if (filterTabs.length && workCards.length) {
    filterTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const cat = tab.dataset.filter || 'all';
        filterTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        workCards.forEach((card) => {
          const match = cat === 'all' || card.dataset.category === cat;
          card.classList.toggle('is-hidden', !match);
        });
      });
    });
  }

  // Case Study Data (12 Real Portfolio Projects)
  const CASE_ORDER = [
    'mexquite', 'flowink', 'gasheadz', 'rushhour', 'kwikstop', 'dmtax',
    'chevron', 'vapevalley', 'maldos', 'elanafre', 'fleetwraps', 'logofolio'
  ];

  const CASE_STUDIES = {
    mexquite: {
      cat: 'STOREFRONT &middot; HALO CHANNEL LETTERS',
      title: 'Mexquite Cocina Norestense',
      mode: 'compare',
      leftImg: 'assets/work/mexquite-day.webp',
      rightImg: 'assets/work/mexquite-night.webp',
      leftLabel: 'DAY VIEW',
      rightLabel: 'NIGHT HALO',
      specs: [
        ['Dimensions', "5'-6\" x 11'-2\""],
        ['Total Area', '61.44 Sq.Ft'],
        ['Illumination', 'White Back Halo LEDs'],
        ['Deliverables', 'CDR · AI · Permit PDF']
      ],
      tags: ['0.063" Bronze Alum Face', '3/16" Clear Polycarbonate Back', 'Stud Mounted']
    },
    flowink: {
      cat: 'INTERIOR &middot; MIRROR GOLD DIMENSIONAL',
      title: 'Flow Ink Tattoo Studio',
      mode: 'compare',
      leftImg: 'assets/work/flowink-after.webp',
      rightImg: 'assets/work/flowink-night.webp',
      leftLabel: 'DAY VIEW',
      rightLabel: 'NIGHT HALO',
      extras: [
        { label: 'Day / Night Slider', type: 'compare', left: 'assets/work/flowink-after.webp', right: 'assets/work/flowink-night.webp', lTag: 'DAY VIEW', rTag: 'NIGHT HALO' },
        { label: 'Installed Close-Up', type: 'single', img: 'assets/work/flowink-hero.webp' },
        { label: 'Before Photo', type: 'single', img: 'assets/work/flowink-before.webp' }
      ],
      specs: [
        ['Dimensions', "4'-10\" x 4'-4\""],
        ['Construction', '3-Layer Dimensional'],
        ['Finish', 'Mirror Gold + PVC Core'],
        ['Deliverables', 'CDR · AI · Shop PDF']
      ],
      tags: ['Mirror Gold Acrylic', 'Yellow Halo Backlight', 'Interior Lobby Sign']
    },
    gasheadz: {
      cat: 'STOREFRONT &middot; DUAL-LIT CHANNEL LETTERS',
      title: 'Gas Headz 24Hr Dispensary',
      mode: 'single',
      img: 'assets/work/gasheadz-after.webp',
      extras: [
        { label: 'Proposed Storefront', type: 'single', img: 'assets/work/gasheadz-after.webp' },
        { label: 'Original Building', type: 'single', img: 'assets/work/gasheadz-before.webp' }
      ],
      specs: [
        ['Dimensions', "4'-3\" x 16'-9\""],
        ['Total Area', '71.19 Sq.Ft'],
        ['Returns / Trim', '4.3" Black Alum · 1" Trim'],
        ['Deliverables', 'CDR · AI · Permit PDF']
      ],
      tags: ['Dual-Lit Acrylic Faces', 'White Internal + Back LEDs', 'Stud Mounted']
    },
    rushhour: {
      cat: 'PYLON SIGN &middot; DIGITAL PRICER RETROFIT',
      title: 'Rush Hour Pylon Retrofit',
      mode: 'compare',
      leftImg: 'assets/work/rushhour-after.webp',
      rightImg: 'assets/work/rushhour-night.webp',
      leftLabel: 'DAY VIEW',
      rightLabel: 'NIGHT VIEW',
      contain: true,
      extras: [
        { label: 'Day / Night Slider', type: 'compare', left: 'assets/work/rushhour-after.webp', right: 'assets/work/rushhour-night.webp', lTag: 'DAY VIEW', rTag: 'NIGHT VIEW' },
        { label: 'Before Retrofit', type: 'single', img: 'assets/work/rushhour-before.webp' }
      ],
      specs: [
        ['Pylon Height', "20'-0\" Double-Sided"],
        ['Total Area', '200 Sq.Ft Cabinet'],
        ['Pricer System', 'LED Fuel Price Digits'],
        ['Deliverables', 'CDR · AI · Permit PDF']
      ],
      tags: ['Painted Steel Pole', 'Illuminated Cabinet Box', 'Texas Fuel Retail']
    },
    kwikstop: {
      cat: 'GAS CANOPY &middot; ILLUMINATED FASCIA',
      title: '287 Kwik Stop Canopy Sign',
      mode: 'compare',
      leftImg: 'assets/work/kwikstop-day.webp',
      rightImg: 'assets/work/kwikstop-night.webp',
      leftLabel: 'DAY VIEW',
      rightLabel: 'NIGHT ILLUMINATED',
      canopyCenter: true,
      specs: [
        ['Scope', 'Fuel Canopy + Pricer'],
        ['Fascia Build', 'ACM Illuminated Band'],
        ['Lighting', 'High-Output LED Modules'],
        ['Deliverables', 'CDR · AI · Proposal PDF']
      ],
      tags: ['Canopy Photo-Simulation', 'Day/Night Rendering', 'Gas Unit Graphics']
    },
    dmtax: {
      cat: 'INTERIOR LOBBY &middot; GOLD CHANNEL LETTERS',
      title: 'D&M Tax & Business Services',
      mode: 'compare',
      leftImg: 'assets/work/dm-day.webp',
      rightImg: 'assets/work/dm-night.webp',
      leftLabel: 'DAY VIEW',
      rightLabel: 'NIGHT HALO',
      contain: true,
      extras: [
        { label: 'D&M Tax (Day / Night)', type: 'compare', left: 'assets/work/dm-day.webp', right: 'assets/work/dm-night.webp', lTag: 'DAY VIEW', rTag: 'NIGHT HALO' },
        { label: "Corina's (Day / Night)", type: 'compare', left: 'assets/work/corinas-day.webp', right: 'assets/work/corinas-night.webp', lTag: 'DAY VIEW', rTag: 'NIGHT HALO' }
      ],
      specs: [
        ['Dimensions', "3'-4\" x 2'-4\""],
        ['Style', 'Black & Gold Lobby'],
        ['Illumination', 'Warm White Halo LEDs'],
        ['Deliverables', 'CDR · AI · Shop PDF']
      ],
      tags: ['Architectural Slat Wall', 'Metallic Gold Face', 'Interior Wayfinding']
    },
    chevron: {
      cat: 'PERMIT &amp; NEC &middot; ELECTRICAL DRAWINGS',
      title: 'Chevron Electrical & Wiring Drawings',
      mode: 'single',
      img: 'assets/work/chevron-cad.webp',
      paper: true,
      specs: [
        ['Scope', 'Sign A, B & C Specs'],
        ['Compliance', 'U.S. NEC Code Ready'],
        ['Details', 'Wiring + Disconnects'],
        ['Deliverables', 'CAD · Electrical PDF']
      ],
      tags: ['Power Supply Sizing', 'Amperage Load Tables', 'Municipal Permit Ready']
    },
    vapevalley: {
      cat: 'LED LAYOUT &middot; MODULE &amp; LOAD SPEC',
      title: 'Vape Valley LED Module Layout',
      mode: 'single',
      img: 'assets/work/vapevalley-cad.webp',
      paper: true,
      specs: [
        ['Module Count', '116+ LED Modules'],
        ['Total Power', '407.04 Watts'],
        ['Sign Area', '30.64 Sq.Ft · 3" Depth'],
        ['Deliverables', 'LED Spec · PSU Sheet']
      ],
      tags: ['3.4-3.9 Mods/Ft Density', 'Per-Letter Wattage Callouts', 'Zero Hotspots']
    },
    maldos: {
      cat: 'PRODUCTION &middot; CNC ROUTER CUT FILES',
      title: "Maldo's Steak & Ocean CNC Files",
      mode: 'single',
      img: 'assets/work/maldos-cad.webp',
      paper: true,
      specs: [
        ['Output', 'CNC Router Nesting'],
        ['Vector Hygiene', 'Zero Stray Nodes'],
        ['Fabrication', 'Channel + Trim + Backs'],
        ['Deliverables', 'CDR · DXF · AI Cut']
      ],
      tags: ['Closed Bezier Paths', 'Material-Optimized Nesting', 'Shop-Floor Ready']
    },
    elanafre: {
      cat: 'VEHICLE WRAP &middot; COMMERCIAL SUV',
      title: 'El Anafre & Trill Cutz Wraps',
      mode: 'single',
      img: 'assets/work/elanafre-wrap.webp',
      paper: true,
      extras: [
        { label: 'El Anafre SUV', type: 'single', img: 'assets/work/elanafre-wrap.webp', paper: true },
        { label: 'Trill Cutz SUV', type: 'single', img: 'assets/work/trillcutz-wrap.webp', paper: true }
      ],
      specs: [
        ['Coverage', '4-Angle Full Wrap'],
        ['Templates', 'Scaled Vehicle Specs'],
        ['Print Setup', 'CMYK + Panel Bleeds'],
        ['Deliverables', 'AI · Print TIFF/PDF']
      ],
      tags: ['Food & Auto Wraps', 'Seam-Aligned Panels', 'Ready for Large Format']
    },
    fleetwraps: {
      cat: 'FLEET GRAPHICS &middot; BOX TRUCK &amp; RECOVERY',
      title: 'Mateo Towing & American Boy Fleet',
      mode: 'single',
      img: 'assets/work/fleet-wraps.webp',
      paper: true,
      specs: [
        ['Vehicles', 'Box Truck + Recovery SUV'],
        ['Market', 'Houston / Texas Fleet'],
        ['Print Setup', 'High-Impact Legibility'],
        ['Deliverables', 'AI · Print-Ready PDF']
      ],
      tags: ['Commercial Fleet', 'High-Contrast Road Visibility', 'Panel-Ready Artwork']
    },
    logofolio: {
      cat: 'BRAND IDENTITY &middot; LOGOS &amp; GUIDELINES',
      title: 'U.S. Logo Folio & HireTalentt Identity',
      mode: 'single',
      img: 'assets/work/logo-folio.webp',
      paper: true,
      extras: [
        { label: 'Logo Folio', type: 'single', img: 'assets/work/logo-folio.webp', paper: true },
        { label: 'HireTalentt Brand Guide', type: 'single', img: 'assets/work/hiretalentt-orig.webp', paper: true }
      ],
      specs: [
        ['Brands', 'Magnetiq · Weauthentic'],
        ['Signage Ready', 'Vector Scalable Marks'],
        ['Guidelines', 'Clear Space & Patterns'],
        ['Deliverables', 'AI · SVG · Brand Guide']
      ],
      tags: ['El Paso Sabor Cubano', 'The HJ Mart', 'HireTalentt Guidelines']
    }
  };

  // Modal Controller
  const caseModal = document.getElementById('caseModal');
  const caseCat = document.getElementById('caseModalCat');
  const caseTitle = document.getElementById('caseModalTitle');
  const caseStage = document.getElementById('caseModalStage');
  const caseControls = document.getElementById('caseModalControls');
  const caseSpecs = document.getElementById('caseModalSpecs');
  const caseTags = document.getElementById('caseModalTags');
  const casePrevBtn = document.getElementById('casePrevBtn');
  const caseNextBtn = document.getElementById('caseNextBtn');
  const caseInquiryBtn = document.getElementById('caseInquiryBtn');

  let activeCaseId = null;

  function renderModalStage(view, opts = {}) {
    if (view.type === 'compare') {
      const classes = ['compare-stage'];
      if (opts.contain) classes.push('is-contain');
      if (opts.canopyCenter) classes.push('is-canopy-center');
      caseStage.innerHTML =
        `<div class="${classes.join(' ')}" data-compare-slider data-initial="50" tabindex="0" role="slider" aria-label="Interactive project comparison" aria-valuemin="5" aria-valuemax="95" aria-valuenow="50">` +
          `<img src="${view.right}" alt="${view.rTag}" class="compare-img compare-base" decoding="sync" />` +
          `<div class="compare-overlay"><img src="${view.left}" alt="${view.lTag}" class="compare-img" decoding="sync" /></div>` +
          `<span class="compare-tag tag-left">${view.lTag}</span>` +
          `<span class="compare-tag tag-right">${view.rTag}</span>` +
          `<div class="compare-divider" aria-hidden="true"><span class="compare-line"></span><span class="compare-knob"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div>` +
        `</div>`;
      const sliderEl = caseStage.querySelector('[data-compare-slider]');
      bindCompareSlider(sliderEl);
      return sliderEl;
    } else {
      const paperCls = (view.paper || opts.paper) ? ' is-paper' : '';
      caseStage.innerHTML = `<img src="${view.img}" alt="Project showcase view" class="modal-single-img${paperCls}" decoding="sync" />`;
      return null;
    }
  }

  function openCaseModal(id) {
    const data = CASE_STUDIES[id];
    if (!data || !caseModal) return;
    activeCaseId = id;

    caseCat.innerHTML = data.cat;
    caseTitle.textContent = data.title;

    const stageOpts = { contain: !!data.contain, canopyCenter: !!data.canopyCenter, paper: !!data.paper };
    const defaultView = data.mode === 'compare'
      ? { type: 'compare', left: data.leftImg, right: data.rightImg, lTag: data.leftLabel, rTag: data.rightLabel }
      : { type: 'single', img: data.img, paper: !!data.paper };
    let currentSlider = renderModalStage(defaultView, stageOpts);

    // Controls (either quick slider snaps or multi-view tabs)
    caseControls.innerHTML = '';
    if (data.extras && data.extras.length) {
      data.extras.forEach((ex, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'modal-mode-btn' + (idx === 0 ? ' is-active' : '');
        btn.textContent = ex.label;
        btn.addEventListener('click', () => {
          caseControls.querySelectorAll('.modal-mode-btn').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          currentSlider = renderModalStage(ex, stageOpts);
        });
        caseControls.appendChild(btn);
      });
    } else if (data.mode === 'compare') {
      [
        { label: data.leftLabel, pos: 94 },
        { label: '50 / 50 Split', pos: 50 },
        { label: data.rightLabel, pos: 6 }
      ].forEach((snap, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'modal-mode-btn' + (idx === 1 ? ' is-active' : '');
        btn.textContent = snap.label;
        btn.addEventListener('click', () => {
          caseControls.querySelectorAll('.modal-mode-btn').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          if (currentSlider && currentSlider._setComparePos) currentSlider._setComparePos(snap.pos);
        });
        caseControls.appendChild(btn);
      });
    }

    // Specs
    caseSpecs.innerHTML = data.specs.map(([k, v]) =>
      `<div class="modal-spec-cell"><span class="modal-spec-label">${k}</span><span class="modal-spec-val">${v}</span></div>`
    ).join('');

    // Tags
    caseTags.innerHTML = data.tags.map((t) => `<span>${t}</span>`).join('');

    caseModal.classList.add('is-open');
    caseModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeCaseModal() {
    if (!caseModal || !caseModal.classList.contains('is-open')) return;
    caseModal.classList.remove('is-open');
    caseModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function stepCaseModal(dir) {
    if (!activeCaseId) return;
    const idx = CASE_ORDER.indexOf(activeCaseId);
    const nextIdx = (idx + dir + CASE_ORDER.length) % CASE_ORDER.length;
    openCaseModal(CASE_ORDER[nextIdx]);
  }

  document.querySelectorAll('[data-open-case]').forEach((el) => {
    const id = el.getAttribute('data-open-case');
    el.addEventListener('click', () => openCaseModal(id));
    if (el.tagName !== 'BUTTON') {
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openCaseModal(id);
        }
      });
    }
  });

  if (caseModal) {
    caseModal.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', closeCaseModal);
    });
    if (casePrevBtn) casePrevBtn.addEventListener('click', () => stepCaseModal(-1));
    if (caseNextBtn) caseNextBtn.addEventListener('click', () => stepCaseModal(1));
    if (caseInquiryBtn) {
      caseInquiryBtn.addEventListener('click', () => {
        const data = CASE_STUDIES[activeCaseId];
        closeCaseModal();
        const msgInput = document.getElementById('message');
        if (msgInput && data) {
          msgInput.value = `Hi Gullraiz, I saw your "${data.title}" project and would like to discuss a similar signage/design project.`;
        }
        const contactEl = document.getElementById('contact');
        if (contactEl) contactEl.scrollIntoView({ behavior: 'smooth' });
      });
    }
    document.addEventListener('keydown', (e) => {
      if (!caseModal.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeCaseModal();
    });
  }

  /* ==========================================================================
     11. STICKY FLOATING DOCK (GO TO TOP & GO TO BOTTOM)
     ========================================================================== */
  const dockTopBtn = document.getElementById('dockTopBtn');
  const dockBottomBtn = document.getElementById('dockBottomBtn');
  if (dockTopBtn) {
    dockTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
  if (dockBottomBtn) {
    dockBottomBtn.addEventListener('click', () => {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
    });
  }

  /* ==========================================================================
     12. LAZY ON-CLICK LIVE SCROLLABLE PDF PREVIEW MODAL (ZERO INITIAL LOAD)
     ========================================================================== */
  const pdfModal = document.getElementById('pdfPreviewModal');
  const pdfModalBadge = document.getElementById('pdfModalBadge');
  const pdfModalTitle = document.getElementById('pdfModalTitle');
  const pdfPageCounter = document.getElementById('pdfPageCounter');
  const pdfScrollBody = document.getElementById('pdfScrollBody');

  const PDF_DOCS = {
    portfolio: {
      badge: '27-PAGE PORTFOLIO',
      title: 'Gullraiz Khan — Signage & Graphics Portfolio',
      folder: 'assets/pdf-preview/portfolio',
      pages: 27
    },
    resume: {
      badge: 'DARK-EDITION CV',
      title: 'Gullraiz Khan — Sign Graphic Designer Resume',
      folder: 'assets/pdf-preview/resume',
      pages: 2
    }
  };

  let activePdfKey = null;

  function openPdfModal(key) {
    const doc = PDF_DOCS[key];
    if (!doc || !pdfModal || !pdfScrollBody) return;

    // Close mobile nav if open
    const primaryNav = document.getElementById('primaryNav');
    const menuToggle = document.getElementById('menuToggle');
    if (primaryNav && primaryNav.classList.contains('is-open')) {
      primaryNav.classList.remove('is-open');
      if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
    }

    pdfModalBadge.textContent = doc.badge;
    pdfModalTitle.textContent = doc.title;
    pdfPageCounter.textContent = `${doc.pages} Pages · Scroll to Browse`;

    // Inject pages ONLY on click (0 bytes loaded during initial page load)
    if (activePdfKey !== key) {
      activePdfKey = key;
      const frag = document.createDocumentFragment();
      for (let i = 1; i <= doc.pages; i++) {
        const numStr = String(i).padStart(2, '0');
        const card = document.createElement('div');
        card.className = 'pdf-page-card';
        const img = document.createElement('img');
        img.src = `${doc.folder}/page-${numStr}.webp`;
        img.alt = `${doc.title} — Page ${i}`;
        img.decoding = 'async';
        img.loading = i <= 2 ? 'eager' : 'lazy';
        img.addEventListener('contextmenu', (e) => e.preventDefault());

        const badge = document.createElement('span');
        badge.className = 'pdf-page-num';
        badge.textContent = `Page ${i} / ${doc.pages}`;

        card.appendChild(img);
        card.appendChild(badge);
        frag.appendChild(card);
      }
      pdfScrollBody.innerHTML = '';
      pdfScrollBody.appendChild(frag);
    }

    pdfScrollBody.scrollTop = 0;
    pdfModal.classList.add('is-open');
    pdfModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closePdfModal() {
    if (!pdfModal || !pdfModal.classList.contains('is-open')) return;
    pdfModal.classList.remove('is-open');
    pdfModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-pdf]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openPdfModal(btn.getAttribute('data-open-pdf'));
    });
  });

  if (pdfModal) {
    pdfModal.querySelectorAll('[data-close-pdf]').forEach((el) => {
      el.addEventListener('click', closePdfModal);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && pdfModal.classList.contains('is-open')) {
        closePdfModal();
      }
    });
  }

  /* ==========================================================================
     13. MOBILE-ONLY COLLAPSIBLE ACCORDION TOGGLES
     ========================================================================== */
  document.querySelectorAll('[data-fold-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-fold-target');
      const target = targetId ? document.getElementById(targetId) : null;
      if (!target) return;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      target.classList.toggle('is-expanded', !expanded);
    });
  });

  /* ==========================================================================
     14. WHATSAPP CLICK TELEMETRY (PASSIVE, ANTI-SPAM, ZERO SEO/LOAD IMPACT)
     ========================================================================== */
  (function initWhatsAppClickAlert() {
    const COOLDOWN_MS = 3 * 60 * 1000;
    const STORAGE_KEY = 'gr_wa_ping_ts';
    const pageLoadedAt = Date.now();

    function getButtonLocation(el) {
      if (el.closest('.floating-dock')) return 'floating-dock';
      if (el.closest('#contact')) return 'contact-section';
      if (el.closest('header, nav')) return 'navbar';
      if (el.closest('#hero')) return 'hero';
      return 'page-body';
    }

    document.addEventListener('click', (e) => {
      if (!e || !e.isTrusted) return;
      const link = e.target && e.target.closest ? e.target.closest('a[href*="wa.me/"]') : null;
      if (!link) return;

      const dwellMs = Date.now() - pageLoadedAt;

      try {
        const last = parseInt(sessionStorage.getItem(STORAGE_KEY) || '0', 10);
        if (last && Date.now() - last < COOLDOWN_MS) return;
        sessionStorage.setItem(STORAGE_KEY, String(Date.now()));
      } catch (_) {}

      const tz = (() => {
        try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) { return ''; }
      })();

      const payload = {
        page_url: window.location.href,
        page_path: window.location.pathname,
        page_title: document.title,
        referrer: document.referrer || '(Direct / Bookmarked)',
        button_label: (link.textContent || 'WhatsApp').replace(/\s+/g, ' ').trim().slice(0, 60),
        button_location: getButtonLocation(link),
        dwell_ms: dwellMs,
        visitor_tz: tz,
        visitor_local_time: new Date().toString().slice(0, 48),
        screen: `${window.screen ? window.screen.width : 0}x${window.screen ? window.screen.height : 0}`,
        viewport: `${window.innerWidth}x${window.innerHeight}`,
        language: navigator.language || '',
        languages: Array.isArray(navigator.languages) ? navigator.languages.slice(0, 3).join(', ') : '',
        platform: (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '',
        touch: navigator.maxTouchPoints > 0 ? 'Yes' : 'No'
      };

      const body = JSON.stringify(payload);
      if (navigator.sendBeacon) {
        const blob = new Blob([body], { type: 'application/json' });
        if (navigator.sendBeacon('/api/whatsapp-click', blob)) return;
      }
      fetch('/api/whatsapp-click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true
      }).catch(() => {});
    }, { passive: true });
  })();
})();
