import { BOARD_COLS, BOARD_ROWS, PIECE_INFO } from '../xiangqi/constants';
import {
  applyMove,
  getAllLegalMoves,
  hasCrossedRiver,
  isInCheck,
  oppositeColor,
} from '../xiangqi/engine';
import { Board, Color, GameState, Move, PieceType } from '../xiangqi/types';

export type BotDifficulty = 'apprentice' | 'scout' | 'tactician' | 'master';

export interface BotProfile {
  id: BotDifficulty;
  name: string;
  hanziTitle: string;
  eloLabel: string;
  tagline: string;
  depth: number;
  randomness: number; // Centipawns jitter for lower tiers
  useQuiescence: boolean;
}

export const BOT_PROFILES: Record<BotDifficulty, BotProfile> = {
  apprentice: {
    id: 'apprentice',
    name: 'Lantern Apprentice',
    hanziTitle: '初学童子',
    eloLabel: 'Beginner · ~800',
    tagline: 'Gentle sparring partner who leaves openings for you to practice captures and mates.',
    depth: 1,
    randomness: 95,
    useQuiescence: false,
  },
  scout: {
    id: 'scout',
    name: 'Chu River Scout',
    hanziTitle: '渡河哨兵',
    eloLabel: 'Casual · ~1200',
    tagline: 'Actively develops horses and cannons, punishing hanging pieces across the river.',
    depth: 2,
    randomness: 32,
    useQuiescence: true,
  },
  tactician: {
    id: 'tactician',
    name: 'Palace Tactician',
    hanziTitle: '宫廷策士',
    eloLabel: 'Intermediate · ~1550',
    tagline: 'Spots forks, cannon mounts, and 2-move checkmate threats with disciplined defense.',
    depth: 3,
    randomness: 8,
    useQuiescence: true,
  },
  master: {
    id: 'master',
    name: 'Ink Scroll Master',
    hanziTitle: '墨卷国手',
    eloLabel: 'Advanced · ~1850',
    tagline: 'Calculates sharp tactical lines, chariot files, and palace sacrifices relentlessly.',
    depth: 4,
    randomness: 0,
    useQuiescence: true,
  },
};

// Piece-square tables from Red's perspective (row 0 = Black back rank, row 9 = Red back rank)
const PST_SOLDIER: number[][] = [
  [0, 3, 6, 9, 12, 9, 6, 3, 0],
  [18, 36, 56, 80, 96, 80, 56, 36, 18],
  [14, 26, 42, 60, 80, 60, 42, 26, 14],
  [10, 20, 30, 42, 50, 42, 30, 20, 10],
  [6, 12, 18, 22, 26, 22, 18, 12, 6],
  [2, 0, 8, 0, 8, 0, 8, 0, 2],
  [0, 0, -2, 0, 4, 0, -2, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
];

const PST_HORSE: number[][] = [
  [4, 8, 16, 12, 4, 12, 16, 8, 4],
  [4, 10, 28, 16, 8, 16, 28, 10, 4],
  [12, 14, 16, 22, 20, 22, 16, 14, 12],
  [8, 24, 18, 24, 22, 24, 18, 24, 8],
  [6, 16, 14, 18, 16, 18, 14, 16, 6],
  [4, 12, 16, 14, 12, 14, 16, 12, 4],
  [2, 6, 8, 6, 10, 6, 8, 6, 2],
  [4, 2, 12, 8, 4, 8, 12, 2, 4],
  [0, 2, 4, 4, -2, 4, 4, 2, 0],
  [0, -4, 0, 0, 0, 0, 0, -4, 0],
];

const PST_CHARIOT: number[][] = [
  [14, 14, 12, 18, 16, 18, 12, 14, 14],
  [16, 20, 18, 24, 26, 24, 18, 20, 16],
  [12, 12, 12, 18, 18, 18, 12, 12, 12],
  [12, 18, 16, 22, 22, 22, 16, 18, 12],
  [12, 14, 12, 18, 18, 18, 12, 14, 12],
  [12, 16, 14, 20, 20, 20, 14, 16, 12],
  [6, 10, 8, 14, 14, 14, 8, 10, 6],
  [4, 8, 6, 14, 12, 14, 6, 8, 4],
  [8, 4, 8, 16, 8, 16, 8, 4, 8],
  [-2, 10, 6, 14, 12, 14, 6, 10, -2],
];

const PST_CANNON: number[][] = [
  [6, 4, 0, -10, -12, -10, 0, 4, 6],
  [2, 2, 0, -4, -14, -4, 0, 2, 2],
  [2, 2, 0, -10, -8, -10, 0, 2, 2],
  [0, 0, -2, 4, 12, 4, -2, 0, 0],
  [0, 0, 0, 2, 8, 2, 0, 0, 0],
  [-2, 0, 4, 2, 6, 2, 4, 0, -2],
  [0, 0, 0, 2, 4, 2, 0, 0, 0],
  [4, 0, 8, 6, 14, 6, 8, 0, 4],
  [0, 2, 4, 6, 6, 6, 4, 2, 0],
  [0, 0, 2, 6, 6, 6, 2, 0, 0],
];

const PST_ADVISOR: number[][] = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 2, 0, 2, 0, 0, 0],
  [0, 0, 0, 0, 8, 0, 0, 0, 0],
  [0, 0, 0, 4, 0, 4, 0, 0, 0],
];

