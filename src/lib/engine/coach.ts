import { PIECE_INFO } from '../xiangqi/constants';
import { getAllLegalMoves, isInCheck } from '../xiangqi/engine';
import { Color, GameState, Move } from '../xiangqi/types';
import { evaluateBoard } from './ai';

export interface CoachInsight {
  headline: string;
  body: string;
  tone: 'celebrate' | 'warning' | 'tip' | 'neutral';
  advantageLabel: string;
}

/**
 * Generates an OnBoard-inspired plain-English coaching note explaining what just happened
 * and what tactical patterns to watch for next.
 */
export function generateCoachInsight(
  state: GameState,
  lastMove: Move | null,
  playerColor: Color
): CoachInsight {
  const evalScore = evaluateBoard(state.board, playerColor);
  const advantageLabel =
    Math.abs(evalScore) < 60
      ? 'Balanced position'
      : evalScore > 250
      ? `${playerColor === 'red' ? 'Red' : 'Black'} holds a strong advantage`
      : evalScore > 60
      ? `${playerColor === 'red' ? 'Red' : 'Black'} is slightly ahead`
      : evalScore < -250
      ? `${playerColor === 'red' ? 'Black' : 'Red'} holds a strong advantage`
      : `${playerColor === 'red' ? 'Black' : 'Red'} is slightly ahead`;

  if (state.status === 'red_wins' || state.status === 'black_wins') {
    const playerWon =
      (state.status === 'red_wins' && playerColor === 'red') ||
      (state.status === 'black_wins' && playerColor === 'black');
    return {
      headline: playerWon ? 'Victory Across the Chu River!' : 'The Palace Has Fallen',
      body:
        state.statusReason ??
        (playerWon
          ? 'Well played — your coordinated attack left the opposing General with no escape.'
          : 'Review the last two moves to see how the checkmate net closed around your Palace.'),
      tone: playerWon ? 'celebrate' : 'warning',
      advantageLabel: playerWon ? 'Decisive victory' : 'Defeat',
    };
  }

  if (state.inCheck) {
    const youInCheck = state.inCheck === playerColor;
    return {
      headline: youInCheck ? 'Check! Defend Your General' : 'Check Delivered!',
      body: youInCheck
        ? 'Your General is under direct attack. You must capture the attacker, place a shield in between, or step to a safe Palace point.'
        : 'Excellent forcing move! Keeping pressure on the opponent’s Palace limits their counterplay.',
      tone: youInCheck ? 'warning' : 'celebrate',
      advantageLabel,
    };
  }

  if (!lastMove) {
    return {
      headline: 'Opening Principle: Claim the Center',
      body: 'In Xiangqi, a classic first step is moving a Cannon to the central file (C2=5) or advancing a Horse to build a Screen Horse defense, followed swiftly by activating your Chariots.',
      tone: 'tip',
      advantageLabel,
    };
  }

  const moverIsPlayer = lastMove.piece.color === playerColor;
  const pieceName = PIECE_INFO[lastMove.piece.type].english;

  if (lastMove.cannonMount && lastMove.captured) {
    return {
      headline: moverIsPlayer
        ? 'Artillery Strike Over the Mount!'
        : 'Watch That Cannon Mount!',
      body: moverIsPlayer
        ? `Your Cannon leaped cleanly over its mount to capture the ${PIECE_INFO[lastMove.captured.type].english}. Always watch whether the mount itself can be removed.`
        : `The opponent used a piece as a cannon mount to capture your ${PIECE_INFO[lastMove.captured.type].english}. Try moving or trading away cannon mounts when defending.`,
      tone: moverIsPlayer ? 'celebrate' : 'warning',
      advantageLabel,
    };
  }

  if (lastMove.crossedRiver) {
    return {
      headline: 'Soldier Crosses the Chu River!',
      body: moverIsPlayer
        ? 'Your Soldier has crossed the river and unlocked sideways movement! River-crossing soldiers become powerful palace attackers.'
        : 'An enemy Soldier crossed the river and can now move sideways as well as forward. Keep it away from your Palace files.',
      tone: moverIsPlayer ? 'celebrate' : 'warning',
      advantageLabel,
    };
  }

  if (lastMove.piece.type === 'cannon' && lastMove.to.col === 4 && state.fullMoveNumber <= 4) {
    return {
      headline: 'Central Cannon Engaged (中炮)',
      body: 'Placing a Cannon on the central 5th file pressures the center Soldier and points straight at the enemy General. Develop your Chariots next to back up the attack.',
      tone: 'tip',
      advantageLabel,
    };
  }

  if (lastMove.captured) {
    const victim = PIECE_INFO[lastMove.captured.type].english;
    return {
      headline: moverIsPlayer ? `Captured Enemy ${victim}` : `${victim} Captured`,
      body: moverIsPlayer
        ? `Your ${pieceName} captured the ${victim} (${lastMove.notation}). Check if your ${pieceName} is defended before continuing the attack.`
        : `The opponent’s ${pieceName} captured your ${victim} (${lastMove.notation}). Look for a recapture or counter-threat against an undefended piece.`,
      tone: moverIsPlayer ? 'celebrate' : 'warning',
      advantageLabel,
    };
  }

  // Check if player can deliver a check right now
  if (state.turn === playerColor) {
    const checks = getAllLegalMoves(state, playerColor).filter((m) => {
      const nextBoard = state.board.map((r) => [...r]);
      nextBoard[m.to.row][m.to.col] = m.piece;
      nextBoard[m.from.row][m.from.col] = null;
      return isInCheck(nextBoard, playerColor === 'red' ? 'black' : 'red');
    });
    if (checks.length > 0 && state.fullMoveNumber > 5) {
      return {
        headline: 'Tactical Opportunity on the Board',
        body: `You have ${checks.length} checking move${checks.length > 1 ? 's' : ''} available. Calculate whether a check forces the opponent’s defenders out of position.`,
        tone: 'tip',
        advantageLabel,
      };
    }
  }

  return {
    headline: `${moverIsPlayer ? 'Your' : 'Opponent’s'} ${pieceName}: ${lastMove.notation} (${lastMove.hanziNotation})`,
    body:
      state.fullMoveNumber <= 6
        ? 'Focus on activating your Chariots to open files (files 2, 4, 6, or 8) and keeping your Horses unblocked near the center.'
        : 'Coordinate at least two attacking pieces—like Chariot + Horse or Cannon + Horse—rather than attacking with a lone piece.',
    tone: 'neutral',
    advantageLabel,
  };
}
