import {
  ARABIC_FILES_BLACK,
  BOARD_COLS,
  BOARD_ROWS,
  CHINESE_NUMERALS_RED,
  ICCS_FILES,
  INITIAL_FEN,
  PIECE_INFO,
} from './constants';
import {
  Board,
  Color,
  GameState,
  GameStatus,
  IllegalMoveDiagnostic,
  Move,
  MoveValidation,
  Piece,
  PieceType,
  Square,
} from './types';

export function oppositeColor(color: Color): Color {
  return color === 'red' ? 'black' : 'red';
}

export function isOnBoard(row: number, col: number): boolean {
  return row >= 0 && row < BOARD_ROWS && col >= 0 && col < BOARD_COLS;
}

export function isInPalace(row: number, col: number, color: Color): boolean {
  if (col < 3 || col > 5) return false;
  return color === 'red' ? row >= 7 && row <= 9 : row >= 0 && row <= 2;
}

export function hasCrossedRiver(row: number, color: Color): boolean {
  return color === 'red' ? row <= 4 : row >= 5;
}

export function squaresEqual(a: Square | null | undefined, b: Square | null | undefined): boolean {
  if (!a || !b) return false;
  return a.row === b.row && a.col === b.col;
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_ROWS }, () => Array<Piece | null>(BOARD_COLS).fill(null));
}

export function squareToIccs(sq: Square): string {
  // ICCS ranks: row 9 (Red bottom) -> '0', row 0 (Black top) -> '9'
  const file = ICCS_FILES[sq.col];
  const rank = String(9 - sq.row);
  return `${file}${rank}`;
}

export function iccsToSquare(code: string): Square | null {
  if (code.length !== 2) return null;
  const col = ICCS_FILES.indexOf(code[0].toLowerCase());
  const rank = Number(code[1]);
  if (col < 0 || Number.isNaN(rank) || rank < 0 || rank > 9) return null;
  return { row: 9 - rank, col };
}

export function parseIccsMove(iccs: string): { from: Square; to: Square } | null {
  if (iccs.length !== 4) return null;
  const from = iccsToSquare(iccs.slice(0, 2));
  const to = iccsToSquare(iccs.slice(2, 4));
  if (!from || !to) return null;
  return { from, to };
}

const FEN_TO_PIECE: Record<string, Piece> = {
  K: { type: 'general', color: 'red' },
  A: { type: 'advisor', color: 'red' },
  B: { type: 'elephant', color: 'red' },
  E: { type: 'elephant', color: 'red' },
  N: { type: 'horse', color: 'red' },
  H: { type: 'horse', color: 'red' },
  R: { type: 'chariot', color: 'red' },
  C: { type: 'cannon', color: 'red' },
  P: { type: 'soldier', color: 'red' },
  k: { type: 'general', color: 'black' },
  a: { type: 'advisor', color: 'black' },
  b: { type: 'elephant', color: 'black' },
  e: { type: 'elephant', color: 'black' },
  n: { type: 'horse', color: 'black' },
  h: { type: 'horse', color: 'black' },
  r: { type: 'chariot', color: 'black' },
  c: { type: 'cannon', color: 'black' },
  p: { type: 'soldier', color: 'black' },
};

export function parseFen(fen: string = INITIAL_FEN): GameState {
  const parts = fen.trim().split(/\s+/);
  const placement = parts[0];
  const turnToken = (parts[1] ?? 'w').toLowerCase();
  const halfMoveClock = Number(parts[4] ?? 0) || 0;
  const fullMoveNumber = Number(parts[5] ?? 1) || 1;

  const board = createEmptyBoard();
  const rows = placement.split('/');
  if (rows.length !== BOARD_ROWS) {
    throw new Error(`Invalid Xiangqi FEN: expected 10 ranks, got ${rows.length}`);
  }

  for (let r = 0; r < BOARD_ROWS; r++) {
    let c = 0;
    for (const ch of rows[r]) {
      if (ch >= '1' && ch <= '9') {
        c += Number(ch);
      } else {
        const piece = FEN_TO_PIECE[ch];
        if (!piece) {
          throw new Error(`Unknown piece character '${ch}' in Xiangqi FEN`);
        }
        if (c >= BOARD_COLS) {
          throw new Error(`Rank ${r} overflow in Xiangqi FEN`);
        }
        board[r][c] = { ...piece };
        c += 1;
      }
    }
    if (c !== BOARD_COLS) {
      throw new Error(`Invalid rank ${r} width (${c}) in Xiangqi FEN`);
    }
  }

  const turn: Color = turnToken === 'b' ? 'black' : 'red';
  const state: GameState = {
    board,
    turn,
    moveHistory: [],
    halfMoveClock,
    fullMoveNumber,
    status: 'playing',
    inCheck: null,
  };

  return evaluateGameStatus(state);
}

