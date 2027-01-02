'use client';

import React from 'react';
import {
  evalToRedPercent,
  formatEvalScore,
} from '@/lib/engine/fairyStockfish';

interface EvalBarProps {
  redAdvantageCp: number;
  mateIn: number | null;
  flipped?: boolean;
  analyzing?: boolean;
  className?: string;
}

/**
 * Sculptural Cinnabar-vs-Lacquer vertical evaluation gauge sized to sit cleanly
 * beside the handcrafted cedar Xiangqi board.
 */
export function EvalBar({
  redAdvantageCp,
  mateIn,
  flipped = false,
  analyzing = false,
  className = '',
}: EvalBarProps) {
  const redPct = evalToRedPercent(redAdvantageCp, mateIn);
  const label = formatEvalScore(redAdvantageCp, mateIn);
  const redAhead = mateIn !== null ? mateIn >= 0 : redAdvantageCp >= 0;

  // When not flipped, Red sits at bottom (grows upward from bottom).
  // When flipped, Red sits at top (grows downward from top).
  return (
    <div
      className={`relative flex flex-col justify-between w-7 sm:w-8 rounded-xl overflow-hidden border border-[#6E4D31]/80 bg-[#1D242B] shadow-[0_14px_30px_-14px_rgba(38,24,14,0.45)] select-none ${className}`}
      title={`Grandmaster Evaluation (Red perspective): ${label}`}
      aria-label={`Position evaluation ${label}`}
    >
      {/* Dynamic Red Cinnabar Fill */}
      <div
        className={`absolute left-0 right-0 transition-all duration-500 ease-out bg-gradient-to-t from-[#96211B] via-[#B62E26] to-[#CA3F36] ${
          flipped ? 'top-0' : 'bottom-0'
        }`}
        style={{ height: `${redPct}%` }}
      />

      {/* Midpoint 0.0 antique gold tick */}
      <div className="pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[1.5px] bg-[#E8C273]/75 z-10" />

      {/* Top Score Label (when Black is ahead or flipped & Red ahead) */}
      <div className="relative z-20 pt-2 text-center">
        {((!flipped && !redAhead) || (flipped && redAhead)) && (
          <span className="font-mono text-[9.5px] font-bold tracking-tight text-[#FBF8F1] drop-shadow-xs">
            {label}
          </span>
        )}
      </div>

      {/* Subtle pulse indicator while deepening */}
      {analyzing && (
        <div className="relative z-20 flex justify-center">
          <span className="w-1.5 h-1.5 rounded-full bg-[#E8C273] animate-pulse" />
        </div>
      )}

      {/* Bottom Score Label (when Red is ahead and not flipped, or flipped & Black ahead) */}
      <div className="relative z-20 pb-2 text-center">
        {((!flipped && redAhead) || (flipped && !redAhead)) && (
          <span className="font-mono text-[9.5px] font-bold tracking-tight text-[#FBF8F1] drop-shadow-xs">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
