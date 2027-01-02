import { ICCS_FILES } from '../xiangqi/constants';
import { applyMove, parseFen, squareToIccs } from '../xiangqi/engine';
import { Color, GameState, Square } from '../xiangqi/types';

export interface FormattedPvMove {
  uci: string;
  iccs: string;
  from: Square;
  to: Square;
  notation: string;
  hanziNotation: string;
  color: Color;
}

export interface AnalysisLine {
  multipv: number;
  depth: number;
  /** Centipawns always normalized from RED's perspective (+ favors Red, - favors Black) */
  scoreCp: number | null;
  /** Mate in N moves always normalized from RED's perspective (+ Red mates, - Black mates) */
  mateIn: number | null;
  nodes: number;
  nps: number;
  timeMs: number;
  pvMoves: FormattedPvMove[];
}

export interface AnalysisSnapshot {
  engineName: 'Fairy-Stockfish WASM' | 'Local TS Engine';
  ready: boolean;
  analyzing: boolean;
  depth: number;
  nodes: number;
  nps: number;
  /** Normalized centipawn eval from Red's perspective (mate mapped to ±10000) */
  redAdvantageCp: number;
  mateIn: number | null;
  lines: AnalysisLine[];
  error?: string | null;
}

/**
 * Fairy-Stockfish UCI uses 1-indexed ranks for Xiangqi:
 *   rank '1'  -> Red back rank   (our row 9)
 *   rank '10' -> Black back rank (our row 0)
 * Example UCI moves: "h1g3", "b10c8", "a10d10", "h3e3"
 */
export function parseFairyUciSquare(token: string): Square | null {
  const match = /^([a-i])(10|[1-9])$/.exec(token.trim().toLowerCase());
  if (!match) return null;
  const col = ICCS_FILES.indexOf(match[1]);
  const rank = Number(match[2]);
  if (col < 0 || rank < 1 || rank > 10) return null;
  return { row: 10 - rank, col };
}

export function squareToFairyUci(sq: Square): string {
  return `${ICCS_FILES[sq.col]}${10 - sq.row}`;
}

export function parseFairyUciMove(uci: string): { from: Square; to: Square; iccs: string } | null {
  const match = /^([a-i](?:10|[1-9]))([a-i](?:10|[1-9]))$/.exec(uci.trim().toLowerCase());
  if (!match) return null;
  const from = parseFairyUciSquare(match[1]);
  const to = parseFairyUciSquare(match[2]);
  if (!from || !to) return null;
  return {
    from,
    to,
    iccs: `${squareToIccs(from)}${squareToIccs(to)}`,
  };
}

/**
 * Converts a sequence of Fairy-Stockfish 1-indexed UCI PV moves into
 * readable English & Traditional Hanzi Xiangqi moves starting from a FEN.
 */
export function formatUciPvLine(fen: string, uciTokens: string[], maxPlies = 8): FormattedPvMove[] {
  let state: GameState;
  try {
    state = parseFen(fen);
  } catch {
    return [];
  }

  const formatted: FormattedPvMove[] = [];
  for (const token of uciTokens.slice(0, maxPlies)) {
    const parsed = parseFairyUciMove(token);
    if (!parsed) break;
    const res = applyMove(state, parsed.from, parsed.to);
    if ('legal' in res) break;
    formatted.push({
      uci: token,
      iccs: res.move.iccs,
      from: res.move.from,
      to: res.move.to,
      notation: res.move.notation,
      hanziNotation: res.move.hanziNotation,
      color: res.move.piece.color,
    });
    state = res.state;
  }
  return formatted;
}

export interface ParsedUciInfo {
  depth: number;
  multipv: number;
  scoreCp: number | null;
  mateIn: number | null;
  nodes: number;
  nps: number;
  timeMs: number;
  pvTokens: string[];
}

/**
 * Parses a single UCI `info ...` line from Fairy-Stockfish and normalizes
 * scores from side-to-move perspective to RED's perspective.
 */
export function parseUciInfoLine(line: string, sideToMove: Color): ParsedUciInfo | null {
  if (!line.startsWith('info ') || !line.includes(' pv ')) return null;

  const depthMatch = /\bdepth\s+(\d+)/.exec(line);
  if (!depthMatch) return null;

  const multipvMatch = /\bmultipv\s+(\d+)/.exec(line);
  const cpMatch = /\bscore\s+cp\s+(-?\d+)/.exec(line);
  const mateMatch = /\bscore\s+mate\s+(-?\d+)/.exec(line);
  const nodesMatch = /\bnodes\s+(\d+)/.exec(line);
  const npsMatch = /\bnps\s+(\d+)/.exec(line);
  const timeMatch = /\btime\s+(\d+)/.exec(line);
  const pvIdx = line.indexOf(' pv ');
  const pvTokens = line
    .slice(pvIdx + 4)
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (pvTokens.length === 0) return null;

  const sign = sideToMove === 'red' ? 1 : -1;
  const scoreCp = cpMatch ? Number(cpMatch[1]) * sign : null;
  const mateIn = mateMatch ? Number(mateMatch[1]) * sign : null;

  return {
    depth: Number(depthMatch[1]),
    multipv: multipvMatch ? Number(multipvMatch[1]) : 1,
    scoreCp,
    mateIn,
    nodes: nodesMatch ? Number(nodesMatch[1]) : 0,
    nps: npsMatch ? Number(npsMatch[1]) : 0,
    timeMs: timeMatch ? Number(timeMatch[1]) : 0,
    pvTokens,
  };
}

export function formatEvalScore(scoreCp: number | null, mateIn: number | null): string {
  if (mateIn !== null) {
    if (mateIn === 0) return 'Mate';
    return mateIn > 0 ? `+M${mateIn}` : `-M${Math.abs(mateIn)}`;
  }
  if (scoreCp === null) return '0.0';
  const roundedTenths = Math.round(scoreCp / 10) / 10;
  if (Math.abs(roundedTenths) < 0.05) return '0.0';
  return `${roundedTenths > 0 ? '+' : ''}${roundedTenths.toFixed(1)}`;
}

/**
 * Smooth logistic mapping from centipawns to Red's percentage height on the Eval Bar (5%..95%).
 */
export function evalToRedPercent(redAdvantageCp: number, mateIn: number | null): number {
  if (mateIn !== null) {
    return mateIn > 0 ? 97 : 3;
  }
  const scaled = 1 / (1 + Math.exp(-redAdvantageCp / 260));
  return Math.max(4, Math.min(96, Math.round(scaled * 100)));
}