const PST_ELEPHANT: number[][] = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 4, 0, 0, 0, 4, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 10, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 4, 0, 0, 0, 4, 0, 0],
];

const PST_GENERAL: number[][] = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, -4, -6, -4, 0, 0, 0],
  [0, 0, 0, 0, 2, 0, 0, 0, 0],
  [0, 0, 0, 6, 12, 6, 0, 0, 0],
];

const PST_MAP: Record<PieceType, number[][]> = {
  soldier: PST_SOLDIER,
  horse: PST_HORSE,
  chariot: PST_CHARIOT,
  cannon: PST_CANNON,
  advisor: PST_ADVISOR,
  elephant: PST_ELEPHANT,
  general: PST_GENERAL,
};

export function evaluateBoard(board: Board, perspective: Color): number {
  let score = 0;

  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const piece = board[r][c];
      if (!piece) continue;

      const baseValue = PIECE_INFO[piece.type].value;
      const pstRow = piece.color === 'red' ? r : BOARD_ROWS - 1 - r;
      let positional = PST_MAP[piece.type][pstRow][c];

      // Bonus for crossed-river soldier
      if (piece.type === 'soldier' && hasCrossedRiver(r, piece.color)) {
        positional += 65;
      }

      const total = baseValue + positional;
      score += piece.color === perspective ? total : -total;
    }
  }

  return score;
}

function scoreMoveForOrdering(move: Move): number {
  let score = 0;
  if (move.captured) {
    // MVV-LVA (Most Valuable Victim - Least Valuable Attacker)
    score += PIECE_INFO[move.captured.type].value * 10 - PIECE_INFO[move.piece.type].value;
  }
  if (move.crossedRiver) score += 80;
  if (move.cannonMount) score += 60;
  // Favor central file moves early
  if (move.to.col === 4) score += 25;
  return score;
}

function quiescence(
  state: GameState,
  alpha: number,
  beta: number,
  qDepth: number,
  startTime: number,
  timeLimitMs: number
): number {
  const standPat = evaluateBoard(state.board, state.turn);
  if (standPat >= beta) return beta;
  if (standPat > alpha) alpha = standPat;
  if (qDepth <= 0 || Date.now() - startTime > timeLimitMs) return alpha;

  const captures = getAllLegalMoves(state, state.turn)
    .filter((m) => m.captured !== null && m.captured !== undefined)
    .sort((a, b) => scoreMoveForOrdering(b) - scoreMoveForOrdering(a));

  for (const move of captures) {
    const res = applyMove(state, move.from, move.to);
    if ('legal' in res) continue;
    const score = -quiescence(res.state, -beta, -alpha, qDepth - 1, startTime, timeLimitMs);
    if (score >= beta) return beta;
    if (score > alpha) alpha = score;
  }

  return alpha;
}

