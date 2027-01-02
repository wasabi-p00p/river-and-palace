'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Eye,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  CURATED_PUZZLES,
  PuzzleDifficulty,
  PuzzleTheme,
  XiangqiPuzzle,
} from '@/data/puzzles';
import { BoardArrow, XiangqiBoard } from '@/components/board/XiangqiBoard';
import { EvalBar } from '@/components/analysis/EvalBar';
import { GrandmasterPanel } from '@/components/analysis/GrandmasterPanel';
import { useAppProgress } from '@/components/providers/AppProvider';
import {
  applyIccsMove,
  applyMove,
  boardToFen,
  parseFen,
  parseIccsMove,
} from '@/lib/xiangqi/engine';
import { GameState, IllegalMoveDiagnostic, Move, Square } from '@/lib/xiangqi/types';
import { useGrandmasterAnalyzer } from '@/lib/engine/useGrandmasterAnalyzer';
import { tabletopAudio } from '@/lib/audio';

const DIFFICULTIES: Array<PuzzleDifficulty | 'All'> = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
];

function getDailyPuzzleIndex(): number {
  const now = new Date();
  const seed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  return seed % CURATED_PUZZLES.length;
}

export default function PuzzleDojoPage() {
  const { progress, skin, solvePuzzle } = useAppProgress();

  const [difficultyFilter, setDifficultyFilter] = useState<PuzzleDifficulty | 'All'>('All');
  const [themeFilter, setThemeFilter] = useState<PuzzleTheme | 'All'>('All');
  const [selectedId, setSelectedId] = useState<string>(CURATED_PUZZLES[0].id);

  // Optional Grandmaster Fairy-Stockfish Explorer (off by default so puzzles stay spoiler-free!)
  const [analyzerEnabled, setAnalyzerEnabled] = useState(false);
  const [showEngineArrow, setShowEngineArrow] = useState(false);
  const [selectedLineIdx, setSelectedLineIdx] = useState(0);

  const filteredPuzzles = useMemo(() => {
    return CURATED_PUZZLES.filter((p) => {
      if (difficultyFilter !== 'All' && p.difficulty !== difficultyFilter) return false;
      if (themeFilter !== 'All' && p.theme !== themeFilter) return false;
      return true;
    });
  }, [difficultyFilter, themeFilter]);

  const activePuzzle: XiangqiPuzzle = useMemo(() => {
    return (
      filteredPuzzles.find((p) => p.id === selectedId) ??
      filteredPuzzles[0] ??
      CURATED_PUZZLES[0]
    );
  }, [filteredPuzzles, selectedId]);

  const dailyPuzzle = useMemo(() => CURATED_PUZZLES[getDailyPuzzleIndex()], []);

  const allThemes = useMemo(() => {
    return Array.from(new Set(CURATED_PUZZLES.map((p) => p.theme)));
  }, []);

  const [gameState, setGameState] = useState<GameState>(() => parseFen(activePuzzle.fen));
  const [stepIdx, setStepIdx] = useState(0);
  const [lastMove, setLastMove] = useState<Move | null>(null);
  const [status, setStatus] = useState<'solving' | 'wrong' | 'solved'>('solving');
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [diagnostic, setDiagnostic] = useState<IllegalMoveDiagnostic | null>(null);
  const [awaitingReply, setAwaitingReply] = useState(false);

  const currentFen = useMemo(
    () =>
      boardToFen(
        gameState.board,
        gameState.turn,
        gameState.halfMoveClock,
        gameState.fullMoveNumber
      ),
    [gameState]
  );

  const { analysis } = useGrandmasterAnalyzer({
    enabled: analyzerEnabled,
    fen: currentFen,
    targetDepth: 14,
    multiPv: 3,
  });

  useEffect(() => {
    setGameState(parseFen(activePuzzle.fen));
    setStepIdx(0);
    setLastMove(null);
    setStatus('solving');
    setHintLevel(0);
    setDiagnostic(null);
    setAwaitingReply(false);
    setSelectedLineIdx(0);
  }, [activePuzzle.id, activePuzzle.fen]);

  const handleReset = () => {
    setGameState(parseFen(activePuzzle.fen));
    setStepIdx(0);
    setLastMove(null);
    setStatus('solving');
    setHintLevel(0);
    setDiagnostic(null);
    setAwaitingReply(false);
  };

  const hintSquares: Square[] = useMemo(() => {
    if (hintLevel < 2 || status === 'solved') return [];
    const expected = activePuzzle.solution[stepIdx];
    if (!expected) return [];
    const parsed = parseIccsMove(expected);
    return parsed ? [parsed.from, parsed.to] : [];
  }, [hintLevel, status, activePuzzle.solution, stepIdx]);

  const engineArrows: BoardArrow[] = useMemo(() => {
    if (!analyzerEnabled || !showEngineArrow || analysis.lines.length === 0) return [];
    const chosen = analysis.lines[selectedLineIdx] ?? analysis.lines[0];
    const firstMove = chosen?.pvMoves[0];
    if (!firstMove) return [];
    return [{ from: firstMove.from, to: firstMove.to, color: 'jade' }];
  }, [analyzerEnabled, showEngineArrow, analysis.lines, selectedLineIdx]);

  const handleMove = (from: Square, to: Square, move: Move) => {
    if (status === 'solved' || awaitingReply) return;
    setDiagnostic(null);

    const expectedIccs = activePuzzle.solution[stepIdx];
    const applied = applyMove(gameState, from, to);
    if ('legal' in applied) {
      setDiagnostic(applied);
      return;
    }

    const isExactMatch = move.iccs === expectedIccs;
    const isImmediateMate = applied.state.status === 'red_wins';

    if (!isExactMatch && !isImmediateMate) {
      tabletopAudio.play('blocked');
      setStatus('wrong');
      return;
    }

    setStatus('solving');
    setGameState(applied.state);
    setLastMove(applied.move);
    setHintLevel(0);

    const nextStep = stepIdx + 1;
    if (isImmediateMate || nextStep >= activePuzzle.solution.length) {
      tabletopAudio.play('victory');
      setStatus('solved');
      solvePuzzle(activePuzzle.id);
      return;
    }

    if (applied.state.inCheck) tabletopAudio.play('check');
    else if (applied.move.captured) tabletopAudio.play('capture');
    else tabletopAudio.play('move');

    const replyIccs = activePuzzle.solution[nextStep];
    setAwaitingReply(true);
    setTimeout(() => {
      const replyRes = applyIccsMove(applied.state, replyIccs);
      if ('state' in replyRes) {
        setGameState(replyRes.state);
        setLastMove(replyRes.move);
        setStepIdx(nextStep + 1);
        if (replyRes.move.captured) tabletopAudio.play('capture');
        else tabletopAudio.play('move');
      }
      setAwaitingReply(false);
    }, 460);
  };

  const goToNextPuzzle = () => {
    const idx = filteredPuzzles.findIndex((p) => p.id === activePuzzle.id);
    if (idx >= 0 && idx < filteredPuzzles.length - 1) {
      setSelectedId(filteredPuzzles[idx + 1].id);
    }
  };

  const jumpToNextUnsolved = () => {
    const unsolved = CURATED_PUZZLES.find((p) => !progress.solvedPuzzles.includes(p.id));
    if (unsolved) {
      setDifficultyFilter('All');
      setThemeFilter('All');
      setSelectedId(unsolved.id);
    }
  };

  const jumpToDailyPuzzle = () => {
    setDifficultyFilter('All');
    setThemeFilter('All');
    setSelectedId(dailyPuzzle.id);
  };

  const diffBadge = (d: PuzzleDifficulty) => {
    if (d === 'Beginner') return 'bg-[#E3F0EB] text-[#215245] border-[#BBD8CD]';
    if (d === 'Intermediate') return 'bg-[#F5EBD6] text-[#8A5F1B] border-[#DFC797]';
    return 'bg-[#F7E4E1] text-[#8F1F19] border-[#E7C0BA]';
  };

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="scroll-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#2F6F5E]">
              <Target className="w-4 h-4" />
              <span>Curated Tactical Dojo · r/xiangqi, Shiqing Yaqu, Tangerine &amp; Plum Blossom</span>
            </div>
            <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1D242B] mt-0.5">
              50 Verified Killing Methods &amp; Tactical Puzzles
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={jumpToDailyPuzzle}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F5EBD6] hover:bg-[#EDE0C2] border border-[#DFC797] text-xs font-semibold text-[#7D5515] cursor-pointer transition-colors"
            >
              <Calendar className="w-3.5 h-3.5 text-[#B62E26]" />
              <span>Daily #{String(dailyPuzzle.number).padStart(2, '0')}</span>
            </button>

            <button
              type="button"
              onClick={jumpToNextUnsolved}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FBF8F1] hover:bg-[#ECE3D0] border border-[#D4C5AA] text-xs font-semibold text-[#1D242B] cursor-pointer transition-colors"
            >
              <Shuffle className="w-3.5 h-3.5 text-[#2F6F5E]" />
              <span>Next Unsolved</span>
            </button>

            <div className="px-3 py-1.5 rounded-xl bg-[#E3F0EB] border border-[#BBD8CD] text-xs font-semibold text-[#215245]">
              {progress.solvedPuzzles.length} / {CURATED_PUZZLES.length} Solved
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#E4D9C5]/80">
          <div className="flex bg-[#ECE3D0] p-0.5 rounded-xl border border-[#D9CEBA]">
            {DIFFICULTIES.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDifficultyFilter(d)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  difficultyFilter === d
                    ? 'bg-[#1D242B] text-[#FBF8F1]'
                    : 'text-[#555B61] hover:text-[#1D242B]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <select
            value={themeFilter}
            onChange={(e) => setThemeFilter(e.target.value as PuzzleTheme | 'All')}
            aria-label="Filter puzzles by tactical motif"
            className="px-3 py-1.5 rounded-xl text-xs font-medium bg-[#FBF8F1] border border-[#D4C5AA] text-[#1D242B] cursor-pointer"
          >
            <option value="All">All Killing Motifs ({CURATED_PUZZLES.length})</option>
            {allThemes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 3-Column Dojo Workspace: Puzzle List | Board (+ Optional Eval Bar) | Briefing + Grandmaster Analyzer */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Compact Scrollable Puzzle Index */}
        <div className="lg:col-span-3 scroll-card rounded-2xl p-3 max-h-[680px] overflow-y-auto space-y-1.5 order-3 lg:order-1">
          <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A7469] flex justify-between">
            <span>Puzzles ({filteredPuzzles.length})</span>
            <span>Status</span>
          </div>
          {filteredPuzzles.map((p) => {
            const isSolved = progress.solvedPuzzles.includes(p.id);
            const isActive = p.id === activePuzzle.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-2 ${
                  isActive
                    ? 'bg-[#1D242B] text-[#FBF8F1] border-[#1D242B] shadow-xs'
                    : 'bg-[#FBF8F1]/80 text-[#1D242B] border-[#E4D9C5] hover:bg-[#EFE6D4]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`font-mono text-[11px] ${
                        isActive ? 'text-[#DFB96E]' : 'text-[#8A7D66]'
                      }`}
                    >
                      #{String(p.number).padStart(2, '0')}
                    </span>
                    <span className="text-xs font-semibold truncate">{p.title}</span>
                  </div>
                  <div
                    className={`text-[11px] truncate mt-0.5 ${
                      isActive ? 'text-[#C6C2B9]' : 'text-[#6B675E]'
                    }`}
                  >
                    {p.theme}
                  </div>
                </div>
                {isSolved ? (
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      isActive ? 'text-[#6EC9AE]' : 'text-[#2F6F5E]'
                    }`}
                  />
                ) : (
                  <span
                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md border shrink-0 ${
                      isActive
                        ? 'border-white/25 text-white/80'
                        : diffBadge(p.difficulty)
                    }`}
                  >
                    {p.difficulty[0]}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* CENTER: Optional Eval Bar + Handcrafted Xiangqi Board */}
        <div className="lg:col-span-5 flex flex-col items-center order-1 lg:order-2">
          <div className="w-full max-w-[540px] flex items-stretch gap-2.5">
            {analyzerEnabled && (
              <EvalBar
                redAdvantageCp={analysis.redAdvantageCp}
                mateIn={analysis.mateIn}
                analyzing={analysis.analyzing}
                className="shrink-0"
              />
            )}
            <div className="flex-1 min-w-0">
              <XiangqiBoard
                gameState={gameState}
                skin={skin}
                interactive={status !== 'solved' && !awaitingReply}
                allowedSide="red"
                lastMove={lastMove}
                hintSquares={hintSquares}
                arrows={engineArrows}
                onMove={handleMove}
                onIllegalMove={(diag) => setDiagnostic(diag)}
              />
            </div>
          </div>
        </div>

        {/* RIGHT: Puzzle Brief, Progressive Hints & Optional Grandmaster Analyzer */}
        <div className="lg:col-span-4 space-y-4 order-2 lg:order-3">
          <div className="scroll-card rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${diffBadge(
                  activePuzzle.difficulty
                )}`}
              >
                {activePuzzle.difficulty}
              </span>
              <span className="font-mono text-xs text-[#7A7469]">
                Puzzle #{String(activePuzzle.number).padStart(2, '0')}
              </span>
            </div>

            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#1D242B]">
                {activePuzzle.title}
              </h2>
              <div className="text-xs font-medium text-[#8A5F1B] mt-1">
                {activePuzzle.theme} · {activePuzzle.sourceNote}
              </div>
            </div>

            <div className="rounded-xl bg-[#F4EDE0] border border-[#E2D6C1] px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#1D242B]">
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                    status === 'solved' ? 'bg-[#2F6F5E]' : 'bg-[#B62E26]'
                  }`}
                />
                <span>
                  {status === 'solved'
                    ? 'Solved — Checkmate Verified'
                    : activePuzzle.goalDescription}
                </span>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#5A564E] hover:text-[#1D242B] cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>

            {/* Interactive Feedback States */}
            <AnimatePresence mode="wait">
              {diagnostic && (
                <motion.div
                  key="diag"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-xl bg-[#FDF3E3] border border-[#E0B36B] p-3.5 flex items-start gap-2.5 text-xs"
                >
                  <AlertCircle className="w-4 h-4 text-[#B86A14] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-[#7A4409]">{diagnostic.title}</div>
                    <div className="text-[#5C4422] mt-0.5">{diagnostic.message}</div>
                  </div>
                </motion.div>
              )}

              {status === 'wrong' && (
                <motion.div
                  key="wrong"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-xl bg-[#F7E4E1] border border-[#E2B0A9] p-3.5 text-xs text-[#7D1D17]"
                >
                  <div className="font-bold">Not the sharpest line!</div>
                  <p className="mt-0.5">
                    Look for a forcing check or sacrifice that leaves Black zero escape. Try again
                    or reveal a concept hint below.
                  </p>
                </motion.div>
              )}

              {status === 'solved' && (
                <motion.div
                  key="solved"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-xl bg-[#E3F0EB] border border-[#96C7B5] p-4 space-y-3"
                >
                  <div className="flex items-start gap-2.5">
                    <Sparkles className="w-5 h-5 text-[#2F6F5E] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-editorial text-lg font-semibold text-[#1B493C]">
                        Checkmate! Brilliant Finish
                      </div>
                      <p className="text-xs text-[#2B574B] mt-1 leading-relaxed">
                        {activePuzzle.explanation}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={goToNextPuzzle}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2F6F5E] hover:bg-[#215245] text-[#FBF8F1] font-semibold text-sm transition-colors cursor-pointer"
                  >
                    <span>Next Puzzle</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Progressive 2-Stage Hint Buttons */}
            {status !== 'solved' && (
              <div className="space-y-2.5 pt-2 border-t border-[#E4D9C5]">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setHintLevel((h) => (h < 1 ? 1 : h))}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#F5EBD6] hover:bg-[#EDE0C2] border border-[#DFC797] text-xs font-semibold text-[#7D5515] transition-colors cursor-pointer"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    <span>Concept Hint</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHintLevel(2)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#FBF8F1] hover:bg-[#ECE3D0] border border-[#D4C5AA] text-xs font-semibold text-[#3C4045] transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Highlight Move</span>
                  </button>
                </div>

                {hintLevel >= 1 && (
                  <div className="rounded-xl bg-[#FBF6E9] border border-[#E3CFA4] p-3.5 text-xs text-[#4C3F27] leading-relaxed">
                    <span className="font-bold text-[#8A5F1B] mr-1">Hint:</span>
                    {activePuzzle.conceptHint}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Optional Grandmaster Fairy-Stockfish Explorer */}
          <GrandmasterPanel
            enabled={analyzerEnabled}
            onToggleEnabled={() => setAnalyzerEnabled((v) => !v)}
            showArrow={showEngineArrow}
            onToggleArrow={() => setShowEngineArrow((v) => !v)}
            analysis={analysis}
            selectedLineIdx={selectedLineIdx}
            onSelectLine={(idx) => {
              setSelectedLineIdx(idx);
              setShowEngineArrow(true);
            }}
            compact
          />
        </div>
      </div>
    </div>
  );
}
