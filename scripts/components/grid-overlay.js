/* ─────────────────────────────────────────────────────────────────
   COMPONENT — Grid Overlay
   Toggle: click the button (bottom-right) or press  G
   State is persisted in localStorage.
   ───────────────────────────────────────────────────────────────── */

const GridOverlay = (() => {

  const STORAGE_KEY = 'blog:grid-overlay';

  let overlay = null;
  let toggle  = null;

  /* ── State ───────────────────────────────────────────────────── */

  function setActive(active) {
    overlay.classList.toggle('is-active', active);
    overlay.setAttribute('aria-hidden', String(!active));
    toggle.classList.toggle('is-active', active);
    toggle.setAttribute('aria-pressed', String(active));

    try { localStorage.setItem(STORAGE_KEY, String(active)); } catch (_) {}
  }

  function isActive() {
    return overlay.classList.contains('is-active');
  }

  /* ── Keyboard shortcut: G ────────────────────────────────────── */

  function onKeyDown(e) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'g' || e.key === 'G') setActive(!isActive());
  }

  /* ── Init ────────────────────────────────────────────────────── */

  function init() {
    overlay = document.getElementById('grid-overlay');
    toggle  = document.getElementById('grid-toggle');

    if (!overlay || !toggle) return;

    toggle.addEventListener('click', () => setActive(!isActive()));
    document.addEventListener('keydown', onKeyDown);

    /* Restore persisted state */
    try {
      if (localStorage.getItem(STORAGE_KEY) === 'true') setActive(true);
    } catch (_) {}
  }

  return { init };

})();

document.addEventListener('DOMContentLoaded', GridOverlay.init);
