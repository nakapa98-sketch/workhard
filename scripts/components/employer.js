(function () {
  'use strict';

  /* ════════════════════════════════════════════════════════════
     STATE — localStorage-backed plan
     ════════════════════════════════════════════════════════════ */

  var PLAN_KEY = 'wh_emp_plan';

  var PLAN_DEFS = {
    free:     { name: 'Безкоштовний', badge: 'FREE',     addSlots: 1,  price: 0,    per: 0,   days: null },
    starter:  { name: 'Starter',      badge: 'STARTER',  addSlots: 2,  price: 990,  per: 495, days: 30   },
    standard: { name: 'Standard',     badge: 'STANDARD', addSlots: 3,  price: 1290, per: 430, days: 30   },
    pro:      { name: 'Pro',          badge: 'PRO',      addSlots: 5,  price: 1990, per: 398, days: 30   },
    business: { name: 'Business',     badge: 'BUSINESS', addSlots: 10, price: 3490, per: 349, days: 365  },
  };

  var BOOST_DEFS = [
    { days: 7,  price: 490,  name: '7 днів',           label: 'Топ 7 днів'           },
    { days: 14, price: 890,  name: '14 днів',          label: 'Топ 14 днів'          },
    { days: 30, price: 1490, name: '30 днів + Виділена', label: 'Топ 30 днів + Виділена' },
  ];

  function getPlan() {
    try {
      var raw = localStorage.getItem(PLAN_KEY);
      return raw ? JSON.parse(raw) : { type: 'free', slots: 1, used: 1 };
    } catch (e) {
      return { type: 'free', slots: 1, used: 1 };
    }
  }

  function setPlan(p) {
    try { localStorage.setItem(PLAN_KEY, JSON.stringify(p)); } catch (e) {}
  }

  /* ════════════════════════════════════════════════════════════
     RENDER SLOT METER + PLAN UI
     ════════════════════════════════════════════════════════════ */

  function renderPlanUI() {
    var plan = getPlan();
    var def  = PLAN_DEFS[plan.type] || PLAN_DEFS.free;
    var pct  = plan.slots > 0 ? Math.min(Math.round((plan.used / plan.slots) * 100), 100) : 100;
    var atLimit = plan.used >= plan.slots;

    /* Slot meter fill */
    var fillEl = document.getElementById('slot-fill');
    if (fillEl) {
      fillEl.style.width = pct + '%';
      fillEl.style.backgroundColor =
        pct >= 100 ? 'var(--color-danger)' :
        pct >= 80  ? '#F5A623' :
                     'var(--color-success)';
    }

    /* Slot meter text */
    setAll('[data-slot-used]',  plan.used);
    setAll('[data-slot-total]', plan.slots);
    setAll('[data-plan-name]',  def.name);

    /* Upgrade CTA — show only at limit */
    var ctaEl = document.getElementById('slot-upgrade-cta');
    if (ctaEl) ctaEl.hidden = !atLimit;

    /* Limit alert below vacancy list */
    var alertEl = document.getElementById('limit-alert');
    if (alertEl) alertEl.hidden = !atLimit;

    /* Dashboard plan widget */
    setEl('dash-plan-name',  def.name);
    setEl('dash-plan-slots', plan.used + ' / ' + plan.slots);

    var dashBadge = document.getElementById('dash-plan-badge');
    if (dashBadge) {
      dashBadge.textContent = def.badge;
      dashBadge.className   = 'employer-plan-badge' + (plan.type !== 'free' ? ' employer-plan-badge--paid' : '');
    }

    var expiresEl = document.getElementById('dash-plan-expires');
    if (expiresEl) {
      if (plan.expires) {
        expiresEl.textContent = 'Активний до ' + plan.expires;
        expiresEl.hidden = false;
      } else {
        expiresEl.hidden = true;
      }
    }

    /* Sidebar badge */
    var sideBadge = document.getElementById('sidebar-plan-badge');
    if (sideBadge) {
      sideBadge.textContent = def.name;
      sideBadge.className   = 'employer-plan-badge' + (plan.type !== 'free' ? ' employer-plan-badge--paid' : '');
    }

    /* Tariff tab — highlight active card */
    var allCards = Array.prototype.slice.call(document.querySelectorAll('[data-plan-type]'));
    allCards.forEach(function (card) {
      var isActive = card.dataset.planType === plan.type;
      card.classList.toggle('tariff-card--active', isActive);
      var btn = card.querySelector('[data-plan-buy]');
      if (btn) {
        if (isActive) {
          btn.textContent = 'Поточний план';
          btn.disabled    = true;
        } else if (!btn.disabled || btn.textContent === 'Поточний план') {
          btn.textContent = 'Обрати';
          btn.disabled    = false;
        }
      }
    });

    /* Tariff tab — current plan info alert */
    setEl('current-plan-label', def.name);
    var detailEl = document.getElementById('current-plan-detail');
    if (detailEl) {
      detailEl.textContent = plan.slots + ' ' + (plan.slots === 1 ? 'вакансія' : 'вакансій') +
        (plan.expires ? ', термін до ' + plan.expires + '.' : ', без терміну дії.');
    }
  }

  function setEl(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function setAll(selector, text) {
    var els = Array.prototype.slice.call(document.querySelectorAll(selector));
    els.forEach(function (el) { el.textContent = text; });
  }

  /* ════════════════════════════════════════════════════════════
     "НОВА ВАКАНСІЯ" BUTTON — gate by slots
     ════════════════════════════════════════════════════════════ */

  function handleNewVacancyClick() {
    var plan = getPlan();
    if (plan.used >= plan.slots) {
      openLimitModal();
    } else {
      window.location.href = 'create-vacancy.html';
    }
  }

  var btnNew     = document.getElementById('btn-new-vacancy');
  var btnNewDash = document.getElementById('btn-new-vacancy-dash');
  if (btnNew)     btnNew.addEventListener('click', handleNewVacancyClick);
  if (btnNewDash) btnNewDash.addEventListener('click', handleNewVacancyClick);

  /* ── Slot meter CTA → go to tariffs tab ─────────────────────── */
  var slotCta = document.getElementById('slot-upgrade-cta');
  if (slotCta) slotCta.addEventListener('click', function () {
    activateTab('tariffs');
  });

  /* ── data-tab-link buttons (quick-links inside panels) ─────── */
  Array.prototype.slice.call(document.querySelectorAll('[data-tab-link]')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      activateTab(btn.dataset.tabLink);
    });
  });

  function activateTab(tabId) {
    var tabBtn = document.querySelector('[data-tab="' + tabId + '"]');
    if (tabBtn) tabBtn.click();
  }

  /* ════════════════════════════════════════════════════════════
     LIMIT GATE MODAL
     ════════════════════════════════════════════════════════════ */

  var limitOverlay = document.getElementById('limit-overlay');
  var limitModal   = document.getElementById('limit-modal');
  var selectedPlan = null;

  function openLimitModal() {
    if (!limitModal) return;
    limitModal.removeAttribute('hidden');
    limitModal.getBoundingClientRect();
    limitModal.classList.add('emp-modal--open');
    if (limitOverlay) limitOverlay.classList.add('emp-overlay--visible');
    document.body.style.overflow = 'hidden';
    showLimitStep('plans');
  }

  function closeLimitModal() {
    if (!limitModal) return;
    limitModal.classList.remove('emp-modal--open');
    if (limitOverlay) limitOverlay.classList.remove('emp-overlay--visible');
    document.body.style.overflow = '';
    limitModal.addEventListener('transitionend', function onEnd(e) {
      if (e.propertyName !== 'opacity') return;
      limitModal.setAttribute('hidden', '');
      limitModal.removeEventListener('transitionend', onEnd);
    });
    selectedPlan = null;
  }

  function showLimitStep(step) {
    if (!limitModal) return;
    Array.prototype.slice.call(limitModal.querySelectorAll('[data-limit-step]')).forEach(function (el) {
      el.hidden = (el.dataset.limitStep !== step);
    });
  }

  /* Close buttons in limit modal */
  ['limit-modal-close', 'limit-modal-close-2', 'limit-modal-close-pay',
   'limit-modal-close-success'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', closeLimitModal);
  });

  var goCancelBtn = document.getElementById('go-tariffs-close');
  if (goCancelBtn) goCancelBtn.addEventListener('click', closeLimitModal);

  if (limitOverlay) limitOverlay.addEventListener('click', closeLimitModal);

  /* Plan selection cards in limit modal */
  Array.prototype.slice.call(document.querySelectorAll('[data-buy-plan]')).forEach(function (card) {
    card.addEventListener('click', function () {
      selectedPlan = card.dataset.buyPlan;
      var def = PLAN_DEFS[selectedPlan];
      if (!def) return;
      setEl('pay-plan-name',  def.name + ' — +' + def.addSlots + ' вакансій');
      setEl('pay-plan-price', fmt(def.price) + ' ₴');
      showLimitStep('payment');
    });
  });

  /* Pay back */
  var limitPayBack = document.getElementById('limit-pay-back');
  if (limitPayBack) limitPayBack.addEventListener('click', function () { showLimitStep('plans'); });

  /* Pay submit */
  var limitPayBtn = document.getElementById('limit-pay-btn');
  if (limitPayBtn) {
    limitPayBtn.addEventListener('click', function () {
      var cardEl = document.getElementById('pay-card');
      if (!cardEl || cardEl.value.replace(/\s/g, '').length < 16) {
        if (cardEl) { cardEl.focus(); cardEl.style.borderColor = 'var(--color-danger)'; }
        return;
      }
      if (cardEl) cardEl.style.borderColor = '';
      purchasePlan(selectedPlan);
    });
  }

  function purchasePlan(planType) {
    var plan = getPlan();
    var def  = PLAN_DEFS[planType];
    if (!def) return;

    var expires = null;
    if (def.days) {
      var exp = new Date();
      exp.setDate(exp.getDate() + def.days);
      expires = exp.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' });
    }

    setPlan({
      type:    planType,
      slots:   plan.used + def.addSlots,
      used:    plan.used,
      expires: expires,
    });

    setEl('success-plan-name', def.name);
    setEl('success-slots',     def.addSlots + '');
    setEl('success-expires',   expires ? 'до ' + expires : 'безстроково');
    showLimitStep('success');
    renderPlanUI();
  }

  /* "Створити вакансію" after success */
  var goCreateBtn = document.getElementById('go-create-btn');
  if (goCreateBtn) {
    goCreateBtn.addEventListener('click', function () {
      closeLimitModal();
      setTimeout(function () { window.location.href = 'create-vacancy.html'; }, 280);
    });
  }

  /* "Обрати" buttons in Тарифи tab */
  Array.prototype.slice.call(document.querySelectorAll('[data-plan-buy]')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectedPlan = btn.dataset.planBuy;
      var def = PLAN_DEFS[selectedPlan];
      if (!def || def.price === 0) return;
      setEl('pay-plan-name',  def.name + ' — +' + def.addSlots + ' вакансій');
      setEl('pay-plan-price', fmt(def.price) + ' ₴');
      openLimitModal();
      showLimitStep('payment');
    });
  });

  /* ════════════════════════════════════════════════════════════
     BOOST MODAL
     ════════════════════════════════════════════════════════════ */

  var boostOverlay       = document.getElementById('boost-overlay');
  var boostModal         = document.getElementById('boost-modal');
  var selectedBoost      = null;
  var currentBoostTitle  = '';

  function openBoostModal(vacancyTitle) {
    if (!boostModal) return;
    currentBoostTitle = vacancyTitle || '';
    setEl('boost-vacancy-name', currentBoostTitle);
    selectedBoost = null;

    /* reset selections */
    Array.prototype.slice.call(document.querySelectorAll('[data-boost-option]')).forEach(function (c) {
      c.classList.remove('boost-option-card--selected');
    });
    var payBtn = document.getElementById('boost-pay-btn');
    if (payBtn) payBtn.disabled = true;

    boostModal.removeAttribute('hidden');
    boostModal.getBoundingClientRect();
    boostModal.classList.add('emp-modal--open');
    if (boostOverlay) boostOverlay.classList.add('emp-overlay--visible');
    document.body.style.overflow = 'hidden';
    showBoostStep('options');
  }

  function closeBoostModal() {
    if (!boostModal) return;
    boostModal.classList.remove('emp-modal--open');
    if (boostOverlay) boostOverlay.classList.remove('emp-overlay--visible');
    document.body.style.overflow = '';
    boostModal.addEventListener('transitionend', function onEnd(e) {
      if (e.propertyName !== 'opacity') return;
      boostModal.setAttribute('hidden', '');
      boostModal.removeEventListener('transitionend', onEnd);
    });
    currentBoostTitle = '';
    selectedBoost = null;
  }

  function showBoostStep(step) {
    if (!boostModal) return;
    Array.prototype.slice.call(boostModal.querySelectorAll('[data-boost-step]')).forEach(function (el) {
      el.hidden = (el.dataset.boostStep !== step);
    });
  }

  ['boost-modal-close', 'boost-modal-close-pay', 'boost-modal-close-success',
   'boost-cancel'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', closeBoostModal);
  });
  if (boostOverlay) boostOverlay.addEventListener('click', closeBoostModal);

  /* Boost option selection */
  Array.prototype.slice.call(document.querySelectorAll('[data-boost-option]')).forEach(function (card) {
    card.addEventListener('click', function () {
      Array.prototype.slice.call(document.querySelectorAll('[data-boost-option]')).forEach(function (c) {
        c.classList.remove('boost-option-card--selected');
      });
      card.classList.add('boost-option-card--selected');
      selectedBoost = parseInt(card.dataset.boostOption, 10);

      var def    = BOOST_DEFS[selectedBoost];
      var payBtn = document.getElementById('boost-pay-btn');
      if (payBtn) payBtn.disabled = false;
      if (def) {
        setEl('boost-pay-name',  def.label + ' — ' + currentBoostTitle);
        setEl('boost-pay-price', fmt(def.price) + ' ₴');
      }
    });
  });

  /* Boost "Далі" */
  var boostPayBtn = document.getElementById('boost-pay-btn');
  if (boostPayBtn) {
    boostPayBtn.addEventListener('click', function () {
      if (selectedBoost === null) return;
      showBoostStep('payment');
    });
  }

  /* Boost pay back */
  var boostPayBack = document.getElementById('boost-pay-back');
  if (boostPayBack) boostPayBack.addEventListener('click', function () { showBoostStep('options'); });

  /* Boost pay confirm */
  var boostConfirmBtn = document.getElementById('boost-confirm-btn');
  if (boostConfirmBtn) {
    boostConfirmBtn.addEventListener('click', function () {
      var cardEl = document.getElementById('boost-card');
      if (!cardEl || cardEl.value.replace(/\s/g, '').length < 16) {
        if (cardEl) { cardEl.focus(); cardEl.style.borderColor = 'var(--color-danger)'; }
        return;
      }
      if (cardEl) cardEl.style.borderColor = '';

      var def = BOOST_DEFS[selectedBoost];
      if (!def) return;

      setEl('boost-success-name', currentBoostTitle);
      setEl('boost-success-days', def.name);

      /* Mark boosted row in the DOM */
      markRowBoosted(currentBoostTitle, def.days);

      showBoostStep('success');
    });
  }

  /* Boost done */
  var boostDoneBtn = document.getElementById('boost-done-btn');
  if (boostDoneBtn) boostDoneBtn.addEventListener('click', closeBoostModal);

  /* Mark vacancy row as boosted */
  function markRowBoosted(title, days) {
    var exp = new Date();
    exp.setDate(exp.getDate() + days);
    var expStr = exp.toLocaleDateString('uk-UA', { day: 'numeric', month: 'short' });

    Array.prototype.slice.call(document.querySelectorAll('.employer-vacancy-row, .boost-row')).forEach(function (row) {
      var titleEl = row.querySelector('.employer-vacancy-row__title, .boost-row__title');
      if (!titleEl) return;
      var rowTitle = titleEl.firstChild ? titleEl.firstChild.textContent.trim() : titleEl.textContent.trim();
      if (rowTitle !== title.trim()) return;

      row.classList.add('employer-vacancy-row--boosted');

      /* badge in vacancy row title */
      if (row.classList.contains('employer-vacancy-row')) {
        var existing = row.querySelector('.boost-badge');
        if (!existing) {
          var badge = document.createElement('span');
          badge.className = 'boost-badge';
          badge.textContent = '⚡ Топ до ' + expStr;
          titleEl.appendChild(badge);
        } else {
          existing.textContent = '⚡ Топ до ' + expStr;
        }
      }

      /* status badge in boost-row */
      if (row.classList.contains('boost-row')) {
        var statusBadge = row.querySelector('.boost-status-badge');
        if (statusBadge) {
          statusBadge.textContent = '⚡ Топ до ' + expStr;
          statusBadge.classList.remove('boost-status-badge--inactive');
        }
        var boostBtn = row.querySelector('[data-boost-trigger]');
        if (boostBtn) boostBtn.textContent = 'Продовжити';
      }
    });
  }

  /* Boost trigger buttons on vacancy rows */
  Array.prototype.slice.call(document.querySelectorAll('[data-boost-trigger]')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      openBoostModal(btn.dataset.boostTrigger);
    });
  });

  /* ════════════════════════════════════════════════════════════
     GLOBAL ESC
     ════════════════════════════════════════════════════════════ */

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (limitModal && limitModal.classList.contains('emp-modal--open')) closeLimitModal();
    if (boostModal && boostModal.classList.contains('emp-modal--open'))  closeBoostModal();
  });

  /* ════════════════════════════════════════════════════════════
     CARD INPUT FORMATTING
     ════════════════════════════════════════════════════════════ */

  Array.prototype.slice.call(document.querySelectorAll('[data-card-input]')).forEach(function (input) {
    input.addEventListener('input', function () {
      var val = input.value.replace(/\D/g, '').slice(0, 16);
      input.value = val.replace(/(\d{4})(?=\d)/g, '$1 ');
    });
  });

  Array.prototype.slice.call(document.querySelectorAll('[data-expiry-input]')).forEach(function (input) {
    input.addEventListener('input', function () {
      var val = input.value.replace(/\D/g, '').slice(0, 4);
      if (val.length > 2) val = val.slice(0, 2) + ' / ' + val.slice(2);
      input.value = val;
    });
  });

  /* ════════════════════════════════════════════════════════════
     HELPERS
     ════════════════════════════════════════════════════════════ */

  function fmt(n) {
    return n.toLocaleString('uk-UA');
  }

  /* ════════════════════════════════════════════════════════════
     INIT
     ════════════════════════════════════════════════════════════ */

  renderPlanUI();

}());
