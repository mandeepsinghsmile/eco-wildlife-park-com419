/**
 * events.js — AJAX-powered events filtering (year + category)
 */
(function () {
  'use strict';

  var yearSelect    = document.getElementById('year-select');
  var catBtns       = document.querySelectorAll('.events-category-filters .filter-btn');
  var eventsGrid    = document.getElementById('events-grid');
  var loadingDiv    = document.getElementById('events-loading');

  if (!eventsGrid || !yearSelect) return;

  var data = window.EVENTS_DATA || {};
  var selectedYear     = data.selectedYear || new Date().getFullYear();
  var selectedCategory = data.selectedCategory || 'all';

  /* ---- Year select ---- */
  yearSelect.addEventListener('change', function () {
    selectedYear = parseInt(yearSelect.value);
    fetchEvents();
  });

  /* ---- Category filter buttons ---- */
  catBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      catBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      selectedCategory = btn.dataset.category;
      fetchEvents();
    });
  });

  /* ---- Fetch events via AJAX ---- */
  function fetchEvents() {
    loadingDiv.hidden = false;
    eventsGrid.innerHTML = '';

    var url = '/api/events?year=' + selectedYear + '&category=' + encodeURIComponent(selectedCategory);

    var xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');

    xhr.onload = function () {
      loadingDiv.hidden = true;
      if (xhr.status !== 200) {
        eventsGrid.innerHTML = renderError();
        return;
      }
      try {
        var events = JSON.parse(xhr.responseText);
        eventsGrid.innerHTML = renderEvents(events);
      } catch (e) {
        eventsGrid.innerHTML = renderError();
      }
    };

    xhr.onerror = function () {
      loadingDiv.hidden = true;
      eventsGrid.innerHTML = renderError();
    };

    xhr.send();
  }

  /* ---- Format date ---- */
  function formatDate(dateStr) {
    var d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  /* ---- Category label ---- */
  function categoryLabel(cat) {
    return cat.replace(/_/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  /* ---- Escape HTML ---- */
  function escapeHtml(str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(String(str)));
    return div.innerHTML;
  }

  /* ---- Render events ---- */
  function renderEvents(events) {
    if (events.length === 0) {
      return '<div class="search-empty">' +
        '<span class="search-empty-icon" aria-hidden="true">📅</span>' +
        '<h2>No events found</h2>' +
        '<p>Try selecting a different year or category.</p>' +
        '</div>';
    }

    var today = new Date().toISOString().split('T')[0];
    var html = '';

    events.forEach(function (ev) {
      var isPast = ev.event_date < today;
      var pastClass = isPast ? ' event-card--past' : '';
      var catLbl = categoryLabel(ev.category);

      html += '<article class="event-card' + pastClass + '" aria-label="' + escapeHtml(ev.title) + '">' +
        '<div class="event-card-img-wrap">' +
          '<div class="event-card-img" style="background-image: url(\'' + escapeHtml(ev.image_url) + '\')" role="img" aria-label="' + escapeHtml(ev.title) + '"></div>';

      if (isPast) {
        html += '<div class="event-past-overlay" aria-hidden="true">Past Event</div>';
      }
      if (ev.is_featured && !isPast) {
        html += '<div class="event-featured-badge" aria-label="Featured event">⭐ Featured</div>';
      }

      html +=
        '</div>' +
        '<div class="event-card-body">' +
          '<span class="event-badge event-badge-' + ev.category + '">' + catLbl + '</span>' +
          '<h2 class="event-card-title">' + escapeHtml(ev.title) + '</h2>' +
          '<p class="event-card-date">' +
            '<time datetime="' + ev.event_date + '">' + formatDate(ev.event_date) + '</time>' +
            (isPast ? '<span class="past-label"> · Past Event</span>' : '') +
          '</p>';

      if (ev.habitat_name) {
        html += '<p class="event-card-location">📍 ' + escapeHtml(ev.habitat_name) + '</p>';
      }

      html +=
          '<p class="event-card-desc">' + escapeHtml(ev.description) + '</p>' +
          '<a href="/events/' + ev.id + '" class="event-card-link" aria-label="View details for ' + escapeHtml(ev.title) + '">View Details →</a>' +
        '</div>' +
        '</article>';
    });

    return html;
  }

  function renderError() {
    return '<div class="search-empty"><span class="search-empty-icon" aria-hidden="true">⚠️</span>' +
      '<h2>Error loading events</h2><p>Please refresh the page and try again.</p></div>';
  }

}());
