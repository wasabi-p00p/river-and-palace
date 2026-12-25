export type Color = 'red' | 'black';

export type PieceType =
  | 'general'   // 帥 / 將 (K / k)
  | 'advisor'   // 仕 / 士 (A / a)
  | 'elephant'  // 相 / 象 (B / b or E / e)
  | 'horse'     // 傌 / 馬 (N / n or H / h)
  | 'chariot'   // 俥 / 車 (R / r)
  | 'cannon'    // 炮 / 砲 (C / c)
  | 'soldier';  // 兵 / 卒 (P / p)

export interface Piece {
  type: PieceType;
  color: Color;
}

export interface Square {
  row: number; // 0 (Black back rank) .. 9 (Red back rank)
  col: number; // 0 (leftmost file 'a') .. 8 (rightmost file 'i')
}

export type Board = (Piece | null)[][];

export interface Move {
  from: Square;
  to: Square;
  piece: Piece;
  captured?: Piece | null;
  cannonMount?: Square | null; // The screen piece jumped over during cannon capture
  crossedRiver?: boolean;      // True when a soldier crosses the Chu River on this move
  iccs: string;                // e.g. 'h2e2'
  notation: string;            // Readable English notation e.g. 'C2=5'
  hanziNotation: string;       // Traditional Chinese notation e.g. '炮二平五'
}

export type IllegalMoveReason =
  | 'NO_PIECE'
  | 'WRONG_TURN'
  | 'SAME_SQUARE'
  | 'OWN_PIECE_TARGET'
  | 'PALACE_BOUNDARY'
  | 'FLYING_GENERAL'
  | 'HORSE_LEG_BLOCKED'
  | 'ELEPHANT_EYE_BLOCKED'
  | 'ELEPHANT_RIVER_LIMIT'
  | 'NO_CANNON_SCREEN'
  | 'TOO_MANY_CANNON_SCREENS'
  | 'CANNON_CANNOT_JUMP_EMPTY'
  | 'PATH_BLOCKED'
  | 'SOLDIER_RETREAT'
  | 'SOLDIER_SIDEWAYS_BEFORE_RIVER'
  | 'LEAVES_GENERAL_IN_CHECK'
  | 'INVALID_PATTERN';

export interface IllegalMoveDiagnostic {
  legal: false;
  reason: IllegalMoveReason;
  title: string;
  message: string;
  blockerSquare?: Square;
  relatedSquare?: Square;
}

export interface LegalMoveResult {
  legal: true;
  move: Move;
}

export type MoveValidation = LegalMoveResult | IllegalMoveDiagnostic;

export type GameStatus =
  | 'playing'
  | 'red_wins'
  | 'black_wins'
  | 'draw';

export interface GameState {
  board: Board;
  turn: Color;
  moveHistory: Move[];
  halfMoveClock: number;
  fullMoveNumber: number;
  status: GameStatus;
  inCheck: Color | null;
  statusReason?: string;
}
