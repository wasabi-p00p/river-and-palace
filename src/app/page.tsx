'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Flame,
  Sparkles,
  Swords,
  Target,
} from 'lucide-react';
import { StoryIllustration } from '@/components/art/StoryIllustrations';
import { PieceToken } from '@/components/board/PieceToken';
import { useAppProgress } from '@/components/providers/AppProvider';
import { PIECE_INFO } from '@/lib/xiangqi/constants';
import { PieceType } from '@/lib/xiangqi/types';
import { STORY_CHAPTERS } from '@/data/storyChapters';
import { CURATED_PUZZLES } from '@/data/puzzles';
import { STRATEGY_LESSONS } from '@/data/strategyLessons';

const PIECE_ORDER: PieceType[] = [
  'general',
  'advisor',
  'elephant',
  'chariot',
  'horse',
  'cannon',
  'soldier',
];

export default function HomePage() {
  const { progress, skin, setSkin } = useAppProgress();
  const [selectedPiece, setSelectedPiece] = useState<PieceType>('cannon');
  const [previewColor, setPreviewColor] = useState<'red' | 'black'>('red');

  const nextChapterIndex = Math.min(
    progress.completedChapters.length,
    STORY_CHAPTERS.length - 1
  );
  const nextChapter = STORY_CHAPTERS[nextChapterIndex];
  const pieceInfo = PIECE_INFO[selectedPiece];

  const realms = [
    {
      href: '/story',
      eyebrow: 'Absolute Beginners',
      title: 'Story Mode',
      hanzi: '楚河故事',
      description:
        'Learn every piece, the Chu River, Horse-leg blocking, and the Cannon through 9 illustrated StoryTime chapters and hands-on mini-games.',
      progressText: `${progress.completedChapters.length} / ${STORY_CHAPTERS.length} chapters`,
      pct: Math.round((progress.completedChapters.length / STORY_CHAPTERS.length) * 100),
      icon: BookOpen,
      accent: 'text-[#B62E26] bg-[#F7E4E1] border-[#E7C0BA]',
      barColor: 'bg-[#B62E26]',
    },
    {
      href: '/puzzles',
      eyebrow: 'Beginner → Master',
      title: 'Puzzle Dojo',
      hanzi: '杀法道场',
      description:
        '50 engine-verified puzzles from r/xiangqi, Shiqing Yaqu, Secret in the Tangerine & Plum Blossom—plus on-demand Fairy-Stockfish WASM verification.',
      progressText: `${progress.solvedPuzzles.length} / ${CURATED_PUZZLES.length} solved`,
      pct: Math.round((progress.solvedPuzzles.length / CURATED_PUZZLES.length) * 100),
      icon: Target,
      accent: 'text-[#2F6F5E] bg-[#E3F0EB] border-[#BBD8CD]',
      barColor: 'bg-[#2F6F5E]',
    },
    {
      href: '/strategy',
      eyebrow: 'Intermediate → Advanced',
      title: 'Strategy Hall',
      hanzi: '布局棋理',
      description:
        'Step interactively through Central Cannon, Screen Horses, Same-Direction Cannons, Chariot file control, and Flying General endgames.',
      progressText: `${progress.completedLessons.length} / ${STRATEGY_LESSONS.length} lessons`,
      pct: Math.round((progress.completedLessons.length / STRATEGY_LESSONS.length) * 100),
      icon: Flame,
      accent: 'text-[#9A6B1E] bg-[#F5EBD6] border-[#DFC797]',
      barColor: 'bg-[#C1913B]',
    },
    {
      href: '/play',
      eyebrow: 'All Skill Levels',
      title: 'Skirmish Table',
      hanzi: '手谈对弈',
      description:
        'Play full Xiangqi matches against 4 calibrated AI personalities paired with a live OnBoard-style coach and Fairy-Stockfish WASM grandmaster analyzer.',
      progressText:
        progress.gamesPlayed > 0
          ? `${progress.gamesWon} won of ${progress.gamesPlayed} played`
          : '4 adaptive AI personalities',
      pct: progress.gamesPlayed > 0 ? Math.min(100, Math.round((progress.gamesWon / progress.gamesPlayed) * 100)) : 0,
      icon: Swords,
      accent: 'text-[#1D242B] bg-[#E6DFD2] border-[#C9BEA8]',
      barColor: 'bg-[#1D242B]',
    },
  ];

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* HERO BANNER — Modern Ink & Lacquer Scroll */}
      <section className="relative overflow-hidden rounded-3xl border border-[#D4C5AA] bg-[#FBF8F1] shadow-[0_24px_60px_-28px_rgba(44,28,16,0.28)]">
        <div className="grid lg:grid-cols-12 items-stretch">
          {/* Left Editorial Narrative Column */}
          <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center relative z-10">
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-[#F5EBD6] border border-[#DFC797] text-xs font-semibold tracking-wide text-[#8A5F1B] mb-5">
              <Sparkles className="w-3.5 h-3.5 text-[#B62E26]" />
              <span>STORYTIME XIANGQI · ALL AGES</span>
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#1D242B] leading-[1.08] tracking-tight mb-4">
              Cross the Chu River.
              <br />
              <span className="italic text-[#B62E26]">Master Chinese Chess.</span>
            </h1>

            <p className="text-[15px] sm:text-base text-[#4D5257] leading-relaxed max-w-xl mb-7">
              Start with zero prior knowledge through an illustrated, StoryTime-inspired
              storybook adventure—then sharpen your vision with classic{' '}
              <span className="font-medium text-[#1D242B]">Killing Method</span> puzzles,
              interactive opening &amp; endgame lessons, and a calm tabletop AI partner.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/story"
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl vermilion-seal font-semibold text-sm tracking-wide transition-all hover:brightness-105 active:scale-[0.99]"
              >
                <BookOpen className="w-4 h-4" />
                <span>
                  {progress.completedChapters.length === 0
                    ? 'Begin Story Mode'
                    : `Continue: Ch. ${nextChapter.number}`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/puzzles"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FBF8F1] hover:bg-[#ECE3D0] border border-[#C9B99D] text-[#1D242B] font-semibold text-sm transition-colors"
              >
                <Target className="w-4 h-4 text-[#2F6F5E]" />
                <span>Explore 50 Puzzles</span>
              </Link>
            </div>

            {/* Subtle Stats Strip */}
            <div className="mt-8 pt-6 border-t border-[#E4D9C5] grid grid-cols-3 gap-4 max-w-md">
              <div>
                <div className="font-editorial text-2xl font-semibold text-[#1D242B]">9</div>
                <div className="text-xs text-[#6B675E]">Story Chapters</div>
              </div>
              <div>
                <div className="font-editorial text-2xl font-semibold text-[#1D242B]">50</div>
                <div className="text-xs text-[#6B675E]">Verified Puzzles</div>
              </div>
              <div>
                <div className="font-editorial text-2xl font-semibold text-[#1D242B]">WASM</div>
                <div className="text-xs text-[#6B675E]">GM Analyzer</div>
              </div>
            </div>
          </div>

          {/* Right Layered Sumi-e Scroll Illustration */}
          <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[430px] border-t lg:border-t-0 lg:border-l border-[#E4D9C5]">
            <StoryIllustration scene="hero-river-palace" />
            {/* Floating Vermilion Stamp Badge */}
            <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 bg-[#FBF8F1]/92 backdrop-blur-sm border border-[#D4C5AA] rounded-2xl px-4 py-2.5 shadow-lg flex items-center gap-3">
              <div className="vermilion-seal w-9 h-9 rounded-lg flex items-center justify-center font-hanzi font-bold text-sm">
                象棋
              </div>
              <div className="leading-tight">
                <div className="text-xs font-semibold text-[#1D242B]">Xiàngqí · The Elephant Game</div>
                <div className="text-[11px] text-[#6B675E]">9×10 Intersections · 2,000 Years Old</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOUR REALMS GRID */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.16em] font-semibold text-[#8A5F1B]">
              Choose Your Path
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1D242B]">
              From First Steps to Grandmaster Patterns
            </h2>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#6B675E]">
            <Compass className="w-3.5 h-3.5 text-[#2F6F5E]" />
            <span>Progress saved automatically on this device</span>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {realms.map((realm, idx) => {
            const Icon = realm.icon;
            return (
              <motion.div
                key={realm.href}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06, duration: 0.35 }}
              >
                <Link
                  href={realm.href}
                  className="scroll-card group flex flex-col justify-between h-full rounded-2xl p-5 sm:p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#B9A482] hover:shadow-[0_18px_36px_-18px_rgba(59,40,27,0.26)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span
                        className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border ${realm.accent}`}
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="font-hanzi text-base font-bold text-[#8A7C66] group-hover:text-[#B62E26] transition-colors">
                        {realm.hanzi}
                      </span>
                    </div>

                    <div className="text-[11px] uppercase tracking-[0.14em] font-semibold text-[#7A7469] mb-1">
                      {realm.eyebrow}
                    </div>
                    <h3 className="font-editorial text-xl font-semibold text-[#1D242B] mb-2 flex items-center gap-1.5">
                      <span>{realm.title}</span>
                      <ArrowRight className="w-4 h-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-[#B62E26]" />
                    </h3>
                    <p className="text-sm text-[#555B61] leading-relaxed">
                      {realm.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E3D8C5]">
                    <div className="flex items-center justify-between text-xs font-medium text-[#5A564E] mb-1.5">
                      <span>{realm.progressText}</span>
                      {realm.pct === 100 && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#2F6F5E]" />
                      )}
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#E6DCC8] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${realm.barColor}`}
                        style={{ width: `${Math.max(realm.pct, 4)}%` }}
                      />
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* INTERACTIVE PIECE GALLERY & PROGRESSIVE SKIN PREVIEW */}
      <section className="scroll-card rounded-3xl p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <div className="text-xs uppercase tracking-[0.16em] font-semibold text-[#2F6F5E]">
              Meet the Seven Warriors
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1D242B]">
              Learn the Characters at Your Own Pace
            </h2>
            <p className="text-sm text-[#555B61] mt-1 max-w-2xl">
              Not sure about traditional Chinese calligraphy yet? Toggle between{' '}
              <strong className="text-[#1D242B]">Story Art</strong>,{' '}
              <strong className="text-[#1D242B]">Hybrid Bridge</strong>, and{' '}
              <strong className="text-[#1D242B]">Classic Carved</strong> at any moment—even
              mid-game.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Red / Black side toggle */}
            <div className="flex bg-[#ECE3D0] p-0.5 rounded-lg border border-[#D9CEBA] text-xs font-semibold">
              <button
                type="button"
                onClick={() => setPreviewColor('red')}
                className={`px-3 py-1.5 rounded-md cursor-pointer transition-all ${
                  previewColor === 'red'
                    ? 'bg-[#B62E26] text-[#FBF8F1]'
                    : 'text-[#5A564E] hover:text-[#1D242B]'
                }`}
              >
                Red Kingdom
              </button>
              <button
                type="button"
                onClick={() => setPreviewColor('black')}
                className={`px-3 py-1.5 rounded-md cursor-pointer transition-all ${
                  previewColor === 'black'
                    ? 'bg-[#1D242B] text-[#FBF8F1]'
                    : 'text-[#5A564E] hover:text-[#1D242B]'
                }`}
              >
                Black Kingdom
              </button>
            </div>
          </div>
        </div>

        {/* 7 Interactive Carved Piece Buttons */}
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-3 mb-7">
          {PIECE_ORDER.map((type) => {
            const info = PIECE_INFO[type];
            const isSelected = selectedPiece === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedPiece(type)}
                className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#FBF8F1] border-[#C1913B] shadow-md -translate-y-0.5'
                    : 'bg-[#F3EBDC]/60 border-[#DFD4BF] hover:bg-[#FBF8F1]/80'
                }`}
              >
                <PieceToken
                  piece={{ type, color: previewColor }}
                  skin={skin}
                  size={56}
                  selected={isSelected}
                />
                <div className="text-center leading-tight">
                  <div className="text-xs font-semibold text-[#1D242B]">{info.english}</div>
                  <div className="text-[11px] font-hanzi text-[#7A7469]">
                    {info.hanzi.red} / {info.hanzi.black}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Piece Spotlight Card */}
        <div className="rounded-2xl bg-[#FBF8F1] border border-[#DDD1BC] p-5 sm:p-6 grid md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-5 flex items-center justify-around gap-3 py-2 px-3 rounded-xl bg-[#EFE6D4]/70 border border-[#DFD3BC]">
            {(['story', 'hybrid', 'classic'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSkin(s)}
                className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all cursor-pointer ${
                  skin === s
                    ? 'bg-[#FBF8F1] ring-2 ring-[#C1913B] shadow-xs'
                    : 'opacity-80 hover:opacity-100'
                }`}
              >
                <PieceToken
                  piece={{ type: selectedPiece, color: previewColor }}
                  skin={s}
                  size={64}
                />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#555B61]">
                  {s === 'story' ? 'Story' : s === 'hybrid' ? 'Hybrid' : 'Classic'}
                </span>
              </button>
            ))}
          </div>

          <div className="md:col-span-7 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-hanzi text-2xl font-bold text-[#B62E26]">
                {pieceInfo.hanzi[previewColor]}
              </span>
              <h3 className="font-editorial text-2xl font-semibold text-[#1D242B]">
                {pieceInfo.storyTitle}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-[#ECE3D0] text-xs font-mono text-[#5B564D]">
                {pieceInfo.pinyin[previewColor]} · {pieceInfo.english}
              </span>
            </div>
            <p className="text-sm text-[#4D5257] italic leading-relaxed">
              “{pieceInfo.storyTagline}”
            </p>
            <div className="text-sm text-[#2D3339] bg-[#F4EDE0] rounded-xl px-4 py-3 border border-[#E2D6C1]">
              <span className="font-semibold text-[#2F6F5E] mr-1.5">Movement:</span>
              {pieceInfo.movementSummary}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