export function boardToFen(
  board: Board,
  turn: Color,
  halfMoveClock = 0,
  fullMoveNumber = 1
): string {
  const rankStrings: string[] = [];
  for (let r = 0; r < BOARD_ROWS; r++) {
    let empty = 0;
    let rank = '';
    for (let c = 0; c < BOARD_COLS; c++) {
      const piece = board[r][c];
      if (!piece) {
        empty += 1;
      } else {
        if (empty > 0) {
          rank += String(empty);
          empty = 0;
        }
        rank += PIECE_INFO[piece.type].fenChar[piece.color];
      }
    }
    if (empty > 0) rank += String(empty);
    rankStrings.push(rank);
  }
  const side = turn === 'red' ? 'w' : 'b';
  return `${rankStrings.join('/')} ${side} - - ${halfMoveClock} ${fullMoveNumber}`;
}

export function findGeneral(board: Board, color: Color): Square | null {
  const rStart = color === 'red' ? 7 : 0;
  const rEnd = color === 'red' ? 9 : 2;
  for (let r = rStart; r <= rEnd; r++) {
    for (let c = 3; c <= 5; c++) {
      const p = board[r][c];
      if (p && p.type === 'general' && p.color === color) {
        return { row: r, col: c };
      }
    }
  }
  // Fallback full-board scan for custom Story mini-games
  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const p = board[r][c];
      if (p && p.type === 'general' && p.color === color) {
        return { row: r, col: c };
      }
    }
  }
  return null;
}

export function getGeneralsFacing(board: Board): { red: Square; black: Square } | null {
  const redGen = findGeneral(board, 'red');
  const blackGen = findGeneral(board, 'black');
  if (!redGen || !blackGen || redGen.col !== blackGen.col) return null;

  const minR = Math.min(redGen.row, blackGen.row);
  const maxR = Math.max(redGen.row, blackGen.row);
  for (let r = minR + 1; r < maxR; r++) {
    if (board[r][redGen.col]) return null;
  }
  return { red: redGen, black: blackGen };
}

function countBetweenOrthogonal(board: Board, from: Square, to: Square): { count: number; firstBlocker?: Square } {
  let count = 0;
  let firstBlocker: Square | undefined;
  if (from.row === to.row) {
    const step = to.col > from.col ? 1 : -1;
    for (let c = from.col + step; c !== to.col; c += step) {
      if (board[from.row][c]) {
        if (!firstBlocker) firstBlocker = { row: from.row, col: c };
        count += 1;
      }
    }
  } else if (from.col === to.col) {
    const step = to.row > from.row ? 1 : -1;
    for (let r = from.row + step; r !== to.row; r += step) {
      if (board[r][from.col]) {
        if (!firstBlocker) firstBlocker = { row: r, col: from.col };
        count += 1;
      }
    }
  }
  return { count, firstBlocker };
}

