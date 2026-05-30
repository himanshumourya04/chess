import React from 'react';
import PlayerTimer from './PlayerTimer';
import CapturedPieces from './CapturedPieces';
import MoveHistory from './MoveHistory';
import './GameSidebar.css';

const STATUS_MESSAGES = {
  active: null,
  check: { label: 'Check!', color: 'warning' },
  checkmate: { label: 'Checkmate!', color: 'danger' },
  stalemate: { label: 'Stalemate — Draw', color: 'muted' },
  draw: { label: 'Draw', color: 'muted' },
};

export default function GameSidebar({
  game,
  whiteTime,
  blackTime,
  aiThinking,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onRestart,
  onNewGame,
}) {
  const { turn, status, winner, history, capturedByWhite, capturedByBlack } = game;
  const statusInfo = STATUS_MESSAGES[status];

  const getWinnerText = () => {
    if (status === 'checkmate') return `${winner === 'w' ? 'You win!' : 'AI wins!'}`;
    if (status === 'stalemate' || status === 'draw') return 'Draw!';
    return null;
  };

  return (
    <aside className="game-sidebar">
      {/* AI / Black player (top) */}
      <PlayerTimer
        label={aiThinking ? 'AI Thinking…' : 'AI (Black)'}
        color="b"
        timeLeft={blackTime}
        isActive={turn === 'b' && status === 'active'}
        status={status}
        aiThinking={aiThinking}
      />

      {/* Status Banner */}
      {statusInfo && (
        <div className={`status-banner status-${statusInfo.color}`}>
          <span className="status-icon">
            {status === 'check' && '⚠️'}
            {status === 'checkmate' && '👑'}
            {(status === 'stalemate' || status === 'draw') && '🤝'}
          </span>
          <div className="status-text">
            <span className="status-label">{statusInfo.label}</span>
            {getWinnerText() && <span className="status-winner">{getWinnerText()}</span>}
          </div>
        </div>
      )}

      {/* AI Thinking Indicator */}
      {aiThinking && (
        <div className="ai-thinking-bar">
          <span className="ai-thinking-dots">
            <span /><span /><span />
          </span>
          <span className="ai-thinking-label">Computer is thinking…</span>
        </div>
      )}

      {/* Captured Pieces */}
      <div className="sidebar-section">
        <span className="sidebar-section-title">Captured</span>
        <CapturedPieces
          capturedByWhite={capturedByWhite || []}
          capturedByBlack={capturedByBlack || []}
        />
      </div>

      {/* Move History */}
      <MoveHistory history={history || []} />

      {/* Controls */}
      <div className="game-controls">
        <button
          className="ctrl-btn ctrl-btn-secondary"
          onClick={onUndo}
          disabled={!canUndo || aiThinking}
          title="Undo your last move (also undoes AI response)"
          id="btn-undo"
        >
          ↩ Undo
        </button>
        <button
          className="ctrl-btn ctrl-btn-secondary"
          onClick={onRedo}
          disabled={!canRedo || aiThinking}
          title="Redo move"
          id="btn-redo"
        >
          ↪ Redo
        </button>
        <button
          className="ctrl-btn ctrl-btn-warning"
          onClick={onRestart}
          title="Restart current game"
          id="btn-restart"
        >
          ↺ Restart
        </button>
        <button
          className="ctrl-btn ctrl-btn-primary"
          onClick={onNewGame}
          title="Start a new game"
          id="btn-new-game"
        >
          + New Game
        </button>
      </div>

      {/* White / Player (bottom) */}
      <PlayerTimer
        label="You (White)"
        color="w"
        timeLeft={whiteTime}
        isActive={turn === 'w' && status === 'active' && !aiThinking}
        status={status}
      />
    </aside>
  );
}
