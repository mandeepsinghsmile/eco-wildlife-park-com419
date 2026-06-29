/**
 * faq.js — FAQ accordion and category filter
 */
(function () {
  'use strict';

  /* ---- Accordion ---- */
  var faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(function (item) {
    var btn    = item.querySelector('.faq-question');
    var answer = item.querySelector('.faq-answer');

    if (!btn || !answer) return;

    btn.addEventListener('click', function () {
      var isExpanded = btn.getAttribute('aria-expanded') === 'true';

      // Close all others
      faqItems.forEach(function (otherItem) {
        var otherBtn    = otherItem.querySelector('.faq-question');
        var otherAnswer = otherItem.querySelector('.faq-answer');
        if (otherBtn && otherAnswer && otherBtn !== btn) {
          otherBtn.setAttribute('aria-expanded', 'false');
          otherAnswer.hidden = true;
        }
      });

      // Toggle this one
      btn.setAttribute('aria-expanded', String(!isExpanded));
      answer.hidden = isExpanded;
    });
  });

  /* ---- Category Filter ---- */
  var filterBtns = document.querySelectorAll('.faq-filters .filter-btn');

  filterBtns.forEach(function (filterBtn) {
    filterBtn.addEventListener('click', function () {
      var category = filterBtn.dataset.category;

      filterBtns.forEach(function (b) { b.classList.remove('active'); });
      filterBtn.classList.add('active');

      faqItems.forEach(function (item) {
        if (category === 'all' || item.dataset.category === category) {
          item.classList.remove('hidden');
          item.removeAttribute('aria-hidden');
        } else {
          // Close and hide
          var itemBtn    = item.querySelector('.faq-question');
          var itemAnswer = item.querySelector('.faq-answer');
          if (itemBtn) itemBtn.setAttribute('aria-expanded', 'false');
          if (itemAnswer) itemAnswer.hidden = true;
          item.classList.add('hidden');
          item.setAttribute('aria-hidden', 'true');
        }
      });
    });
  });

}());
