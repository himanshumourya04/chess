const mongoose = require('mongoose');

const moveSchema = new mongoose.Schema({
  san: { type: String, required: true },     // Standard Algebraic Notation e.g. "e4"
  from: { type: String, required: true },
  to: { type: String, required: true },
  piece: { type: String, required: true },
  captured: { type: String, default: null },
  promotion: { type: String, default: null },
  fen: { type: String, required: true },      // Board state AFTER this move
}, { _id: false });

const gameSchema = new mongoose.Schema(
  {
    fen: {
      type: String,
      default: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    },
    turn: {
      type: String,
      enum: ['w', 'b'],
      default: 'w',
    },
    history: {
      type: [moveSchema],
      default: [],
    },
    undoneHistory: {
      type: [moveSchema],
      default: [],
    },
    capturedByWhite: {
      type: [String],
      default: [],
    },
    capturedByBlack: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['active', 'check', 'checkmate', 'stalemate', 'draw'],
      default: 'active',
    },
    winner: {
      type: String,
      enum: ['w', 'b', null],
      default: null,
    },
    whiteTime: { type: Number, default: 600 },  // seconds
    blackTime: { type: Number, default: 600 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Game', gameSchema);