export function canAttackSquare(board: Board, from: Square, to: Square): boolean {
  const piece = board[from.row][from.col];
  if (!piece) return false;
  if (from.row === to.row && from.col === to.col) return false;

  const dr = to.row - from.row;
  const dc = to.col - from.col;
  const adr = Math.abs(dr);
  const adc = Math.abs(dc);
  const target = board[to.row][to.col];

  switch (piece.type) {
    case 'general': {
      // Flying general attack check
      if (
        target &&
        target.type === 'general' &&
        target.color !== piece.color &&
        from.col === to.col
      ) {
        return countBetweenOrthogonal(board, from, to).count === 0;
      }
      return isInPalace(to.row, to.col, piece.color) && adr + adc === 1;
    }
    case 'advisor': {
      return isInPalace(to.row, to.col, piece.color) && adr === 1 && adc === 1;
    }
    case 'elephant': {
      if (adr !== 2 || adc !== 2) return false;
      if (hasCrossedRiver(to.row, piece.color)) return false;
      const midR = from.row + dr / 2;
      const midC = from.col + dc / 2;
      return !board[midR][midC];
    }
    case 'horse': {
      if (!((adr === 2 && adc === 1) || (adr === 1 && adc === 2))) return false;
      const legR = adr === 2 ? from.row + Math.sign(dr) : from.row;
      const legC = adc === 2 ? from.col + Math.sign(dc) : from.col;
      return !board[legR][legC];
    }
    case 'chariot': {
      if (from.row !== to.row && from.col !== to.col) return false;
      return countBetweenOrthogonal(board, from, to).count === 0;
    }
    case 'cannon': {
      if (from.row !== to.row && from.col !== to.col) return false;
      const { count } = countBetweenOrthogonal(board, from, to);
      return target ? count === 1 : count === 0;
    }
    case 'soldier': {
      const forward = piece.color === 'red' ? -1 : 1;
      if (dr === forward && dc === 0) return true;
      if (hasCrossedRiver(from.row, piece.color) && dr === 0 && adc === 1) return true;
      return false;
    }
  }
}

export function isInCheck(board: Board, color: Color): boolean {
  const gen = findGeneral(board, color);
  if (!gen) return false;

  // Flying general counts as immediate illegality/attack
  if (getGeneralsFacing(board)) return true;

  const enemy = oppositeColor(color);
  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const p = board[r][c];
      if (p && p.color === enemy) {
        if (canAttackSquare(board, { row: r, col: c }, gen)) {
          return true;
        }
      }
    }
  }
  return false;
}

export function formatMoveNotation(
  piece: Piece,
  from: Square,
  to: Square
): { notation: string; hanziNotation: string } {
  const info = PIECE_INFO[piece.type];
  const isRed = piece.color === 'red';
  const fromFileNum = isRed ? 9 - from.col : from.col + 1;
  const toFileNum = isRed ? 9 - to.col : to.col + 1;
  const fromFileHanzi = isRed ? CHINESE_NUMERALS_RED[from.col] : ARABIC_FILES_BLACK[from.col];
  const toFileHanzi = isRed ? CHINESE_NUMERALS_RED[to.col] : ARABIC_FILES_BLACK[to.col];

  const isHorizontal = from.row === to.row;
  const isAdvancing = isRed ? to.row < from.row : to.row > from.row;
  const isLinear =
    piece.type === 'general' ||
    piece.type === 'chariot' ||
    piece.type === 'cannon' ||
    piece.type === 'soldier';

  const rowDist = Math.abs(to.row - from.row);
  const hanziDistRed = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'][rowDist] ?? String(rowDist);

  if (isHorizontal) {
    return {
      notation: `${info.shortCode}${fromFileNum}=${toFileNum}`,
      hanziNotation: `${info.hanzi[piece.color]}${fromFileHanzi}平${toFileHanzi}`,
    };
  }

  const dirSymbol = isAdvancing ? '+' : '-';
  const dirHanzi = isAdvancing ? '进' : '退';
  const destMetric = isLinear ? String(rowDist) : String(toFileNum);
  const destHanzi = isLinear
    ? isRed
      ? hanziDistRed
      : String(rowDist)
    : toFileHanzi;

  return {
    notation: `${info.shortCode}${fromFileNum}${dirSymbol}${destMetric}`,
    hanziNotation: `${info.hanzi[piece.color]}${fromFileHanzi}${dirHanzi}${destHanzi}`,
  };
}

