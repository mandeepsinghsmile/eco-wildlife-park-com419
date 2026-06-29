/**
 * search.js — AJAX-powered live search
 */
(function () {
  'use strict';

  var searchInput  = document.getElementById('search-input');
  var searchForm   = document.getElementById('search-form');
  var resultsDiv   = document.getElementById('search-results');
  var loadingDiv   = document.getElementById('search-loading');

  if (!searchInput) return;

  var debounceTimer = null;

  /* ---- Debounced live search ---- */
  searchInput.addEventListener('input', function () {
    var q = searchInput.value.trim();
    clearTimeout(debounceTimer);
    if (q.length < 2) return;
    debounceTimer = setTimeout(function () { fetchResults(q); }, 300);
  });

  /* ---- Popular search tags ---- */
  document.querySelectorAll('.popular-tag').forEach(function (tag) {
    tag.addEventListener('click', function () {
      var query = tag.dataset.query;
      searchInput.value = query;
      fetchResults(query);
    });
  });

  /* ---- Form submit (update URL) ---- */
  searchForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = searchInput.value.trim();
    if (!q) return;
    history.replaceState(null, '', '/search?q=' + encodeURIComponent(q));
    fetchResults(q);
  });

  /* ---- Fetch results via AJAX ---- */
  function fetchResults(q) {
    loadingDiv.hidden = false;
    resultsDiv.innerHTML = '';

    var xhr = new XMLHttpRequest();
    xhr.open('GET', '/api/search?q=' + encodeURIComponent(q), true);
    xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');

    xhr.onload = function () {
      loadingDiv.hidden = true;
      if (xhr.status !== 200) {
        resultsDiv.innerHTML = renderError();
        return;
      }
      try {
        var data = JSON.parse(xhr.responseText);
        resultsDiv.innerHTML = renderResults(data, q);
      } catch (e) {
        resultsDiv.innerHTML = renderError();
      }
    };

    xhr.onerror = function () {
      loadingDiv.hidden = true;
      resultsDiv.innerHTML = renderError();
    };

    xhr.send();
  }

  /* ---- Render results HTML ---- */
  function renderResults(results, q) {
    if (results.length === 0) {
      return '<div class="search-empty">' +
        '<span class="search-empty-icon" aria-hidden="true">🔍</span>' +
        '<h2>No results for &ldquo;' + escapeHtml(q) + '&rdquo;</h2>' +
        '<p>Try different keywords, or <a href="/habitats">browse all habitats</a>.</p>' +
        '</div>';
    }

    var html = '<p class="search-count"><strong>' + results.length + '</strong> result' +
      (results.length !== 1 ? 's' : '') + ' for &ldquo;' + escapeHtml(q) + '&rdquo;</p>' +
      '<div class="search-results-grid">';

    results.forEach(function (r) {
      var link = r.type === 'habitat'
        ? '/habitats/' + r.slug
        : '/habitats/' + r.habitat_slug;

      html += '<article class="search-result-card">' +
        '<div class="search-result-body">' +
          '<span class="search-result-type search-result-type--' + r.type + '">' + r.type + '</span>' +
          '<h3 class="search-result-title"><a href="' + link + '">' + escapeHtml(r.name) + '</a></h3>';

      if (r.type === 'exhibit' && r.habitat_name) {
        html += '<p class="search-result-meta">In: ' + escapeHtml(r.habitat_name) + '</p>';
      }

      html += '<p class="search-result-desc">' + escapeHtml(r.description) + '</p>' +
        '</div></article>';
    });

    html += '</div>';
    return html;
  }

  function renderError() {
    return '<div class="search-empty"><span class="search-empty-icon" aria-hidden="true">⚠️</span>' +
      '<h2>Search error</h2><p>Something went wrong. Please try again.</p></div>';
  }

  /* ---- Escape HTML to prevent XSS ---- */
  function escapeHtml(str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  /* ---- Run search on page load if query present ---- */
  if (searchInput.value.trim().length >= 2) {
    fetchResults(searchInput.value.trim());
  }

}());
