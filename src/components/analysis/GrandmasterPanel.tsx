'use client';

import React from 'react';
import { Activity, Cpu, Eye, EyeOff, Sparkles } from 'lucide-react';
import {
  AnalysisLine,
  AnalysisSnapshot,
  formatEvalScore,
} from '@/lib/engine/fairyStockfish';

interface GrandmasterPanelProps {
  enabled: boolean;
  onToggleEnabled: () => void;
  showArrow: boolean;
  onToggleArrow: () => void;
  analysis: AnalysisSnapshot;
  selectedLineIdx: number;
  onSelectLine: (idx: number) => void;
  compact?: boolean;
}

export function GrandmasterPanel({
  enabled,
  onToggleEnabled,
  showArrow,
  onToggleArrow,
  analysis,
  selectedLineIdx,
  onSelectLine,
  compact = false,
}: GrandmasterPanelProps) {
  const formatNps = (nps: number) => {
    if (nps >= 1_000_000) return `${(nps / 1_000_000).toFixed(1)}M nps`;
    if (nps >= 1_000) return `${Math.round(nps / 1_000)}k nps`;
    return nps > 0 ? `${nps} nps` : '';
  };

  const scorePillStyle = (line: AnalysisLine) => {
    const redGood =
      line.mateIn !== null ? line.mateIn > 0 : (line.scoreCp ?? 0) >= 35;
    const blackGood =
      line.mateIn !== null ? line.mateIn < 0 : (line.scoreCp ?? 0) <= -35;
    if (redGood) return 'bg-[#B62E26] text-[#FBF8F1]';
    if (blackGood) return 'bg-[#1D242B] text-[#FBF8F1]';
    return 'bg-[#ECE3D0] text-[#3E4348] border border-[#D4C5AA]';
  };

  return (
    <div className={`scroll-card rounded-2xl ${compact ? 'p-4' : 'p-4 sm:p-5'} space-y-3`}>
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-[#1D242B] text-[#E8C273] flex items-center justify-center shrink-0">
            <Cpu className="w-4 h-4" />
          </div>
          <div className="leading-tight min-w-0">
            <div className="text-xs font-bold uppercase tracking-[0.12em] text-[#1D242B] truncate">
              Grandmaster Analyzer
            </div>
            <div className="text-[11px] text-[#7A7469] truncate">
              {enabled
                ? analysis.ready
                  ? `${analysis.engineName} · 1 Thread`
                  : 'Initializing WASM engine…'
                : 'Fairy-Stockfish WASM (Single-Threaded)'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleEnabled}
          className={`px-3 py-1 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors shrink-0 ${
            enabled
              ? 'bg-[#B62E26] text-[#FBF8F1] border-[#B62E26]'
              : 'bg-[#ECE3D0] text-[#4D5257] border-[#D4C5AA] hover:bg-[#E1D4BB]'
          }`}
        >
          {enabled ? 'Active' : 'Enable'}
        </button>
      </div>

      {!enabled ? (
        <p className="text-xs text-[#6B675E] leading-relaxed">
          Turn on client-side <strong className="text-[#1D242B]">Fairy-Stockfish WASM</strong> to
          inspect live centipawn evaluations, forced mates, and top 3 grandmaster variations.
        </p>
      ) : (
        <div className="space-y-3">
          {/* Telemetry + Best Move Arrow Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F4EDE0] border border-[#E2D6C1] text-[11px]">
            <div className="flex items-center gap-2 font-mono text-[#555B61]">
              <Activity
                className={`w-3.5 h-3.5 ${
                  analysis.analyzing ? 'text-[#B62E26] animate-pulse' : 'text-[#2F6F5E]'
                }`}
              />
              <span>Depth {analysis.depth}</span>
              {analysis.nps > 0 && (
                <>
                  <span className="opacity-40">·</span>
                  <span>{formatNps(analysis.nps)}</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleArrow}
              className="inline-flex items-center gap-1 font-semibold text-[#2F6F5E] hover:text-[#1D4D3F] cursor-pointer"
            >
              {showArrow ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{showArrow ? 'Arrow On' : 'Arrow Off'}</span>
            </button>
          </div>

          {/* Top Principal Variation Lines */}
          {analysis.lines.length === 0 ? (
            <div className="py-4 text-center text-xs text-[#7A7469] flex items-center justify-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#C1913B] animate-pulse" />
              <span>
                {analysis.ready
                  ? 'Calculating principal variations…'
                  : 'Loading Fairy-Stockfish WASM binary…'}
              </span>
            </div>
          ) : (
            <div className="space-y-1.5">
              {analysis.lines.map((line, idx) => {
                const isSelected = idx === selectedLineIdx;
                const scoreText = formatEvalScore(line.scoreCp, line.mateIn);
                return (
                  <button
                    key={line.multipv}
                    type="button"
                    onClick={() => onSelectLine(idx)}
                    className={`w-full text-left rounded-xl p-2.5 border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#FBF8F1] border-[#C1913B] shadow-xs'
                        : 'bg-[#F5EFE2]/70 border-[#E4D9C5] hover:bg-[#FBF8F1]'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <span
                        className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded-md shrink-0 min-w-[46px] text-center ${scorePillStyle(
                          line
                        )}`}
                      >
                        {scoreText}
                      </span>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-snug min-w-0">
                        {line.pvMoves.slice(0, compact ? 4 : 6).map((m, mIdx) => (
                          <span
                            key={`${line.multipv}-${mIdx}`}
                            className={`inline-flex items-center gap-1 ${
                              mIdx === 0 ? 'font-bold text-[#1D242B]' : 'text-[#555B61]'
                            }`}
                          >
                            <span
                              className={`font-hanzi ${
                                m.color === 'red' ? 'text-[#B62E26]' : 'text-[#1D242B]'
                              }`}
                            >
                              {m.hanziNotation}
                            </span>
                            <span className="font-mono text-[10px] opacity-70">{m.notation}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
