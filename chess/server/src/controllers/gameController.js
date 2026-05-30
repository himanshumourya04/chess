const { Chess } = require('chess.js');
const Game = require('../models/Game');
const { getBestMove } = require('../chessAI');

// Helper to derive game status from chess.js instance
function getGameStatus(chess) {
  if (chess.isCheckmate()) return 'checkmate';
  if (chess.isStalemate()) return 'stalemate';
  if (chess.isDraw()) return 'draw';
  if (chess.isCheck()) return 'check';
  return 'active';
}

// POST /api/games - Create a new game
const createGame = async (req, res) => {
  try {
    const chess = new Chess();
    const game = new Game({
      fen: chess.fen(),
      turn: chess.turn(),
      history: [],
      undoneHistory: [],
      capturedByWhite: [],
      capturedByBlack: [],
      status: 'active',
      winner: null,
    });
    await game.save();
    res.status(201).json(game);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/games/:id - Get game state
const getGame = async (req, res) => {
  try {
    const game = await Game.findById(req.params.id);
    if (!game) return res.status(404).json({ error: 'Game not found' });
    res.json(game);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/games/:id/move - Make a move
const makeMove = async (req, res) => {
  try {
    const { from, to, promotion } = req.body;
    const game = await Game.findById(req.params.id);
    if (!game) return res.status(404).json({ error: 'Game not found' });
    if (game.status === 'checkmate' || game.status === 'stalemate' || game.status === 'draw') {
      return res.status(400).json({ error: 'Game is already over' });
    }

    const chess = new Chess(game.fen);

    // Attempt to make the move
    let moveResult;
    try {
      moveResult = chess.move({ from, to, promotion: promotion || 'q' });
    } catch (e) {
      return res.status(400).json({ error: 'Illegal move' });
    }

    if (!moveResult) {
      return res.status(400).json({ error: 'Illegal move' });
    }

    // Track captured pieces
    if (moveResult.captured) {
      const capturedPiece = moveResult.captured;
      if (moveResult.color === 'w') {
        game.capturedByWhite.push(capturedPiece);
      } else {
        game.capturedByBlack.push(capturedPiece);
      }
    }

    // Build move history entry
    const moveEntry = {
      san: moveResult.san,
      from: moveResult.from,
      to: moveResult.to,
      piece: moveResult.piece,
      captured: moveResult.captured || null,
      promotion: moveResult.promotion || null,
      fen: chess.fen(),
    };

    game.history.push(moveEntry);
    game.undoneHistory = []; // Clear redo stack on new move
    game.fen = chess.fen();
    game.turn = chess.turn();
    game.status = getGameStatus(chess);
    game.winner = game.status === 'checkmate' ? (chess.turn() === 'w' ? 'b' : 'w') : null;

    await game.save();
    res.json(game);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/games/:id/undo - Undo last move
const undoMove = async (req, res) => {
  try {
    const game = await Game.findById(req.params.id);
    if (!game) return res.status(404).json({ error: 'Game not found' });
    if (game.history.length === 0) {
      return res.status(400).json({ error: 'No moves to undo' });
    }

    const lastMove = game.history[game.history.length - 1];

    // Move from history to undone
    game.undoneHistory.push(lastMove);
    game.history.pop();

    // Remove captured piece from the right array
    if (lastMove.captured) {
      if (lastMove.piece === lastMove.piece.toLowerCase()) {
        // last mover was black, captured piece goes to black's captured list
        const idx = game.capturedByBlack.lastIndexOf(lastMove.captured);
        if (idx > -1) game.capturedByBlack.splice(idx, 1);
      } else {
        const idx = game.capturedByWhite.lastIndexOf(lastMove.captured);
        if (idx > -1) game.capturedByWhite.splice(idx, 1);
      }
    }

    // Restore the FEN from before this move
    if (game.history.length > 0) {
      const prevMove = game.history[game.history.length - 1];
      game.fen = prevMove.fen;
    } else {
      game.fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
    }

    const chess = new Chess(game.fen);
    game.turn = chess.turn();
    game.status = getGameStatus(chess);
    game.winner = null;

    await game.save();
    res.json(game);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/games/:id/redo - Redo last undone move
const redoMove = async (req, res) => {
  try {
    const game = await Game.findById(req.params.id);
    if (!game) return res.status(404).json({ error: 'Game not found' });
    if (game.undoneHistory.length === 0) {
      return res.status(400).json({ error: 'No moves to redo' });
    }

    const moveToRedo = game.undoneHistory[game.undoneHistory.length - 1];
    game.undoneHistory.pop();

    const chess = new Chess(game.fen);
    let moveResult;
    try {
      moveResult = chess.move({
        from: moveToRedo.from,
        to: moveToRedo.to,
        promotion: moveToRedo.promotion || 'q',
      });
    } catch (e) {
      return res.status(400).json({ error: 'Cannot redo move' });
    }

    if (moveResult && moveResult.captured) {
      if (moveResult.color === 'w') {
        game.capturedByWhite.push(moveResult.captured);
      } else {
        game.capturedByBlack.push(moveResult.captured);
      }
    }

    game.history.push({
      san: moveToRedo.san,
      from: moveToRedo.from,
      to: moveToRedo.to,
      piece: moveToRedo.piece,
      captured: moveToRedo.captured || null,
      promotion: moveToRedo.promotion || null,
      fen: chess.fen(),
    });

    game.fen = chess.fen();
    game.turn = chess.turn();
    game.status = getGameStatus(chess);
    game.winner = game.status === 'checkmate' ? (chess.turn() === 'w' ? 'b' : 'w') : null;

    await game.save();
    res.json(game);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/games/:id/valid-moves - Get valid moves for a piece
const getValidMoves = async (req, res) => {
  try {
    const { square } = req.query;
    const game = await Game.findById(req.params.id);
    if (!game) return res.status(404).json({ error: 'Game not found' });

    const chess = new Chess(game.fen);
    const moves = chess.moves({ square, verbose: true });
    res.json({ moves: moves.map((m) => m.to) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/games/:id/restart - Restart a game
const restartGame = async (req, res) => {
  try {
    const game = await Game.findById(req.params.id);
    if (!game) return res.status(404).json({ error: 'Game not found' });

    const chess = new Chess();
    game.fen = chess.fen();
    game.turn = 'w';
    game.history = [];
    game.undoneHistory = [];
    game.capturedByWhite = [];
    game.capturedByBlack = [];
    game.status = 'active';
    game.winner = null;
    game.whiteTime = 600;
    game.blackTime = 600;

    await game.save();
    res.json(game);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/games - List recent games
const listGames = async (req, res) => {
  try {
    const games = await Game.find({}, { fen: 0, history: 0, undoneHistory: 0 })
      .sort({ updatedAt: -1 })
      .limit(10);
    res.json(games);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/games/:id/ai-move  – compute + apply best Black move
const getAiMove = async (req, res) => {
  try {
    const game = await Game.findById(req.params.id);
    if (!game) return res.status(404).json({ error: 'Game not found' });

    if (game.turn !== 'b') {
      return res.status(400).json({ error: 'It is not Black\'s turn' });
    }
    if (game.status === 'checkmate' || game.status === 'stalemate' || game.status === 'draw') {
      return res.status(400).json({ error: 'Game is already over' });
    }

    const best = getBestMove(game.fen, 3);
    if (!best) return res.status(400).json({ error: 'No legal moves available' });

    const chess = new Chess(game.fen);
    let moveResult;
    try {
      moveResult = chess.move({ from: best.from, to: best.to, promotion: best.promotion || 'q' });
    } catch (e) {
      return res.status(400).json({ error: 'AI produced illegal move' });
    }

    if (!moveResult) return res.status(400).json({ error: 'AI produced illegal move' });

    // Track capture
    if (moveResult.captured) {
      game.capturedByBlack.push(moveResult.captured);
    }

    const moveEntry = {
      san: moveResult.san,
      from: moveResult.from,
      to: moveResult.to,
      piece: moveResult.piece,
      captured: moveResult.captured || null,
      promotion: moveResult.promotion || null,
      fen: chess.fen(),
    };

    game.history.push(moveEntry);
    game.undoneHistory = [];
    game.fen = chess.fen();
    game.turn = chess.turn();
    game.status = getGameStatus(chess);
    game.winner = game.status === 'checkmate' ? (chess.turn() === 'w' ? 'b' : 'w') : null;

    await game.save();
    res.json(game);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createGame,
  getGame,
  makeMove,
  undoMove,
  redoMove,
  getValidMoves,
  restartGame,
  listGames,
  getAiMove,
};
