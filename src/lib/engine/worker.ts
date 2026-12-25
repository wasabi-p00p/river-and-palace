import { parseFen } from '../xiangqi/engine';
import { BotDifficulty, findBestMove } from './ai';

export interface WorkerRequest {
  id: number;
  fen: string;
  difficulty: BotDifficulty;
  timeLimitMs?: number;
}

export interface WorkerResponse {
  id: number;
  bestMoveIccs: string | null;
  score: number;
  depthReached: number;
}

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const { id, fen, difficulty, timeLimitMs } = event.data;
  try {
    const state = parseFen(fen);
    const result = findBestMove(state, difficulty, timeLimitMs ?? 1200);
    const response: WorkerResponse = {
      id,
      bestMoveIccs: result.bestMove ? result.bestMove.iccs : null,
      score: result.score,
      depthReached: result.depthReached,
    };
    self.postMessage(response);
  } catch {
    const response: WorkerResponse = {
      id,
      bestMoveIccs: null,
      score: 0,
      depthReached: 0,
    };
    self.postMessage(response);
  }
};
