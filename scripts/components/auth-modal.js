(function () {
  'use strict';

  var AUTH_KEY = 'wh_user';

  /* ════════════════════════════════════════════════════════════
     PUBLIC API
     ════════════════════════════════════════════════════════════ */

  window.isAuthenticated = function () {
    try { return !!localStorage.getItem(AUTH_KEY); } catch (e) { return false; }
  };

  var pendingCallback = null;

  /**
   * Open the auth modal. onSuccess is called after successful
   * login / register / guest — use it to resume the deferred action.
   */
  window.openAuthModal = function (onSuccess) {
    pendingCallback = onSuccess || null;
    openModal();
  };

  /* ════════════════════════════════════════════════════════════
     DOM REFS
     ════════════════════════════════════════════════════════════ */

  var overlay   = document.getElementById('auth-overlay');
  var modal     = document.getElementById('auth-modal');
  var closeBtn  = document.getElementById('auth-modal-close');
  var tabs      = Array.prototype.slice.call(document.querySelectorAll('.auth-tab'));
  var formLogin = document.getElementById('auth-form-login');
  var formReg   = document.getElementById('auth-form-register');
  var guestLink = document.getElementById('auth-guest-link');

  if (!modal || !overlay) return;

  /* ════════════════════════════════════════════════════════════
     OPEN / CLOSE
     ════════════════════════════════════════════════════════════ */

  function openModal() {
    modal.removeAttribute('hidden');
    modal.getBoundingClientRect(); // force reflow
    modal.classList.add('auth-modal--open');
    overlay.classList.add('auth-overlay--visible');
    document.body.style.overflow = 'hidden';
    switchTab('login');
    clearErrors();
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    modal.classList.remove('auth-modal--open');
    overlay.classList.remove('auth-overlay--visible');
    document.body.style.overflow = '';
    modal.addEventListener('transitionend', function onEnd(e) {
      if (e.propertyName !== 'opacity') return;
      modal.setAttribute('hidden', '');
      modal.removeEventListener('transitionend', onEnd);
    });
    resetForms();
  }

  if (closeBtn) closeBtn.addEventListener('click', function () {
    pendingCallback = null; // cancel pending action on explicit close
    closeModal();
  });
  overlay.addEventListener('click', function () {
    pendingCallback = null;
    closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('auth-modal--open')) {
      pendingCallback = null;
      closeModal();
    }
  });

  /* ════════════════════════════════════════════════════════════
     TAB SWITCHING
     ════════════════════════════════════════════════════════════ */

  function switchTab(type) {
    tabs.forEach(function (t) {
      t.classList.toggle('auth-tab--active', t.dataset.authTab === type);
    });
    if (formLogin) formLogin.hidden = (type !== 'login');
    if (formReg)   formReg.hidden   = (type !== 'register');
    clearErrors();
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () { switchTab(tab.dataset.authTab); });
  });

  /* ════════════════════════════════════════════════════════════
     SUCCESS — mark as authenticated, fire callback
     ════════════════════════════════════════════════════════════ */

  function handleSuccess(displayName) {
    try {
      localStorage.setItem(AUTH_KEY, JSON.stringify({
        name: displayName || 'Користувач',
        ts: Date.now()
      }));
    } catch (e) {}
    closeModal();
    var cb = pendingCallback;
    pendingCallback = null;
    // fire callback after close transition completes
    if (cb) setTimeout(cb, 280);
  }

  /* ════════════════════════════════════════════════════════════
     SUBMIT HANDLERS
     ════════════════════════════════════════════════════════════ */

  Array.prototype.slice.call(document.querySelectorAll('[data-auth-submit]')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (formLogin && !formLogin.hidden) {
        var email = formLogin.querySelector('[name="email"]');
        var pass  = formLogin.querySelector('[name="password"]');
        if (!email || !email.value.trim()) {
          showError(formLogin, 'Введіть email');
          if (email) email.focus();
          return;
        }
        if (!pass || pass.value.length < 4) {
          showError(formLogin, 'Введіть пароль');
          if (pass) pass.focus();
          return;
        }
        handleSuccess(email.value.split('@')[0]);

      } else if (formReg && !formReg.hidden) {
        var name  = formReg.querySelector('[name="name"]');
        var email = formReg.querySelector('[name="email"]');
        var pass  = formReg.querySelector('[name="password"]');
        if (!name || !name.value.trim()) {
          showError(formReg, 'Введіть ваше ім\'я');
          if (name) name.focus();
          return;
        }
        if (!email || !email.value.trim()) {
          showError(formReg, 'Введіть email');
          if (email) email.focus();
          return;
        }
        if (!pass || pass.value.length < 6) {
          showError(formReg, 'Пароль має містити не менше 6 символів');
          if (pass) pass.focus();
          return;
        }
        handleSuccess(name.value.trim());
      }
    });
  });

  /* ── Guest link ─────────────────────────────────────────────── */
  if (guestLink) {
    guestLink.addEventListener('click', function (e) {
      e.preventDefault();
      handleSuccess('Гість');
    });
  }

  /* ── Enter key on inputs ────────────────────────────────────── */
  [formLogin, formReg].forEach(function (form) {
    if (!form) return;
    form.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var submitBtn = form.querySelector('[data-auth-submit]');
        if (submitBtn) submitBtn.click();
        e.preventDefault();
      }
    });
  });

  /* ════════════════════════════════════════════════════════════
     HELPERS
     ════════════════════════════════════════════════════════════ */

  function showError(form, msg) {
    var errEl = form.querySelector('.auth-error');
    if (!errEl) return;
    errEl.textContent = msg;
    errEl.classList.add('auth-error--visible');
  }

  function clearErrors() {
    [formLogin, formReg].forEach(function (form) {
      if (!form) return;
      var errEl = form.querySelector('.auth-error');
      if (errEl) errEl.classList.remove('auth-error--visible');
    });
  }

  function resetForms() {
    [formLogin, formReg].forEach(function (f) {
      if (f) f.reset();
    });
    clearErrors();
  }

}());
