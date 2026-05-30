const express = require('express');
const router = express.Router();
const {
  createGame,
  getGame,
  makeMove,
  undoMove,
  redoMove,
  getValidMoves,
  restartGame,
  listGames,
  getAiMove,
} = require('../controllers/gameController');

router.get('/', listGames);
router.post('/', createGame);
router.get('/:id', getGame);
router.get('/:id/valid-moves', getValidMoves);
router.post('/:id/move', makeMove);
router.post('/:id/ai-move', getAiMove);
router.post('/:id/undo', undoMove);
router.post('/:id/redo', redoMove);
router.post('/:id/restart', restartGame);

module.exports = router;
