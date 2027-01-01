'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import { STORY_CHAPTERS, StoryChapter } from '@/data/storyChapters';
import { StoryIllustration } from '@/components/art/StoryIllustrations';
import { XiangqiBoard } from '@/components/board/XiangqiBoard';
import { PieceToken } from '@/components/board/PieceToken';
import { useAppProgress } from '@/components/providers/AppProvider';
import {
  applyIccsMove,
  applyMove,
  boardToFen,
  findGeneral,
  parseFen,
  squaresEqual,
} from '@/lib/xiangqi/engine';
import { GameState, IllegalMoveDiagnostic, Move, Square } from '@/lib/xiangqi/types';
import { tabletopAudio } from '@/lib/audio';
import { useEngineWorker } from '@/lib/engine/useEngineWorker';

function countNonGeneralBlackPieces(state: GameState): number {
  let count = 0;
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = state.board[r][c];
      if (p && p.color === 'black' && p.type !== 'general') count += 1;
    }
  }
  return count;
}

export default function StoryModePage() {
  const { progress, skin, completeChapter } = useAppProgress();
  const { requestMove, thinking } = useEngineWorker();

  const [chapterIdx, setChapterIdx] = useState(0);
  const chapter: StoryChapter = STORY_CHAPTERS[chapterIdx];

  const [gameState, setGameState] = useState<GameState>(() => parseFen(chapter.fen));
  const [lastMove, setLastMove] = useState<Move | null>(null);
  const [diagnostic, setDiagnostic] = useState<IllegalMoveDiagnostic | null>(null);
  const [chapterWon, setChapterWon] = useState(false);
  const [showChessBridge, setShowChessBridge] = useState(false);

  // Reset board whenever chapter changes
  useEffect(() => {
    setGameState(parseFen(chapter.fen));
    setLastMove(null);
    setDiagnostic(null);
    setChapterWon(false);
    setShowChessBridge(false);
  }, [chapter.id, chapter.fen]);

  const remainingTargets = useMemo(() => {
    if (chapter.objective === 'capture_all_black') {
      return countNonGeneralBlackPieces(gameState);
    }
    return 0;
  }, [chapter.objective, gameState]);

  // Chapter 2 live guidance: check whether Red General is still aligned with Black General on the center file
  const ch2NeedsGeneralSidestep = useMemo(() => {
    if (chapter.id !== 'ch-2-river-soldiers' || chapterWon) return false;
    const redGen = findGeneral(gameState.board, 'red');
    const blackGen = findGeneral(gameState.board, 'black');
    return Boolean(redGen && blackGen && redGen.col === blackGen.col);
  }, [chapter.id, chapterWon, gameState.board]);

  const activeBoardArrows = useMemo(() => {
    if (chapterWon) return [];
    if (chapter.id === 'ch-2-river-soldiers') {
      if (ch2NeedsGeneralSidestep) {
        const redGen = findGeneral(gameState.board, 'red');
        if (redGen) {
          return [
            { from: redGen, to: { row: redGen.row, col: redGen.col - 1 }, color: 'gold' as const },
            { from: redGen, to: { row: redGen.row, col: redGen.col + 1 }, color: 'gold' as const },
          ];
        }
      }
      return [];
    }
    return lastMove ? [] : chapter.arrows;
  }, [chapter.id, chapter.arrows, chapterWon, ch2NeedsGeneralSidestep, gameState.board, lastMove]);

  const handleReset = () => {
    setGameState(parseFen(chapter.fen));
    setLastMove(null);
    setDiagnostic(null);
    setChapterWon(false);
  };

  const evaluateObjective = (nextState: GameState, move: Move): boolean => {
    switch (chapter.objective) {
      case 'reach_square':
        return Boolean(
          chapter.targetSquares?.some((sq) => squaresEqual(sq, move.to))
        );
      case 'capture_all_black':
        return countNonGeneralBlackPieces(nextState) === 0;
      case 'deliver_checkmate':
      case 'guided_skirmish':
        return nextState.status === 'red_wins';
      default:
        return false;
    }
  };

  const handleBoardMove = async (from: Square, to: Square) => {
    if (chapterWon || thinking) return;

    const result = applyMove(gameState, from, to, {
      ignoreTurn: chapter.ignoreTurn,
      allowMissingGenerals: chapter.allowMissingGenerals,
    });

    if ('legal' in result) {
      setDiagnostic(result);
      return;
    }

    const { state: nextState, move } = result;
    setDiagnostic(null);
    setLastMove(move);

    // Keep turn on Red for solo mini-game chapters where opponent does not reply
    const effectiveState: GameState =
      chapter.ignoreTurn && !chapter.opponentAutoReply
        ? { ...nextState, turn: 'red' }
        : nextState;

    setGameState(effectiveState);

    if (evaluateObjective(effectiveState, move)) {
      tabletopAudio.play('victory');
      setChapterWon(true);
      completeChapter(chapter.id);
      return;
    }

    if (effectiveState.inCheck) {
      tabletopAudio.play('check');
    } else if (move.captured) {
      tabletopAudio.play('capture');
    } else {
      tabletopAudio.play('move');
    }

    // Chapter 9 guided skirmish AI auto-reply
    if (
      chapter.opponentAutoReply &&
      effectiveState.status === 'playing' &&
      effectiveState.turn === 'black'
    ) {
      const fen = boardToFen(
        effectiveState.board,
        effectiveState.turn,
        effectiveState.halfMoveClock,
        effectiveState.fullMoveNumber
      );
      const reply = await requestMove(fen, 'apprentice', 700);
      if (reply.bestMoveIccs) {
        const aiApplied = applyIccsMove(effectiveState, reply.bestMoveIccs);
        if ('state' in aiApplied) {
          setGameState(aiApplied.state);
          setLastMove(aiApplied.move);
          if (aiApplied.state.inCheck) tabletopAudio.play('check');
          else if (aiApplied.move.captured) tabletopAudio.play('capture');
          else tabletopAudio.play('move');
        }
      }
    }
  };

  const isCompletedBefore = progress.completedChapters.includes(chapter.id);
  const effectiveSkin = skin;

  return (
    <div className="space-y-6">
      {/* Chapter Scroll Ribbon */}
      <div className="scroll-card rounded-2xl p-3 sm:p-4">
        <div className="flex items-center justify-between gap-3 mb-2.5 px-1">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#B62E26]" />
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6B6458]">
              Chronicles of the Chu River · Story Mode
            </span>
          </div>
          <span className="text-xs font-semibold text-[#2F6F5E]">
            {progress.completedChapters.length} / {STORY_CHAPTERS.length} Complete
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {STORY_CHAPTERS.map((ch, idx) => {
            const done = progress.completedChapters.includes(ch.id);
            const active = idx === chapterIdx;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setChapterIdx(idx)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#1D242B] text-[#FBF8F1] border-[#1D242B] shadow-xs'
                    : done
                    ? 'bg-[#E3F0EB] text-[#215245] border-[#BBD8CD] hover:bg-[#D5E9E1]'
                    : 'bg-[#FBF8F1] text-[#555B61] border-[#DFD4BF] hover:bg-[#EFE6D4]'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2F6F5E] shrink-0" />
                ) : (
                  <span className="font-mono text-[11px] opacity-75">{ch.number}.</span>
                )}
                <span>{ch.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split View: Storybook Narrative Left + Handcrafted Board Right */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Illustrated Storybook Chapter */}
        <div className="lg:col-span-5 space-y-4">
          <div className="scroll-card rounded-3xl overflow-hidden">
            {/* Chapter Sumi-e Artwork Header */}
            <div className="relative h-44 sm:h-48 border-b border-[#DFD3BC]">
              <StoryIllustration scene={chapter.illustration} />
              <div className="absolute top-3 left-3 flex items-center gap-2">
                <span className="vermilion-seal px-2.5 py-1 rounded-lg text-xs font-semibold tracking-wide">
                  Chapter {chapter.number}
                </span>
                {isCompletedBefore && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2F6F5E] text-[#FBF8F1] text-xs font-semibold shadow-sm">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Mastered
                  </span>
                )}
              </div>
              {chapter.featuredPiece && (
                <div className="absolute -bottom-6 right-5 bg-[#FBF8F1] rounded-full p-1 shadow-md border border-[#D4C5AA]">
                  <PieceToken
                    piece={{ type: chapter.featuredPiece, color: 'red' }}
                    skin={effectiveSkin}
                    size={54}
                  />
                </div>
              )}
            </div>

            {/* Chapter Narrative Prose */}
            <div className="p-6 pt-7 space-y-4">
              <div>
                <div className="font-hanzi text-sm text-[#8A5F1B] font-semibold">
                  {chapter.hanziSubtitle}
                </div>
                <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1D242B] mt-0.5">
                  {chapter.title}
                </h1>
              </div>

              <div className="space-y-3 text-[15px] text-[#3B4046] leading-relaxed">
                {chapter.storyBeats.map((beat, i) => (
                  <p key={i}>{beat}</p>
                ))}
              </div>

              {/* Rule Takeaway Scroll */}
              <div className="rounded-xl bg-[#F5EBD6]/75 border border-[#DFC797] p-4 text-sm text-[#3F3524]">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8A5F1B] mb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Golden Rule</span>
                </div>
                <p className="leading-relaxed">{chapter.ruleTakeaway}</p>
              </div>

              {/* Optional Western Chess Bridge */}
              {chapter.westernChessBridge && (
                <div>
                  <button
                    type="button"
                    onClick={() => setShowChessBridge((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2F6F5E] hover:text-[#215245] cursor-pointer"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    <span>
                      {showChessBridge
                        ? 'Hide Western Chess comparison'
                        : 'Coming from Western Chess? Tap for a quick bridge'}
                    </span>
                  </button>
                  {showChessBridge && (
                    <p className="mt-2 text-xs text-[#3C4B47] bg-[#E3F0EB]/80 border border-[#BBD8CD] rounded-xl p-3 leading-relaxed">
                      {chapter.westernChessBridge}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Interactive Mini-Game Goal + Live Diagnostic Card */}
          <div className="scroll-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-[#B62E26]" />
                <h2 className="font-editorial text-lg font-semibold text-[#1D242B]">
                  {chapter.miniGameTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#5A564E] hover:text-[#1D242B] px-2.5 py-1 rounded-lg bg-[#ECE3D0] hover:bg-[#E1D4BB] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            <p className="text-sm text-[#4D5257] leading-relaxed">{chapter.miniGameGoal}</p>

            {/* Dynamic 2-Step Palace Guidance specifically for Chapter 2 */}
            {chapter.id === 'ch-2-river-soldiers' && !chapterWon && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                  ch2NeedsGeneralSidestep
                    ? 'bg-[#FDF3E3] border-[#E0B36B] text-[#6B430C]'
                    : 'bg-[#E3F0EB] border-[#96C7B5] text-[#1F5042]'
                }`}
              >
                {ch2NeedsGeneralSidestep ? (
                  <>
                    <span className="font-bold">Step 1 of 2 — Move Your General Aside:</span>{' '}
                    Because the two Generals cannot look directly at each other, slide your Red
                    General 1 step left or right inside the Palace (follow the gold arrows) so your
                    Soldier is free to move sideways across the river!
                  </>
                ) : (
                  <>
                    <span className="font-bold">Step 2 of 2 — Sweep Across the River!</span>{' '}
                    Your Generals are no longer facing each other—now cross the Chu River and move
                    your Soldier side-to-side to capture both Black scouts.
                  </>
                )}
              </div>
            )}

            {chapter.objective === 'capture_all_black' && !chapterWon && (
              <div className="text-xs font-semibold text-[#8A5F1B] bg-[#F5EBD6] border border-[#DFC797] rounded-lg px-3 py-1.5 inline-block">
                Targets remaining: {remainingTargets}
              </div>
            )}

            {/* Pedagogical Illegal-Move Feedback */}
            <AnimatePresence mode="wait">
              {diagnostic && !chapterWon && (
                <motion.div
                  key={diagnostic.reason}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-xl bg-[#FDF3E3] border border-[#E0B36B] p-3.5 flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 text-[#B86A14] shrink-0 mt-0.5" />
                  <div className="text-xs leading-relaxed">
                    <div className="font-bold text-[#7A4409]">{diagnostic.title}</div>
                    <div className="text-[#5C4422] mt-0.5">{diagnostic.message}</div>
                  </div>
                </motion.div>
              )}

              {chapterWon && (
                <motion.div
                  key="won"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-xl bg-[#E3F0EB] border border-[#96C7B5] p-4 space-y-3"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-[#2F6F5E] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-editorial text-lg font-semibold text-[#1B493C]">
                        Chapter {chapter.number} Complete!
                      </div>
                      <p className="text-xs text-[#2B574B] mt-0.5 leading-relaxed">
                        {chapter.completionPraise}
                      </p>
                    </div>
                  </div>

                  {chapterIdx < STORY_CHAPTERS.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setChapterIdx((i) => i + 1)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2F6F5E] hover:bg-[#24594B] text-[#FBF8F1] font-semibold text-sm transition-colors cursor-pointer"
                    >
                      <span>Continue to Chapter {chapter.number + 1}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <Link
                      href="/puzzles"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl vermilion-seal font-semibold text-sm"
                    >
                      <span>Enter the Puzzle Dojo</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Chapter Prev / Next Footer */}
            <div className="pt-2 border-t border-[#E4D9C5] flex items-center justify-between">
              <button
                type="button"
                disabled={chapterIdx === 0}
                onClick={() => setChapterIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#555B61] hover:text-[#1D242B] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>
              <span className="text-xs font-mono text-[#7A7469]">
                {chapter.number} / {STORY_CHAPTERS.length}
              </span>
              <button
                type="button"
                disabled={chapterIdx === STORY_CHAPTERS.length - 1}
                onClick={() =>
                  setChapterIdx((i) => Math.min(STORY_CHAPTERS.length - 1, i + 1))
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#555B61] hover:text-[#1D242B] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Handcrafted Interactive Board */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="w-full max-w-[560px]">
            <XiangqiBoard
              gameState={gameState}
              skin={effectiveSkin}
              interactive={!chapterWon && !thinking}
              allowedSide="red"
              ignoreTurn={chapter.ignoreTurn}
              allowMissingGenerals={chapter.allowMissingGenerals}
              lastMove={lastMove}
              targetHighlights={chapterWon ? [] : chapter.targetSquares}
              arrows={activeBoardArrows}
              onMove={handleBoardMove}
              onIllegalMove={(diag) => setDiagnostic(diag)}
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-2 text-xs text-[#6B6458]">
              <span>
                {thinking
                  ? 'Lantern Apprentice is thinking…'
                  : 'Click or drag any Red piece · Tap blocked points to see rule hints'}
              </span>
              <span className="font-mono whitespace-nowrap shrink-0">
                {lastMove ? `Last: ${lastMove.notation} (${lastMove.hanziNotation})` : 'Red to move'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
