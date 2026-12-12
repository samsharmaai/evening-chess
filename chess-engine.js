/**
 * Complete FIDE Chess Rules Engine
 * Supports legal move generation, pins/checks, castling, en passant, promotion,
 * checkmate, stalemate, insufficient material, threefold repetition, 50-move rule,
 * Standard Algebraic Notation (SAN), and undo/serialization.
 */

const WHITE = 'w';
const BLACK = 'b';

const PIECE_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

function oppositeColor(color) {
  return color === WHITE ? BLACK : WHITE;
}

function inBounds(r, c) {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function squareName(r, c) {
  return FILES[c] + RANKS[r];
}

function parseSquare(name) {
  const c = FILES.indexOf(name[0]);
  const r = RANKS.indexOf(name[1]);
  return { r, c };
}

function cloneBoard(board) {
  return board.map(row => row.map(cell => (cell ? { ...cell } : null)));
}

class ChessEngine {
  constructor() {
    this.reset();
  }

  reset() {
    this.board = this._createInitialBoard();
    this.turn = WHITE;
    this.castling = { wK: true, wQ: true, bK: true, bQ: true };
    this.enPassant = null; // { r, c } target square behind double-pushed pawn
    this.halfMoveClock = 0;
    this.fullMoveNumber = 1;
    this.history = []; // stack of snapshots & move records
    this.positionCounts = new Map();
    this.gameOver = null; // null or { status, winner, reason }
    this._recordPosition();
  }

  _createInitialBoard() {
    const backRank = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
    const board = Array.from({ length: 8 }, () => Array(8).fill(null));
    for (let c = 0; c < 8; c++) {
      board[0][c] = { type: backRank[c], color: BLACK };
      board[1][c] = { type: 'p', color: BLACK };
      board[6][c] = { type: 'p', color: WHITE };
      board[7][c] = { type: backRank[c], color: WHITE };
    }
    return board;
  }

  getPiece(r, c) {
    if (!inBounds(r, c)) return null;
    return this.board[r][c];
  }

  getPositionKey() {
    let key = '';
    for (let r = 0; r < 8; r++) {
      let empty = 0;
      for (let c = 0; c < 8; c++) {
        const p = this.board[r][c];
        if (!p) {
          empty++;
        } else {
          if (empty > 0) {
            key += empty;
            empty = 0;
          }
          key += p.color === WHITE ? p.type.toUpperCase() : p.type;
        }
      }
      if (empty > 0) key += empty;
      if (r < 7) key += '/';
    }
    let castleStr = '';
    if (this.castling.wK) castleStr += 'K';
    if (this.castling.wQ) castleStr += 'Q';
    if (this.castling.bK) castleStr += 'k';
    if (this.castling.bQ) castleStr += 'q';
    if (!castleStr) castleStr = '-';

    // Only include en passant square in repetition key if an actual en passant capture is pseudo-legal
    let epStr = '-';
    if (this.enPassant) {
      const epR = this.enPassant.r;
      const epC = this.enPassant.c;
      const pawnRow = this.turn === WHITE ? epR + 1 : epR - 1;
      for (const dc of [-1, 1]) {
        const nc = epC + dc;
        if (inBounds(pawnRow, nc)) {
          const adj = this.board[pawnRow][nc];
          if (adj && adj.color === this.turn && adj.type === 'p') {
            epStr = squareName(epR, epC);
            break;
          }
        }
      }
    }

    return `${key} ${this.turn} ${castleStr} ${epStr}`;
  }

  _recordPosition() {
    const key = this.getPositionKey();
    this.positionCounts.set(key, (this.positionCounts.get(key) || 0) + 1);
  }

  findKing(color, board = this.board) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.color === color && p.type === 'k') {
          return { r, c };
        }
      }
    }
    return null;
  }

  isSquareAttacked(r, c, byColor, board = this.board) {
    // Pawn attacks
    const pawnDir = byColor === WHITE ? 1 : -1; // square where attacking pawn would sit
    for (const dc of [-1, 1]) {
      const pr = r + pawnDir;
      const pc = c + dc;
      if (inBounds(pr, pc)) {
        const p = board[pr][pc];
        if (p && p.color === byColor && p.type === 'p') return true;
      }
    }

    // Knight attacks
    const knightMoves = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1]
    ];
    for (const [dr, dc] of knightMoves) {
      const nr = r + dr, nc = c + dc;
      if (inBounds(nr, nc)) {
        const p = board[nr][nc];
        if (p && p.color === byColor && p.type === 'n') return true;
      }
    }

    // King attacks
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr, nc = c + dc;
        if (inBounds(nr, nc)) {
          const p = board[nr][nc];
          if (p && p.color === byColor && p.type === 'k') return true;
        }
      }
    }

    // Sliding pieces: Bishop / Queen (diagonals)
    const diagDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    for (const [dr, dc] of diagDirs) {
      let nr = r + dr, nc = c + dc;
      while (inBounds(nr, nc)) {
        const p = board[nr][nc];
        if (p) {
          if (p.color === byColor && (p.type === 'b' || p.type === 'q')) return true;
          break;
        }
        nr += dr;
        nc += dc;
      }
    }

    // Sliding pieces: Rook / Queen (orthogonals)
    const orthoDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (const [dr, dc] of orthoDirs) {
      let nr = r + dr, nc = c + dc;
      while (inBounds(nr, nc)) {
        const p = board[nr][nc];
        if (p) {
          if (p.color === byColor && (p.type === 'r' || p.type === 'q')) return true;
          break;
        }
        nr += dr;
        nc += dc;
      }
    }

    return false;
  }

  isInCheck(color, board = this.board) {
    const king = this.findKing(color, board);
    if (!king) return false;
    return this.isSquareAttacked(king.r, king.c, oppositeColor(color), board);
  }

  _generatePseudoLegalMovesForSquare(r, c) {
    const piece = this.board[r][c];
    if (!piece) return [];

    const moves = [];
    const color = piece.color;
    const enemy = oppositeColor(color);

    if (piece.type === 'p') {
      const dir = color === WHITE ? -1 : 1;
      const startRow = color === WHITE ? 6 : 1;
      const promoRow = color === WHITE ? 0 : 7;

      const addPawnMove = (toR, toC, extras = {}) => {
        if (toR === promoRow) {
          for (const promo of ['q', 'r', 'b', 'n']) {
            moves.push({ from: { r, c }, to: { r: toR, c: toC }, promotion: promo, ...extras });
          }
        } else {
          moves.push({ from: { r, c }, to: { r: toR, c: toC }, ...extras });
        }
      };

      // Forward 1
      const f1 = r + dir;
      if (inBounds(f1, c) && !this.board[f1][c]) {
        addPawnMove(f1, c);
        // Forward 2
        const f2 = r + dir * 2;
        if (r === startRow && !this.board[f2][c]) {
          moves.push({ from: { r, c }, to: { r: f2, c }, isDoublePush: true });
        }
      }

      // Captures & En Passant
      for (const dc of [-1, 1]) {
        const tc = c + dc;
        if (!inBounds(f1, tc)) continue;
        const target = this.board[f1][tc];
        if (target && target.color === enemy) {
          addPawnMove(f1, tc, { capture: target });
        } else if (this.enPassant && this.enPassant.r === f1 && this.enPassant.c === tc) {
          const capturedPawn = this.board[r][tc];
          if (capturedPawn && capturedPawn.color === enemy && capturedPawn.type === 'p') {
            moves.push({
              from: { r, c },
              to: { r: f1, c: tc },
              capture: capturedPawn,
              isEnPassant: true,
              enPassantCapturedSq: { r, c: tc }
            });
          }
        }
      }
    } else if (piece.type === 'n') {
      const offsets = [
        [-2, -1], [-2, 1], [-1, -2], [-1, 2],
        [1, -2], [1, 2], [2, -1], [2, 1]
      ];
      for (const [dr, dc] of offsets) {
        const nr = r + dr, nc = c + dc;
        if (!inBounds(nr, nc)) continue;
        const target = this.board[nr][nc];
        if (!target || target.color === enemy) {
          moves.push({ from: { r, c }, to: { r: nr, c: nc }, capture: target || null });
        }
      }
    } else if (piece.type === 'b' || piece.type === 'r' || piece.type === 'q') {
      const dirs = [];
      if (piece.type === 'b' || piece.type === 'q') {
        dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
      }
      if (piece.type === 'r' || piece.type === 'q') {
        dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
      }
      for (const [dr, dc] of dirs) {
        let nr = r + dr, nc = c + dc;
        while (inBounds(nr, nc)) {
          const target = this.board[nr][nc];
          if (!target) {
            moves.push({ from: { r, c }, to: { r: nr, c: nc }, capture: null });
          } else {
            if (target.color === enemy) {
              moves.push({ from: { r, c }, to: { r: nr, c: nc }, capture: target });
            }
            break;
          }
          nr += dr;
          nc += dc;
        }
      }
    } else if (piece.type === 'k') {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr, nc = c + dc;
          if (!inBounds(nr, nc)) continue;
          const target = this.board[nr][nc];
          if (!target || target.color === enemy) {
            moves.push({ from: { r, c }, to: { r: nr, c: nc }, capture: target || null });
          }
        }
      }

      // Castling
      const homeRow = color === WHITE ? 7 : 0;
      if (r === homeRow && c === 4 && !this.isSquareAttacked(homeRow, 4, enemy)) {
        const canKingSide = color === WHITE ? this.castling.wK : this.castling.bK;
        const canQueenSide = color === WHITE ? this.castling.wQ : this.castling.bQ;

        if (
          canKingSide &&
          !this.board[homeRow][5] &&
          !this.board[homeRow][6] &&
          this.board[homeRow][7] &&
          this.board[homeRow][7].color === color &&
          this.board[homeRow][7].type === 'r' &&
          !this.isSquareAttacked(homeRow, 5, enemy) &&
          !this.isSquareAttacked(homeRow, 6, enemy)
        ) {
          moves.push({
            from: { r: homeRow, c: 4 },
            to: { r: homeRow, c: 6 },
            castle: 'K'
          });
        }

        if (
          canQueenSide &&
          !this.board[homeRow][3] &&
          !this.board[homeRow][2] &&
          !this.board[homeRow][1] &&
          this.board[homeRow][0] &&
          this.board[homeRow][0].color === color &&
          this.board[homeRow][0].type === 'r' &&
          !this.isSquareAttacked(homeRow, 3, enemy) &&
          !this.isSquareAttacked(homeRow, 2, enemy)
        ) {
          moves.push({
            from: { r: homeRow, c: 4 },
            to: { r: homeRow, c: 2 },
            castle: 'Q'
          });
        }
      }
    }

    return moves;
  }

  _applyMoveToBoard(board, move) {
    const next = cloneBoard(board);
    const piece = next[move.from.r][move.from.c];
    next[move.from.r][move.from.c] = null;

    if (move.isEnPassant) {
      next[move.enPassantCapturedSq.r][move.enPassantCapturedSq.c] = null;
    }

    if (move.castle === 'K') {
      const row = move.from.r;
      next[row][5] = next[row][7];
      next[row][7] = null;
    } else if (move.castle === 'Q') {
      const row = move.from.r;
      next[row][3] = next[row][0];
      next[row][0] = null;
    }

    next[move.to.r][move.to.c] = move.promotion
      ? { type: move.promotion, color: piece.color }
      : { ...piece };

    return next;
  }

  getLegalMovesForSquare(r, c) {
    if (this.gameOver) return [];
    const piece = this.board[r][c];
    if (!piece || piece.color !== this.turn) return [];

    const pseudo = this._generatePseudoLegalMovesForSquare(r, c);
    return pseudo.filter(move => {
      const nextBoard = this._applyMoveToBoard(this.board, move);
      return !this.isInCheck(piece.color, nextBoard);
    });
  }

  getAllLegalMoves(color = this.turn) {
    const all = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = this.board[r][c];
        if (p && p.color === color) {
          const pseudo = this._generatePseudoLegalMovesForSquare(r, c);
          for (const move of pseudo) {
            const nextBoard = this._applyMoveToBoard(this.board, move);
            if (!this.isInCheck(color, nextBoard)) {
              all.push(move);
            }
          }
        }
      }
    }
    return all;
  }

  _computeSAN(move, piece, allLegalBefore, givesCheck, isCheckmate) {
    if (move.castle === 'K') {
      return 'O-O' + (isCheckmate ? '#' : givesCheck ? '+' : '');
    }
    if (move.castle === 'Q') {
      return 'O-O-O' + (isCheckmate ? '#' : givesCheck ? '+' : '');
    }

    let san = '';
    const isCapture = Boolean(move.capture);

    if (piece.type === 'p') {
      if (isCapture) {
        san += FILES[move.from.c] + 'x';
      }
      san += squareName(move.to.r, move.to.c);
      if (move.promotion) {
        san += '=' + move.promotion.toUpperCase();
      }
    } else {
      san += piece.type.toUpperCase();
      // Disambiguation if another piece of same type can move to the same target square
      const ambiguous = allLegalBefore.filter(m => {
        if (m.from.r === move.from.r && m.from.c === move.from.c) return false;
        if (m.to.r !== move.to.r || m.to.c !== move.to.c) return false;
        const other = this.board[m.from.r][m.from.c];
        return other && other.type === piece.type && other.color === piece.color;
      });
      if (ambiguous.length > 0) {
        const sameFile = ambiguous.some(m => m.from.c === move.from.c);
        const sameRank = ambiguous.some(m => m.from.r === move.from.r);
        if (!sameFile) {
          san += FILES[move.from.c];
        } else if (!sameRank) {
          san += RANKS[move.from.r];
        } else {
          san += squareName(move.from.r, move.from.c);
        }
      }
      if (isCapture) san += 'x';
      san += squareName(move.to.r, move.to.c);
    }

    if (isCheckmate) san += '#';
    else if (givesCheck) san += '+';

    return san;
  }

  makeMove(fromR, fromC, toR, toC, promotion = null) {
    if (this.gameOver) return null;

    const legal = this.getLegalMovesForSquare(fromR, fromC);
    const matching = legal.filter(m => m.to.r === toR && m.to.c === toC);
    if (matching.length === 0) return null;

    let chosen;
    if (matching.some(m => m.promotion)) {
      const promoType = promotion || 'q';
      chosen = matching.find(m => m.promotion === promoType);
      if (!chosen) return null;
    } else {
      chosen = matching[0];
    }

    const piece = { ...this.board[fromR][fromC] };
    const allLegalBefore = this.getAllLegalMoves(this.turn);

    // Save snapshot for undo
    const snapshot = {
      board: cloneBoard(this.board),
      turn: this.turn,
      castling: { ...this.castling },
      enPassant: this.enPassant ? { ...this.enPassant } : null,
      halfMoveClock: this.halfMoveClock,
      fullMoveNumber: this.fullMoveNumber,
      positionKeyBefore: this.getPositionKey(),
      gameOver: this.gameOver ? { ...this.gameOver } : null
    };

    // Apply move
    this.board = this._applyMoveToBoard(this.board, chosen);

    // Update castling rights
    if (piece.type === 'k') {
      if (piece.color === WHITE) {
        this.castling.wK = false;
        this.castling.wQ = false;
      } else {
        this.castling.bK = false;
        this.castling.bQ = false;
      }
    }
    if (piece.type === 'r') {
      if (fromR === 7 && fromC === 7) this.castling.wK = false;
      if (fromR === 7 && fromC === 0) this.castling.wQ = false;
      if (fromR === 0 && fromC === 7) this.castling.bK = false;
      if (fromR === 0 && fromC === 0) this.castling.bQ = false;
    }
    // If a rook is captured on its home corner
    if (toR === 7 && toC === 7) this.castling.wK = false;
    if (toR === 7 && toC === 0) this.castling.wQ = false;
    if (toR === 0 && toC === 7) this.castling.bK = false;
    if (toR === 0 && toC === 0) this.castling.bQ = false;

    // Update en passant square
    if (chosen.isDoublePush) {
      this.enPassant = {
        r: (fromR + toR) / 2,
        c: fromC
      };
    } else {
      this.enPassant = null;
    }

    // Half-move clock
    if (piece.type === 'p' || chosen.capture) {
      this.halfMoveClock = 0;
    } else {
      this.halfMoveClock++;
    }

    // Turn & full move counter
    const movedColor = this.turn;
    this.turn = oppositeColor(this.turn);
    if (this.turn === WHITE) {
      this.fullMoveNumber++;
    }

    // Record position for threefold repetition
    this._recordPosition();
    const newPositionKey = this.getPositionKey();

    // Check end-of-game conditions
    const nextInCheck = this.isInCheck(this.turn);
    const nextLegalMoves = this.getAllLegalMoves(this.turn);
    let isCheckmate = false;

    if (nextLegalMoves.length === 0) {
      if (nextInCheck) {
        isCheckmate = true;
        this.gameOver = {
          status: 'checkmate',
          winner: movedColor,
          reason: 'Checkmate'
        };
      } else {
        this.gameOver = {
          status: 'stalemate',
          winner: null,
          reason: 'Stalemate'
        };
      }
    } else if (this.isInsufficientMaterial()) {
      this.gameOver = {
        status: 'draw',
        winner: null,
        reason: 'Insufficient material'
      };
    } else if ((this.positionCounts.get(newPositionKey) || 0) >= 3) {
      this.gameOver = {
        status: 'draw',
        winner: null,
        reason: 'Threefold repetition'
      };
    } else if (this.halfMoveClock >= 100) {
      this.gameOver = {
        status: 'draw',
        winner: null,
        reason: '50-move rule'
      };
    }

    // Compute SAN using the pre-move board (temporarily swap board ref for helper)
    const afterBoard = this.board;
    this.board = snapshot.board;
    const san = this._computeSAN(chosen, piece, allLegalBefore, nextInCheck, isCheckmate);
    this.board = afterBoard;

    const record = {
      move: {
        from: { ...chosen.from },
        to: { ...chosen.to },
        piece,
        capture: chosen.capture ? { ...chosen.capture } : null,
        promotion: chosen.promotion || null,
        castle: chosen.castle || null,
        isEnPassant: Boolean(chosen.isEnPassant),
        san,
        givesCheck: nextInCheck,
        isCheckmate,
        moveNumber: snapshot.fullMoveNumber,
        color: movedColor
      },
      snapshot,
      positionKeyAfter: newPositionKey
    };

    this.history.push(record);
    return record.move;
  }

  undo() {
    if (this.history.length === 0) return null;
    const last = this.history.pop();

    // Decrement position count for undone position
    const count = this.positionCounts.get(last.positionKeyAfter) || 0;
    if (count <= 1) {
      this.positionCounts.delete(last.positionKeyAfter);
    } else {
      this.positionCounts.set(last.positionKeyAfter, count - 1);
    }

    const s = last.snapshot;
    this.board = s.board;
    this.turn = s.turn;
    this.castling = s.castling;
    this.enPassant = s.enPassant;
    this.halfMoveClock = s.halfMoveClock;
    this.fullMoveNumber = s.fullMoveNumber;
    this.gameOver = null; // undoing resumes play even if game ended on that move

    return last.move;
  }

  resign(color) {
    if (this.gameOver) return;
    this.gameOver = {
      status: 'resignation',
      winner: oppositeColor(color),
      reason: 'Resignation'
    };
  }

  agreeDraw() {
    if (this.gameOver) return;
    this.gameOver = {
      status: 'draw',
      winner: null,
      reason: 'Draw by agreement'
    };
  }

  timeout(loserColor) {
    if (this.gameOver) return;
    this.gameOver = {
      status: 'timeout',
      winner: oppositeColor(loserColor),
      reason: 'Time out'
    };
  }

  isInsufficientMaterial() {
    const pieces = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = this.board[r][c];
        if (p && p.type !== 'k') {
          pieces.push({ ...p, r, c, sqColor: (r + c) % 2 });
        }
      }
    }
    if (pieces.length === 0) return true; // K vs K
    if (pieces.length === 1 && (pieces[0].type === 'b' || pieces[0].type === 'n')) {
      return true; // K+B vs K or K+N vs K
    }
    if (
      pieces.length === 2 &&
      pieces[0].type === 'b' &&
      pieces[1].type === 'b' &&
      pieces[0].color !== pieces[1].color &&
      pieces[0].sqColor === pieces[1].sqColor
    ) {
      return true; // K+B vs K+B on same color squares
    }
    return false;
  }

  getCapturedAndMaterial() {
    const capturedByWhite = []; // black pieces captured
    const capturedByBlack = []; // white pieces captured

    for (const entry of this.history) {
      const cap = entry.move.capture;
      if (cap) {
        if (cap.color === BLACK) capturedByWhite.push(cap.type);
        else capturedByBlack.push(cap.type);
      }
    }

    const order = { q: 0, r: 1, b: 2, n: 3, p: 4 };
    capturedByWhite.sort((a, b) => order[a] - order[b]);
    capturedByBlack.sort((a, b) => order[a] - order[b]);

    let whiteMat = 0;
    let blackMat = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = this.board[r][c];
        if (!p) continue;
        if (p.color === WHITE) whiteMat += PIECE_VALUES[p.type];
        else blackMat += PIECE_VALUES[p.type];
      }
    }

    return {
      capturedByWhite,
      capturedByBlack,
      whiteAdvantage: whiteMat - blackMat,
      blackAdvantage: blackMat - whiteMat
    };
  }

  needsPromotion(fromR, fromC, toR, toC) {
    const piece = this.board[fromR][fromC];
    if (!piece || piece.type !== 'p') return false;
    const promoRow = piece.color === WHITE ? 0 : 7;
    if (toR !== promoRow) return false;
    const legal = this.getLegalMovesForSquare(fromR, fromC);
    return legal.some(m => m.to.r === toR && m.to.c === toC && m.promotion);
  }

  serialize() {
    return {
      moves: this.history.map(h => ({
        from: h.move.from,
        to: h.move.to,
        promotion: h.move.promotion
      })),
      gameOver: this.gameOver
    };
  }

  static deserialize(data) {
    const engine = new ChessEngine();
    if (!data || !Array.isArray(data.moves)) return engine;
    for (const m of data.moves) {
      const res = engine.makeMove(m.from.r, m.from.c, m.to.r, m.to.c, m.promotion);
      if (!res) break;
    }
    if (data.gameOver && !engine.gameOver) {
      engine.gameOver = data.gameOver;
    }
    return engine;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ChessEngine, WHITE, BLACK, squareName, parseSquare };
}
