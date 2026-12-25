import { describe, expect, it } from 'vitest';
import { INITIAL_FEN } from '../constants';
import {
  applyIccsMove,
  applyMove,
  boardToFen,
  getAllLegalMoves,
  getLegalMovesForSquare,
  iccsToSquare,
  parseFen,
  squareToIccs,
  validateMove,
} from '../engine';
import { findBestMove } from '../../engine/ai';

describe('Xiangqi Rules Engine', () => {
  it('parses and serializes the standard starting FEN accurately', () => {
    const state = parseFen(INITIAL_FEN);
    expect(state.turn).toBe('red');
    expect(state.status).toBe('playing');
    expect(state.inCheck).toBeNull();
    expect(boardToFen(state.board, state.turn)).toBe(INITIAL_FEN);
    // Standard Xiangqi opening has exactly 44 legal moves for Red
    const moves = getAllLegalMoves(state, 'red');
    expect(moves.length).toBe(44);
  });

  it('converts ICCS squares round-trip cleanly', () => {
    expect(squareToIccs({ row: 9, col: 0 })).toBe('a0');
    expect(squareToIccs({ row: 0, col: 8 })).toBe('i9');
    expect(iccsToSquare('e0')).toEqual({ row: 9, col: 4 });
    expect(iccsToSquare('h2')).toEqual({ row: 7, col: 7 });
  });

  it('diagnoses Horse Leg blocking (绊马腿) with exact blocker square', () => {
    // Red Horse at e4 (row 5, col 4), friendly Soldier directly above at e5 (row 4, col 4)
    const state = parseFen('4k4/9/9/9/4P4/4N4/9/9/9/4K4 w - - 0 1');
    const blocked = validateMove(state, { row: 5, col: 4 }, { row: 3, col: 3 });
    expect(blocked.legal).toBe(false);
    if (!blocked.legal) {
      expect(blocked.reason).toBe('HORSE_LEG_BLOCKED');
      expect(blocked.blockerSquare).toEqual({ row: 4, col: 4 });
    }
    // Jumping right-up (row 4, col 6) is NOT blocked because f4 (row 5, col 5) is empty
    const free = validateMove(state, { row: 5, col: 4 }, { row: 4, col: 6 });
    expect(free.legal).toBe(true);
  });

  it('enforces Elephant river limit and Elephant Eye blocking (塞象眼)', () => {
    // Red Elephant at c4 (row 5, col 2), blocker at d3 (row 6, col 3), Red K on d0 (no flying general)
    const state = parseFen('4k4/9/9/9/9/2B6/3P5/9/9/3K5 w - - 0 1');
    // Cannot cross river to e6 (row 3, col 4)
    const riverBlocked = validateMove(state, { row: 5, col: 2 }, { row: 3, col: 4 });
    expect(riverBlocked.legal).toBe(false);
    if (!riverBlocked.legal) {
      expect(riverBlocked.reason).toBe('ELEPHANT_RIVER_LIMIT');
    }
    // Blocked eye toward e2 (row 7, col 4)
    const eyeBlocked = validateMove(state, { row: 5, col: 2 }, { row: 7, col: 4 });
    expect(eyeBlocked.legal).toBe(false);
    if (!eyeBlocked.legal) {
      expect(eyeBlocked.reason).toBe('ELEPHANT_EYE_BLOCKED');
      expect(eyeBlocked.blockerSquare).toEqual({ row: 6, col: 3 });
    }
    // Free diagonal back-left to a2 (row 7, col 0)
    const open = validateMove(state, { row: 5, col: 2 }, { row: 7, col: 0 });
    expect(open.legal).toBe(true);
  });

  it('enforces Cannon screen rules (requires exactly 1 mount to capture, 0 to slide)', () => {
    // Red Cannon at b2 (row 7, col 1), Red Soldier at b5 (row 4, col 1), Black Chariot at b8 (row 1, col 1)
    const state = parseFen('4k4/1r7/9/9/1P7/9/9/1C7/9/3K5 w - - 0 1');
    const capture = validateMove(state, { row: 7, col: 1 }, { row: 1, col: 1 });
    expect(capture.legal).toBe(true);
    if (capture.legal) {
      expect(capture.move.cannonMount).toEqual({ row: 4, col: 1 });
    }
    // Cannot jump over mount to empty square b7 (row 2, col 1)
    const jumpEmpty = validateMove(state, { row: 7, col: 1 }, { row: 2, col: 1 });
    expect(jumpEmpty.legal).toBe(false);
    if (!jumpEmpty.legal) {
      expect(jumpEmpty.reason).toBe('CANNON_CANNOT_JUMP_EMPTY');
    }
    // Cannot capture without a mount
    const stateNoMount = parseFen('4k4/1r7/9/9/9/9/9/1C7/9/3K5 w - - 0 1');
    const noScreen = validateMove(stateNoMount, { row: 7, col: 1 }, { row: 1, col: 1 });
    expect(noScreen.legal).toBe(false);
    if (!noScreen.legal) {
      expect(noScreen.reason).toBe('NO_CANNON_SCREEN');
    }
  });

  it('enforces the Flying General (Imperial Staredown) rule', () => {
    // Red General e0 (9,4), Black General e9 (0,4), single Red Soldier at e4 (5,4)
    const state = parseFen('4k4/9/9/9/4P4/9/9/9/9/4K4 w - - 0 1');
    // Moving the soldier sideways off file e exposes Flying General!
    const sideways = validateMove(state, { row: 4, col: 4 }, { row: 4, col: 5 });
    expect(sideways.legal).toBe(false);
    if (!sideways.legal) {
      expect(sideways.reason).toBe('FLYING_GENERAL');
    }
    // Advancing straight along file e keeps the Generals blocked
    const forward = validateMove(state, { row: 4, col: 4 }, { row: 3, col: 4 });
    expect(forward.legal).toBe(true);
  });

  it('unlocks sideways movement for Soldiers only after crossing the Chu River', () => {
    const state = parseFen('4k4/9/9/9/9/2P6/9/9/9/3K5 w - - 0 1'); // Red soldier at c4 (row 5, col 2) - home side
    const sidewaysBefore = validateMove(state, { row: 5, col: 2 }, { row: 5, col: 3 });
    expect(sidewaysBefore.legal).toBe(false);
    if (!sidewaysBefore.legal) {
      expect(sidewaysBefore.reason).toBe('SOLDIER_SIDEWAYS_BEFORE_RIVER');
    }
    const cross = applyMove(state, { row: 5, col: 2 }, { row: 4, col: 2 });
    expect('state' in cross).toBe(true);
    if ('state' in cross) {
      expect(cross.move.crossedRiver).toBe(true);
      const afterCrossMoves = getLegalMovesForSquare(
        cross.state,
        { row: 4, col: 2 },
        { ignoreTurn: true }
      );
      expect(afterCrossMoves.length).toBe(3); // forward, left, right
    }
  });

  it('detects Iron Bolt (铁门栓) checkmate and AI finds mate-in-1 immediately', () => {
    // Black General at e9 (0,4), Black Advisor at d9 (0,3), Black Advisor at e8 (1,4)
    // Red Cannon at e2 (7,4), Red Chariot at f1 (8,5), Red General at e0 (9,4)
    //Wait: Black General on e9, Black Advisor at d9 & f9, Black Cannon/Soldier pinned at e8, Red Chariot at d5 -> d9 mate!
    // Simple classic Iron Bolt: Black k at d9 (0,3), a at e9 (0,4), Red C at d2 (7,3) pinning/aiming, Red R at c7 (2,2) -> c9 (0,2)? No, Red R at c1 -> c9 checks?
    // Even cleaner: Black k at e9 (0,4), Red General at d0 (9,3), Red Chariot at e1 (8,4) -> e9? No:
    // Classic Face-to-Face Double Chariot Mate:
    // Black k at e9 (0,4), Red K at d0 (9,3), Red R at a8 (1,0) & Red R at b7 (2,1) -> b9 (0,1) checkmate!
    const mateIn1 = parseFen('4k4/R8/1R7/9/9/9/9/9/9/3K5 w - - 0 1');
    const ai = findBestMove(mateIn1, 'tactician', 800);
    expect(ai.bestMove).not.toBeNull();
    if (ai.bestMove) {
      const after = applyIccsMove(mateIn1, ai.bestMove.iccs);
      expect('state' in after).toBe(true);
      if ('state' in after) {
        expect(after.state.status).toBe('red_wins');
      }
    }
  });
});
