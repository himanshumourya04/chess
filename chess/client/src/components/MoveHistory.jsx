import React from 'react';
import './MoveHistory.css';

export default function MoveHistory({ history }) {
  const pairs = [];
  for (let i = 0; i < history.length; i += 2) {
    pairs.push({
      num: Math.floor(i / 2) + 1,
      white: history[i]?.san,
      black: history[i + 1]?.san,
    });
  }

  return (
    <div className="move-history">
      <div className="move-history-header">
        <span className="move-history-title">Move History</span>
        <span className="move-history-count">{history.length} move{history.length !== 1 ? 's' : ''}</span>
      </div>
      <div className="move-history-list" id="move-history-list">
        {pairs.length === 0 ? (
          <p className="move-history-empty">No moves yet</p>
        ) : (
          pairs.map((pair) => (
            <div key={pair.num} className="move-row">
              <span className="move-num">{pair.num}.</span>
              <span className={`move-san move-white ${!pair.black ? 'move-latest' : ''}`}>
                {pair.white}
              </span>
              {pair.black && (
                <span className={`move-san move-black ${pair.black ? 'move-latest' : ''}`}>
                  {pair.black}
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
