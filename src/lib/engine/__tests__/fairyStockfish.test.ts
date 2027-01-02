import { describe, expect, it } from 'vitest';
import {
  evalToRedPercent,
  formatEvalScore,
  formatUciPvLine,
  parseFairyUciMove,
  parseFairyUciSquare,
  parseUciInfoLine,
  squareToFairyUci,
} from '../fairyStockfish';
import { INITIAL_FEN } from '@/lib/xiangqi/constants';

describe('Fairy-Stockfish WASM UCI Adapter', () => {
  it('converts 1-indexed Xiangqi UCI coordinates (a1..i10) accurately', () => {
    // Red back rank is rank 1 -> row 9; Black back rank is rank 10 -> row 0
    expect(parseFairyUciSquare('h1')).toEqual({ row: 9, col: 7 });
    expect(parseFairyUciSquare('b10')).toEqual({ row: 0, col: 1 });
    expect(parseFairyUciSquare('e3')).toEqual({ row: 7, col: 4 });
    expect(squareToFairyUci({ row: 9, col: 7 })).toBe('h1');
    expect(squareToFairyUci({ row: 0, col: 1 })).toBe('b10');

    const move = parseFairyUciMove('h3e3'); // Red Central Cannon C2=5 (ICCS h2e2)
    expect(move).toEqual({
      from: { row: 7, col: 7 },
      to: { row: 7, col: 4 },
      iccs: 'h2e2',
    });

    const blackMove = parseFairyUciMove('b10c8'); // Black Horse H2+3 (ICCS b9c7)
    expect(blackMove).toEqual({
      from: { row: 0, col: 1 },
      to: { row: 2, col: 2 },
      iccs: 'b9c7',
    });
  });

  it('parses MultiPV UCI info lines and normalizes score to Red perspective', () => {
    const sample =
      'info depth 12 seldepth 15 multipv 1 score cp 46 nodes 103367 nps 369167 time 280 pv h3e3 h10g8 h1g3';

    const redTurn = parseUciInfoLine(sample, 'red');
    expect(redTurn).not.toBeNull();
    expect(redTurn?.depth).toBe(12);
    expect(redTurn?.scoreCp).toBe(46);
    expect(redTurn?.pvTokens).toEqual(['h3e3', 'h10g8', 'h1g3']);

    // When Black is to move, positive cp favors Black -> negative from Red's perspective
    const blackTurn = parseUciInfoLine(sample, 'black');
    expect(blackTurn?.scoreCp).toBe(-46);
  });

  it('formats Fairy-Stockfish UCI PV sequences into English and Hanzi moves', () => {
    const pv = formatUciPvLine(INITIAL_FEN, ['h3e3', 'h10g8', 'h1g3']);
    expect(pv.length).toBe(3);
    expect(pv[0].notation).toBe('C2=5');
    expect(pv[0].hanziNotation).toBe('炮二平五');
    expect(pv[1].color).toBe('black');
    expect(pv[2].notation).toBe('H2+3');
  });

  it('formats evaluation scores and eval bar percentages cleanly', () => {
    expect(formatEvalScore(145, null)).toBe('+1.5');
    expect(formatEvalScore(-82, null)).toBe('-0.8');
    expect(formatEvalScore(0, 2)).toBe('+M2');
    expect(formatEvalScore(0, -3)).toBe('-M3');
    expect(evalToRedPercent(0, null)).toBe(50);
    expect(evalToRedPercent(0, 2)).toBe(97);
    expect(evalToRedPercent(0, -2)).toBe(3);
  });
});
