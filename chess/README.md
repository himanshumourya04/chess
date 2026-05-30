# ♟ Chess — Offline 2-Player MERN App

A premium, offline 2-player chess game built with the **MERN** stack (MongoDB · Express · React · Node.js).

## Features
- ♟ Full chess rule enforcement (castling, en passant, pawn promotion, check/checkmate/stalemate)
- 🎨 Premium dark glassmorphic UI
- ✅ Click-to-move with valid move highlighting
- 📜 Move history panel with algebraic notation
- ↩ Undo / ↪ Redo moves
- ⏱ Per-player countdown timers (10 min default)
- 📦 Captured pieces with material advantage
- 🔊 Sound effects (move, capture, check) via Web Audio API
- 💾 Persistent game state via MongoDB

---

## Prerequisites
- **Node.js** v18+ 
- **MongoDB** running locally on default port `27017`
  - [Download MongoDB Community](https://www.mongodb.com/try/download/community)

---

## Setup & Run

### 1. Install Dependencies

```bash
# Install backend deps
cd server
npm install

# Install frontend deps
cd ../client
npm install
```

### 2. Start Backend (Terminal 1)

```bash
cd server
npm run dev
# → Server running at http://localhost:5000
```

### 3. Start Frontend (Terminal 2)

```bash
cd client
npm run dev
# → App running at http://localhost:3000
```

Open **http://localhost:3000** in your browser. That's it—play chess!

---

## Project Structure

```
chess/
├── server/                      # Express + MongoDB backend
│   ├── src/
│   │   ├── server.js            # Entry point
│   │   ├── models/
│   │   │   └── Game.js          # Mongoose game schema
│   │   ├── controllers/
│   │   │   └── gameController.js  # Game logic + API handlers
│   │   └── routes/
│   │       └── gameRoutes.js    # Express routes
│   ├── .env                     # Environment config
│   └── package.json
│
└── client/                      # Vite + React frontend
    ├── src/
    │   ├── App.jsx              # Main app + game state
    │   ├── App.css
    │   ├── index.css            # Global design system
    │   ├── main.jsx
    │   ├── services/
    │   │   └── api.js           # Axios API service
    │   └── components/
    │       ├── Chessboard.jsx   # 8x8 board rendering
    │       ├── ChessPiece.jsx   # SVG chess pieces
    │       ├── GameSidebar.jsx  # Timers, controls, history
    │       ├── MoveHistory.jsx  # Algebraic notation panel
    │       ├── CapturedPieces.jsx
    │       ├── PlayerTimer.jsx
    │       └── PromotionModal.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/games` | Create new game |
| GET | `/api/games/:id` | Get game state |
| GET | `/api/games/:id/valid-moves?square=e2` | Get valid moves for square |
| POST | `/api/games/:id/move` | Make a move `{from, to, promotion?}` |
| POST | `/api/games/:id/undo` | Undo last move |
| POST | `/api/games/:id/redo` | Redo undone move |
| POST | `/api/games/:id/restart` | Restart game |
