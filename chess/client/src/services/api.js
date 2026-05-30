import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

export const createGame = () => API.post('/games');
export const getGame = (id) => API.get(`/games/${id}`);
export const listGames = () => API.get('/games');
export const makeMove = (id, from, to, promotion = null) =>
  API.post(`/games/${id}/move`, { from, to, promotion });
export const getValidMoves = (id, square) =>
  API.get(`/games/${id}/valid-moves`, { params: { square } });
export const undoMove = (id) => API.post(`/games/${id}/undo`);
export const redoMove = (id) => API.post(`/games/${id}/redo`);
export const restartGame = (id) => API.post(`/games/${id}/restart`);
export const getAiMove = (id) => API.post(`/games/${id}/ai-move`);