export function validateMove(
  state: GameState,
  from: Square,
  to: Square,
  options?: { ignoreTurn?: boolean; allowMissingGenerals?: boolean }
): MoveValidation {
  const { board, turn } = state;

  if (!isOnBoard(from.row, from.col) || !isOnBoard(to.row, to.col)) {
    return {
      legal: false,
      reason: 'INVALID_PATTERN',
      title: 'Off the Board',
      message: 'Pieces must remain on the 9×10 intersections.',
    };
  }

  const piece = board[from.row][from.col];
  if (!piece) {
    return {
      legal: false,
      reason: 'NO_PIECE',
      title: 'Empty Intersection',
      message: 'Select one of your pieces to move.',
    };
  }

  if (!options?.ignoreTurn && piece.color !== turn) {
    return {
      legal: false,
      reason: 'WRONG_TURN',
      title: `It is ${turn === 'red' ? 'Red' : 'Black'}'s Turn`,
      message: `Move a ${turn === 'red' ? 'Red' : 'Black'} piece on this turn.`,
    };
  }

  if (from.row === to.row && from.col === to.col) {
    return {
      legal: false,
      reason: 'SAME_SQUARE',
      title: 'Same Point',
      message: 'Choose a new intersection for this piece.',
    };
  }

  const target = board[to.row][to.col];
  if (target && target.color === piece.color) {
    return {
      legal: false,
      reason: 'OWN_PIECE_TARGET',
      title: 'Allied Piece',
      message: 'You cannot capture your own piece.',
    };
  }

  const dr = to.row - from.row;
  const dc = to.col - from.col;
  const adr = Math.abs(dr);
  const adc = Math.abs(dc);
  let cannonMount: Square | null = null;

  switch (piece.type) {
    case 'general': {
      // Allow capturing opposing general directly only if facing (standard check) — otherwise palace rules
      if (adr + adc !== 1) {
        return {
          legal: false,
          reason: 'INVALID_PATTERN',
          title: 'One Step at a Time',
          message: 'The General moves exactly 1 step orthogonally (up, down, left, or right).',
        };
      }
      if (!isInPalace(to.row, to.col, piece.color)) {
        return {
          legal: false,
          reason: 'PALACE_BOUNDARY',
          title: 'Palace Walls',
          message: 'The Sovereign General never leaves the Nine-Point Palace.',
        };
      }
      break;
    }

    case 'advisor': {
      if (adr !== 1 || adc !== 1) {
        return {
          legal: false,
          reason: 'INVALID_PATTERN',
          title: 'Diagonal Guard',
          message: 'Advisors move 1 step diagonally along the palace corridors.',
        };
      }
      if (!isInPalace(to.row, to.col, piece.color)) {
        return {
          legal: false,
          reason: 'PALACE_BOUNDARY',
          title: 'Palace Walls',
          message: 'Royal Advisors must stay inside the Nine-Point Palace.',
        };
      }
      break;
    }

    case 'elephant': {
      if (adr !== 2 || adc !== 2) {
        return {
          legal: false,
          reason: 'INVALID_PATTERN',
          title: 'Two-Step Diagonal',
          message: 'Elephants stride exactly 2 intersections diagonally (a 2×2 "field").',
        };
      }
      if (hasCrossedRiver(to.row, piece.color)) {
        return {
          legal: false,
          reason: 'ELEPHANT_RIVER_LIMIT',
          title: 'Too Heavy for the River',
          message: 'Homeland Elephants cannot cross the Chu River into enemy territory.',
        };
      }
      const midR = from.row + dr / 2;
      const midC = from.col + dc / 2;
      if (board[midR][midC]) {
        return {
          legal: false,
          reason: 'ELEPHANT_EYE_BLOCKED',
          title: 'Elephant Eye Blocked (塞象眼)',
          message: 'A piece stands at the diagonal midpoint, blocking the Elephant’s stride.',
          blockerSquare: { row: midR, col: midC },
        };
      }
      break;
    }

    case 'horse': {
      if (!((adr === 2 && adc === 1) || (adr === 1 && adc === 2))) {
        return {
          legal: false,
          reason: 'INVALID_PATTERN',
          title: 'Step Then Leap',
          message: 'The Horse steps 1 intersection straight, then 1 step diagonally outward.',
        };
      }
      const legR = adr === 2 ? from.row + Math.sign(dr) : from.row;
      const legC = adc === 2 ? from.col + Math.sign(dc) : from.col;
      if (board[legR][legC]) {
        return {
          legal: false,
          reason: 'HORSE_LEG_BLOCKED',
          title: 'Horse Leg Hobbled (绊马腿)',
          message: 'The piece beside the Horse blocks its first orthogonal step—unlike Western Chess, the Horse cannot leap over an adjacent blocker!',
          blockerSquare: { row: legR, col: legC },
        };
      }
      break;
    }

    case 'chariot': {
      if (from.row !== to.row && from.col !== to.col) {
        return {
          legal: false,
          reason: 'INVALID_PATTERN',
          title: 'Straight Roads Only',
          message: 'The Iron Chariot moves in straight horizontal or vertical lines.',
        };
      }
      const { count, firstBlocker } = countBetweenOrthogonal(board, from, to);
      if (count > 0) {
        return {
          legal: false,
          reason: 'PATH_BLOCKED',
          title: 'Road Obstructed',
          message: 'The Chariot cannot leap over pieces blocking its path.',
          blockerSquare: firstBlocker,
        };
      }
      break;
    }

    case 'cannon': {
      if (from.row !== to.row && from.col !== to.col) {
        return {
          legal: false,
          reason: 'INVALID_PATTERN',
          title: 'Straight Fire Lines',
          message: 'The Cannon moves and fires along straight ranks and files.',
        };
      }
      const { count, firstBlocker } = countBetweenOrthogonal(board, from, to);
      if (target) {
        if (count === 0) {
          return {
            legal: false,
            reason: 'NO_CANNON_SCREEN',
            title: 'Needs a Cannon Mount (炮架)',
            message: 'To capture, the Cannon must leap over exactly ONE piece in between!',
          };
        }
        if (count > 1) {
          return {
            legal: false,
            reason: 'TOO_MANY_CANNON_SCREENS',
            title: 'Too Many Pieces Between',
            message: 'The Cannon can only jump over a single piece to capture—there are multiple pieces in the way.',
            blockerSquare: firstBlocker,
          };
        }
        cannonMount = firstBlocker ?? null;
      } else if (count > 0) {
        return {
          legal: false,
          reason: 'CANNON_CANNOT_JUMP_EMPTY',
          title: 'Rolling Without Firing',
          message: 'When moving to an empty intersection, the Cannon slides without jumping over any pieces.',
          blockerSquare: firstBlocker,
        };
      }
      break;
    }

    case 'soldier': {
      const forward = piece.color === 'red' ? -1 : 1;
      const crossed = hasCrossedRiver(from.row, piece.color);

      if (dr === -forward && dc === 0) {
        return {
          legal: false,
          reason: 'SOLDIER_RETREAT',
          title: 'No Retreat!',
          message: 'River Soldiers march forward with courage and never move backward.',
        };
      }
      if (dr === 0 && adc === 1 && !crossed) {
        return {
          legal: false,
          reason: 'SOLDIER_SIDEWAYS_BEFORE_RIVER',
          title: 'Cross the Chu River First',
          message: 'Soldiers only unlock sideways movement after crossing the Chu River!',
        };
      }
      const validForward = dr === forward && dc === 0;
      const validSideways = crossed && dr === 0 && adc === 1;
      if (!validForward && !validSideways) {
        return {
          legal: false,
          reason: 'INVALID_PATTERN',
          title: 'One Step Forward',
          message: crossed
            ? 'Across the river, Soldiers move 1 step forward or 1 step sideways.'
            : 'Before the river, Soldiers move 1 step straight forward.',
        };
      }
      break;
    }
  }

  // Test resulting board for Flying General & self-check
  const nextBoard = cloneBoard(board);
  nextBoard[to.row][to.col] = { ...piece };
  nextBoard[from.row][from.col] = null;

  const facing = getGeneralsFacing(nextBoard);
  if (facing) {
    return {
      legal: false,
      reason: 'FLYING_GENERAL',
      title: 'Imperial Staredown (飞将)',
      message: 'The two Generals can never face each other on an open file with no pieces between them!',
      relatedSquare: piece.color === 'red' ? facing.black : facing.red,
    };
  }

  if (!options?.allowMissingGenerals && findGeneral(nextBoard, piece.color)) {
    if (isInCheck(nextBoard, piece.color)) {
      return {
        legal: false,
        reason: 'LEAVES_GENERAL_IN_CHECK',
        title: 'General in Danger!',
        message: 'That move leaves your General in check. Protect the throne first.',
      };
    }
  }

  const { notation, hanziNotation } = formatMoveNotation(piece, from, to);
  const crossedRiver =
    piece.type === 'soldier' &&
    !hasCrossedRiver(from.row, piece.color) &&
    hasCrossedRiver(to.row, piece.color);

  const move: Move = {
    from: { ...from },
    to: { ...to },
    piece: { ...piece },
    captured: target ? { ...target } : null,
    cannonMount,
    crossedRiver,
    iccs: `${squareToIccs(from)}${squareToIccs(to)}`,
    notation,
    hanziNotation,
  };

  return { legal: true, move };
}

