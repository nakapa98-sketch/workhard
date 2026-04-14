(function () {
  'use strict';

  var burger = document.getElementById('header-burger');
  var menu   = document.getElementById('header-menu');

  if (!burger || !menu) return;

  burger.addEventListener('click', function () {
    toggle(burger.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') toggle(false);
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.site-header')) toggle(false);
  });

  function toggle(open) {
    burger.setAttribute('aria-expanded', String(open));
    if (open) {
      menu.removeAttribute('hidden');
    } else {
      menu.setAttribute('hidden', '');
    }
  }
}());
