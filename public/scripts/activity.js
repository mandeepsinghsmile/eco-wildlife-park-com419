/**
 * activity.js — Animal Memory Card Game
 * Park-themed memory matching game. Original, JavaScript-driven.
 */
(function () {
  'use strict';

  /* ---- All available animals (16 pairs max) ---- */
  var ALL_ANIMALS = [
    { emoji: '🦁', name: 'Lion' },
    { emoji: '🐘', name: 'Elephant' },
    { emoji: '🦒', name: 'Giraffe' },
    { emoji: '🦓', name: 'Zebra' },
    { emoji: '🐊', name: 'Crocodile' },
    { emoji: '🐻‍❄️', name: 'Polar Bear' },
    { emoji: '🦈', name: 'Shark' },
    { emoji: '🦜', name: 'Macaw' },
    { emoji: '🦧', name: 'Orangutan' },
    { emoji: '🐍', name: 'Snake' },
    { emoji: '🦊', name: 'Arctic Fox' },
    { emoji: '🐧', name: 'Penguin' },
    { emoji: '🐬', name: 'Dolphin' },
    { emoji: '🦎', name: 'Komodo Dragon' },
    { emoji: '🦩', name: 'Flamingo' },
    { emoji: '🦫', name: 'Beaver' }
  ];

  var DIFFICULTY_PAIRS = { easy: 8, medium: 12, hard: 16 };
  var DIFFICULTY_COLS  = { easy: 4, medium: 4, hard: 4 };

  /* ---- State ---- */
  var state = {
    cards: [],
    flipped: [],
    matched: 0,
    total: 0,
    moves: 0,
    locked: false,
    started: false,
    timerInterval: null,
    seconds: 0
  };

  /* ---- DOM References ---- */
  var board       = document.getElementById('game-board');
  var startBtn    = document.getElementById('start-game-btn');
  var playAgainBtn= document.getElementById('play-again-btn');
  var diffSelect  = document.getElementById('difficulty');
  var movesCount  = document.getElementById('moves-count');
  var pairsCount  = document.getElementById('pairs-count');
  var timerEl     = document.getElementById('timer');
  var winModal    = document.getElementById('win-modal');
  var winMoves    = document.getElementById('win-moves');
  var winTime     = document.getElementById('win-time');
  var startMsg    = document.getElementById('game-start-msg');

  if (!board) return;

  /* ---- Utility: shuffle array (Fisher-Yates) ---- */
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  /* ---- Timer ---- */
  function startTimer() {
    state.seconds = 0;
    clearInterval(state.timerInterval);
    state.timerInterval = setInterval(function () {
      state.seconds++;
      var m = Math.floor(state.seconds / 60);
      var s = state.seconds % 60;
      timerEl.textContent = m + ':' + (s < 10 ? '0' : '') + s;
    }, 1000);
  }

  function stopTimer() {
    clearInterval(state.timerInterval);
  }

  function formatTime(seconds) {
    var m = Math.floor(seconds / 60);
    var s = seconds % 60;
    return m + ' min ' + s + ' sec';
  }

  /* ---- Build & start game ---- */
  function startGame() {
    var diff  = diffSelect.value;
    var pairs = DIFFICULTY_PAIRS[diff];
    var cols  = DIFFICULTY_COLS[diff];

    // Reset state
    stopTimer();
    state.flipped = [];
    state.matched = 0;
    state.total   = pairs;
    state.moves   = 0;
    state.locked  = false;
    state.started = false;

    // Update stats
    movesCount.textContent = '0';
    pairsCount.textContent = '0';
    timerEl.textContent    = '0:00';

    // Hide modal
    winModal.hidden = true;

    // Pick animals and duplicate for pairs
    var selected = shuffle(ALL_ANIMALS).slice(0, pairs);
    var deck = shuffle(selected.concat(selected));

    // Set CSS columns
    board.style.setProperty('--cols', String(cols));
    board.innerHTML = '';
    if (startMsg) startMsg.style.display = 'none';

    // Create cards
    state.cards = [];
    deck.forEach(function (animal, index) {
      var card = createCard(animal, index);
      board.appendChild(card);
      state.cards.push(card);
    });
  }

  /* ---- Create a card DOM element ---- */
  function createCard(animal, index) {
    var btn = document.createElement('button');
    btn.className = 'memory-card';
    btn.setAttribute('aria-label', 'Card ' + (index + 1) + ' — click to reveal');
    btn.setAttribute('role', 'gridcell');
    btn.dataset.animal = animal.emoji;

    btn.innerHTML =
      '<div class="card-inner">' +
        '<div class="card-face card-front" aria-hidden="true">' +
          '<span style="font-size:inherit">' + animal.emoji + '</span>' +
        '</div>' +
        '<div class="card-face card-back" aria-hidden="true"></div>' +
      '</div>';

    btn.addEventListener('click', function () { onCardClick(btn); });
    return btn;
  }

  /* ---- Card click handler ---- */
  function onCardClick(card) {
    if (state.locked) return;
    if (card.classList.contains('flipped')) return;
    if (card.classList.contains('matched')) return;

    // Start timer on first card click
    if (!state.started) {
      state.started = true;
      startTimer();
    }

    // Flip card
    card.classList.add('flipped');
    card.setAttribute('aria-label', 'Card showing ' + card.dataset.animal);
    state.flipped.push(card);

    if (state.flipped.length === 2) {
      state.moves++;
      movesCount.textContent = String(state.moves);
      checkMatch();
    }
  }

  /* ---- Check for match ---- */
  function checkMatch() {
    var c1 = state.flipped[0];
    var c2 = state.flipped[1];

    if (c1.dataset.animal === c2.dataset.animal) {
      // Match!
      c1.classList.add('matched');
      c2.classList.add('matched');
      c1.setAttribute('aria-label', 'Matched ' + c1.dataset.animal);
      c2.setAttribute('aria-label', 'Matched ' + c2.dataset.animal);
      state.flipped = [];
      state.matched++;
      pairsCount.textContent = String(state.matched);

      if (state.matched === state.total) {
        stopTimer();
        setTimeout(showWin, 500);
      }
    } else {
      // No match — shake and flip back
      state.locked = true;
      c1.classList.add('shake');
      c2.classList.add('shake');

      setTimeout(function () {
        c1.classList.remove('flipped', 'shake');
        c2.classList.remove('flipped', 'shake');
        c1.setAttribute('aria-label', 'Card — click to reveal');
        c2.setAttribute('aria-label', 'Card — click to reveal');
        state.flipped = [];
        state.locked = false;
      }, 900);
    }
  }

  /* ---- Show win modal ---- */
  function showWin() {
    winMoves.textContent = state.moves + ' move' + (state.moves !== 1 ? 's' : '');
    winTime.textContent  = formatTime(state.seconds);
    winModal.hidden = false;
    playAgainBtn.focus();
  }

  /* ---- Event listeners ---- */
  startBtn.addEventListener('click', startGame);
  playAgainBtn.addEventListener('click', startGame);

  // Keyboard navigation for cards
  board.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      if (document.activeElement && document.activeElement.classList.contains('memory-card')) {
        e.preventDefault();
        onCardClick(document.activeElement);
      }
    }
  });

}());
