(function () {
  'use strict';

  /* ── DOM refs ──────────────────────────────────────────────── */
  var overlay       = document.getElementById('review-overlay');
  var modal         = document.getElementById('review-modal');
  var closeBtn      = document.getElementById('review-modal-close');
  var modalTitle    = document.getElementById('review-modal-title');
  var formCompany   = document.getElementById('review-form-company');
  var formInterview = document.getElementById('review-form-interview');
  var typeTabs      = Array.prototype.slice.call(document.querySelectorAll('.review-type-tab'));
  var triggers      = Array.prototype.slice.call(document.querySelectorAll('[data-review-trigger]'));
  var toast         = document.getElementById('review-toast');
  var reviewsList   = document.getElementById('reviews-list');
  var avgEl         = document.getElementById('rating-avg');
  var countEl       = document.getElementById('rating-count');

  if (!modal || !overlay) return;

  var activeType = 'company';
  var toastTimer = null;

  /* ════════════════════════════════════════════════════════════
     OPEN / CLOSE
     ════════════════════════════════════════════════════════════ */

  function openModal(type) {
    modal.removeAttribute('hidden');
    // force reflow so transition plays
    modal.getBoundingClientRect();
    modal.classList.add('review-modal--open');
    overlay.classList.add('review-overlay--visible');
    document.body.style.overflow = 'hidden';
    switchType(type || 'company');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    modal.classList.remove('review-modal--open');
    overlay.classList.remove('review-overlay--visible');
    document.body.style.overflow = '';
    // add hidden after transition
    modal.addEventListener('transitionend', function onEnd(e) {
      if (e.propertyName !== 'opacity') return;
      modal.setAttribute('hidden', '');
      modal.removeEventListener('transitionend', onEnd);
    });
    resetForms();
  }

  triggers.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var type = btn.dataset.reviewTrigger || 'company';
      if (typeof window.isAuthenticated === 'function' && !window.isAuthenticated()) {
        if (typeof window.openAuthModal === 'function') {
          window.openAuthModal(function () { openModal(type); });
        }
      } else {
        openModal(type);
      }
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', closeModal);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('review-modal--open')) closeModal();
  });

  /* ════════════════════════════════════════════════════════════
     TYPE SWITCHER
     ════════════════════════════════════════════════════════════ */

  function switchType(type) {
    activeType = type;
    typeTabs.forEach(function (tab) {
      var active = tab.dataset.reviewType === type;
      tab.classList.toggle('review-type-tab--active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    if (formCompany)   formCompany.hidden   = (type !== 'company');
    if (formInterview) formInterview.hidden = (type !== 'interview');
    if (modalTitle) {
      modalTitle.textContent = type === 'interview' ? 'Відгук про співбесіду' : 'Залишити відгук';
    }
  }

  typeTabs.forEach(function (tab) {
    tab.addEventListener('click', function () { switchType(tab.dataset.reviewType); });
  });

  /* ════════════════════════════════════════════════════════════
     STAR RATING WIDGETS
     ════════════════════════════════════════════════════════════ */

  var LABELS = ['', 'Жахливо', 'Погано', 'Нормально', 'Добре', 'Відмінно'];

  Array.prototype.slice.call(document.querySelectorAll('.star-rating')).forEach(function (widget) {
    var stars   = Array.prototype.slice.call(widget.querySelectorAll('.star-rating__star'));
    var hiddenInput = widget.querySelector('.star-rating__input');
    var textEl  = widget.querySelector('.star-rating__text');

    function highlight(count) {
      stars.forEach(function (s, i) {
        s.classList.toggle('star-rating__star--filled', i < count);
      });
    }

    function getCurrent() {
      return hiddenInput ? (parseInt(hiddenInput.value, 10) || 0) : 0;
    }

    stars.forEach(function (star, i) {
      star.addEventListener('mouseenter', function () { highlight(i + 1); });
      star.addEventListener('mouseleave', function () { highlight(getCurrent()); });
      star.addEventListener('click', function () {
        var val = i + 1;
        if (hiddenInput) hiddenInput.value = val;
        highlight(val);
        if (textEl) textEl.textContent = LABELS[val];
        validateCurrentForm();
      });
      star.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { star.click(); e.preventDefault(); }
      });
    });
  });

  /* ════════════════════════════════════════════════════════════
     CHARACTER COUNTER
     ════════════════════════════════════════════════════════════ */

  Array.prototype.slice.call(document.querySelectorAll('[data-charcount]')).forEach(function (ta) {
    var counterId = ta.dataset.charcount;
    var counter   = document.getElementById(counterId);
    ta.addEventListener('input', function () {
      var len = ta.value.length;
      if (counter) {
        counter.textContent = len + ' / 5000';
        counter.classList.toggle('review-char-counter--error', len > 0 && len < 20);
      }
      validateCurrentForm();
    });
  });

  /* ════════════════════════════════════════════════════════════
     VALIDATION
     ════════════════════════════════════════════════════════════ */

  function validateForm(form) {
    if (!form || form.hidden) return false;
    var nick    = form.querySelector('[name="nick"]');
    var text    = form.querySelector('[name="text"]');
    var rating  = form.querySelector('.star-rating__input');
    var terms   = form.querySelector('[name="terms"]');
    if (!nick  || !nick.value.trim())           return false;
    if (!text  || text.value.trim().length < 20) return false;
    if (!rating || !rating.value)                return false;
    if (!terms || !terms.checked)               return false;
    return true;
  }

  function validateCurrentForm() {
    var form = activeType === 'company' ? formCompany : formInterview;
    var btn  = form ? form.querySelector('[data-review-submit]') : null;
    if (btn) btn.disabled = !validateForm(form);
    // live field error hints
    if (!form) return;
    var text = form.querySelector('[name="text"]');
    var err  = form.querySelector('[data-error="text"]');
    if (text && err) {
      var len = text.value.trim().length;
      var show = len > 0 && len < 20;
      err.classList.toggle('review-field__error--visible', show);
    }
  }

  // real-time validation on any input change
  [formCompany, formInterview].forEach(function (form) {
    if (!form) return;
    form.addEventListener('change', validateCurrentForm);
    form.addEventListener('input', validateCurrentForm);
  });

  /* ════════════════════════════════════════════════════════════
     SUBMIT
     ════════════════════════════════════════════════════════════ */

  Array.prototype.slice.call(document.querySelectorAll('[data-review-submit]')).forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var form = activeType === 'company' ? formCompany : formInterview;
      if (!validateForm(form)) return;
      var data = collectFormData(form);
      if (reviewsList) prependReview(data);
      updateRatingSummary(parseInt(data.rating, 10));
      closeModal();
      showToast('Відгук опубліковано. Дякуємо!');
    });
  });

  function collectFormData(form) {
    var f = {};
    Array.prototype.slice.call(form.elements).forEach(function (el) {
      if (el.name && el.name !== 'terms') f[el.name] = el.value;
    });
    f.type     = activeType;
    f.rating   = form.querySelector('.star-rating__input') ? form.querySelector('.star-rating__input').value : '0';
    f.date     = new Date().toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' });
    return f;
  }

  /* ── Build and prepend review card ────────────────────────── */
  function prependReview(d) {
    var isInterview = d.type === 'interview';
    var card = document.createElement('div');
    card.className = 'review-card';
    card.setAttribute('data-review-type', isInterview ? 'interview' : 'company');

    var stars = buildStarHTML(parseInt(d.rating, 10), 5);

    var typeBadge = '<span class="review-card__type-badge review-card__type-badge--' +
      (isInterview ? 'interview">Співбесіда' : 'company">Компанія') + '</span>';

    var interviewMeta = '';
    if (isInterview) {
      var diff  = d.difficulty || '';
      var result = d.result || '';
      interviewMeta = '<div class="review-card__interview-meta">' +
        (diff   ? '<span class="review-card__interview-chip">Складність: ' + diff   + '</span>' : '') +
        (result ? '<span class="review-card__interview-chip">Результат: '  + result + '</span>' : '') +
        '</div>';
    }

    var sentimentMap = { positive: ['positive','Позитивний'], neutral: ['neutral','Нейтральний'], negative: ['negative','Негативний'] };
    var sentimentKey = d.sentiment || 'neutral';
    var sentimentData = sentimentMap[sentimentKey] || sentimentMap['neutral'];
    var sentimentTag = !isInterview
      ? '<span class="review-card__tag review-card__tag--' + sentimentData[0] + '">' + sentimentData[1] + '</span>'
      : '';

    var statusMap = { working: 'Працює', worked: 'Працював(-ла)', candidate: 'Кандидат' };
    var statusText = isInterview ? 'Кандидат' : (statusMap[d.status] || '');

    card.innerHTML =
      typeBadge +
      '<div class="review-card__header">' +
        '<div class="review-card__author-block">' +
          '<span class="review-card__author">' + escHtml(d.nick) + '</span>' +
          '<span class="review-card__meta">' +
            (d.position ? escHtml(d.position) + '<span class="review-card__meta-sep">·</span>' : '') +
            statusText +
            '<span class="review-card__meta-sep">·</span>' +
            d.date +
          '</span>' +
        '</div>' +
        '<div class="review-card__score">' +
          '<div class="review-card__stars">' + stars + '</div>' +
          '<span class="review-card__rating-num">' + d.rating + '.0</span>' +
        '</div>' +
      '</div>' +
      (interviewMeta) +
      '<p class="review-card__text">' + escHtml(d.text) + '</p>' +
      '<div class="review-card__footer">' + sentimentTag + '</div>';

    reviewsList.insertBefore(card, reviewsList.firstChild);

    // show if hidden by filter
    var activeFilter = reviewsList.closest('[data-reviews-section]');
    if (activeFilter) {
      var currentFilter = activeFilter.dataset.filter || 'all';
      if (currentFilter !== 'all' && currentFilter !== d.type) {
        card.hidden = true;
      }
    }
  }

  function buildStarHTML(filled, total) {
    var html = '';
    for (var i = 1; i <= total; i++) {
      html += '<span class="review-card__star' + (i <= filled ? ' review-card__star--filled' : ' review-card__star--empty') + '">★</span>';
    }
    return html;
  }

  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/\n/g, '<br>');
  }

  /* ── Update average rating summary ──────────────────────────── */
  function updateRatingSummary(newRating) {
    if (!avgEl || !countEl) return;
    var count = parseInt(countEl.dataset.count || countEl.textContent, 10) || 0;
    var avg   = parseFloat(avgEl.textContent) || 0;
    var total = Math.round(avg * count) + newRating;
    count += 1;
    var newAvg = (total / count).toFixed(1);
    avgEl.textContent = newAvg;
    countEl.textContent = count + ' відгуків';
    countEl.dataset.count = count;
    // also update header rating
    var headerRatingVal = document.getElementById('header-rating-val');
    var headerRatingCount = document.getElementById('header-rating-count');
    if (headerRatingVal) headerRatingVal.textContent = newAvg;
    if (headerRatingCount) headerRatingCount.textContent = '(' + count + ' відгуки)';
  }

  /* ════════════════════════════════════════════════════════════
     REVIEW FILTER TABS (on company page)
     ════════════════════════════════════════════════════════════ */

  var filterTabs = Array.prototype.slice.call(document.querySelectorAll('.reviews-filter-tab'));
  var reviewCards = Array.prototype.slice.call(document.querySelectorAll('.review-card'));

  filterTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      filterTabs.forEach(function (t) { t.classList.remove('reviews-filter-tab--active'); });
      tab.classList.add('reviews-filter-tab--active');
      var filter = tab.dataset.filter;
      var allCards = Array.prototype.slice.call(document.querySelectorAll('#reviews-list .review-card'));
      allCards.forEach(function (card) {
        if (filter === 'all') {
          card.hidden = false;
        } else {
          card.hidden = (card.dataset.reviewType !== filter);
        }
      });
    });
  });

  /* ════════════════════════════════════════════════════════════
     TOAST
     ════════════════════════════════════════════════════════════ */

  function showToast(msg) {
    if (!toast) return;
    var textEl = toast.querySelector('.review-toast__text');
    if (textEl) textEl.textContent = msg;
    toast.removeAttribute('hidden');
    toast.getBoundingClientRect();
    toast.classList.add('review-toast--visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('review-toast--visible');
      toast.addEventListener('transitionend', function onEnd() {
        toast.setAttribute('hidden', '');
        toast.removeEventListener('transitionend', onEnd);
      });
    }, 4000);
  }

  /* ════════════════════════════════════════════════════════════
     RESET
     ════════════════════════════════════════════════════════════ */

  function resetForms() {
    [formCompany, formInterview].forEach(function (form) {
      if (!form) return;
      form.reset();
      form.querySelectorAll('.star-rating__star').forEach(function (s) {
        s.classList.remove('star-rating__star--filled');
      });
      form.querySelectorAll('.star-rating__input').forEach(function (i) { i.value = ''; });
      form.querySelectorAll('.star-rating__text').forEach(function (t) { t.textContent = ''; });
      form.querySelectorAll('[data-charcount]').forEach(function (ta) {
        var cid = ta.dataset.charcount;
        var c = document.getElementById(cid);
        if (c) { c.textContent = '0 / 5000'; c.classList.remove('review-char-counter--error'); }
      });
      form.querySelectorAll('[data-review-submit]').forEach(function (b) { b.disabled = true; });
      form.querySelectorAll('.review-field__error').forEach(function (e) {
        e.classList.remove('review-field__error--visible');
      });
    });
  }

}());
