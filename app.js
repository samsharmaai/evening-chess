/**
 * Evening Chess — Interactive UI Controller
 * Click-to-move, pointer drag-and-drop, fullscreen mode, tabletop face-to-face mode,
 * optional clocks, undo, evening tally scoreboard, and localStorage persistence.
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'evening_chess_state_v2';
  const LEGACY_STORAGE_KEY = 'evening_chess_state_v1';

  const engine = new ChessEngine();
  const sfx = new SoundFX();

  const state = {
    flipped: false,
    focusMode: false,
    theme: 'duo',
    showHints: true,
    tabletop: false,
    autoFlip: false,
    soundEnabled: true,
    clockSeconds: 0, // 0 = untimed
    clocks: { w: 0, b: 0 },
    clockInterval: null,
    lastTick: null,
    players: { w: 'White', b: 'Black' },
    score: { w: 0, b: 0, d: 0 },
    scoreRecordedForGame: false,
    selected: null, // { r, c }
    legalMovesForSelected: [],
    pendingPromotion: null, // { from, to, color }
    drag: null // { from, piece, pointerId, startX, startY, moved, sqSize }
  };

  // DOM References
  const el = {
    app: document.getElementById('app'),
    board: document.getElementById('chessboard'),
    barTop: document.getElementById('player-bar-top'),
    barBottom: document.getElementById('player-bar-bottom'),
    promoOverlay: document.getElementById('promotion-overlay'),
    promoChoices: document.getElementById('promotion-choices'),
    gameoverOverlay: document.getElementById('gameover-overlay'),
    gameoverCrown: document.getElementById('gameover-crown'),
    gameoverHeading: document.getElementById('gameover-heading'),
    gameoverSubtitle: document.getElementById('gameover-subtitle'),
    gameoverTally: document.getElementById('gameover-tally'),
    statusLine: document.getElementById('status-line'),
    moveList: document.getElementById('move-list'),
    moveCountBadge: document.getElementById('move-count-badge'),
    scoreWhiteName: document.getElementById('score-white-name'),
    scoreBlackName: document.getElementById('score-black-name'),
    scoreWhiteVal: document.getElementById('score-white-val'),
    scoreBlackVal: document.getElementById('score-black-val'),
    scoreDrawVal: document.getElementById('score-draw-val'),
    btnFullscreen: document.getElementById('btn-fullscreen'),
    btnFullscreenLabel: document.getElementById('btn-fullscreen-label'),
    btnFullscreenTop: document.getElementById('btn-fullscreen-top'),
    btnFocusToggle: document.getElementById('btn-focus-toggle'),
    btnUndo: document.getElementById('btn-undo'),
    btnFlip: document.getElementById('btn-flip'),
    btnNewGame: document.getElementById('btn-new-game'),
    btnDraw: document.getElementById('btn-draw'),
    btnResign: document.getElementById('btn-resign'),
    btnResetScore: document.getElementById('btn-reset-score'),
    btnRematchSwap: document.getElementById('btn-rematch-swap'),
    btnRematchSame: document.getElementById('btn-rematch-same'),
    btnReviewBoard: document.getElementById('btn-review-board'),
    dockUndo: document.getElementById('dock-undo'),
    dockFlip: document.getElementById('dock-flip'),
    dockNew: document.getElementById('dock-new'),
    dockPanel: document.getElementById('dock-panel'),
    btnMobileDrawer: document.getElementById('btn-mobile-drawer'),
    btnCloseDrawer: document.getElementById('btn-close-drawer'),
    drawerBackdrop: document.getElementById('drawer-backdrop'),
    sidePanel: document.getElementById('side-panel'),
    clockSelect: document.getElementById('clock-select'),
    toggleHints: document.getElementById('toggle-hints'),
    toggleTabletop: document.getElementById('toggle-tabletop'),
    toggleAutoflip: document.getElementById('toggle-autoflip'),
    toggleSound: document.getElementById('toggle-sound'),
    swatches: document.querySelectorAll('.swatch'),
    dragGhost: document.getElementById('drag-ghost'),
    toast: document.getElementById('toast')
  };

  let toastTimer = null;

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 2400);
  }

  /* ========================================================================
     Persistence
     ======================================================================== */

  function saveState() {
    try {
      const payload = {
        theme: state.theme,
        showHints: state.showHints,
        tabletop: state.tabletop,
        autoFlip: state.autoFlip,
        soundEnabled: state.soundEnabled,
        clockSeconds: state.clockSeconds,
        clocks: state.clocks,
        players: state.players,
        score: state.score,
        scoreRecordedForGame: state.scoreRecordedForGame,
        flipped: state.flipped,
        game: engine.serialize()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {
      // ignore storage quota errors
    }
  }

  function loadState() {
    try {
      let raw = localStorage.getItem(STORAGE_KEY);
      let isLegacy = false;
      if (!raw) {
        raw = localStorage.getItem(LEGACY_STORAGE_KEY);
        isLegacy = Boolean(raw);
      }
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!isLegacy && data.theme) state.theme = data.theme;
      if (typeof data.showHints === 'boolean') state.showHints = data.showHints;
      if (typeof data.tabletop === 'boolean') state.tabletop = data.tabletop;
      if (typeof data.autoFlip === 'boolean') state.autoFlip = data.autoFlip;
      if (typeof data.soundEnabled === 'boolean') state.soundEnabled = data.soundEnabled;
      if (typeof data.clockSeconds === 'number') state.clockSeconds = data.clockSeconds;
      if (data.clocks) state.clocks = { w: data.clocks.w || 0, b: data.clocks.b || 0 };
      if (data.players) {
        state.players.w = data.players.w || 'White';
        state.players.b = data.players.b || 'Black';
      }
      if (data.score) {
        state.score = {
          w: data.score.w || 0,
          b: data.score.b || 0,
          d: data.score.d || 0
        };
      }
      if (typeof data.scoreRecordedForGame === 'boolean') {
        state.scoreRecordedForGame = data.scoreRecordedForGame;
      }
      if (typeof data.flipped === 'boolean') state.flipped = data.flipped;

      if (data.game && Array.isArray(data.game.moves) && data.game.moves.length > 0) {
        const restored = ChessEngine.deserialize(data.game);
        engine.board = restored.board;
        engine.turn = restored.turn;
        engine.castling = restored.castling;
        engine.enPassant = restored.enPassant;
        engine.halfMoveClock = restored.halfMoveClock;
        engine.fullMoveNumber = restored.fullMoveNumber;
        engine.history = restored.history;
        engine.positionCounts = restored.positionCounts;
        engine.gameOver = restored.gameOver;
      }
    } catch (_) {
      // ignore corrupted storage
    }
  }

  /* ========================================================================
     Clock Management
     ======================================================================== */

  function formatClock(sec) {
    const clamped = Math.max(0, Math.ceil(sec));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function stopClock() {
    if (state.clockInterval) {
      clearInterval(state.clockInterval);
      state.clockInterval = null;
    }
    state.lastTick = null;
  }

  function startClockIfNeeded() {
    stopClock();
    if (state.clockSeconds <= 0 || engine.gameOver || engine.history.length === 0) return;

    state.lastTick = performance.now();
    state.clockInterval = setInterval(() => {
      if (engine.gameOver || state.pendingPromotion) {
        state.lastTick = performance.now();
        return;
      }
      const now = performance.now();
      const dt = (now - state.lastTick) / 1000;
      state.lastTick = now;

      const active = engine.turn;
      state.clocks[active] = Math.max(0, state.clocks[active] - dt);
      updateClockDisplays();

      if (state.clocks[active] <= 0) {
        stopClock();
        engine.timeout(active);
        handleGameOver();
        renderAll();
        saveState();
      }
    }, 150);
  }

  function updateClockDisplays() {
    const show = state.clockSeconds > 0;
    [el.barTop, el.barBottom].forEach(bar => {
      const color = bar.dataset.color;
      const clockEl = bar.querySelector('.clock-display');
      clockEl.hidden = !show;
      if (show && color) {
        clockEl.textContent = formatClock(state.clocks[color]);
        clockEl.classList.toggle('low-time', state.clocks[color] <= 30 && !engine.gameOver);
      }
    });
  }

  /* ========================================================================
     Theme & Mode Sync
     ======================================================================== */

  function applySettingsToDOM() {
    document.documentElement.dataset.theme = state.theme;
    el.swatches.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.themeChoice === state.theme);
    });
    el.toggleHints.checked = state.showHints;
    el.toggleTabletop.checked = state.tabletop;
    el.toggleAutoflip.checked = state.autoFlip;
    el.toggleSound.checked = state.soundEnabled;
    sfx.muted = !state.soundEnabled;
    el.clockSelect.value = String(state.clockSeconds);

    el.app.classList.toggle('tabletop-mode', state.tabletop);
    el.app.classList.toggle('board-flipped', state.flipped);
    el.app.classList.toggle('focus-mode', state.focusMode);
  }

  /* ========================================================================
     Rendering
     ======================================================================== */

  function displayToBoard(displayRow, displayCol) {
    return state.flipped
      ? { r: 7 - displayRow, c: 7 - displayCol }
      : { r: displayRow, c: displayCol };
  }

  function renderBoard() {
    const fragment = document.createDocumentFragment();
    const lastEntry = engine.history.length > 0 ? engine.history[engine.history.length - 1].move : null;
    const inCheckColor = engine.isInCheck(engine.turn) ? engine.turn : null;
    const checkedKingSq = inCheckColor ? engine.findKing(inCheckColor) : null;

    const legalTargetMap = new Map();
    if (state.showHints && state.selected) {
      for (const m of state.legalMovesForSelected) {
        const key = `${m.to.r},${m.to.c}`;
        if (!legalTargetMap.has(key)) {
          legalTargetMap.set(key, Boolean(m.capture));
        }
      }
    }

    const legalAnyTarget = new Set(state.legalMovesForSelected.map(m => `${m.to.r},${m.to.c}`));

    for (let dr = 0; dr < 8; dr++) {
      for (let dc = 0; dc < 8; dc++) {
        const { r, c } = displayToBoard(dr, dc);
        const sq = document.createElement('div');
        const isLight = (r + c) % 2 === 0;
        sq.className = `square ${isLight ? 'light' : 'dark'}`;
        sq.dataset.r = r;
        sq.dataset.c = c;
        sq.setAttribute('role', 'gridcell');
        sq.setAttribute('aria-label', squareName(r, c));

        if (lastEntry) {
          if (lastEntry.from.r === r && lastEntry.from.c === c) sq.classList.add('last-from');
          if (lastEntry.to.r === r && lastEntry.to.c === c) sq.classList.add('last-to');
        }

        if (state.selected && state.selected.r === r && state.selected.c === c) {
          sq.classList.add('selected');
        }

        if (checkedKingSq && checkedKingSq.r === r && checkedKingSq.c === c) {
          sq.classList.add('king-check');
        }

        const key = `${r},${c}`;
        if (legalAnyTarget.has(key)) {
          sq.classList.add('legal-target');
        }

        // Edge coordinates
        if (dc === 0) {
          const rankLabel = document.createElement('span');
          rankLabel.className = 'coord-rank';
          rankLabel.textContent = RANKS[r];
          sq.appendChild(rankLabel);
        }
        if (dr === 7) {
          const fileLabel = document.createElement('span');
          fileLabel.className = 'coord-file';
          fileLabel.textContent = FILES[c];
          sq.appendChild(fileLabel);
        }

        // Piece
        const piece = engine.getPiece(r, c);
        if (piece) {
          if (!engine.gameOver && piece.color === engine.turn) {
            sq.classList.add('has-own-piece');
          }
          const pieceEl = document.createElement('div');
          pieceEl.className = 'piece';
          pieceEl.dataset.color = piece.color;
          pieceEl.dataset.type = piece.type;
          pieceEl.innerHTML = getPieceSvg(piece.color, piece.type);
          sq.appendChild(pieceEl);
        }

        // Legal move hint visuals
        if (legalTargetMap.has(key)) {
          const isCapture = legalTargetMap.get(key);
          const hint = document.createElement('span');
          hint.className = isCapture ? 'hint-ring' : 'hint-dot';
          sq.appendChild(hint);
        }

        fragment.appendChild(sq);
      }
    }

    el.board.innerHTML = '';
    el.board.appendChild(fragment);
  }

  function renderPlayerBars() {
    const topColor = state.flipped ? WHITE : BLACK;
    const bottomColor = state.flipped ? BLACK : WHITE;
    const mat = engine.getCapturedAndMaterial();
    const inCheck = engine.isInCheck(engine.turn);

    const configureBar = (bar, color) => {
      bar.dataset.color = color;
      const isActive = !engine.gameOver && engine.turn === color;
      bar.classList.toggle('active-turn', isActive);
      bar.classList.toggle('in-check', isActive && inCheck);

      const input = bar.querySelector('.player-name-input');
      if (document.activeElement !== input) {
        input.value = state.players[color];
      }
      input.dataset.color = color;

      const checkTag = bar.querySelector('.check-tag');
      checkTag.hidden = !(isActive && inCheck);

      const tray = bar.querySelector('.captured-tray');
      const capturedList = color === WHITE ? mat.capturedByWhite : mat.capturedByBlack;
      const capturedColor = oppositeColor(color);
      tray.innerHTML = capturedList
        .map(type => `<span class="captured-piece">${getPieceSvg(capturedColor, type)}</span>`)
        .join('');

      const diffEl = bar.querySelector('.material-diff');
      const adv = color === WHITE ? mat.whiteAdvantage : mat.blackAdvantage;
      if (adv > 0) {
        diffEl.textContent = `+${adv}`;
        diffEl.hidden = false;
      } else {
        diffEl.hidden = true;
      }
    };

    configureBar(el.barTop, topColor);
    configureBar(el.barBottom, bottomColor);
    updateClockDisplays();
  }

  function renderStatusAndControls() {
    const whiteName = state.players.w || 'White';
    const blackName = state.players.b || 'Black';
    const currentName = engine.turn === WHITE ? whiteName : blackName;

    el.statusLine.classList.remove('status-check');
    if (engine.gameOver) {
      if (engine.gameOver.winner) {
        const winnerName = engine.gameOver.winner === WHITE ? whiteName : blackName;
        el.statusLine.textContent = `${winnerName} wins · ${engine.gameOver.reason}`;
      } else {
        el.statusLine.textContent = `Draw · ${engine.gameOver.reason}`;
      }
    } else if (engine.isInCheck(engine.turn)) {
      el.statusLine.textContent = `${currentName} is in check!`;
      el.statusLine.classList.add('status-check');
    } else {
      el.statusLine.textContent = `${currentName} to move`;
    }

    const canUndo = engine.history.length > 0 && !state.pendingPromotion;
    el.btnUndo.disabled = !canUndo;
    el.dockUndo.disabled = !canUndo;
    el.btnDraw.disabled = Boolean(engine.gameOver);
    el.btnResign.disabled = Boolean(engine.gameOver);

    // Scoreboard
    el.scoreWhiteName.textContent = whiteName;
    el.scoreBlackName.textContent = blackName;
    el.scoreWhiteVal.textContent = state.score.w;
    el.scoreBlackVal.textContent = state.score.b;
    el.scoreDrawVal.textContent = state.score.d;
  }

  function renderMoveHistory() {
    const totalPlies = engine.history.length;
    el.moveCountBadge.textContent = `${totalPlies} ${totalPlies === 1 ? 'move' : 'moves'}`;

    if (totalPlies === 0) {
      el.moveList.innerHTML = '<div class="move-list-empty">Tap or drag any White piece to begin.</div>';
      return;
    }

    let html = '';
    for (let i = 0; i < totalPlies; i += 2) {
      const moveNum = Math.floor(i / 2) + 1;
      const wMove = engine.history[i].move;
      const bMove = engine.history[i + 1]?.move;
      const wLatest = i === totalPlies - 1 ? ' latest' : '';
      const bLatest = i + 1 === totalPlies - 1 ? ' latest' : '';

      html += `<div class="move-row">
        <span class="move-num">${moveNum}.</span>
        <span class="move-san${wLatest}">${wMove.san}</span>
        <span class="move-san${bLatest}">${bMove ? bMove.san : ''}</span>
      </div>`;
    }
    el.moveList.innerHTML = html;
    el.moveList.scrollTop = el.moveList.scrollHeight;
  }

  function renderAll() {
    applySettingsToDOM();
    renderBoard();
    renderPlayerBars();
    renderStatusAndControls();
    renderMoveHistory();
  }

  /* ========================================================================
     Move Execution, Promotion, Game Over
     ======================================================================== */

  function selectSquare(r, c) {
    state.selected = { r, c };
    state.legalMovesForSelected = engine.getLegalMovesForSquare(r, c);
    renderBoard();
  }

  function clearSelection() {
    state.selected = null;
    state.legalMovesForSelected = [];
    renderBoard();
  }

  function attemptMove(fromR, fromC, toR, toC) {
    if (engine.gameOver || state.pendingPromotion) return false;

    const legal = engine.getLegalMovesForSquare(fromR, fromC);
    const matching = legal.filter(m => m.to.r === toR && m.to.c === toC);
    if (matching.length === 0) return false;

    if (engine.needsPromotion(fromR, fromC, toR, toC)) {
      const piece = engine.getPiece(fromR, fromC);
      openPromotionDialog({ r: fromR, c: fromC }, { r: toR, c: toC }, piece.color);
      return true;
    }

    return commitMove(fromR, fromC, toR, toC, null);
  }

  function commitMove(fromR, fromC, toR, toC, promotion) {
    const moved = engine.makeMove(fromR, fromC, toR, toC, promotion);
    if (!moved) return false;

    state.selected = null;
    state.legalMovesForSelected = [];

    // Audio feedback
    if (engine.gameOver) {
      sfx.playGameOver(!engine.gameOver.winner);
    } else if (moved.givesCheck) {
      sfx.playCheck();
    } else if (moved.castle) {
      sfx.playCastle();
    } else if (moved.capture) {
      sfx.playCapture();
    } else {
      sfx.playMove();
    }

    if (engine.gameOver) {
      stopClock();
      handleGameOver();
    } else {
      startClockIfNeeded();
      if (state.autoFlip && !state.tabletop) {
        state.flipped = engine.turn === BLACK;
      }
    }

    renderAll();
    saveState();
    return true;
  }

  function openPromotionDialog(from, to, color) {
    state.pendingPromotion = { from, to, color };
    const dialog = el.promoOverlay.querySelector('.promotion-dialog');
    const shouldRotate = state.tabletop && ((color === BLACK && !state.flipped) || (color === WHITE && state.flipped));
    dialog.classList.toggle('rotated', shouldRotate);

    const choices = ['q', 'r', 'b', 'n'];
    const labels = { q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight' };
    el.promoChoices.innerHTML = '';
    choices.forEach(type => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'promo-btn';
      btn.setAttribute('aria-label', `Promote to ${labels[type]}`);
      btn.innerHTML = getPieceSvg(color, type);
      btn.addEventListener('click', () => {
        const pending = state.pendingPromotion;
        state.pendingPromotion = null;
        el.promoOverlay.hidden = true;
        if (pending) {
          commitMove(pending.from.r, pending.from.c, pending.to.r, pending.to.c, type);
        }
      });
      el.promoChoices.appendChild(btn);
    });

    el.promoOverlay.hidden = false;
  }

  function handleGameOver() {
    if (!engine.gameOver) return;

    if (!state.scoreRecordedForGame) {
      if (engine.gameOver.winner === WHITE) state.score.w++;
      else if (engine.gameOver.winner === BLACK) state.score.b++;
      else state.score.d++;
      state.scoreRecordedForGame = true;
    }

    const whiteName = state.players.w || 'White';
    const blackName = state.players.b || 'Black';

    if (engine.gameOver.winner) {
      const winnerName = engine.gameOver.winner === WHITE ? whiteName : blackName;
      el.gameoverCrown.textContent = engine.gameOver.winner === WHITE ? '♔' : '♚';
      el.gameoverHeading.textContent = engine.gameOver.reason === 'Checkmate' ? 'Checkmate!' : `${winnerName} Wins!`;
      el.gameoverSubtitle.textContent = `${winnerName} wins by ${engine.gameOver.reason.toLowerCase()}`;
    } else {
      el.gameoverCrown.textContent = '½';
      el.gameoverHeading.textContent = 'Draw Game';
      el.gameoverSubtitle.textContent = engine.gameOver.reason;
    }

    el.gameoverTally.textContent = `${whiteName} ${state.score.w}  ·  Draws ${state.score.d}  ·  ${blackName} ${state.score.b}`;
    el.gameoverOverlay.hidden = false;
  }

  function startNewGame({ swapSides = false } = {}) {
    stopClock();
    if (swapSides) {
      const tmpName = state.players.w;
      state.players.w = state.players.b;
      state.players.b = tmpName;
      const tmpScore = state.score.w;
      state.score.w = state.score.b;
      state.score.b = tmpScore;
    }

    engine.reset();
    state.selected = null;
    state.legalMovesForSelected = [];
    state.pendingPromotion = null;
    state.scoreRecordedForGame = false;
    state.clocks = { w: state.clockSeconds, b: state.clockSeconds };

    if (state.autoFlip && !state.tabletop) {
      state.flipped = false;
    }

    el.promoOverlay.hidden = true;
    el.gameoverOverlay.hidden = true;

    renderAll();
    saveState();
    showToast(swapSides ? 'New match — sides swapped!' : 'New match started');
  }

  function undoLastMove() {
    if (engine.history.length === 0 || state.pendingPromotion) return;

    // If undoing from a finished game, revert the recorded score tally
    if (engine.gameOver && state.scoreRecordedForGame) {
      if (engine.gameOver.winner === WHITE && state.score.w > 0) state.score.w--;
      else if (engine.gameOver.winner === BLACK && state.score.b > 0) state.score.b--;
      else if (!engine.gameOver.winner && state.score.d > 0) state.score.d--;
      state.scoreRecordedForGame = false;
    }

    engine.undo();
    state.selected = null;
    state.legalMovesForSelected = [];
    el.gameoverOverlay.hidden = true;

    if (state.autoFlip && !state.tabletop) {
      state.flipped = engine.turn === BLACK;
    }

    if (engine.history.length === 0) {
      stopClock();
      state.clocks = { w: state.clockSeconds, b: state.clockSeconds };
    } else {
      startClockIfNeeded();
    }

    sfx.playMove();
    renderAll();
    saveState();
  }

  /* ========================================================================
     Pointer Click & Drag-and-Drop Handling
     ======================================================================== */

  function getSquareFromPoint(x, y) {
    const rect = el.board.getBoundingClientRect();
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return null;
    const dc = Math.min(7, Math.max(0, Math.floor(((x - rect.left) / rect.width) * 8)));
    const dr = Math.min(7, Math.max(0, Math.floor(((y - rect.top) / rect.height) * 8)));
    return displayToBoard(dr, dc);
  }

  function clearDragHighlight() {
    const prev = el.board.querySelector('.square.drag-over');
    if (prev) prev.classList.remove('drag-over');
  }

  function onBoardPointerDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    if (engine.gameOver || state.pendingPromotion) return;

    const sq = getSquareFromPoint(e.clientX, e.clientY);
    if (!sq) return;

    const piece = engine.getPiece(sq.r, sq.c);

    // If a piece is already selected and user clicks a legal destination, move immediately
    if (state.selected && !(state.selected.r === sq.r && state.selected.c === sq.c)) {
      const isLegalDest = state.legalMovesForSelected.some(m => m.to.r === sq.r && m.to.c === sq.c);
      if (isLegalDest) {
        attemptMove(state.selected.r, state.selected.c, sq.r, sq.c);
        return;
      }
    }

    // If clicking an own piece, select it and initiate potential drag
    if (piece && piece.color === engine.turn) {
      const wasSameSquare = state.selected && state.selected.r === sq.r && state.selected.c === sq.c;
      selectSquare(sq.r, sq.c);

      const boardRect = el.board.getBoundingClientRect();
      state.drag = {
        from: sq,
        piece,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
        wasSameSquare,
        sqSize: boardRect.width / 8
      };

      el.board.setPointerCapture(e.pointerId);
    } else {
      clearSelection();
    }
  }

  function onBoardPointerMove(e) {
    if (!state.drag || e.pointerId !== state.drag.pointerId) return;

    const dx = e.clientX - state.drag.startX;
    const dy = e.clientY - state.drag.startY;
    if (!state.drag.moved && Math.hypot(dx, dy) > 6) {
      state.drag.moved = true;
      el.dragGhost.style.width = `${state.drag.sqSize * 0.92}px`;
      el.dragGhost.style.height = `${state.drag.sqSize * 0.92}px`;
      el.dragGhost.innerHTML = getPieceSvg(state.drag.piece.color, state.drag.piece.type);

      // Rotate ghost if dragging rotated piece in tabletop mode
      const rotateGhost = state.tabletop && (
        (state.drag.piece.color === BLACK && !state.flipped) ||
        (state.drag.piece.color === WHITE && state.flipped)
      );
      el.dragGhost.style.transform = rotateGhost
        ? 'translate(-50%, -50%) scale(1.12) rotate(180deg)'
        : 'translate(-50%, -50%) scale(1.12)';
      el.dragGhost.hidden = false;

      const srcPieceEl = el.board.querySelector(
        `.square[data-r="${state.drag.from.r}"][data-c="${state.drag.from.c}"] .piece`
      );
      if (srcPieceEl) srcPieceEl.classList.add('dragging-source');
    }

    if (state.drag.moved) {
      el.dragGhost.style.left = `${e.clientX}px`;
      el.dragGhost.style.top = `${e.clientY}px`;

      clearDragHighlight();
      const target = getSquareFromPoint(e.clientX, e.clientY);
      if (target) {
        const targetSq = el.board.querySelector(`.square[data-r="${target.r}"][data-c="${target.c}"]`);
        if (targetSq) targetSq.classList.add('drag-over');
      }
    }
  }

  function onBoardPointerUp(e) {
    if (!state.drag || e.pointerId !== state.drag.pointerId) return;

    const drag = state.drag;
    state.drag = null;

    if (el.board.hasPointerCapture(e.pointerId)) {
      el.board.releasePointerCapture(e.pointerId);
    }

    el.dragGhost.hidden = true;
    clearDragHighlight();

    if (drag.moved) {
      const target = getSquareFromPoint(e.clientX, e.clientY);
      if (target && !(target.r === drag.from.r && target.c === drag.from.c)) {
        const moved = attemptMove(drag.from.r, drag.from.c, target.r, target.c);
        if (!moved) {
          renderBoard(); // snap piece visually back
        }
      } else {
        renderBoard();
      }
    } else if (drag.wasSameSquare) {
      // Second tap on same piece deselects it
      clearSelection();
    }
  }

  /* ========================================================================
     Fullscreen & Mobile Drawer
     ======================================================================== */

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        const root = document.documentElement;
        if (root.requestFullscreen) {
          await root.requestFullscreen();
        } else if (root.webkitRequestFullscreen) {
          root.webkitRequestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
      }
    } catch (_) {
      // Fallback: toggle focus mode if browser disallows fullscreen API
      state.focusMode = !state.focusMode;
      applySettingsToDOM();
      showToast(state.focusMode ? 'Expanded board view' : 'Standard view');
    }
  }

  function syncFullscreenState() {
    const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    document.documentElement.classList.toggle('is-fullscreen', isFs);
    el.btnFullscreenLabel.textContent = isFs ? 'Exit Full Screen' : 'Full Screen';
    el.btnFullscreenTop.setAttribute('aria-label', isFs ? 'Exit full screen' : 'Enter full screen');
  }

  function setDrawerOpen(open) {
    el.sidePanel.classList.toggle('drawer-open', open);
    el.drawerBackdrop.hidden = !open;
  }

  /* ========================================================================
     Event Bindings
     ======================================================================== */

  function bindEvents() {
    el.board.addEventListener('pointerdown', onBoardPointerDown);
    el.board.addEventListener('pointermove', onBoardPointerMove);
    el.board.addEventListener('pointerup', onBoardPointerUp);
    el.board.addEventListener('pointercancel', onBoardPointerUp);

    // Cancel promotion if clicking backdrop
    el.promoOverlay.addEventListener('click', e => {
      if (e.target === el.promoOverlay) {
        state.pendingPromotion = null;
        el.promoOverlay.hidden = true;
      }
    });

    // Player name edits
    [el.barTop, el.barBottom].forEach(bar => {
      const input = bar.querySelector('.player-name-input');
      input.addEventListener('input', () => {
        const color = input.dataset.color;
        if (color) {
          state.players[color] = input.value.trim() || (color === WHITE ? 'White' : 'Black');
          renderStatusAndControls();
          saveState();
        }
      });
      input.addEventListener('keydown', e => {
        if (e.key === 'Enter') input.blur();
      });
    });

    // Primary controls
    el.btnFullscreen.addEventListener('click', toggleFullscreen);
    el.btnFullscreenTop.addEventListener('click', toggleFullscreen);
    document.addEventListener('fullscreenchange', syncFullscreenState);
    document.addEventListener('webkitfullscreenchange', syncFullscreenState);

    el.btnFocusToggle.addEventListener('click', () => {
      state.focusMode = !state.focusMode;
      applySettingsToDOM();
    });
    el.dockPanel.addEventListener('click', () => {
      state.focusMode = false;
      applySettingsToDOM();
    });

    const handleFlip = () => {
      state.flipped = !state.flipped;
      renderAll();
      saveState();
    };

    el.btnUndo.addEventListener('click', undoLastMove);
    el.dockUndo.addEventListener('click', undoLastMove);
    el.btnFlip.addEventListener('click', handleFlip);
    el.dockFlip.addEventListener('click', handleFlip);

    // Inline two-tap confirmation helper (avoids native window.confirm which exits fullscreen)
    const armedTimers = new WeakMap();
    function requireSecondTap(btn, confirmLabel, onConfirm) {
      if (btn.dataset.armed === 'true') {
        clearTimeout(armedTimers.get(btn));
        btn.dataset.armed = 'false';
        const span = btn.querySelector('span');
        if (span && btn.dataset.origLabel) span.textContent = btn.dataset.origLabel;
        else if (btn.dataset.origLabel) btn.textContent = btn.dataset.origLabel;
        btn.classList.remove('btn-armed');
        onConfirm();
        return;
      }
      const span = btn.querySelector('span');
      btn.dataset.origLabel = span ? span.textContent : btn.textContent;
      btn.dataset.armed = 'true';
      if (span) span.textContent = confirmLabel;
      else btn.textContent = confirmLabel;
      btn.classList.add('btn-armed');
      const timer = setTimeout(() => {
        btn.dataset.armed = 'false';
        if (span) span.textContent = btn.dataset.origLabel;
        else btn.textContent = btn.dataset.origLabel;
        btn.classList.remove('btn-armed');
      }, 3200);
      armedTimers.set(btn, timer);
    }

    const handleNewClick = (btn) => {
      if (engine.history.length > 0 && !engine.gameOver && btn) {
        requireSecondTap(btn, 'Confirm?', () => {
          startNewGame({ swapSides: false });
          setDrawerOpen(false);
        });
        return;
      }
      startNewGame({ swapSides: false });
      setDrawerOpen(false);
    };

    el.btnNewGame.addEventListener('click', () => handleNewClick(el.btnNewGame));
    el.dockNew.addEventListener('click', () => handleNewClick(el.dockNew));

    el.btnRematchSwap.addEventListener('click', () => startNewGame({ swapSides: true }));
    el.btnRematchSame.addEventListener('click', () => startNewGame({ swapSides: false }));
    el.btnReviewBoard.addEventListener('click', () => {
      el.gameoverOverlay.hidden = true;
    });

    el.btnDraw.addEventListener('click', () => {
      if (engine.gameOver) return;
      requireSecondTap(el.btnDraw, 'Confirm Draw?', () => {
        stopClock();
        engine.agreeDraw();
        sfx.playGameOver(true);
        handleGameOver();
        renderAll();
        saveState();
      });
    });

    el.btnResign.addEventListener('click', () => {
      if (engine.gameOver) return;
      requireSecondTap(el.btnResign, 'Confirm Resign?', () => {
        stopClock();
        engine.resign(engine.turn);
        sfx.playGameOver(false);
        handleGameOver();
        renderAll();
        saveState();
      });
    });

    el.btnResetScore.addEventListener('click', () => {
      state.score = { w: 0, b: 0, d: 0 };
      renderStatusAndControls();
      saveState();
      showToast('Evening tally reset');
    });

    // Settings
    el.swatches.forEach(btn => {
      btn.addEventListener('click', () => {
        state.theme = btn.dataset.themeChoice;
        applySettingsToDOM();
        saveState();
      });
    });

    el.clockSelect.addEventListener('change', () => {
      const secs = Number(el.clockSelect.value) || 0;
      state.clockSeconds = secs;
      state.clocks = { w: secs, b: secs };
      if (secs > 0 && engine.history.length > 0 && !engine.gameOver) {
        startClockIfNeeded();
      } else {
        stopClock();
      }
      updateClockDisplays();
      saveState();
      showToast(secs > 0 ? `Clock set to ${secs / 60} min per player` : 'Clock turned off');
    });

    el.toggleHints.addEventListener('change', () => {
      state.showHints = el.toggleHints.checked;
      renderBoard();
      saveState();
    });

    el.toggleTabletop.addEventListener('change', () => {
      state.tabletop = el.toggleTabletop.checked;
      applySettingsToDOM();
      saveState();
      showToast(state.tabletop ? 'Face-to-face mode on' : 'Standard piece view');
    });

    el.toggleAutoflip.addEventListener('change', () => {
      state.autoFlip = el.toggleAutoflip.checked;
      if (state.autoFlip && !state.tabletop) {
        state.flipped = engine.turn === BLACK;
      }
      renderAll();
      saveState();
    });

    el.toggleSound.addEventListener('change', () => {
      state.soundEnabled = el.toggleSound.checked;
      sfx.muted = !state.soundEnabled;
      saveState();
    });

    // Mobile drawer
    el.btnMobileDrawer.addEventListener('click', () => setDrawerOpen(true));
    el.btnCloseDrawer.addEventListener('click', () => setDrawerOpen(false));
    el.drawerBackdrop.addEventListener('click', () => setDrawerOpen(false));

    // Keyboard shortcuts (ignored while typing a player name)
    document.addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }
      const key = e.key.toLowerCase();
      if (key === 'f') {
        e.preventDefault();
        toggleFullscreen();
      } else if (key === 'z') {
        e.preventDefault();
        undoLastMove();
      } else if (key === 'r') {
        e.preventDefault();
        handleFlip();
      } else if (key === 'h') {
        e.preventDefault();
        state.focusMode = !state.focusMode;
        applySettingsToDOM();
      } else if (key === 'n') {
        e.preventDefault();
        handleNewClick(el.btnNewGame);
      } else if (key === 'escape') {
        clearSelection();
        setDrawerOpen(false);
      }
    });
  }

  /* ========================================================================
     Bootstrap
     ======================================================================== */

  loadState();
  bindEvents();
  renderAll();
  syncFullscreenState();

  if (engine.gameOver) {
    handleGameOver();
  } else {
    startClockIfNeeded();
  }
})();
