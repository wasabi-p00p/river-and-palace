'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Copy,
  Check,
  FlipVertical2,
  MessageSquareText,
  RotateCcw,
  Sparkles,
  Swords,
  Undo2,
} from 'lucide-react';
import { XiangqiBoard } from '@/components/board/XiangqiBoard';
import { useAppProgress } from '@/components/providers/AppProvider';
import { INITIAL_FEN } from '@/lib/xiangqi/constants';
import {
  applyIccsMove,
  applyMove,
  boardToFen,
  parseFen,
} from '@/lib/xiangqi/engine';
import { Color, GameState, IllegalMoveDiagnostic, Move, Square } from '@/lib/xiangqi/types';
import { BOT_PROFILES, BotDifficulty } from '@/lib/engine/ai';
import { generateCoachInsight } from '@/lib/engine/coach';
import { useEngineWorker } from '@/lib/engine/useEngineWorker';
import { tabletopAudio } from '@/lib/audio';

const DIFFICULTY_LIST: BotDifficulty[] = ['apprentice', 'scout', 'tactician', 'master'];

export default function PlayAIPage() {
  const { progress, skin, setCoachEnabled, recordGameResult } = useAppProgress();
  const { requestMove, thinking } = useEngineWorker();

  const [difficulty, setDifficulty] = useState<BotDifficulty>('scout');
  const [playerColor, setPlayerColor] = useState<Color>('red');
  const [flipped, setFlipped] = useState(false);

  const [history, setHistory] = useState<GameState[]>(() => [parseFen(INITIAL_FEN)]);
  const [diagnostic, setDiagnostic] = useState<IllegalMoveDiagnostic | null>(null);
  const [copiedFen, setCopiedFen] = useState(false);
  const [recordedGameOver, setRecordedGameOver] = useState(false);

  const gameState = history[history.length - 1];
  const lastMove: Move | null =
    gameState.moveHistory.length > 0
      ? gameState.moveHistory[gameState.moveHistory.length - 1]
      : null;

  const coachInsight = useMemo(
    () => generateCoachInsight(gameState, lastMove, playerColor),
    [gameState, lastMove, playerColor]
  );

  const startNewGame = useCallback(
    (nextColor: Color = playerColor, nextDiff: BotDifficulty = difficulty) => {
      setPlayerColor(nextColor);
      setDifficulty(nextDiff);
      setFlipped(nextColor === 'black');
      setHistory([parseFen(INITIAL_FEN)]);
      setDiagnostic(null);
      setRecordedGameOver(false);
    },
    [playerColor, difficulty]
  );

  // Trigger AI response whenever it's the bot's turn
  useEffect(() => {
    if (gameState.status !== 'playing') {
      if (!recordedGameOver) {
        const won =
          (gameState.status === 'red_wins' && playerColor === 'red') ||
          (gameState.status === 'black_wins' && playerColor === 'black');
        recordGameResult(won);
        setRecordedGameOver(true);
        tabletopAudio.play(won ? 'victory' : 'check');
      }
      return;
    }

    if (gameState.turn === playerColor) return;

    let cancelled = false;
    const fen = boardToFen(
      gameState.board,
      gameState.turn,
      gameState.halfMoveClock,
      gameState.fullMoveNumber
    );

    const timer = setTimeout(async () => {
      const res = await requestMove(fen, difficulty, 1100);
      if (cancelled || !res.bestMoveIccs) return;
      const applied = applyIccsMove(gameState, res.bestMoveIccs);
      if ('state' in applied) {
        setHistory((prev) => [...prev, applied.state]);
        if (applied.state.inCheck) tabletopAudio.play('check');
        else if (applied.move.captured) tabletopAudio.play('capture');
        else tabletopAudio.play('move');
      }
    }, 260);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [gameState, playerColor, difficulty, requestMove, recordedGameOver, recordGameResult]);

  const handlePlayerMove = (from: Square, to: Square) => {
    if (gameState.status !== 'playing' || gameState.turn !== playerColor || thinking) {
      return;
    }
    const res = applyMove(gameState, from, to);
    if ('legal' in res) {
      setDiagnostic(res);
      return;
    }
    setDiagnostic(null);
    setHistory((prev) => [...prev, res.state]);
    if (res.state.inCheck) tabletopAudio.play('check');
    else if (res.move.captured) tabletopAudio.play('capture');
    else tabletopAudio.play('move');
  };

  const handleUndo = () => {
    if (thinking || history.length <= 1) return;
    // Undo back to player's previous turn (2 plies if bot already replied)
    const stepsBack = gameState.turn === playerColor && history.length >= 3 ? 2 : 1;
    setHistory((prev) => prev.slice(0, Math.max(1, prev.length - stepsBack)));
    setDiagnostic(null);
    setRecordedGameOver(false);
  };

  const handleCopyFen = () => {
    const fen = boardToFen(
      gameState.board,
      gameState.turn,
      gameState.halfMoveClock,
      gameState.fullMoveNumber
    );
    navigator.clipboard?.writeText(fen).catch(() => {});
    setCopiedFen(true);
    setTimeout(() => setCopiedFen(false), 1800);
  };

  const bot = BOT_PROFILES[difficulty];
  const coachToneStyle =
    coachInsight.tone === 'celebrate'
      ? 'bg-[#E3F0EB] border-[#96C7B5] text-[#1D4D3F]'
      : coachInsight.tone === 'warning'
      ? 'bg-[#F7E4E1] border-[#E2B0A9] text-[#7D1D17]'
      : coachInsight.tone === 'tip'
      ? 'bg-[#F5EBD6] border-[#DFC797] text-[#5C4419]'
      : 'bg-[#FBF8F1] border-[#DFD3BC] text-[#3A4046]';

  return (
    <div className="space-y-6">
      {/* Top Match Setup Strip */}
      <div className="scroll-card rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#B62E26]">
            <Swords className="w-4 h-4" />
            <span>Skirmish Table · Local Web Worker Engine</span>
          </div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1D242B] mt-0.5">
            Play vs. {bot.name}{' '}
            <span className="font-hanzi text-lg text-[#8A5F1B] font-medium ml-1">
              {bot.hanziTitle}
            </span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Play as Red / Black */}
          <div className="flex bg-[#ECE3D0] p-0.5 rounded-xl border border-[#D9CEBA] text-xs font-semibold">
            <button
              type="button"
              onClick={() => startNewGame('red', difficulty)}
              className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                playerColor === 'red'
                  ? 'bg-[#B62E26] text-[#FBF8F1]'
                  : 'text-[#555B61] hover:text-[#1D242B]'
              }`}
            >
              Play Red (1st)
            </button>
            <button
              type="button"
              onClick={() => startNewGame('black', difficulty)}
              className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                playerColor === 'black'
                  ? 'bg-[#1D242B] text-[#FBF8F1]'
                  : 'text-[#555B61] hover:text-[#1D242B]'
              }`}
            >
              Play Black (2nd)
            </button>
          </div>

          <button
            type="button"
            onClick={() => startNewGame(playerColor, difficulty)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1D242B] hover:bg-[#313B45] text-[#FBF8F1] text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> New Game
          </button>
        </div>
      </div>

      {/* Main Board + Controls Grid */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Opponent Selector + Live Coach */}
        <div className="lg:col-span-4 space-y-4 order-2 lg:order-1">
          {/* AI Opponent Cards */}
          <div className="scroll-card rounded-2xl p-4 space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7A7469] px-1">
              Select Opponent Personality
            </div>
            <div className="grid grid-cols-2 gap-2">
              {DIFFICULTY_LIST.map((id) => {
                const prof = BOT_PROFILES[id];
                const active = id === difficulty;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => startNewGame(playerColor, id)}
                    className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#1D242B] text-[#FBF8F1] border-[#1D242B]'
                        : 'bg-[#FBF8F1] text-[#1D242B] border-[#E2D6C1] hover:bg-[#EFE6D4]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold truncate">{prof.name}</span>
                    </div>
                    <div
                      className={`text-[11px] mt-0.5 ${
                        active ? 'text-[#DFB96E]' : 'text-[#8A5F1B]'
                      }`}
                    >
                      {prof.eloLabel}
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#5A5E63] px-1 pt-1 leading-relaxed">
              {bot.tagline}
            </p>
          </div>

          {/* OnBoard-Inspired Plain-English Live Coach */}
          <div className="scroll-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#2F6F5E]">
                <MessageSquareText className="w-4 h-4" />
                <span>Live Tabletop Coach</span>
              </div>
              <button
                type="button"
                onClick={() => setCoachEnabled(!progress.coachEnabled)}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors ${
                  progress.coachEnabled
                    ? 'bg-[#2F6F5E] text-[#FBF8F1] border-[#2F6F5E]'
                    : 'bg-[#ECE3D0] text-[#5A564E] border-[#D4C5AA]'
                }`}
              >
                {progress.coachEnabled ? 'On' : 'Off'}
              </button>
            </div>

            {progress.coachEnabled ? (
              <div className={`rounded-xl border p-3.5 space-y-1.5 ${coachToneStyle}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{coachInsight.headline}</span>
                </div>
                <p className="text-xs leading-relaxed opacity-95">{coachInsight.body}</p>
                <div className="pt-1 text-[11px] font-mono opacity-75">
                  Eval: {coachInsight.advantageLabel}
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#6B675E] italic">
                Coach commentary is paused for quiet classical study.
              </p>
            )}

            {diagnostic && (
              <div className="rounded-xl bg-[#FDF3E3] border border-[#E0B36B] p-3 flex items-start gap-2 text-xs">
                <AlertCircle className="w-4 h-4 text-[#B86A14] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-[#7A4409]">{diagnostic.title}</div>
                  <div className="text-[#5C4422]">{diagnostic.message}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* CENTER: Live Board */}
        <div className="lg:col-span-5 flex flex-col items-center order-1 lg:order-2">
          <div className="w-full max-w-[540px]">
            {/* Top Status Bar */}
            <div className="mb-2.5 px-2 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 font-semibold text-[#1D242B]">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    gameState.turn === 'red' ? 'bg-[#B62E26]' : 'bg-[#1D242B]'
                  }`}
                />
                <span>
                  {gameState.status !== 'playing'
                    ? gameState.statusReason
                    : thinking
                    ? `${bot.name} is calculating…`
                    : gameState.turn === playerColor
                    ? 'Your turn to move'
                    : `${bot.name}'s turn`}
                </span>
              </div>
              {gameState.inCheck && gameState.status === 'playing' && (
                <span className="px-2 py-0.5 rounded-md bg-[#B62E26] text-[#FBF8F1] text-[11px] font-bold">
                  CHECK!
                </span>
              )}
            </div>

            <XiangqiBoard
              gameState={gameState}
              skin={skin}
              interactive={
                gameState.status === 'playing' &&
                gameState.turn === playerColor &&
                !thinking
              }
              flipped={flipped}
              allowedSide={playerColor}
              lastMove={lastMove}
              onMove={handlePlayerMove}
              onIllegalMove={(d) => setDiagnostic(d)}
            />

            {/* Board Utility Controls */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={thinking || history.length <= 1}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FBF8F1] hover:bg-[#ECE3D0] border border-[#D4C5AA] text-xs font-semibold text-[#3C4045] disabled:opacity-40 cursor-pointer"
                >
                  <Undo2 className="w-3.5 h-3.5" /> Undo
                </button>
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FBF8F1] hover:bg-[#ECE3D0] border border-[#D4C5AA] text-xs font-semibold text-[#3C4045] cursor-pointer"
                >
                  <FlipVertical2 className="w-3.5 h-3.5" /> Flip
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopyFen}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FBF8F1] hover:bg-[#ECE3D0] border border-[#D4C5AA] text-xs font-medium text-[#5A564E] cursor-pointer"
              >
                {copiedFen ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#2F6F5E]" /> Copied FEN
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy FEN
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Move History Scroll */}
        <div className="lg:col-span-3 scroll-card rounded-2xl p-4 space-y-3 order-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7A7469]">
              Game Record (棋谱)
            </span>
            <span className="font-mono text-xs text-[#6B675E]">
              {gameState.moveHistory.length} plies
            </span>
          </div>

          {gameState.moveHistory.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#7A7469] space-y-1.5">
              <Sparkles className="w-5 h-5 mx-auto text-[#C1913B]" />
              <p>Make your opening move on the cedar board.</p>
            </div>
          ) : (
            <div className="max-h-[460px] overflow-y-auto space-y-1 pr-1">
              {Array.from({
                length: Math.ceil(gameState.moveHistory.length / 2),
              }).map((_, pairIdx) => {
                const redMove = gameState.moveHistory[pairIdx * 2];
                const blackMove = gameState.moveHistory[pairIdx * 2 + 1];
                return (
                  <div
                    key={pairIdx}
                    className="grid grid-cols-12 items-center gap-1 text-xs py-1.5 px-2 rounded-lg odd:bg-[#F3EBDC]/65"
                  >
                    <span className="col-span-2 font-mono text-[11px] text-[#8A7D66]">
                      {pairIdx + 1}.
                    </span>
                    <div className="col-span-5 flex items-center gap-1.5">
                      <span className="font-hanzi font-semibold text-[#B62E26]">
                        {redMove.hanziNotation}
                      </span>
                      <span className="font-mono text-[10px] text-[#7A7469]">
                        {redMove.notation}
                      </span>
                    </div>
                    <div className="col-span-5 flex items-center gap-1.5">
                      {blackMove ? (
                        <>
                          <span className="font-hanzi font-semibold text-[#1D242B]">
                            {blackMove.hanziNotation}
                          </span>
                          <span className="font-mono text-[10px] text-[#7A7469]">
                            {blackMove.notation}
                          </span>
                        </>
                      ) : (
                        <span className="text-[#AAA192]">…</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
