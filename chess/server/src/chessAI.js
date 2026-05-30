'use strict';
/**
 * Chess AI — Minimax with Alpha-Beta Pruning, depth 2
 * Fast evaluation: material balance + piece-square tables
 * Avoids expensive isCheckmate/isStalemate/isDraw calls on every leaf.
 */
const { Chess } = require('chess.js');

// ─── Piece values ──────────────────────────────────────────────────
const PIECE_VALUE = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

// ─── Piece-square tables (White's perspective, a8=idx0 … h1=idx63) ─
const PST = {
  p: [
     0,  0,  0,  0,  0,  0,  0,  0,
    50, 50, 50, 50, 50, 50, 50, 50,
    10, 10, 20, 30, 30, 20, 10, 10,
     5,  5, 10, 25, 25, 10,  5,  5,
     0,  0,  0, 20, 20,  0,  0,  0,
     5, -5,-10,  0,  0,-10, -5,  5,
     5, 10, 10,-20,-20, 10, 10,  5,
     0,  0,  0,  0,  0,  0,  0,  0,
  ],
  n: [
    -50,-40,-30,-30,-30,-30,-40,-50,
    -40,-20,  0,  0,  0,  0,-20,-40,
    -30,  0, 10, 15, 15, 10,  0,-30,
    -30,  5, 15, 20, 20, 15,  5,-30,
    -30,  0, 15, 20, 20, 15,  0,-30,
    -30,  5, 10, 15, 15, 10,  5,-30,
    -40,-20,  0,  5,  5,  0,-20,-40,
    -50,-40,-30,-30,-30,-30,-40,-50,
  ],
  b: [
    -20,-10,-10,-10,-10,-10,-10,-20,
    -10,  0,  0,  0,  0,  0,  0,-10,
    -10,  0,  5, 10, 10,  5,  0,-10,
    -10,  5,  5, 10, 10,  5,  5,-10,
    -10,  0, 10, 10, 10, 10,  0,-10,
    -10, 10, 10, 10, 10, 10, 10,-10,
    -10,  5,  0,  0,  0,  0,  5,-10,
    -20,-10,-10,-10,-10,-10,-10,-20,
  ],
  r: [
     0,  0,  0,  0,  0,  0,  0,  0,
     5, 10, 10, 10, 10, 10, 10,  5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
     0,  0,  0,  5,  5,  0,  0,  0,
  ],
  q: [
    -20,-10,-10, -5, -5,-10,-10,-20,
    -10,  0,  0,  0,  0,  0,  0,-10,
    -10,  0,  5,  5,  5,  5,  0,-10,
     -5,  0,  5,  5,  5,  5,  0, -5,
      0,  0,  5,  5,  5,  5,  0, -5,
    -10,  5,  5,  5,  5,  5,  0,-10,
    -10,  0,  5,  0,  0,  0,  0,-10,
    -20,-10,-10, -5, -5,-10,-10,-20,
  ],
  k: [
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -20,-30,-30,-40,-40,-30,-30,-20,
    -10,-20,-20,-20,-20,-20,-20,-10,
     20, 20,  0,  0,  0,  0, 20, 20,
     20, 30, 10,  0,  0, 10, 30, 20,
  ],
};

function mirrorIdx(idx) {
  return (7 - Math.floor(idx / 8)) * 8 + (idx % 8);
}

// Fast material + PST evaluation — reads FEN directly without calling .board()
function evaluateFromFen(fen) {
  const boardPart = fen.split(' ')[0];
  let score = 0;
  let rank = 0;
  let file = 0;

  for (const ch of boardPart) {
    if (ch === '/') {
      rank++;
      file = 0;
    } else if (ch >= '1' && ch <= '8') {
      file += parseInt(ch);
    } else {
      const isWhite = ch === ch.toUpperCase();
      const type = ch.toLowerCase();
      const idx = rank * 8 + file;
      const pstIdx = isWhite ? idx : mirrorIdx(idx);
      const val = (PIECE_VALUE[type] || 0) + (PST[type] ? PST[type][pstIdx] : 0);
      score += isWhite ? val : -val;
      file++;
    }
  }
  return score; // positive = white ahead
}

// ─── Minimax with Alpha-Beta ────────────────────────────────────────
function minimax(chess, depth, alpha, beta, maximizing) {
  // Get moves first so we know if the game is over
  const moves = chess.moves();
  if (depth === 0 || moves.length === 0) {
    const fen = chess.fen();
    // Detect terminal states only when needed (no moves available)
    if (moves.length === 0) {
      if (chess.isCheck()) {
        // Checkmate — current player lost
        return maximizing ? -90000 : 90000;
      }
      return 0; // Stalemate
    }
    return evaluateFromFen(fen);
  }

  if (maximizing) {
    let best = -Infinity;
    for (const move of moves) {
      chess.move(move);
      best = Math.max(best, minimax(chess, depth - 1, alpha, beta, false));
      chess.undo();
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const move of moves) {
      chess.move(move);
      best = Math.min(best, minimax(chess, depth - 1, alpha, beta, true));
      chess.undo();
      beta = Math.min(beta, best);
      if (beta <= alpha) break;
    }
    return best;
  }
}

// ─── Public API ────────────────────────────────────────────────────
/**
 * Returns the best move for Black using minimax at the given depth.
 * @param {string} fen
 * @param {number} depth  default 2 — fast and plays reasonable chess
 * @returns {{ from, to, promotion } | null}
 */
function getBestMove(fen, depth = 2) {
  const chess = new Chess(fen);
  if (chess.isGameOver()) return null;

  // Get verbose moves only at root (to recover from/to)
  const verboseMoves = chess.moves({ verbose: true });
  if (verboseMoves.length === 0) return null;

  // Sort: captures first, then checks — improves alpha-beta pruning
  verboseMoves.sort((a, b) => {
    const aScore = (a.captured ? PIECE_VALUE[a.captured] || 0 : 0) + (a.flags.includes('ch') ? 50 : 0);
    const bScore = (b.captured ? PIECE_VALUE[b.captured] || 0 : 0) + (b.flags.includes('ch') ? 50 : 0);
    return bScore - aScore;
  });

  let bestMove = verboseMoves[0];
  let bestEval = Infinity; // Black minimizes

  for (const move of verboseMoves) {
    chess.move(move);
    const eval_ = minimax(chess, depth - 1, -Infinity, Infinity, true);
    chess.undo();

    if (eval_ < bestEval) {
      bestEval = eval_;
      bestMove = move;
    }
  }

  return {
    from: bestMove.from,
    to: bestMove.to,
    promotion: bestMove.promotion || 'q',
  };
}

module.exports = { getBestMove };
