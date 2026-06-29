/**
 * habitat.js — Exhibit type filter on habitat detail page
 */
(function () {
  'use strict';

  var filterBtns  = document.querySelectorAll('.exhibit-filters .filter-btn');
  var exhibitCards = document.querySelectorAll('.exhibit-card');

  if (!filterBtns.length) return;

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.dataset.filter;

      // Update active button
      filterBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');

      // Show/hide cards
      exhibitCards.forEach(function (card) {
        if (filter === 'all' || card.dataset.type === filter) {
          card.classList.remove('hidden');
          card.removeAttribute('aria-hidden');
        } else {
          card.classList.add('hidden');
          card.setAttribute('aria-hidden', 'true');
        }
      });
    });
  });

}());
