import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Chess } from 'chess.js';
import Chessboard from './components/Chessboard';
import GameSidebar from './components/GameSidebar';
import PromotionModal from './components/PromotionModal';
import * as api from './services/api';
import './App.css';

// Sound effects using Web Audio API (no external files needed)
function playSound(type) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g);
    g.connect(ctx.destination);

    if (type === 'move') {
      o.frequency.setValueAtTime(440, ctx.currentTime);
      o.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.08);
      g.gain.setValueAtTime(0.1, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      o.start(ctx.currentTime);
      o.stop(ctx.currentTime + 0.1);
    } else if (type === 'capture') {
      o.frequency.setValueAtTime(150, ctx.currentTime);
      o.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.15);
      g.gain.setValueAtTime(0.15, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      o.start(ctx.currentTime);
      o.stop(ctx.currentTime + 0.2);
    } else if (type === 'check') {
      o.frequency.setValueAtTime(600, ctx.currentTime);
      o.frequency.setValueAtTime(500, ctx.currentTime + 0.1);
      g.gain.setValueAtTime(0.12, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      o.start(ctx.currentTime);
      o.stop(ctx.currentTime + 0.25);
    }
  } catch (_) {
    // Audio not supported, fail silently
  }
}

// Find the king's square for the given color from a FEN string
function findKingSquare(fen, color) {
  const chess = new Chess(fen);
  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const piece = board[r][f];
      if (piece && piece.type === 'k' && piece.color === color) {
        const files = 'abcdefgh';
        return files[f] + (8 - r);
      }
    }
  }
  return null;
}