export function getLegalMovesForSquare(
  state: GameState,
  from: Square,
  options?: { ignoreTurn?: boolean; allowMissingGenerals?: boolean }
): Move[] {
  const piece = state.board[from.row]?.[from.col];
  if (!piece) return [];
  if (!options?.ignoreTurn && piece.color !== state.turn) return [];

  const candidates: Square[] = [];

  switch (piece.type) {
    case 'general': {
      candidates.push(
        { row: from.row - 1, col: from.col },
        { row: from.row + 1, col: from.col },
        { row: from.row, col: from.col - 1 },
        { row: from.row, col: from.col + 1 }
      );
      break;
    }
    case 'advisor': {
      candidates.push(
        { row: from.row - 1, col: from.col - 1 },
        { row: from.row - 1, col: from.col + 1 },
        { row: from.row + 1, col: from.col - 1 },
        { row: from.row + 1, col: from.col + 1 }
      );
      break;
    }
    case 'elephant': {
      candidates.push(
        { row: from.row - 2, col: from.col - 2 },
        { row: from.row - 2, col: from.col + 2 },
        { row: from.row + 2, col: from.col - 2 },
        { row: from.row + 2, col: from.col + 2 }
      );
      break;
    }
    case 'horse': {
      candidates.push(
        { row: from.row - 2, col: from.col - 1 },
        { row: from.row - 2, col: from.col + 1 },
        { row: from.row + 2, col: from.col - 1 },
        { row: from.row + 2, col: from.col + 1 },
        { row: from.row - 1, col: from.col - 2 },
        { row: from.row - 1, col: from.col + 2 },
        { row: from.row + 1, col: from.col - 2 },
        { row: from.row + 1, col: from.col + 2 }
      );
      break;
    }
    case 'chariot':
    case 'cannon': {
      for (let r = 0; r < BOARD_ROWS; r++) {
        if (r !== from.row) candidates.push({ row: r, col: from.col });
      }
      for (let c = 0; c < BOARD_COLS; c++) {
        if (c !== from.col) candidates.push({ row: from.row, col: c });
      }
      break;
    }
    case 'soldier': {
      const forward = piece.color === 'red' ? -1 : 1;
      candidates.push({ row: from.row + forward, col: from.col });
      if (hasCrossedRiver(from.row, piece.color)) {
        candidates.push(
          { row: from.row, col: from.col - 1 },
          { row: from.row, col: from.col + 1 }
        );
      }
      break;
    }
  }

  const legal: Move[] = [];
  for (const to of candidates) {
    if (!isOnBoard(to.row, to.col)) continue;
    const res = validateMove(state, from, to, options);
    if (res.legal) legal.push(res.move);
  }
  return legal;
}

