import './ChessPiece.css';

/* Map piece codes to image filenames in /assets/chess/ */
const PIECE_IMAGES = {
  wk: '/assets/chess/white_king.svg',
  wq: '/assets/chess/white_queen.svg',
  wr: '/assets/chess/white_rook.svg',
  wb: '/assets/chess/white_bishop.svg',
  wn: '/assets/chess/white_knight.svg',
  wp: '/assets/chess/white_pawn.svg',
  bk: '/assets/chess/black_king.svg',
  bq: '/assets/chess/black_queen.svg',
  br: '/assets/chess/black_rook.svg',
  bb: '/assets/chess/black_bishop.svg',
  bn: '/assets/chess/black_knight.svg',
  bp: '/assets/chess/black_pawn.svg',
};

/**
 * Renders a chess piece using a JPG image asset.
 */
export default function ChessPiece({ piece }) {
  if (!piece) return null;
  const src = PIECE_IMAGES[piece];
  if (!src) return null;

  return (
    <img
      className="chess-piece"
      src={src}
      alt={piece}
      aria-label={piece}
      draggable={false}
    />
  );
}