export default function App() {
  const [game, setGame] = useState(null);
  const [gameId, setGameId] = useState(() => localStorage.getItem('chessGameId'));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Board interaction state
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [validMoves, setValidMoves] = useState([]);

  // Promotion state
  const [promotionPending, setPromotionPending] = useState(null); // { from, to }

  // AI state
  const [aiThinking, setAiThinking] = useState(false);
  const aiThinkingRef = useRef(false); // prevent double-trigger

  // Timer state
  const [whiteTime, setWhiteTime] = useState(600);
  const [blackTime, setBlackTime] = useState(600);
  const timerRef = useRef(null);

  // Start a brand new game
  const startNewGame = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setSelectedSquare(null);
      setValidMoves([]);
      setAiThinking(false);
      aiThinkingRef.current = false;
      const res = await api.createGame();
      const newGame = res.data;
      setGame(newGame);
      setGameId(newGame._id);
      localStorage.setItem('chessGameId', newGame._id);
      setWhiteTime(newGame.whiteTime || 600);
      setBlackTime(newGame.blackTime || 600);
    } catch (err) {
      setError('Could not connect to server. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load existing game or create a new one on mount
  useEffect(() => {
    const init = async () => {
      if (gameId) {
        try {
          const res = await api.getGame(gameId);
          setGame(res.data);
          setWhiteTime(res.data.whiteTime || 600);
          setBlackTime(res.data.blackTime || 600);
          setLoading(false);
          return;
        } catch (_) {
          // Game not found, create new
        }
      }
      await startNewGame();
    };
    init();
  }, []); // eslint-disable-line

  // ── AI: auto-trigger when it's Black's turn ──────────────────────────────
  useEffect(() => {
    if (!game || !gameId) return;
    if (game.turn !== 'b') return;
    if (game.status === 'checkmate' || game.status === 'stalemate' || game.status === 'draw') return;
    if (aiThinkingRef.current) return; // already running

    aiThinkingRef.current = true;
    setAiThinking(true);

    // Small delay so the player can see their move before AI responds
    const timer = setTimeout(async () => {
      try {
        const res = await api.getAiMove(gameId);
        const updatedGame = res.data;

        const lastMove = updatedGame.history[updatedGame.history.length - 1];
        if (lastMove?.captured) playSound('capture');
        else playSound('move');
        if (updatedGame.status === 'check' || updatedGame.status === 'checkmate') playSound('check');

        setGame(updatedGame);
      } catch (_) {
        // AI failed silently — don't block player
      } finally {
        setAiThinking(false);
        aiThinkingRef.current = false;
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [game?.turn, game?.status, gameId]);

  // Countdown timer
  useEffect(() => {
    if (!game || game.status !== 'active') {
      clearInterval(timerRef.current);
      return;
    }
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      if (game.turn === 'w') {
        setWhiteTime((t) => {
          if (t <= 1) { clearInterval(timerRef.current); return 0; }
          return t - 1;
        });
      } else {
        setBlackTime((t) => {
          if (t <= 1) { clearInterval(timerRef.current); return 0; }
          return t - 1;
        });
      }
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [game?.turn, game?.status]);

  // Handle square click — block while AI is thinking OR when it's Black's turn
  const handleSquareClick = useCallback(async (square) => {
    if (!game || game.status === 'checkmate' || game.status === 'stalemate' || game.status === 'draw') return;
    if (promotionPending) return;
    if (aiThinking) return;          // ← block player clicks while AI thinks
    if (game.turn === 'b') return;   // ← it's AI's turn, player cannot move

    const chess = new Chess(game.fen);

    // If a square is already selected, try to move
    if (selectedSquare) {
      if (validMoves.includes(square)) {
        // Check if this is a pawn promotion move
        const piece = chess.get(selectedSquare);
        const isPromotion =
          piece &&
          piece.type === 'p' &&
          ((piece.color === 'w' && square[1] === '8') ||
            (piece.color === 'b' && square[1] === '1'));

        if (isPromotion) {
          setPromotionPending({ from: selectedSquare, to: square });
          return;
        }

        await executeMove(selectedSquare, square);
        return;
      }

      // If clicked on own piece → select that piece instead
      const clickedPiece = chess.get(square);
      if (clickedPiece && clickedPiece.color === game.turn) {
        setSelectedSquare(square);
        fetchValidMoves(square);
        return;
      }

      // Deselect
      setSelectedSquare(null);
      setValidMoves([]);
      return;
    }

    // No square selected yet — select if it's White's piece
    const piece = chess.get(square);
    if (piece && piece.color === 'w') {
      setSelectedSquare(square);
      fetchValidMoves(square);
    }
  }, [game, selectedSquare, validMoves, promotionPending, aiThinking]);

  const fetchValidMoves = useCallback(async (square) => {
    try {
      const res = await api.getValidMoves(gameId, square);
      setValidMoves(res.data.moves || []);
    } catch (_) {
      setValidMoves([]);
    }
  }, [gameId]);

  const executeMove = useCallback(async (from, to, promotion = null) => {
    try {
      const res = await api.makeMove(gameId, from, to, promotion);
      const updatedGame = res.data;

      // Play appropriate sound
      const lastMove = updatedGame.history[updatedGame.history.length - 1];
      if (lastMove?.captured) playSound('capture');
      else playSound('move');
      if (updatedGame.status === 'check') playSound('check');

      setGame(updatedGame);
      setSelectedSquare(null);
      setValidMoves([]);
      setPromotionPending(null);
    } catch (err) {
      setSelectedSquare(null);
      setValidMoves([]);
      setPromotionPending(null);
    }
  }, [gameId]);

  const handlePromotion = useCallback((piece) => {
    if (promotionPending) {
      executeMove(promotionPending.from, promotionPending.to, piece);
    }
  }, [promotionPending, executeMove]);

  // Undo: undo 2 moves (AI + player) so player stays in control of White
  const handleUndo = useCallback(async () => {
    if (aiThinking) return;
    try {
      // Undo AI's last move first (if it was AI's move)
      if (game && game.turn === 'w' && (game.history?.length || 0) >= 2) {
        await api.undoMove(gameId); // undo AI (black) move
      }
      const res = await api.undoMove(gameId); // undo player (white) move
      setGame(res.data);
      setSelectedSquare(null);
      setValidMoves([]);
      aiThinkingRef.current = false;
      setAiThinking(false);
    } catch (_) {}
  }, [gameId, game, aiThinking]);

  const handleRedo = useCallback(async () => {
    if (aiThinking) return;
    try {
      const res = await api.redoMove(gameId);
      setGame(res.data);
      setSelectedSquare(null);
      setValidMoves([]);
    } catch (_) {}
  }, [gameId, aiThinking]);

  const handleRestart = useCallback(async () => {
    setAiThinking(false);
    aiThinkingRef.current = false;
    try {
      const res = await api.restartGame(gameId);
      setGame(res.data);
      setSelectedSquare(null);
      setValidMoves([]);
      setWhiteTime(600);
      setBlackTime(600);
    } catch (_) {}
  }, [gameId]);

  // Determine king-in-check square for highlighting
  const inCheckSquare =
    game && (game.status === 'check' || game.status === 'checkmate')
      ? findKingSquare(game.fen, game.turn)
      : null;

  const lastMove =
    game?.history?.length > 0 ? game.history[game.history.length - 1] : null;

  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-spinner" />
        <p>Connecting to chess server…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-error">
        <div className="error-card glass-card">
          <span className="error-icon">⚠️</span>
          <h2>Connection Error</h2>
          <p>{error}</p>
          <button className="ctrl-btn ctrl-btn-primary" onClick={startNewGame} id="btn-retry">
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!game) return null;

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-logo">
          <span className="logo-icon">♟</span>
          <span className="logo-text">Chess</span>
        </div>
        <div className="header-subtitle">You vs Computer AI</div>
      </header>

      {/* Main Game Area */}
      <main className="app-main">
        <div className="game-layout">
          <Chessboard
            fen={game.fen}
            selectedSquare={selectedSquare}
            validMoves={validMoves}
            lastMove={lastMove}
            inCheck={inCheckSquare}
            onSquareClick={handleSquareClick}
            locked={aiThinking || game.turn === 'b'}
          />
          <GameSidebar
            game={game}
            whiteTime={whiteTime}
            blackTime={blackTime}
            aiThinking={aiThinking}
            canUndo={(game.history?.length || 0) >= 2}
            canRedo={(game.undoneHistory?.length || 0) > 0}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onRestart={handleRestart}
            onNewGame={startNewGame}
          />
        </div>
      </main>

      {/* Promotion Modal */}
      {promotionPending && (
        <PromotionModal
          color={game.turn}
          onSelect={handlePromotion}
        />
      )}
    </div>
  );
}
