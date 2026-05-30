import React, { useEffect, useRef } from 'react';
import './PlayerTimer.css';

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export default function PlayerTimer({ label, color, timeLeft, isActive, status }) {
  const isLow = timeLeft <= 30;
  const isGameOver = status !== 'active' && status !== 'check';

  return (
    <div className={`player-timer ${isActive ? 'timer-active' : ''} ${isLow && isActive ? 'timer-low' : ''}`}>
      <div className="timer-player-info">
        <span className={`player-chip ${color === 'w' ? 'chip-white' : 'chip-black'}`}>
          {color === 'w' ? '♙' : '♟'}
        </span>
        <span className="timer-label">{label}</span>
        {isActive && !isGameOver && (
          <span className="timer-turn-badge">{color === 'b' ? "AI's Turn" : 'Your Turn'}</span>
        )}
      </div>
      <div className={`timer-display ${isLow && isActive ? 'timer-display-urgent' : ''}`}>
        {formatTime(timeLeft)}
      </div>
    </div>
  );
}
