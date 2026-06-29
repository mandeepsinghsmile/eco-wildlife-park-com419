/**
 * nav.js — Mobile navigation, hamburger menu
 */
(function () {
  'use strict';

  const hamburger = document.getElementById('hamburger');
  const navList = document.getElementById('nav-list');

  if (!hamburger || !navList) return;

  // Toggle menu
  hamburger.addEventListener('click', function () {
    const isOpen = navList.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close on nav link click
  navList.querySelectorAll('.nav-link').forEach(function (link) {
    link.addEventListener('click', function () {
      navList.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  // Close on outside click
  document.addEventListener('click', function (e) {
    if (navList.classList.contains('open') &&
        !navList.contains(e.target) &&
        !hamburger.contains(e.target)) {
      navList.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });

  // Close on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navList.classList.contains('open')) {
      navList.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      hamburger.focus();
    }
  });

  // Header scroll shadow
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = function () {
      header.style.boxShadow = window.scrollY > 10 ? '0 4px 30px rgba(0,0,0,0.4)' : '';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }
}());
