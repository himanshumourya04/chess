import React from 'react';
import './PromotionModal.css';

const PIECES = ['q', 'r', 'b', 'n'];
const PIECE_LABELS = { q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight' };

const PIECE_IMAGES = {
  wq: '/assets/chess/white_queen.svg',
  wr: '/assets/chess/white_rook.svg',
  wb: '/assets/chess/white_bishop.svg',
  wn: '/assets/chess/white_knight.svg',
  bq: '/assets/chess/black_queen.svg',
  br: '/assets/chess/black_rook.svg',
  bb: '/assets/chess/black_bishop.svg',
  bn: '/assets/chess/black_knight.svg',
};

export default function PromotionModal({ color, onSelect }) {
  return (
    <div className="promotion-overlay" role="dialog" aria-modal="true" aria-label="Pawn Promotion">
      <div className="promotion-modal glass-card">
        <h3 className="promotion-title">Promote Pawn</h3>
        <p className="promotion-sub">Choose a piece</p>
        <div className="promotion-options">
          {PIECES.map((p) => (
            <button
              key={p}
              className="promotion-piece-btn"
              onClick={() => onSelect(p)}
              aria-label={PIECE_LABELS[p]}
            >
              <img
                className="promotion-icon"
                src={PIECE_IMAGES[`${color}${p}`]}
                alt={PIECE_LABELS[p]}
                draggable={false}
              />
              <span className="promotion-label">{PIECE_LABELS[p]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
