import React from 'react';
import ChessPiece from './ChessPiece';
import './Chessboard.css';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = [8, 7, 6, 5, 4, 3, 2, 1];

// Convert FEN board string to an 8x8 array of piece codes (e.g. 'wK', 'bP', null)
function fenToBoard(fen) {
  const fenBoard = fen.split(' ')[0];
  const rows = fenBoard.split('/');
  const board = [];
  for (const row of rows) {
    const rank = [];
    for (const ch of row) {
      if (/\d/.test(ch)) {
        for (let i = 0; i < parseInt(ch); i++) rank.push(null);
      } else {
        const color = ch === ch.toUpperCase() ? 'w' : 'b';
        rank.push(color + ch.toLowerCase());
      }
    }
    board.push(rank);
  }
  return board; // board[0] = rank 8, board[7] = rank 1
}

export default function Chessboard({
  fen,
  selectedSquare,
  validMoves,
  lastMove,
  inCheck,          // square of the king in check (e.g. 'e1')
  onSquareClick,
  locked,           // true while AI is thinking — dims board + no-cursor
}) {
  const board = fenToBoard(fen);

  const getSquareName = (rankIdx, fileIdx) => FILES[fileIdx] + RANKS[rankIdx];

  return (
    <div className={`chessboard-wrapper${locked ? ' locked' : ''}`}>
      {/* File labels top */}
      <div className="board-labels board-labels-files board-labels-top">
        {FILES.map((f) => <span key={f}>{f}</span>)}
      </div>

      <div className="chessboard-row-wrapper">
        {/* Rank labels left */}
        <div className="board-labels board-labels-ranks">
          {RANKS.map((r) => <span key={r}>{r}</span>)}
        </div>

        {/* Board grid */}
        <div className="chessboard" role="grid" aria-label="Chess board">
          {RANKS.map((rank, rankIdx) =>
            FILES.map((file, fileIdx) => {
              const squareName = getSquareName(rankIdx, fileIdx);
              const piece = board[rankIdx][fileIdx];
              const isLight = (rankIdx + fileIdx) % 2 === 0;
              const isSelected = selectedSquare === squareName;
              const isValidMove = validMoves.includes(squareName);
              const isLastMoveFrom = lastMove?.from === squareName;
              const isLastMoveTo = lastMove?.to === squareName;
              const isInCheck = inCheck === squareName;

              const classNames = [
                'square',
                isLight ? 'square-light' : 'square-dark',
                isSelected ? 'square-selected' : '',
                isValidMove ? 'square-valid' : '',
                isLastMoveFrom || isLastMoveTo ? 'square-last-move' : '',
                isInCheck ? 'square-check' : '',
              ].filter(Boolean).join(' ');

              return (
                <div
                  key={squareName}
                  id={`sq-${squareName}`}
                  className={classNames}
                  role="gridcell"
                  aria-label={`${squareName}${piece ? ` ${piece}` : ''}`}
                  onClick={() => onSquareClick(squareName)}
                >
                  {isValidMove && !piece && (
                    <span className="valid-dot" aria-hidden="true" />
                  )}
                  {isValidMove && piece && (
                    <span className="valid-capture-ring" aria-hidden="true" />
                  )}
                  {piece && <ChessPiece piece={piece} />}
                </div>
              );
            })
          )}
        </div>

        {/* Rank labels right */}
        <div className="board-labels board-labels-ranks board-labels-ranks-right">
          {RANKS.map((r) => <span key={r}>{r}</span>)}
        </div>
      </div>

      {/* File labels bottom */}
      <div className="board-labels board-labels-files board-labels-bottom">
        {FILES.map((f) => <span key={f}>{f}</span>)}
      </div>
    </div>
  );
}
