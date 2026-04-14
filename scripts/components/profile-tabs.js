(function () {
  'use strict';

  var tabBtns = Array.prototype.slice.call(document.querySelectorAll('[data-tab]'));
  var panels  = Array.prototype.slice.call(document.querySelectorAll('[data-panel]'));

  if (!tabBtns.length || !panels.length) return;

  /* ── Activate a tab by its id string ─────────────────────────── */
  function activate(tabId) {
    tabBtns.forEach(function (btn) {
      var active = btn.dataset.tab === tabId;
      btn.setAttribute('aria-selected', String(active));
      btn.classList.toggle('profile-nav__item--active', active);
    });

    panels.forEach(function (panel) {
      if (panel.dataset.panel === tabId) {
        panel.removeAttribute('hidden');
      } else {
        panel.setAttribute('hidden', '');
      }
    });

    // Persist selection in the URL hash without a page jump
    try {
      history.replaceState(null, '', '#' + tabId);
    } catch (e) { /* ignore */ }
  }

  /* ── Click ───────────────────────────────────────────────────── */
  tabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activate(btn.dataset.tab);
    });
  });

  /* ── Keyboard navigation (ARIA tab pattern, vertical) ─────────── */
  tabBtns.forEach(function (btn, i) {
    btn.addEventListener('keydown', function (e) {
      var next;
      if      (e.key === 'ArrowDown')  { next = tabBtns[(i + 1) % tabBtns.length]; }
      else if (e.key === 'ArrowUp')    { next = tabBtns[(i - 1 + tabBtns.length) % tabBtns.length]; }
      else if (e.key === 'Home')       { next = tabBtns[0]; }
      else if (e.key === 'End')        { next = tabBtns[tabBtns.length - 1]; }
      if (next) { next.focus(); e.preventDefault(); }
    });
  });

  /* ── data-tab-link buttons (e.g. dashboard quick links) ──────── */
  document.addEventListener('click', function (e) {
    var link = e.target.closest('[data-tab-link]');
    if (!link) return;
    var target = link.dataset.tabLink;
    var btn = tabBtns.find(function (b) { return b.dataset.tab === target; });
    if (btn) { activate(target); btn.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
  });

  /* ── Restore from URL hash on load ──────────────────────────── */
  var hash = (location.hash || '').replace('#', '');
  var fromHash = hash && tabBtns.find(function (b) { return b.dataset.tab === hash; });
  activate(fromHash ? hash : tabBtns[0].dataset.tab);

}());
