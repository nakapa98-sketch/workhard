(function () {
  'use strict';

  var triggerBtn  = document.getElementById('filter-drawer-trigger');
  var drawer      = document.getElementById('filter-drawer');
  var overlay     = document.getElementById('filter-overlay');
  var closeBtn    = document.getElementById('filter-drawer-close');
  var resetBtn    = document.getElementById('filter-drawer-reset');
  var applyBtn    = document.getElementById('filter-drawer-apply');

  if (!triggerBtn || !drawer || !overlay) return;

  /* ── Open / close ─────────────────────────────────────────── */
  function openDrawer() {
    drawer.removeAttribute('hidden');
    // Force reflow so transition plays from translateX(100%)
    drawer.getBoundingClientRect();
    drawer.classList.add('filter-drawer--open');
    overlay.classList.add('filter-overlay--visible');
    drawer.setAttribute('aria-hidden', 'false');
    overlay.setAttribute('aria-hidden', 'false');
    triggerBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    // Focus close button for accessibility
    if (closeBtn) closeBtn.focus();
  }

  function closeDrawer() {
    drawer.classList.remove('filter-drawer--open');
    overlay.classList.remove('filter-overlay--visible');
    drawer.setAttribute('aria-hidden', 'true');
    overlay.setAttribute('aria-hidden', 'true');
    triggerBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    // After transition ends, add hidden back
    drawer.addEventListener('transitionend', function onEnd(e) {
      if (e.propertyName !== 'transform') return;
      drawer.setAttribute('hidden', '');
      drawer.removeEventListener('transitionend', onEnd);
    });
    triggerBtn.focus();
  }

  /* ── Reset all filters ────────────────────────────────────── */
  function resetFilters() {
    var inputs = drawer.querySelectorAll('input[type="checkbox"]');
    inputs.forEach(function (inp) { inp.checked = false; });
    updateTriggerState();
  }

  /* ── Count active filters and update button indicator ──────── */
  function updateTriggerState() {
    var checked = drawer.querySelectorAll('input[type="checkbox"]:checked');
    if (checked.length > 0) {
      triggerBtn.classList.add('search-bar__btn-filter--active');
    } else {
      triggerBtn.classList.remove('search-bar__btn-filter--active');
    }
  }

  /* ── Event listeners ──────────────────────────────────────── */
  triggerBtn.addEventListener('click', function () {
    if (drawer.classList.contains('filter-drawer--open')) {
      closeDrawer();
    } else {
      openDrawer();
    }
  });

  overlay.addEventListener('click', closeDrawer);

  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);

  if (resetBtn) resetBtn.addEventListener('click', resetFilters);

  if (applyBtn) {
    applyBtn.addEventListener('click', function () {
      updateTriggerState();
      closeDrawer();
    });
  }

  // Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && drawer.classList.contains('filter-drawer--open')) {
      closeDrawer();
    }
  });

  // Track changes to update indicator when drawer is closed via apply
  drawer.addEventListener('change', function () {
    // Live update only if needed (e.g. for badge count)
  });

}());