export function getAllLegalMoves(
  state: GameState,
  color: Color = state.turn,
  options?: { allowMissingGenerals?: boolean }
): Move[] {
  const moves: Move[] = [];
  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const p = state.board[r][c];
      if (p && p.color === color) {
        const pieceMoves = getLegalMovesForSquare(state, { row: r, col: c }, {
          ignoreTurn: color !== state.turn,
          allowMissingGenerals: options?.allowMissingGenerals,
        });
        moves.push(...pieceMoves);
      }
    }
  }
  return moves;
}

export function evaluateGameStatus(state: GameState): GameState {
  const redGen = findGeneral(state.board, 'red');
  const blackGen = findGeneral(state.board, 'black');

  // If this is a partial Story mini-game board missing a general, keep playing
  if (!redGen || !blackGen) {
    return {
      ...state,
      status: 'playing',
      inCheck: null,
    };
  }

  const turnInCheck = isInCheck(state.board, state.turn);
  const legalMoves = getAllLegalMoves(state, state.turn);

  let status: GameStatus = 'playing';
  let statusReason: string | undefined;

  if (legalMoves.length === 0) {
    // In Xiangqi, BOTH checkmate and stalemate (困毙) lose for the side with no legal moves!
    status = state.turn === 'red' ? 'black_wins' : 'red_wins';
    statusReason = turnInCheck
      ? `Checkmate! ${state.turn === 'red' ? 'Black' : 'Red'} claims victory.`
      : `Stalemate (困毙)! In Xiangqi, having no legal moves is a defeat.`;
  } else if (state.halfMoveClock >= 120) {
    status = 'draw';
    statusReason = 'Draw by 60-move quiet rule.';
  }

  return {
    ...state,
    status,
    inCheck: turnInCheck ? state.turn : null,
    statusReason,
  };
}