function negamax(
  state: GameState,
  depth: number,
  alpha: number,
  beta: number,
  useQuiescence: boolean,
  startTime: number,
  timeLimitMs: number
): number {
  if (state.status === 'red_wins') {
    return state.turn === 'red' ? 90000 + depth * 100 : -90000 - depth * 100;
  }
  if (state.status === 'black_wins') {
    return state.turn === 'black' ? 90000 + depth * 100 : -90000 - depth * 100;
  }
  if (state.status === 'draw') return 0;

  if (depth === 0 || Date.now() - startTime > timeLimitMs) {
    return useQuiescence
      ? quiescence(state, alpha, beta, 2, startTime, timeLimitMs)
      : evaluateBoard(state.board, state.turn);
  }

  const moves = getAllLegalMoves(state, state.turn).sort(
    (a, b) => scoreMoveForOrdering(b) - scoreMoveForOrdering(a)
  );

  if (moves.length === 0) {
    return -90000 - depth * 100;
  }

  let best = -Infinity;
  for (const move of moves) {
    const res = applyMove(state, move.from, move.to);
    if ('legal' in res) continue;

    // Extend search slightly on check at shallow remaining depth
    const checkBonus =
      depth === 1 && isInCheck(res.state.board, oppositeColor(state.turn)) ? 1 : 0;

    const score = -negamax(
      res.state,
      depth - 1 + checkBonus,
      -beta,
      -alpha,
      useQuiescence,
      startTime,
      timeLimitMs
    );

    if (score > best) best = score;
    if (score > alpha) alpha = score;
    if (alpha >= beta) break;
  }

  return best;
}

export interface SearchResult {
  bestMove: Move | null;
  score: number;
  depthReached: number;
  nodesInfo?: string;
}

/**
 * Computes the best Xiangqi move for the current side to move.
 * Runs synchronously inside a Web Worker (or directly in tests).
 */
export function findBestMove(
  state: GameState,
  difficulty: BotDifficulty = 'tactician',
  timeLimitMs = 1400
): SearchResult {
  const profile = BOT_PROFILES[difficulty];
  const moves = getAllLegalMoves(state, state.turn).sort(
    (a, b) => scoreMoveForOrdering(b) - scoreMoveForOrdering(a)
  );

  if (moves.length === 0) {
    return { bestMove: null, score: -90000, depthReached: 0 };
  }
  if (moves.length === 1) {
    return { bestMove: moves[0], score: 0, depthReached: 1 };
  }

  const startTime = Date.now();
  let bestMove: Move = moves[0];
  let bestScore = -Infinity;

  // Evaluate each root move
  const scoredMoves: Array<{ move: Move; score: number }> = [];
  for (const move of moves) {
    const res = applyMove(state, move.from, move.to);
    if ('legal' in res) continue;

    // Immediate winning checkmate? Take it immediately!
    if (
      (state.turn === 'red' && res.state.status === 'red_wins') ||
      (state.turn === 'black' && res.state.status === 'black_wins')
    ) {
      return { bestMove: move, score: 99000, depthReached: profile.depth };
    }

    const score = -negamax(
      res.state,
      Math.max(0, profile.depth - 1),
      -100000,
      100000,
      profile.useQuiescence,
      startTime,
      timeLimitMs
    );

    const jitter =
      profile.randomness > 0
        ? (Math.random() - 0.5) * 2 * profile.randomness
        : 0;

    const adjusted = score + jitter;
    scoredMoves.push({ move, score: adjusted });

    if (adjusted > bestScore) {
      bestScore = adjusted;
      bestMove = move;
    }

    if (Date.now() - startTime > timeLimitMs) break;
  }

  return {
    bestMove,
    score: Math.round(bestScore),
    depthReached: profile.depth,
  };
}
