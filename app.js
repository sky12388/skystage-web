/**
 * SkyStage — SmartAssist Asia
 * Vanilla JS for interactive preview, toggles, validation, and UI behavior.
 */
(() => {
  'use strict';

  // ---------------------------
  // Helpers
  // ---------------------------
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const STORAGE_KEYS = {
    theme: 'skystage-theme',
    rgb: 'skystage-rgb'
  };

  const showToast = (() => {
    const toast = $('#toast');
    let timer = null;
    return (message, duration = 2200) => {
      if (!toast) return;
      toast.textContent = message;
      toast.classList.add('is-showing');
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        toast.classList.remove('is-showing');
      }, duration);
    };
  })();

  const safeCopy = async (text) => {
    if (!text) return false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {
      // fall through to legacy copy
    }
    // Legacy fallback
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'absolute';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  };

  // ---------------------------
  // Theme & RGB toggles (persistent)
  // ---------------------------
  const root = document.documentElement;
  const themeToggle = $('#theme-toggle');
  const themeState = $('#theme-state');
  const themeIcon = $('#theme-icon');
  const rgbToggle = $('#rgb-toggle');
  const rgbState = $('#rgb-state');

  const ICON_MOON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3c.2 0 .4 0 .6.02A7 7 0 0 0 21 12.17c0 .21.01.41 0 .62Z"/></svg>';
  const ICON_SUN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.22 4.22l1.77 1.77M17.01 17.01l1.77 1.77M2 12h2.5M19.5 12H22M4.22 19.78l1.77-1.77M17.01 6.99l1.77-1.77" stroke-linecap="round"/></svg>';

  function applyTheme(theme) {
    const next = theme === 'light' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    const isLight = next === 'light';
    if (themeToggle) themeToggle.setAttribute('aria-pressed', String(isLight));
    if (themeState) themeState.textContent = isLight ? 'Daylight Light' : 'Stage Dark';
    if (themeIcon) themeIcon.innerHTML = isLight ? ICON_SUN : ICON_MOON;

    // Update meta theme-color for browser UI
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isLight ? '#F6F8FC' : '#07090E');
  }

  function applyRgb(mode) {
    const next = mode === 'off' ? 'off' : 'on';
    root.setAttribute('data-rgb', next);
    const isOn = next === 'on';
    if (rgbToggle) rgbToggle.setAttribute('aria-pressed', String(isOn));
    if (rgbState) rgbState.textContent = isOn ? 'On' : 'Off';
  }

  function loadPreferences() {
    try {
      const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
      const savedRgb = localStorage.getItem(STORAGE_KEYS.rgb);
      if (savedTheme) applyTheme(savedTheme);
      else applyTheme(root.getAttribute('data-theme') || 'dark');

      if (savedRgb) applyRgb(savedRgb);
      else applyRgb(root.getAttribute('data-rgb') || 'on');
    } catch (_) {
      // localStorage unavailable; keep defaults
      applyTheme(root.getAttribute('data-theme') || 'dark');
      applyRgb(root.getAttribute('data-rgb') || 'on');
    }
  }

  function savePreference(key, value) {
    try { localStorage.setItem(key, value); } catch (_) { /* ignore */ }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      const next = current === 'light' ? 'dark' : 'light';
      applyTheme(next);
      savePreference(STORAGE_KEYS.theme, next);
      showToast(next === 'light' ? 'Daylight Light theme enabled.' : 'Stage Dark theme enabled.');
    });
  }

  if (rgbToggle) {
    rgbToggle.addEventListener('click', () => {
      const current = root.getAttribute('data-rgb') === 'off' ? 'off' : 'on';
      const next = current === 'off' ? 'on' : 'off';
      applyRgb(next);
      savePreference(STORAGE_KEYS.rgb, next);
      showToast(next === 'on' ? 'RGB glow effects enabled.' : 'RGB glow effects turned off.');
    });
  }

  loadPreferences();

  // ---------------------------
  // Mobile nav
  // ---------------------------
  const navToggle = $('#nav-toggle');
  const navMenu = $('#nav-menu');
  const header = $('#site-header');

  function closeNav() {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute('aria-expanded', 'false');
    navMenu.classList.remove('is-open');
  }

  function openNav() {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute('aria-expanded', 'true');
    navMenu.classList.add('is-open');
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) closeNav(); else openNav();
    });

    // Close when clicking a nav link
    $$('.nav__link', navMenu).forEach(link => {
      link.addEventListener('click', () => closeNav());
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      if (!isOpen) return;
      if (header && !header.contains(e.target)) closeNav();
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeNav();
    });

    // Reset on resize to desktop
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth > 980) {
          closeNav();
        }
      }, 100);
    });
  }

  // Header scroll shadow
  function handleHeaderScroll() {
    if (!header) return;
    if (window.scrollY > 10) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  }
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  // ---------------------------
  // Smooth anchor offset for fixed header
  // ---------------------------
  function getHeaderOffset() {
    return header ? header.offsetHeight + 20 : 80;
  }

  function smoothScrollTo(target) {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
    window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
  }

  // Handle in-page anchor clicks with header offset
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const target = $(href);
    if (target) {
      e.preventDefault();
      closeNav();
      smoothScrollTo(target);
      // update hash without jump
      history.pushState(null, '', href);
    }
  });

  // ---------------------------
  // Interactive Stage Preview
  // ---------------------------
  const stageMockup = $('#stage-mockup');
  const mockScreen = $('#mock-screen');
  const transposeDown = $('#transpose-down');
  const transposeUp = $('#transpose-up');
  const transposeValue = $('#transpose-value');
  const mockKey = $('#mock-key');
  const mockCapoText = $('#mock-capo-text');
  const chordEls = $$('.chord[data-orig]');
  const mockMetroToggle = $('#mock-metro-toggle');
  const mockThemeToggle = $('#mock-theme-toggle');
  const mockScrollToggle = $('#mock-scroll-toggle');
  const mockScrollBar = $('#mock-scroll-bar');
  const mockScrollStatus = $('#mock-scroll-status');
  const mockModePill = $('#mock-mode-pill');

  const NOTES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const NOTES_FLAT  = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

  // Prefer flats for some keys for readability
  const PREFER_FLATS = new Set(['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Dm', 'Gm', 'Cm', 'Fm', 'Bbm', 'Ebm']);

  function normalizeNote(note) {
    const map = {
      'DB': 'C#', 'EB': 'D#', 'GB': 'F#', 'AB': 'G#', 'BB': 'A#',
      'E#': 'F', 'B#': 'C', 'FB': 'E', 'CB': 'B'
    };
    const up = note.toUpperCase();
    return map[up] || up;
  }

  function noteIndex(note) {
    const n = normalizeNote(note);
    return NOTES_SHARP.indexOf(n);
  }

  function transposeNote(note, semitones, preferFlats) {
    const idx = noteIndex(note);
    if (idx === -1) return note;
    const scale = preferFlats ? NOTES_FLAT : NOTES_SHARP;
    const next = (idx + semitones + 1200) % 12;
    return scale[next];
  }

  function transposeChord(chord, semitones, preferFlats) {
    // Handle slash chords like G/B
    if (chord.includes('/')) {
      const parts = chord.split('/');
      return parts.map(p => transposeChord(p, semitones, preferFlats)).join('/');
    }
    // Match root note + optional accidental + rest (m, maj7, sus4, 7, dim, add9, etc.)
    const m = chord.match(/^([A-Ga-g])([#b]?)(.*)$/);
    if (!m) return chord;
    const root = m[1].toUpperCase() + (m[2] || '');
    const suffix = m[3] || '';
    const newRoot = transposeNote(root, semitones, preferFlats);
    return newRoot + suffix;
  }

  function computeCapo(semitones) {
    // semitones is the current transpose relative to original.
    // Capo suggestion: to sound in the transposed key while using original shapes,
    // capo = (semitones mod 12). We also show an alternative when negative.
    const s = ((semitones % 12) + 12) % 12;
    if (s === 0) {
      return { capo: 0, text: 'Capo: none (original shapes)' };
    }
    // Common practical capos 1-7
    if (s <= 7) {
      return { capo: s, text: `Capo: fret ${s} (use original shapes)` };
    }
    // For 8-11, show equivalent down-shifted capo suggestion
    const down = 12 - s;
    return { capo: s, text: `Capo: fret ${s} (or -${down} semitone shapes)` };
  }

  let currentTranspose = 0;

  function renderTranspose() {
    const s = currentTranspose;
    const display = s > 0 ? `+${s}` : `${s}`;
    if (transposeValue) transposeValue.textContent = display;

    // Determine key
    const originalKey = 'C';
    // Use flats when transposing to flat-friendly keys
    const targetIndex = (noteIndex(originalKey) + s + 1200) % 12;
    const targetSharp = NOTES_SHARP[targetIndex];
    const targetFlat = NOTES_FLAT[targetIndex];
    // Prefer flats for common flat keys
    const flatKeys = new Set(['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb']);
    const preferFlats = flatKeys.has(targetFlat) && targetFlat !== targetSharp;
    const keyName = preferFlats ? targetFlat : targetSharp;

    if (mockKey) mockKey.textContent = keyName;

    // Capo helper
    const capo = computeCapo(s);
    if (mockCapoText) mockCapoText.textContent = capo.text;

    // Update chords
    chordEls.forEach(el => {
      const orig = el.getAttribute('data-orig') || el.textContent.trim();
      el.textContent = transposeChord(orig, s, preferFlats);
    });
  }

  function bumpTranspose(delta) {
    currentTranspose += delta;
    // keep within a reasonable range
    if (currentTranspose > 11) currentTranspose = -12 + (currentTranspose - 11);
    if (currentTranspose < -11) currentTranspose = 12 + (currentTranspose + 11);
    renderTranspose();

    // small visual feedback on key
    if (mockKey) {
      mockKey.style.transform = 'scale(1.08)';
      mockKey.style.transition = 'transform 0.12s ease';
      window.setTimeout(() => { mockKey.style.transform = ''; }, 120);
    }
  }

  if (transposeDown) transposeDown.addEventListener('click', () => bumpTranspose(-1));
  if (transposeUp) transposeUp.addEventListener('click', () => bumpTranspose(1));

  // Keyboard support when focus is inside mockup
  if (stageMockup) {
    stageMockup.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === '-') { e.preventDefault(); bumpTranspose(-1); }
      if (e.key === 'ArrowRight' || e.key === '+') { e.preventDefault(); bumpTranspose(1); }
    });
  }

  // ---------------------------
  // Visual Metronome toggle (border pulse)
  // ---------------------------
  let metroActive = false;
  function setMetro(active) {
    metroActive = !!active;
    if (stageMockup) stageMockup.classList.toggle('metro-active', metroActive);
    if (mockMetroToggle) mockMetroToggle.setAttribute('aria-pressed', String(metroActive));
  }
  if (mockMetroToggle) {
    mockMetroToggle.addEventListener('click', () => {
      setMetro(!metroActive);
      showToast(metroActive ? 'Visual metronome pulse on (92 BPM demo).' : 'Visual metronome pulse off.');
    });
  }

  // ---------------------------
  // Preview light/dark toggle (scoped to mockup)
  // ---------------------------
  let previewLight = false;
  function setPreviewLight(active) {
    previewLight = !!active;
    if (stageMockup) stageMockup.classList.toggle('preview-light', previewLight);
    if (mockThemeToggle) mockThemeToggle.setAttribute('aria-pressed', String(previewLight));
    if (mockModePill) mockModePill.textContent = previewLight ? 'Daylight Light' : 'Stage Dark';
  }
  if (mockThemeToggle) {
    mockThemeToggle.addEventListener('click', () => {
      setPreviewLight(!previewLight);
    });
  }

  // ---------------------------
  // Auto-scroll demo
  // ---------------------------
  let scrollActive = false;
  let scrollStart = null;
  let scrollTimer = null;
  let scrollCountdownTimer = null;
  const SCROLL_DEMO_DURATION = 18000; // 18s demo

  function resetScrollUI() {
    if (mockScrollBar) mockScrollBar.style.width = '0%';
    if (mockScrollStatus) mockScrollStatus.textContent = 'Ready';
  }

  function stopScrollDemo(reset = false) {
    scrollActive = false;
    if (scrollTimer) { window.clearInterval(scrollTimer); scrollTimer = null; }
    if (scrollCountdownTimer) { window.clearInterval(scrollCountdownTimer); scrollCountdownTimer = null; }
    if (mockScrollToggle) mockScrollToggle.setAttribute('aria-pressed', 'false');
    if (reset) resetScrollUI();
    else if (mockScrollStatus && mockScrollStatus.textContent !== 'Complete') {
      mockScrollStatus.textContent = 'Paused';
    }
  }

  function startScrollAfterCountdown() {
    let remaining = 3;
    if (mockScrollStatus) mockScrollStatus.textContent = `Starting in ${remaining}s...`;
    scrollCountdownTimer = window.setInterval(() => {
      remaining -= 1;
      if (remaining > 0) {
        if (mockScrollStatus) mockScrollStatus.textContent = `Starting in ${remaining}s...`;
      } else {
        window.clearInterval(scrollCountdownTimer);
        scrollCountdownTimer = null;
        beginScrollProgress();
      }
    }, 1000);
  }

  function beginScrollProgress() {
    scrollStart = Date.now();
    if (mockScrollStatus) mockScrollStatus.textContent = 'Scrolling...';
    scrollTimer = window.setInterval(() => {
      const elapsed = Date.now() - scrollStart;
      const pct = Math.min(100, (elapsed / SCROLL_DEMO_DURATION) * 100);
      if (mockScrollBar) mockScrollBar.style.width = pct.toFixed(2) + '%';
      if (pct >= 100) {
        window.clearInterval(scrollTimer);
        scrollTimer = null;
        scrollActive = false;
        if (mockScrollToggle) mockScrollToggle.setAttribute('aria-pressed', 'false');
        if (mockScrollStatus) mockScrollStatus.textContent = 'Complete';
      }
    }, 100);
  }

  function toggleScrollDemo() {
    if (scrollActive) {
      stopScrollDemo(false);
      return;
    }
    // If completed, reset
    if (mockScrollBar && mockScrollBar.style.width === '100%') {
      resetScrollUI();
    }
    scrollActive = true;
    if (mockScrollToggle) mockScrollToggle.setAttribute('aria-pressed', 'true');
    startScrollAfterCountdown();
  }

  if (mockScrollToggle) {
    mockScrollToggle.addEventListener('click', toggleScrollDemo);
  }

  // Initialize preview state
  renderTranspose();
  setMetro(false);
  setPreviewLight(false);
  resetScrollUI();

  // ---------------------------
  // HWID validation & checkout simulator
  // ---------------------------
  const hwidInput = $('#hwid-input');
  const hwidWrap = $('#hwid-input-wrap');
  const hwidFeedback = $('#hwid-feedback');
  const hwidStatus = $('#hwid-status');
  const hwidPasteBtn = $('#hwid-paste-btn');
  const hwidSampleBtn = $('#hwid-sample-btn');
  const checkoutBtn = $('#checkout-btn');
  const checkoutSim = $('#checkout-sim');
  const checkoutSimClose = $('#checkout-sim-close');
  const checkoutSimClose2 = $('#checkout-sim-close-2');
  const simHwid = $('#sim-hwid');
  const simLicenseKey = $('#sim-license-key');
  const simCopyKey = $('#sim-copy-key');

  const HWID_REGEX = /^SKY-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
  const SAMPLE_HWID = 'SKY-A7F2-9C4D-1E80';

  function normalizeHwid(raw) {
    return (raw || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 15); // SKY + 12 chars = 15 chars max (without dashes in raw form)
  }

  function formatHwid(raw) {
    const clean = normalizeHwid(raw);
    // Ensure it starts with SKY conceptually; but we just format in groups of 4 from cleaned chars.
    // If user typed SKY... we keep it.
    // Better: strip everything and reinsert dashes after 3,7,11 (SKY-XXXX-XXXX-XXXX)
    const chars = clean.split('');
    if (chars.length === 0) return '';

    // If the user didn't start with SKY, still format as 4-4-4-4 groups for usability
    // but validation will require SKY prefix.
    let out = '';
    for (let i = 0; i < chars.length; i++) {
      out += chars[i];
      if (i === 2 || i === 6 || i === 10) {
        if (i < chars.length - 1) out += '-';
      }
    }
    return out;
  }

  function validateHwid(value) {
    const v = (value || '').trim().toUpperCase();
    if (!v) {
      return { valid: false, empty: true, message: 'Enter your device Hardware ID to continue.' };
    }
    if (!/^SKY-/.test(v)) {
      return { valid: false, empty: false, message: 'HWID should start with "SKY-". Example: SKY-A7F2-9C4D-1E80' };
    }
    if (!HWID_REGEX.test(v)) {
      return { valid: false, empty: false, message: 'Invalid format. Use SKY-XXXX-XXXX-XXXX (letters and numbers).' };
    }
    return { valid: true, empty: false, message: 'Hardware ID format looks good. Ready for checkout.' };
  }

  function setHwidUI(state, message) {
    if (!hwidWrap || !hwidFeedback) return;
    hwidWrap.classList.remove('is-valid', 'is-invalid');
    hwidFeedback.classList.remove('is-valid', 'is-invalid');

    if (state === 'valid') {
      hwidWrap.classList.add('is-valid');
      hwidFeedback.classList.add('is-valid');
    } else if (state === 'invalid') {
      hwidWrap.classList.add('is-invalid');
      hwidFeedback.classList.add('is-invalid');
    }
    hwidFeedback.textContent = message || '';
  }

  function handleHwidInput() {
    if (!hwidInput) return;
    const formatted = formatHwid(hwidInput.value);
    hwidInput.value = formatted;

    const result = validateHwid(formatted);
    if (result.empty) {
      setHwidUI('neutral', '');
    } else if (result.valid) {
      setHwidUI('valid', result.message);
    } else {
      // Only show "invalid" when it looks like they tried a full entry; otherwise neutral helper
      const cleanLen = normalizeHwid(formatted).length;
      if (cleanLen >= 15) {
        setHwidUI('invalid', result.message);
      } else {
        setHwidUI('neutral', 'Keep typing — format: SKY-XXXX-XXXX-XXXX');
      }
    }
    return result;
  }

  if (hwidInput) {
    hwidInput.addEventListener('input', handleHwidInput);
    hwidInput.addEventListener('blur', () => {
      const val = hwidInput.value.trim();
      if (!val) { setHwidUI('neutral', ''); return; }
      const result = validateHwid(val);
      if (result.valid) setHwidUI('valid', result.message);
      else setHwidUI('invalid', result.message);
    });
  }

  if (hwidPasteBtn) {
    hwidPasteBtn.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.readText) {
          const text = await navigator.clipboard.readText();
          if (text) {
            hwidInput.value = formatHwid(text);
            handleHwidInput();
            hwidInput.focus();
            showToast('Hardware ID pasted.');
            return;
          }
        }
      } catch (_) {
        // Clipboard permission denied or unavailable
      }
      // Fallback: focus the field for manual paste
      hwidInput.focus();
      showToast('Paste your HWID into the field (Ctrl/Cmd + V).');
    });
  }

  if (hwidSampleBtn) {
    hwidSampleBtn.addEventListener('click', () => {
      hwidInput.value = SAMPLE_HWID;
      handleHwidInput();
      hwidInput.focus();
      showToast('Sample Hardware ID filled in.');
    });
  }

  function makeSampleLicenseKey(hwid) {
    // Deterministic-looking sample key derived from HWID chars for demo feel (NOT a real license algorithm)
    const clean = (hwid || SAMPLE_HWID).replace(/[^A-Z0-9]/g, '').toUpperCase();
    const seed = (clean + 'SKYSTAGE2026SMARTASSIST').slice(0, 24);
    const chars = seed.split('');
    // Simple scramble for display (non-secure, demo only)
    const map = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 24; i++) {
      const c = chars[i].charCodeAt(0);
      out += map[(c + i * 7) % map.length];
    }
    return `STAGE-${out.slice(0,6)}-${out.slice(6,12)}-${out.slice(12,18)}-${out.slice(18,24)}`;
  }

  function openCheckoutSim(hwid) {
    if (!checkoutSim) return;
    if (simHwid) simHwid.textContent = hwid;
    if (simLicenseKey) simLicenseKey.textContent = makeSampleLicenseKey(hwid);
    checkoutSim.classList.add('is-open');
    checkoutSim.setAttribute('aria-hidden', 'false');
  }

  function closeCheckoutSim() {
    if (!checkoutSim) return;
    checkoutSim.classList.remove('is-open');
    checkoutSim.setAttribute('aria-hidden', 'true');
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      const raw = hwidInput ? hwidInput.value.trim().toUpperCase() : '';
      const result = validateHwid(raw);

      if (!result.valid) {
        setHwidUI('invalid', result.empty ? 'Please enter your Hardware ID before checkout.' : result.message);
        if (hwidInput) {
          hwidInput.focus();
          // gentle nudge
          hwidWrap && hwidWrap.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
        return;
      }

      // Production hook: if a real checkout URL is configured, redirect with HWID.
      const checkoutUrl = (checkoutBtn.getAttribute('data-checkout-url') || '').trim();
      if (checkoutUrl) {
        try {
          const url = new URL(checkoutUrl);
          // Append HWID as metadata param (adjust param name for your provider)
          url.searchParams.set('hwid', raw);
          url.searchParams.set('product', checkoutBtn.getAttribute('data-product') || 'skystage-lifetime-v1');
          // Also include common provider-friendly aliases
          url.searchParams.set('client_reference_id', raw);
          window.location.href = url.toString();
          return;
        } catch (_) {
          // If URL is invalid, fall back to demo modal
          console.warn('Invalid checkout URL configured:', checkoutUrl);
        }
      }

      // Demo mode: open simulator
      openCheckoutSim(raw);
    });
  }

  if (checkoutSimClose) checkoutSimClose.addEventListener('click', closeCheckoutSim);
  if (checkoutSimClose2) checkoutSimClose2.addEventListener('click', closeCheckoutSim);
  if (checkoutSim) {
    checkoutSim.addEventListener('click', (e) => {
      // Close when clicking the overlay background (but not the panel)
      if (e.target === checkoutSim) closeCheckoutSim();
    });
  }

  if (simCopyKey) {
    simCopyKey.addEventListener('click', async () => {
      const key = simLicenseKey ? simLicenseKey.textContent.trim() : '';
      const ok = await safeCopy(key);
      showToast(ok ? 'Sample license key copied.' : 'Could not copy. Please copy manually.');
    });
  }

  // ---------------------------
  // Generic copy buttons (data-copy)
  // ---------------------------
  $$('.copy-btn[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy') || '';
      const ok = await safeCopy(value);
      showToast(ok ? 'Copied to clipboard.' : 'Copy failed. Please copy manually.');
    });
  });

  // ---------------------------
  // Modals (Privacy / Terms / Release notes)
  // ---------------------------
  const modals = $$('.modal');
  let lastFocusedBeforeModal = null;

  function getFocusable(container) {
    return $$(
      'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      container
    ).filter(el => el.offsetParent !== null || container === el);
  }

  function openModal(modal) {
    if (!modal) return;
    lastFocusedBeforeModal = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    // Focus first focusable element (close button is a good default)
    const focusables = getFocusable(modal);
    const closeBtn = modal.querySelector('.modal__close');
    (closeBtn || focusables[0] || modal).focus({ preventScroll: true });
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');

    // If no other modals are open, restore body scroll
    const anyOpen = modals.some(m => m.classList.contains('is-open'));
    if (!anyOpen) {
      document.body.classList.remove('modal-open');
      if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
        lastFocusedBeforeModal.focus({ preventScroll: true });
      }
    }
  }

  function closeAllModals() {
    modals.forEach(m => closeModal(m));
  }

  // Open handlers
  $$('[data-modal-open]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const id = trigger.getAttribute('data-modal-open');
      const modal = id ? document.getElementById(id) : null;
      if (modal) openModal(modal);
    });
  });

  // Close handlers (backdrop / close buttons)
  $$('[data-modal-close]').forEach(el => {
    el.addEventListener('click', () => {
      const modal = el.closest('.modal');
      if (modal) closeModal(modal);
    });
  });

  // Escape closes top-most modal (or checkout sim)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      // Close checkout sim first if open
      if (checkoutSim && checkoutSim.classList.contains('is-open')) {
        closeCheckoutSim();
        if (checkoutBtn) checkoutBtn.focus({ preventScroll: true });
        return;
      }
      const openModals = modals.filter(m => m.classList.contains('is-open'));
      const top = openModals[openModals.length - 1];
      if (top) closeModal(top);
    }

    // Trap focus inside open modal
    if (e.key === 'Tab') {
      const openModals = modals.filter(m => m.classList.contains('is-open'));
      const top = openModals[openModals.length - 1];
      if (!top) return;
      const focusables = getFocusable(top);
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // ---------------------------
  // Back to top
  // ---------------------------
  const backToTop = $('#back-to-top');
  function handleBackToTop() {
    if (!backToTop) return;
    if (window.scrollY > 700) backToTop.classList.add('is-visible');
    else backToTop.classList.remove('is-visible');
  }
  window.addEventListener('scroll', handleBackToTop, { passive: true });
  handleBackToTop();
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---------------------------
  // Download link placeholder handling
  // ---------------------------
  // The download links point to local placeholder files so they work when files are hosted.
  // We also show a friendly note so users know these are release placeholders in this package.
  function bindDownloadNotice(id, label) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('click', () => {
      // Let the download attempt proceed (placeholder files exist) but also inform the user.
      showToast(`${label} download started (placeholder package). Replace with production build for release.`, 3200);
    });
  }
  bindDownloadNotice('android-download', 'Android APK');
  bindDownloadNotice('desktop-download', 'Linux build');

  // Google Play "coming soon" handler
  const playStoreBtn = $('#play-store-btn');
  if (playStoreBtn) {
    playStoreBtn.addEventListener('click', (e) => {
      const isComingSoon = playStoreBtn.getAttribute('data-coming-soon') === 'true';
      const href = playStoreBtn.getAttribute('href');
      if (isComingSoon || !href || href === '#') {
        e.preventDefault();
        showToast('Google Play listing is coming soon. Use the direct APK download for now.');
      }
    });
  }

  // ---------------------------
  // Footer year (ensure correctness)
  // ---------------------------
  // Keep the static "© 2026" as requested in content, but also ensure consistency if needed.
  // (No dynamic change to avoid contradicting the requested copy.)

  // ---------------------------
  // Hash on load (offset scroll)
  // ---------------------------
  window.addEventListener('load', () => {
    if (window.location.hash) {
      const target = $(window.location.hash);
      if (target) {
        setTimeout(() => smoothScrollTo(target), 60);
      }
    }
  });

})();