export function applyMove(
  state: GameState,
  from: Square,
  to: Square,
  options?: { ignoreTurn?: boolean; allowMissingGenerals?: boolean }
): { state: GameState; move: Move } | IllegalMoveDiagnostic {
  const validation = validateMove(state, from, to, options);
  if (!validation.legal) return validation;

  const { move } = validation;
  const nextBoard = cloneBoard(state.board);
  nextBoard[to.row][to.col] = { ...move.piece };
  nextBoard[from.row][from.col] = null;

  const nextTurn = oppositeColor(state.turn);
  const nextHalfMove = move.captured ? 0 : state.halfMoveClock + 1;
  const nextFullMove =
    state.turn === 'black' ? state.fullMoveNumber + 1 : state.fullMoveNumber;

  const nextState = evaluateGameStatus({
    board: nextBoard,
    turn: nextTurn,
    moveHistory: [...state.moveHistory, move],
    halfMoveClock: nextHalfMove,
    fullMoveNumber: nextFullMove,
    status: 'playing',
    inCheck: null,
  });

  return { state: nextState, move };
}

export function applyIccsMove(
  state: GameState,
  iccs: string,
  options?: { ignoreTurn?: boolean; allowMissingGenerals?: boolean }
): { state: GameState; move: Move } | IllegalMoveDiagnostic {
  const parsed = parseIccsMove(iccs);
  if (!parsed) {
    return {
      legal: false,
      reason: 'INVALID_PATTERN',
      title: 'Invalid Move Code',
      message: `Could not parse move '${iccs}'.`,
    };
  }
  return applyMove(state, parsed.from, parsed.to, options);
}

/**
 * Helper to explain all currently blocked horse legs or elephant eyes for a selected piece,
 * used by the Storyboard & Coach overlays!
 */
export function getBlockedHintsForSquare(
  state: GameState,
  from: Square
): Array<{ target: Square; blocker: Square; reason: 'HORSE_LEG_BLOCKED' | 'ELEPHANT_EYE_BLOCKED' }> {
  const piece = state.board[from.row]?.[from.col];
  if (!piece) return [];
  const results: Array<{
    target: Square;
    blocker: Square;
    reason: 'HORSE_LEG_BLOCKED' | 'ELEPHANT_EYE_BLOCKED';
  }> = [];

  if (piece.type === 'horse') {
    const offsets = [
      [-2, -1], [-2, 1], [2, -1], [2, 1],
      [-1, -2], [-1, 2], [1, -2], [1, 2],
    ];
    for (const [dr, dc] of offsets) {
      const to = { row: from.row + dr, col: from.col + dc };
      if (!isOnBoard(to.row, to.col)) continue;
      const targetPiece = state.board[to.row][to.col];
      if (targetPiece && targetPiece.color === piece.color) continue;
      const legR = Math.abs(dr) === 2 ? from.row + Math.sign(dr) : from.row;
      const legC = Math.abs(dc) === 2 ? from.col + Math.sign(dc) : from.col;
      if (state.board[legR][legC]) {
        results.push({
          target: to,
          blocker: { row: legR, col: legC },
          reason: 'HORSE_LEG_BLOCKED',
        });
      }
    }
  } else if (piece.type === 'elephant') {
    const offsets = [[-2, -2], [-2, 2], [2, -2], [2, 2]];
    for (const [dr, dc] of offsets) {
      const to = { row: from.row + dr, col: from.col + dc };
      if (!isOnBoard(to.row, to.col) || hasCrossedRiver(to.row, piece.color)) continue;
      const targetPiece = state.board[to.row][to.col];
      if (targetPiece && targetPiece.color === piece.color) continue;
      const midR = from.row + dr / 2;
      const midC = from.col + dc / 2;
      if (state.board[midR][midC]) {
        results.push({
          target: to,
          blocker: { row: midR, col: midC },
          reason: 'ELEPHANT_EYE_BLOCKED',
        });
      }
    }
  }

  return results;
}
