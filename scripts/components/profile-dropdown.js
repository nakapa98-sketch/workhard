(function () {
  'use strict';

  var trigger  = document.getElementById('profile-dropdown-trigger');
  var dropdown = document.getElementById('profile-dropdown');

  if (!trigger || !dropdown) return;

  trigger.addEventListener('click', function (e) {
    e.stopPropagation();
    toggle(trigger.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') toggle(false);
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('#profile-wrap')) toggle(false);
  });

  function toggle(open) {
    trigger.setAttribute('aria-expanded', String(open));
    if (open) {
      dropdown.removeAttribute('hidden');
      var first = dropdown.querySelector('.header__dropdown-item');
      if (first) first.focus();
    } else {
      dropdown.setAttribute('hidden', '');
    }
  }
}());
