import { describe, expect, it } from 'vitest';
import { CURATED_PUZZLES } from '../puzzles';
import { STORY_CHAPTERS } from '../storyChapters';
import { STRATEGY_LESSONS } from '../strategyLessons';
import { applyIccsMove, parseFen } from '@/lib/xiangqi/engine';

describe('Curated Content Verification (Puzzles, Story Chapters, Strategy Lessons)', () => {
  it('has exactly 32 curated puzzles and every single solution leads to verified checkmate/win', () => {
    expect(CURATED_PUZZLES.length).toBe(32);
    const failures: string[] = [];

    for (const puzzle of CURATED_PUZZLES) {
      let state = parseFen(puzzle.fen);
      if (state.status !== 'playing') {
        failures.push(`${puzzle.id}: bad start status ${state.status}`);
        continue;
      }
      let broken = false;
      for (let i = 0; i < puzzle.solution.length; i++) {
        const iccs = puzzle.solution[i];
        const res = applyIccsMove(state, iccs);
        if (!('state' in res)) {
          failures.push(`${puzzle.id} step ${i + 1} (${iccs}): ${res.reason} - ${res.message}`);
          broken = true;
          break;
        }
        state = res.state;
      }
      if (!broken && state.status !== 'red_wins') {
        failures.push(`${puzzle.id} (${puzzle.title}): ended in ${state.status} instead of red_wins`);
      }
    }

    expect(failures).toEqual([]);
  });

  it('has 9 valid Story Mode chapters with legal starting FENs and unique chapter illustrations', () => {
    expect(STORY_CHAPTERS.length).toBe(9);
    const failures: string[] = [];
    for (const ch of STORY_CHAPTERS) {
      const state = parseFen(ch.fen);
      if (state.status !== 'playing' || state.inCheck !== null) {
        failures.push(`${ch.id}: status=${state.status}, inCheck=${state.inCheck}`);
      }
    }
    expect(failures).toEqual([]);
    const uniqueIllustrations = new Set(STORY_CHAPTERS.map((c) => c.illustration));
    expect(uniqueIllustrations.size).toBe(STORY_CHAPTERS.length);
  });

  it('has 6 Strategy Hall lessons where every interactive expected move is legal', () => {
    expect(STRATEGY_LESSONS.length).toBe(6);
    for (const lesson of STRATEGY_LESSONS) {
      for (const step of lesson.steps) {
        const state = parseFen(step.fen);
        expect(state.status, `Lesson ${lesson.id} step "${step.title}" invalid status`).toBe(
          'playing'
        );
        if (step.expectedMoveIccs) {
          const res = applyIccsMove(state, step.expectedMoveIccs);
          expect(
            'state' in res,
            `Lesson ${lesson.id} step "${step.title}" move ${step.expectedMoveIccs} illegal: ${
              'message' in res ? res.message : ''
            }`
          ).toBe(true);
        }
      }
    }
  });
});
