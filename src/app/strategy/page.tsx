'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Flame,
  GraduationCap,
  PlayCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { STRATEGY_LESSONS, StrategyLesson } from '@/data/strategyLessons';
import { XiangqiBoard } from '@/components/board/XiangqiBoard';
import { useAppProgress } from '@/components/providers/AppProvider';
import { applyMove, parseFen } from '@/lib/xiangqi/engine';
import { GameState, Move, Square } from '@/lib/xiangqi/types';
import { tabletopAudio } from '@/lib/audio';

export default function StrategyHallPage() {
  const { progress, skin, completeLesson } = useAppProgress();

  const [lessonIdx, setLessonIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const lesson: StrategyLesson = STRATEGY_LESSONS[lessonIdx];
  const step = lesson.steps[stepIdx];

  const [gameState, setGameState] = useState<GameState>(() => parseFen(step.fen));
  const [stepCompleted, setStepCompleted] = useState(false);
  const [lastMove, setLastMove] = useState<Move | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setGameState(parseFen(step.fen));
    setStepCompleted(!step.expectedMoveIccs);
    setLastMove(null);
    setFeedback(null);
  }, [lesson.id, stepIdx, step.fen, step.expectedMoveIccs]);

  const handleLessonSelect = (idx: number) => {
    setLessonIdx(idx);
    setStepIdx(0);
  };

  const handleMove = (from: Square, to: Square, move: Move) => {
    if (!step.expectedMoveIccs || stepCompleted) return;
    if (move.iccs !== step.expectedMoveIccs) {
      tabletopAudio.play('blocked');
      setFeedback('Not quite the strategic move shown—follow the highlighted arrow on the board!');
      return;
    }

    const res = applyMove(gameState, from, to);
    if ('state' in res) {
      setGameState(res.state);
      setLastMove(res.move);
      setStepCompleted(true);
      setFeedback(null);
      if (stepIdx === lesson.steps.length - 1) {
        tabletopAudio.play('victory');
        completeLesson(lesson.id);
      } else {
        tabletopAudio.play(res.move.captured ? 'capture' : 'move');
      }
    }
  };

  const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    lesson.youtubeRef.searchQuery
  )}`;

  return (
    <div className="space-y-6">
      {/* Compact Sleek Lesson Selector Strip (keeps board cleanly above the fold) */}
      <div className="scroll-card rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Flame className="w-4 h-4 text-[#B62E26]" />
            <h1 className="font-editorial text-xl sm:text-2xl font-semibold text-[#1D242B]">
              Master Strategy Hall
            </h1>
            <span className="hidden sm:inline text-xs text-[#7A7469]">
              · Intermediate &amp; Advanced Interactive Modules
            </span>
          </div>
          <div className="px-2.5 py-1 rounded-lg bg-[#E3F0EB] border border-[#BBD8CD] text-xs font-semibold text-[#215245]">
            {progress.completedLessons.length} / {STRATEGY_LESSONS.length} Mastered
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STRATEGY_LESSONS.map((item, idx) => {
            const done = progress.completedLessons.includes(item.id);
            const active = idx === lessonIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLessonSelect(idx)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-[#1D242B] text-[#FBF8F1] border-[#1D242B] shadow-xs'
                    : 'bg-[#FBF8F1] text-[#1D242B] border-[#DFD3BC] hover:bg-[#EFE6D4]'
                }`}
              >
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                    active
                      ? 'bg-white/15 text-[#F0D395]'
                      : 'bg-[#F5EBD6] text-[#8A5F1B]'
                  }`}
                >
                  {item.category}
                </span>
                <span className="font-semibold">{item.title}</span>
                {done && (
                  <CheckCircle2
                    className={`w-3.5 h-3.5 ${active ? 'text-[#6EC9AE]' : 'text-[#2F6F5E]'}`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Strategy Study Area */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Interactive Board */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <div className="w-full max-w-[540px]">
            <XiangqiBoard
              gameState={gameState}
              skin={skin}
              interactive={Boolean(step.expectedMoveIccs) && !stepCompleted}
              allowedSide={gameState.turn}
              lastMove={lastMove}
              arrows={stepCompleted ? [] : step.arrows}
              onMove={handleMove}
            />
            <div className="mt-3 flex items-center justify-between px-2 text-xs text-[#6B6458]">
              <span>
                Step {stepIdx + 1} of {lesson.steps.length} ·{' '}
                {gameState.turn === 'red' ? 'Red' : 'Black'} to act
              </span>
              <button
                type="button"
                onClick={() => {
                  setGameState(parseFen(step.fen));
                  setStepCompleted(!step.expectedMoveIccs);
                  setLastMove(null);
                  setFeedback(null);
                }}
                className="inline-flex items-center gap-1 hover:text-[#1D242B] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Replay Step
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Commentary, Principles & YouTube Companion */}
        <div className="lg:col-span-6 space-y-4">
          <div className="scroll-card rounded-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-hanzi text-sm font-semibold text-[#8A5F1B]">
                  {lesson.hanziTitle}
                </div>
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1D242B]">
                  {lesson.title}
                </h2>
              </div>
              {step.hanziCue && (
                <div className="vermilion-seal px-3 py-1.5 rounded-xl font-hanzi text-sm font-bold shrink-0">
                  {step.hanziCue}
                </div>
              )}
            </div>

            <p className="text-sm text-[#555B61] leading-relaxed">{lesson.summary}</p>

            <div className="ink-divider" />

            {/* Current Interactive Step Card */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-editorial text-xl font-semibold text-[#1D242B]">
                  {step.title}
                </h3>
                <span className="text-xs font-mono text-[#7A7469]">
                  {stepIdx + 1} / {lesson.steps.length}
                </span>
              </div>

              <p className="text-[15px] text-[#353B41] leading-relaxed">{step.explanation}</p>

              {step.prompt && !stepCompleted && (
                <div className="rounded-xl bg-[#F5EBD6] border border-[#DFC797] p-4 text-sm text-[#4A3B1E] font-medium">
                  <span className="font-bold text-[#B62E26] mr-1.5">Your Turn:</span>
                  {step.prompt}
                </div>
              )}

              <AnimatePresence mode="wait">
                {feedback && (
                  <motion.div
                    key="fb"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="rounded-xl bg-[#F7E4E1] border border-[#E2B0A9] p-3 text-xs text-[#7D1D17] font-medium"
                  >
                    {feedback}
                  </motion.div>
                )}

                {stepCompleted && step.expectedMoveIccs && (
                  <motion.div
                    key="done"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl bg-[#E3F0EB] border border-[#96C7B5] p-3.5 flex items-center gap-2 text-xs font-semibold text-[#1E4F41]"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>
                      {stepIdx === lesson.steps.length - 1
                        ? 'Module complete! You executed every strategic key move cleanly.'
                        : 'Clean execution! Advance to the next step below.'}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Step Controls */}
              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={stepIdx === 0}
                  onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[#D4C5AA] bg-[#FBF8F1] hover:bg-[#ECE3D0] text-xs font-semibold text-[#3C4045] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous Step
                </button>

                {stepIdx < lesson.steps.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setStepIdx((s) => s + 1)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      stepCompleted
                        ? 'bg-[#2F6F5E] hover:bg-[#215245] text-[#FBF8F1]'
                        : 'bg-[#1D242B] hover:bg-[#2F3943] text-[#FBF8F1]'
                    }`}
                  >
                    <span>Next Step</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      completeLesson(lesson.id);
                      if (lessonIdx < STRATEGY_LESSONS.length - 1) {
                        handleLessonSelect(lessonIdx + 1);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl vermilion-seal text-xs font-semibold cursor-pointer"
                  >
                    <span>
                      {lessonIdx < STRATEGY_LESSONS.length - 1
                        ? 'Next Module'
                        : 'Mark Complete'}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Core Strategic Principles Scroll */}
          <div className="scroll-card rounded-2xl p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#2F6F5E]">
              <GraduationCap className="w-4 h-4" />
              <span>Strategic Principles to Remember</span>
            </div>
            <ul className="space-y-2 text-sm text-[#3E4348]">
              {lesson.keyPrinciples.map((kp, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#B62E26] mt-0.5">
                    0{i + 1}
                  </span>
                  <span className="leading-relaxed">{kp}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Curated YouTube Study Companion */}
          <div className="rounded-2xl border border-[#DFC797] bg-[#FAF3E4] p-5 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#B62E26]">
                <PlayCircle className="w-4 h-4" />
                <span>Recommended Video Study</span>
              </div>
              <div className="font-editorial text-lg font-semibold text-[#1D242B]">
                {lesson.youtubeRef.channel}
              </div>
              <div className="text-xs font-semibold text-[#6B5A3B]">
                {lesson.youtubeRef.topic}
              </div>
              <p className="text-xs text-[#555046] leading-relaxed pt-1">
                {lesson.youtubeRef.whyWatch}
              </p>
            </div>
            <a
              href={youtubeSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1D242B] hover:bg-[#313B45] text-[#FBF8F1] text-xs font-semibold transition-colors"
            >
              <span>Watch</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
