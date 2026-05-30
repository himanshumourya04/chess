import React from 'react';
import './CapturedPieces.css';

const PIECE_IMAGES = {
  wK: '/assets/chess/white_king.svg',
  wQ: '/assets/chess/white_queen.svg',
  wR: '/assets/chess/white_rook.svg',
  wB: '/assets/chess/white_bishop.svg',
  wN: '/assets/chess/white_knight.svg',
  wP: '/assets/chess/white_pawn.svg',
  bK: '/assets/chess/black_king.svg',
  bQ: '/assets/chess/black_queen.svg',
  bR: '/assets/chess/black_rook.svg',
  bB: '/assets/chess/black_bishop.svg',
  bN: '/assets/chess/black_knight.svg',
  bP: '/assets/chess/black_pawn.svg',
};

const PIECE_VALUES = { q: 9, r: 5, b: 3, n: 3, p: 1, k: 0 };

export default function CapturedPieces({ capturedByWhite, capturedByBlack }) {
  const whiteScore = capturedByWhite.reduce((s, p) => s + (PIECE_VALUES[p] || 0), 0);
  const blackScore = capturedByBlack.reduce((s, p) => s + (PIECE_VALUES[p] || 0), 0);
  const advantage = whiteScore - blackScore;

  // color = the capturing side ('w' or 'b'); pieces are the opponent's pieces
  const renderPieces = (pieces, color) =>
    [...pieces].sort().map((p, i) => {
      const code = color === 'w'
        ? `b${p.toUpperCase()}`   // white captured a black piece
        : `w${p.toUpperCase()}`;  // black captured a white piece
      const src = PIECE_IMAGES[code];
      return (
        <img
          key={i}
          className="captured-icon"
          src={src}
          alt={code}
          title={`${color === 'w' ? 'White' : 'Black'} captured ${p}`}
          draggable={false}
        />
      );
    });

  return (
    <div className="captured-root">
      <div className="captured-row">
        <img className="captured-side-label" src={PIECE_IMAGES['bP']} alt="black" draggable={false} />
        <div className="captured-pieces">
          {capturedByBlack.length === 0
            ? <span className="captured-empty">—</span>
            : renderPieces(capturedByBlack, 'b')}
        </div>
        {advantage < 0 && <span className="advantage-badge">+{Math.abs(advantage)}</span>}
      </div>
      <div className="captured-row">
        <img className="captured-side-label" src={PIECE_IMAGES['wP']} alt="white" draggable={false} />
        <div className="captured-pieces">
          {capturedByWhite.length === 0
            ? <span className="captured-empty">—</span>
            : renderPieces(capturedByWhite, 'w')}
        </div>
        {advantage > 0 && <span className="advantage-badge">+{advantage}</span>}
      </div>
    </div>
  );
}
