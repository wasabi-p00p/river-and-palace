import { Color, PieceType } from './types';

export const BOARD_ROWS = 10;
export const BOARD_COLS = 9;

export const INITIAL_FEN =
  'rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w - - 0 1';

export interface PieceInfo {
  type: PieceType;
  english: string;
  storyTitle: string;
  storyTagline: string;
  hanzi: Record<Color, string>;
  pinyin: Record<Color, string>;
  fenChar: Record<Color, string>;
  shortCode: string;
  value: number;
  movementSummary: string;
}

export const PIECE_INFO: Record<PieceType, PieceInfo> = {
  general: {
    type: 'general',
    english: 'General',
    storyTitle: 'The Sovereign General',
    storyTagline: 'Wise ruler of the Nine-Point Palace; never meets a rival eye-to-eye.',
    hanzi: { red: '帥', black: '將' },
    pinyin: { red: 'Shuài', black: 'Jiàng' },
    fenChar: { red: 'K', black: 'k' },
    shortCode: 'G',
    value: 10000,
    movementSummary: '1 step orthogonally inside the 3×3 Palace. Cannot face the opposing General directly.',
  },
  advisor: {
    type: 'advisor',
    english: 'Advisor',
    storyTitle: 'The Jade Bodyguard',
    storyTagline: 'Quiet palace scholar who guards the throne along diagonal corridors.',
    hanzi: { red: '仕', black: '士' },
    pinyin: { red: 'Shì', black: 'Shì' },
    fenChar: { red: 'A', black: 'a' },
    shortCode: 'A',
    value: 200,
    movementSummary: '1 step diagonally inside the 3×3 Palace.',
  },
  elephant: {
    type: 'elephant',
    english: 'Elephant',
    storyTitle: 'The Homeland Elephant',
    storyTagline: 'Gentle royal guardian too heavy to cross the Chu River.',
    hanzi: { red: '相', black: '象' },
    pinyin: { red: 'Xiàng', black: 'Xiàng' },
    fenChar: { red: 'B', black: 'b' },
    shortCode: 'E',
    value: 200,
    movementSummary: '2 steps diagonally on its own side of the river. Blocked if the midpoint is occupied.',
  },
  horse: {
    type: 'horse',
    english: 'Horse',
    storyTitle: 'The Swift Steed',
    storyTagline: 'Steps forward then leaps diagonally—unless someone hobbles its front hoof.',
    hanzi: { red: '傌', black: '馬' },
    pinyin: { red: 'Mà', black: 'Mǎ' },
    fenChar: { red: 'N', black: 'n' },
    shortCode: 'H',
    value: 450,
    movementSummary: '1 step orthogonally then 1 step diagonally outward. Blocked if the first step is occupied.',
  },
  chariot: {
    type: 'chariot',
    english: 'Chariot',
    storyTitle: 'The Iron Chariot',
    storyTagline: 'Fastest war-wagon in the realm, sweeping straight down open roads.',
    hanzi: { red: '俥', black: '車' },
    pinyin: { red: 'Jū', black: 'Jū' },
    fenChar: { red: 'R', black: 'r' },
    shortCode: 'R',
    value: 900,
    movementSummary: 'Slides any unobstructed distance orthogonally (like a Chess Rook).',
  },
  cannon: {
    type: 'cannon',
    english: 'Cannon',
    storyTitle: 'The Siege Cannon',
    storyTagline: 'Rolls quietly on open roads, but leaps over one mount to fire!',
    hanzi: { red: '炮', black: '砲' },
    pinyin: { red: 'Pào', black: 'Pào' },
    fenChar: { red: 'C', black: 'c' },
    shortCode: 'C',
    value: 480,
    movementSummary: 'Slides like a Chariot to empty points; must jump over exactly 1 piece to capture.',
  },
  soldier: {
    type: 'soldier',
    english: 'Soldier',
    storyTitle: 'The River Soldier',
    storyTagline: 'Marches forward with no retreat; gains sideways courage across the Chu River.',
    hanzi: { red: '兵', black: '卒' },
    pinyin: { red: 'Bīng', black: 'Zú' },
    fenChar: { red: 'P', black: 'p' },
    shortCode: 'P',
    value: 100,
    movementSummary: '1 step forward before the river; 1 step forward or sideways after crossing. Never retreats.',
  },
};

export const CHINESE_NUMERALS_RED = ['九', '八', '七', '六', '五', '四', '三', '二', '一'];
export const ARABIC_FILES_BLACK = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
export const ICCS_FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'];
