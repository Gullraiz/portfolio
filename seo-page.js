/**
 * Lightweight Script for Dedicated SEO Landing Pages (Zero Three.js)
 * Handles: Mobile Nav, Day/Night Slider (if present), Contact Form with source_page,
 * Copy Email, Live Clocks, Floating Dock, and Lazy PDF Preview Modal.
 */
(() => {
  'use strict';

  const isEs = (document.documentElement.lang || '').toLowerCase().startsWith('es');
  const T = isEs ? {
    copied: 'Copiado',
    reqErr: 'Completa tu nombre, correo electrónico y negocio o taller.',
    sending: 'Enviando...',
    delivering: 'Enviando tu consulta...',
    sent: '¡Consulta enviada! Recibida en contact@gullraiz.com.',
    sentBackup: '¡Consulta enviada por canal de respaldo a contact@gullraiz.com!',
    openingMail: 'Abriendo tu aplicación de correo...',
    pagesScroll: (n) => `${n} Páginas · Desliza para ver`,
    pageOf: (i, n) => `Página ${i} / ${n}`,
    portBadge: 'PORTAFOLIO DE 27 PÁGINAS',
    portTitle: 'Gullraiz Khan — Portafolio de Letreros y Gráficos',
    resBadge: 'CURRÍCULUM',
    resTitle: 'Gullraiz Khan — Currículum de Diseñador de Letreros'
  } : {
    copied: 'Copied',
    reqErr: 'Please fill in Name, Work Email, and Company.',
    sending: 'Sending...',
    delivering: 'Delivering your inquiry...',
    sent: 'Inquiry sent! Delivered to contact@gullraiz.com.',
    sentBackup: 'Inquiry sent via backup relay to contact@gullraiz.com.',
    openingMail: 'Opening your email app...',
    pagesScroll: (n) => `${n} Pages · Scroll to Browse`,
    pageOf: (i, n) => `Page ${i} / ${n}`,
    portBadge: '27-PAGE PORTFOLIO',
    portTitle: 'Gullraiz Khan - Signage & Graphics Portfolio',
    resBadge: 'DARK-EDITION CV',
    resTitle: 'Gullraiz Khan - Sign Graphic Designer Resume'
  };

  // 1. Mobile Navigation Drawer
  const menuToggle = document.getElementById('menuToggle');
  const primaryNav = document.getElementById('primaryNav');
  if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', () => {
      const open = primaryNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    primaryNav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        primaryNav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Copy Email Button
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.getAttribute('data-copy') || 'contact@gullraiz.com';
      try {
        await navigator.clipboard.writeText(email);
        const orig = copyEmailBtn.textContent;
        copyEmailBtn.textContent = T.copied;
        setTimeout(() => { copyEmailBtn.textContent = orig; }, 2000);
      } catch (_) {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  // 3. Contact Form with Hidden source_page + Fail-Safe Backup Relay
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');
  if (contactForm) {
    const sourceInput = contactForm.querySelector('input[name="source_page"]');
    if (sourceInput && !sourceInput.value) {
      sourceInput.value = window.location.href;
    }

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(contactForm);
      const name = (fd.get('name') || '').toString().trim();
      const email = (fd.get('email') || '').toString().trim();
      const company = (fd.get('company') || '').toString().trim();
      const rawMsg = (fd.get('message') || '').toString().trim();
      const sourcePage = (fd.get('source_page') || window.location.href).toString().trim();
      const pageSubject = (fd.get('page_subject') || '').toString().trim();

      if (!name || !email || !company) {
        if (formFeedback) formFeedback.textContent = T.reqErr;
        return;
      }

      const fullMessage = [
        pageSubject ? `Topic: ${pageSubject}` : '',
        `Source Page: ${sourcePage}`,
        '',
        rawMsg
      ].filter(Boolean).join('\n');

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const btnSpan = submitBtn ? submitBtn.querySelector('span') : null;
      const origLabel = btnSpan ? btnSpan.textContent : 'Send Inquiry';

      if (submitBtn) submitBtn.disabled = true;
      if (btnSpan) btnSpan.textContent = T.sending;
      if (formFeedback) formFeedback.textContent = T.delivering;

      const sendClientBackup = async () => {
        const r = await fetch('https://formsubmit.co/ajax/contact@gullraiz.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            name,
            email,
            company,
            source_page: sourcePage,
            message: fullMessage,
            _subject: `[gullraiz.com] ${pageSubject || 'Inquiry'} - ${name} (${company})`,
            _replyto: email
          })
        });
        if (!r.ok) throw new Error('Backup failed');
        const j = await r.json().catch(() => ({}));
        if (j.success === false || j.success === 'false') throw new Error('Backup rejected');
      };

      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, company, message: fullMessage, source_page: sourcePage })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok) {
          if (formFeedback) formFeedback.textContent = T.sent;
          contactForm.reset();
        } else {
          await sendClientBackup();
          if (formFeedback) formFeedback.textContent = T.sentBackup;
          contactForm.reset();
        }
      } catch (_) {
        try {
          await sendClientBackup();
          if (formFeedback) formFeedback.textContent = T.sentBackup;
          contactForm.reset();
        } catch (_2) {
          if (formFeedback) formFeedback.textContent = T.openingMail;
          const subj = encodeURIComponent(`[gullraiz.com] ${pageSubject || 'Inquiry'} - ${name} (${company})`);
          const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nCompany: ${company}\n${fullMessage}`);
          window.location.href = `mailto:contact@gullraiz.com?subject=${subj}&body=${body}`;
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (btnSpan) btnSpan.textContent = origLabel;
      }
    });
  }

  // 4. Interactive Day/Night Compare Sliders (if any below the fold)
  document.querySelectorAll('[data-compare-slider]').forEach((stage) => {
    let pos = parseFloat(stage.dataset.initial || '50');
    const setPos = (pct) => {
      pos = Math.max(4, Math.min(96, pct));
      stage.style.setProperty('--pos', pos.toFixed(2) + '%');
      stage.setAttribute('aria-valuenow', String(Math.round(pos)));
    };
    setPos(pos);
    const updateFromX = (x) => {
      const rect = stage.getBoundingClientRect();
      if (rect.width) setPos(((x - rect.left) / rect.width) * 100);
    };
    let dragging = false;
    stage.addEventListener('pointerdown', (e) => {
      dragging = true;
      stage.classList.add('is-dragging');
      if (stage.setPointerCapture) { try { stage.setPointerCapture(e.pointerId); } catch (_) {} }
      updateFromX(e.clientX);
    });
    stage.addEventListener('pointermove', (e) => { if (dragging) updateFromX(e.clientX); });
    const end = () => { dragging = false; stage.classList.remove('is-dragging'); };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); setPos(pos - 4); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); setPos(pos + 4); }
    });
  });

  // 5. Floating Dock Top / Bottom
  const dockTopBtn = document.getElementById('dockTopBtn');
  const dockBottomBtn = document.getElementById('dockBottomBtn');
  if (dockTopBtn) dockTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  if (dockBottomBtn) dockBottomBtn.addEventListener('click', () => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' }));

  // 6. Live Clocks
  const usClockEl = document.getElementById('usClock');
  const pkClockEl = document.getElementById('pkClock');
  function updateClocks() {
    const now = new Date();
    if (usClockEl) usClockEl.textContent = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: '2-digit', minute: '2-digit', hour12: true }).format(now);
    if (pkClockEl) pkClockEl.textContent = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit', hour12: true }).format(now);
  }
  updateClocks();
  setInterval(updateClocks, 30000);

  // 7. Lazy On-Click Live Scrollable PDF Preview Modal (0 KB Initial Load)
  const pdfModal = document.getElementById('pdfPreviewModal');
  const pdfModalBadge = document.getElementById('pdfModalBadge');
  const pdfModalTitle = document.getElementById('pdfModalTitle');
  const pdfPageCounter = document.getElementById('pdfPageCounter');
  const pdfScrollBody = document.getElementById('pdfScrollBody');

  const PDF_DOCS = {
    portfolio: { badge: T.portBadge, title: T.portTitle, folder: '/assets/pdf-preview/portfolio', pages: 27 },
    resume: { badge: T.resBadge, title: T.resTitle, folder: '/assets/pdf-preview/resume', pages: 2 }
  };

  let activePdfKey = null;
  function openPdfModal(key) {
    const doc = PDF_DOCS[key];
    if (!doc || !pdfModal || !pdfScrollBody) return;
    if (primaryNav && primaryNav.classList.contains('is-open')) {
      primaryNav.classList.remove('is-open');
      if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
    }
    pdfModalBadge.textContent = doc.badge;
    pdfModalTitle.textContent = doc.title;
    pdfPageCounter.textContent = T.pagesScroll(doc.pages);

    if (activePdfKey !== key) {
      activePdfKey = key;
      const frag = document.createDocumentFragment();
      for (let i = 1; i <= doc.pages; i++) {
        const n = String(i).padStart(2, '0');
        const card = document.createElement('div');
        card.className = 'pdf-page-card';
        const img = document.createElement('img');
        img.src = `${doc.folder}/page-${n}.webp`;
        img.alt = `${doc.title} ${i}`;
        img.decoding = 'async';
        img.loading = i <= 2 ? 'eager' : 'lazy';
        img.addEventListener('contextmenu', (ev) => ev.preventDefault());
        const badge = document.createElement('span');
        badge.className = 'pdf-page-num';
        badge.textContent = T.pageOf(i, doc.pages);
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
    pdfModal.querySelectorAll('[data-close-pdf]').forEach((el) => el.addEventListener('click', closePdfModal));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && pdfModal.classList.contains('is-open')) closePdfModal();
    });
  }

  // 8. Passive Anti-Spam WhatsApp Click Telemetry (Zero SEO / Load Impact)
  (function initWhatsAppClickAlert() {
    const COOLDOWN_MS = 3 * 60 * 1000;
    const STORAGE_KEY = 'gr_wa_ping_ts';
    const pageLoadedAt = Date.now();

    function getButtonLocation(el) {
      if (el.closest('.floating-dock')) return 'floating-dock';
      if (el.closest('#contact')) return 'contact-section';
      if (el.closest('header, nav')) return 'navbar';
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
