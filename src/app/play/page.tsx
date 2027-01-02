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
  Upload,
} from 'lucide-react';
import { BoardArrow, XiangqiBoard } from '@/components/board/XiangqiBoard';
import { EvalBar } from '@/components/analysis/EvalBar';
import { GrandmasterPanel } from '@/components/analysis/GrandmasterPanel';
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
import { useGrandmasterAnalyzer } from '@/lib/engine/useGrandmasterAnalyzer';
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

  // Grandmaster Fairy-Stockfish WASM Analyzer state
  const [analyzerEnabled, setAnalyzerEnabled] = useState(true);
  const [showEngineArrow, setShowEngineArrow] = useState(false);
  const [selectedLineIdx, setSelectedLineIdx] = useState(0);
  const [showFenImport, setShowFenImport] = useState(false);
  const [fenDraft, setFenDraft] = useState('');
  const [fenError, setFenError] = useState<string | null>(null);

  const gameState = history[history.length - 1];
  const lastMove: Move | null =
    gameState.moveHistory.length > 0
      ? gameState.moveHistory[gameState.moveHistory.length - 1]
      : null;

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

  // Reset selected line to top PV on new board position
  useEffect(() => {
    setSelectedLineIdx(0);
  }, [currentFen]);

  const engineArrows: BoardArrow[] = useMemo(() => {
    if (!analyzerEnabled || !showEngineArrow || analysis.lines.length === 0) return [];
    const chosen = analysis.lines[selectedLineIdx] ?? analysis.lines[0];
    const firstMove = chosen?.pvMoves[0];
    if (!firstMove) return [];
    return [{ from: firstMove.from, to: firstMove.to, color: 'jade' }];
  }, [analyzerEnabled, showEngineArrow, analysis.lines, selectedLineIdx]);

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
    const timer = setTimeout(async () => {
      const res = await requestMove(currentFen, difficulty, 1100);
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
  }, [gameState, currentFen, playerColor, difficulty, requestMove, recordedGameOver, recordGameResult]);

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
    const stepsBack = gameState.turn === playerColor && history.length >= 3 ? 2 : 1;
    setHistory((prev) => prev.slice(0, Math.max(1, prev.length - stepsBack)));
    setDiagnostic(null);
    setRecordedGameOver(false);
  };

  const handleCopyFen = () => {
    navigator.clipboard?.writeText(currentFen).catch(() => {});
    setCopiedFen(true);
    setTimeout(() => setCopiedFen(false), 1800);
  };

  const handleLoadFen = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsed = parseFen(fenDraft.trim());
      setHistory([parsed]);
      setPlayerColor(parsed.turn);
      setFlipped(parsed.turn === 'black');
      setDiagnostic(null);
      setRecordedGameOver(false);
      setFenError(null);
      setShowFenImport(false);
      setFenDraft('');
    } catch (err) {
      setFenError(err instanceof Error ? err.message : 'Invalid Xiangqi FEN string');
    }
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
            <span>Skirmish Table · Fairy-Stockfish WASM Analyzer</span>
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
        <div className="lg:col-span-3 space-y-4 order-2 lg:order-1">
          {/* AI Opponent Cards */}
          <div className="scroll-card rounded-2xl p-4 space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7A7469] px-1">
              Opponent Personality
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
              {DIFFICULTY_LIST.map((id) => {
                const prof = BOT_PROFILES[id];
                const active = id === difficulty;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => startNewGame(playerColor, id)}
                    className={`text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      active
                        ? 'bg-[#1D242B] text-[#FBF8F1] border-[#1D242B]'
                        : 'bg-[#FBF8F1] text-[#1D242B] border-[#E2D6C1] hover:bg-[#EFE6D4]'
                    }`}
                  >
                    <span className="text-xs font-semibold truncate">{prof.name}</span>
                    <span
                      className={`text-[10.5px] shrink-0 ${
                        active ? 'text-[#DFB96E]' : 'text-[#8A5F1B]'
                      }`}
                    >
                      {prof.eloLabel.split('·')[1]?.trim() ?? prof.eloLabel}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#5A5E63] px-1 pt-0.5 leading-relaxed">
              {bot.tagline}
            </p>
          </div>

          {/* OnBoard-Inspired Plain-English Live Coach */}
          <div className="scroll-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#2F6F5E]">
                <MessageSquareText className="w-4 h-4" />
                <span>Live Coach</span>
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
                <div className="text-xs font-bold">{coachInsight.headline}</div>
                <p className="text-xs leading-relaxed opacity-95">{coachInsight.body}</p>
                <div className="pt-1 text-[11px] font-mono opacity-75">
                  {coachInsight.advantageLabel}
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#6B675E] italic">
                Coach commentary paused for quiet study.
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

        {/* CENTER: Eval Bar + Handcrafted Board */}
        <div className="lg:col-span-5 flex flex-col items-center order-1 lg:order-2">
          <div className="w-full max-w-[560px]">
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

            {/* Eval Bar + Cedar Board Side-by-Side */}
            <div className="flex items-stretch gap-2.5">
              {analyzerEnabled && (
                <EvalBar
                  redAdvantageCp={analysis.redAdvantageCp}
                  mateIn={analysis.mateIn}
                  flipped={flipped}
                  analyzing={analysis.analyzing}
                  className="shrink-0"
                />
              )}

              <div className="flex-1 min-w-0">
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
                  arrows={engineArrows}
                  onMove={handlePlayerMove}
                  onIllegalMove={(d) => setDiagnostic(d)}
                />
              </div>
            </div>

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

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowFenImport((v) => !v);
                    setFenError(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FBF8F1] hover:bg-[#ECE3D0] border border-[#D4C5AA] text-xs font-medium text-[#5A564E] cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" /> Load FEN
                </button>
                <button
                  type="button"
                  onClick={handleCopyFen}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FBF8F1] hover:bg-[#ECE3D0] border border-[#D4C5AA] text-xs font-medium text-[#5A564E] cursor-pointer"
                >
                  {copiedFen ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#2F6F5E]" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy FEN
                    </>
                  )}
                </button>
              </div>
            </div>

            {showFenImport && (
              <form
                onSubmit={handleLoadFen}
                className="mt-3 scroll-card rounded-xl p-3 space-y-2"
              >
                <div className="text-[11px] font-semibold text-[#6B6458]">
                  Paste any Xiangqi FEN (e.g. from r/xiangqi) to analyze with Fairy-Stockfish:
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={fenDraft}
                    onChange={(e) => setFenDraft(e.target.value)}
                    placeholder="rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w - - 0 1"
                    className="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-[#FBF8F1] border border-[#D4C5AA] text-xs font-mono text-[#1D242B]"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-lg bg-[#2F6F5E] hover:bg-[#215245] text-[#FBF8F1] text-xs font-semibold cursor-pointer shrink-0"
                  >
                    Analyze
                  </button>
                </div>
                {fenError && <div className="text-xs text-[#B62E26]">{fenError}</div>}
              </form>
            )}
          </div>
        </div>

        {/* RIGHT: Grandmaster Fairy-Stockfish Analyzer + Move History */}
        <div className="lg:col-span-4 space-y-4 order-3">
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
          />

          <div className="scroll-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7A7469]">
                Game Record (棋谱)
              </span>
              <span className="font-mono text-xs text-[#6B675E]">
                {gameState.moveHistory.length} plies
              </span>
            </div>

            {gameState.moveHistory.length === 0 ? (
              <div className="py-6 text-center text-xs text-[#7A7469] space-y-1.5">
                <Sparkles className="w-5 h-5 mx-auto text-[#C1913B]" />
                <p>Make your opening move on the cedar board.</p>
              </div>
            ) : (
              <div className="max-h-[300px] overflow-y-auto space-y-1 pr-1">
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
    </div>
  );
}
