'use client';

import React, { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ARABIC_FILES_BLACK,
  BOARD_COLS,
  BOARD_ROWS,
  CHINESE_NUMERALS_RED,
} from '@/lib/xiangqi/constants';
import {
  findGeneral,
  getBlockedHintsForSquare,
  getLegalMovesForSquare,
  hasCrossedRiver,
  squaresEqual,
  validateMove,
} from '@/lib/xiangqi/engine';
import {
  Color,
  GameState,
  IllegalMoveDiagnostic,
  Move,
  Square,
} from '@/lib/xiangqi/types';
import { PieceSkin } from '@/lib/progress';
import { tabletopAudio } from '@/lib/audio';
import { PieceToken } from './PieceToken';

export interface BoardArrow {
  from: Square;
  to: Square;
  color?: 'jade' | 'gold' | 'cinnabar';
}

interface XiangqiBoardProps {
  gameState: GameState;
  skin: PieceSkin;
  interactive?: boolean;
  flipped?: boolean;
  allowedSide?: Color | 'both';
  ignoreTurn?: boolean;
  allowMissingGenerals?: boolean;
  showRuleHints?: boolean;
  lastMove?: Move | null;
  targetHighlights?: Square[];
  hintSquares?: Square[];
  arrows?: BoardArrow[];
  onMove?: (from: Square, to: Square, move: Move) => void;
  onIllegalMove?: (diagnostic: IllegalMoveDiagnostic) => void;
  onPieceSelect?: (square: Square | null) => void;
  className?: string;
}

const PAD_X = 56;
const PAD_Y = 66;
const CELL = 62;
const VIEW_W = PAD_X * 2 + (BOARD_COLS - 1) * CELL; // 608
const VIEW_H = PAD_Y * 2 + (BOARD_ROWS - 1) * CELL; // 690

// Traditional star-point crosshairs on Cannon & Soldier intersections
const STAR_POINTS: Array<{ row: number; col: number; side: 'both' | 'left' | 'right' }> = [
  { row: 2, col: 1, side: 'both' },
  { row: 2, col: 7, side: 'both' },
  { row: 7, col: 1, side: 'both' },
  { row: 7, col: 7, side: 'both' },
  { row: 3, col: 0, side: 'right' },
  { row: 3, col: 2, side: 'both' },
  { row: 3, col: 4, side: 'both' },
  { row: 3, col: 6, side: 'both' },
  { row: 3, col: 8, side: 'left' },
  { row: 6, col: 0, side: 'right' },
  { row: 6, col: 2, side: 'both' },
  { row: 6, col: 4, side: 'both' },
  { row: 6, col: 6, side: 'both' },
  { row: 6, col: 8, side: 'left' },
];

export function XiangqiBoard({
  gameState,
  skin,
  interactive = true,
  flipped = false,
  allowedSide = 'both',
  ignoreTurn = false,
  allowMissingGenerals = false,
  showRuleHints = true,
  lastMove = null,
  targetHighlights = [],
  hintSquares = [],
  arrows = [],
  onMove,
  onIllegalMove,
  onPieceSelect,
  className = '',
}: XiangqiBoardProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [selected, setSelected] = useState<Square | null>(null);
  const [hoveredSquare, setHoveredSquare] = useState<Square | null>(null);
  const [activeDiagnostic, setActiveDiagnostic] = useState<IllegalMoveDiagnostic | null>(null);
  const [draggingFrom, setDraggingFrom] = useState<Square | null>(null);
  const [dragPoint, setDragPoint] = useState<{ x: number; y: number } | null>(null);
  const dragStartClientRef = useRef<{ x: number; y: number } | null>(null);
  const dragMovedRef = useRef(false);
  const suppressNextClickRef = useRef(false);
  const diagnosticTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toVisualCoords = (sq: Square) => {
    const vCol = flipped ? BOARD_COLS - 1 - sq.col : sq.col;
    const vRow = flipped ? BOARD_ROWS - 1 - sq.row : sq.row;
    return {
      x: PAD_X + vCol * CELL,
      y: PAD_Y + vRow * CELL,
    };
  };

  const clientPointToSquare = (clientX: number, clientY: number): Square | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * VIEW_W;
    const sy = ((clientY - rect.top) / rect.height) * VIEW_H;
    const vCol = Math.round((sx - PAD_X) / CELL);
    const vRow = Math.round((sy - PAD_Y) / CELL);
    if (vCol < 0 || vCol >= BOARD_COLS || vRow < 0 || vRow >= BOARD_ROWS) return null;
    return {
      row: flipped ? BOARD_ROWS - 1 - vRow : vRow,
      col: flipped ? BOARD_COLS - 1 - vCol : vCol,
    };
  };

  const clientPointToSvg = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * VIEW_W,
      y: ((clientY - rect.top) / rect.height) * VIEW_H,
    };
  };

  // Keep selected square valid when board changes externally
  const selectedPiece = selected ? gameState.board[selected.row]?.[selected.col] ?? null : null;
  const activeSelected =
    selected &&
    selectedPiece &&
    (allowedSide === 'both' || selectedPiece.color === allowedSide) &&
    (ignoreTurn || selectedPiece.color === gameState.turn)
      ? selected
      : null;

  const legalMoves = useMemo(() => {
    if (!activeSelected || !interactive) return [];
    return getLegalMovesForSquare(gameState, activeSelected, {
      ignoreTurn,
      allowMissingGenerals,
    });
  }, [activeSelected, gameState, interactive, ignoreTurn, allowMissingGenerals]);

  const blockedHints = useMemo(() => {
    if (!activeSelected || !showRuleHints || !interactive) return [];
    return getBlockedHintsForSquare(gameState, activeSelected);
  }, [activeSelected, showRuleHints, interactive, gameState]);

  // Cannon arc preview when hovering a cannon capture target
  const hoveredCannonMove = useMemo(() => {
    if (!hoveredSquare || !activeSelected) return null;
    return (
      legalMoves.find(
        (m) => m.cannonMount && squaresEqual(m.to, hoveredSquare)
      ) ?? null
    );
  }, [hoveredSquare, activeSelected, legalMoves]);

  const triggerDiagnostic = (diag: IllegalMoveDiagnostic) => {
    tabletopAudio.play('blocked');
    setActiveDiagnostic(diag);
    onIllegalMove?.(diag);
    if (diagnosticTimerRef.current) clearTimeout(diagnosticTimerRef.current);
    diagnosticTimerRef.current = setTimeout(() => setActiveDiagnostic(null), 2600);
  };

  const attemptMoveOrSelect = (sq: Square) => {
    if (!interactive) return;
    const clickedPiece = gameState.board[sq.row][sq.col];

    // Clicking an already selected square deselects
    if (activeSelected && squaresEqual(activeSelected, sq)) {
      setSelected(null);
      onPieceSelect?.(null);
      return;
    }

    // Clicking another friendly selectable piece switches selection
    const canSelectClicked =
      clickedPiece &&
      (allowedSide === 'both' || clickedPiece.color === allowedSide) &&
      (ignoreTurn || clickedPiece.color === gameState.turn);

    if (canSelectClicked) {
      setSelected(sq);
      setActiveDiagnostic(null);
      tabletopAudio.play('select');
      onPieceSelect?.(sq);
      return;
    }

    // Otherwise, if a piece is selected, attempt the move!
    if (activeSelected) {
      const validation = validateMove(gameState, activeSelected, sq, {
        ignoreTurn,
        allowMissingGenerals,
      });
      if (validation.legal) {
        setSelected(null);
        setActiveDiagnostic(null);
        onPieceSelect?.(null);
        onMove?.(activeSelected, sq, validation.move);
      } else {
        triggerDiagnostic(validation);
      }
    }
  };

  const handlePointerDownPiece = (sq: Square, e: React.PointerEvent) => {
    if (!interactive) return;
    const piece = gameState.board[sq.row][sq.col];
    const canSelect =
      piece &&
      (allowedSide === 'both' || piece.color === allowedSide) &&
      (ignoreTurn || piece.color === gameState.turn);

    if (!canSelect) return;
    e.stopPropagation();

    const wasAlreadySelected = activeSelected ? squaresEqual(activeSelected, sq) : false;
    dragStartClientRef.current = { x: e.clientX, y: e.clientY };
    dragMovedRef.current = false;

    // Suppress the synthetic click event that immediately follows pointerup on the same piece
    // unless the user was tapping an already-selected piece to deselect it.
    suppressNextClickRef.current = !wasAlreadySelected;

    setSelected(sq);
    setDraggingFrom(sq);
    setActiveDiagnostic(null);
    if (!wasAlreadySelected) {
      tabletopAudio.play('select');
      onPieceSelect?.(sq);
    }
    const pt = clientPointToSvg(e.clientX, e.clientY);
    if (pt) setDragPoint(pt);
  };

  const handlePointerMoveBoard = (e: React.PointerEvent) => {
    const sq = clientPointToSquare(e.clientX, e.clientY);
    setHoveredSquare(sq);
    if (draggingFrom) {
      if (dragStartClientRef.current) {
        const dist = Math.hypot(
          e.clientX - dragStartClientRef.current.x,
          e.clientY - dragStartClientRef.current.y
        );
        if (dist > 6) {
          dragMovedRef.current = true;
          suppressNextClickRef.current = true;
        }
      }
      if (dragMovedRef.current) {
        const pt = clientPointToSvg(e.clientX, e.clientY);
        if (pt) setDragPoint(pt);
      }
    }
  };

  const handlePointerUpBoard = (e: React.PointerEvent) => {
    if (!draggingFrom) return;
    const dropSq = clientPointToSquare(e.clientX, e.clientY);
    const origin = draggingFrom;
    const didDrag = dragMovedRef.current;

    setDraggingFrom(null);
    setDragPoint(null);
    dragStartClientRef.current = null;
    dragMovedRef.current = false;

    // If user simply clicked/tapped without dragging, leave piece cleanly selected!
    if (!didDrag || !dropSq || squaresEqual(origin, dropSq)) {
      return;
    }

    const validation = validateMove(gameState, origin, dropSq, {
      ignoreTurn,
      allowMissingGenerals,
    });
    if (validation.legal) {
      setSelected(null);
      setActiveDiagnostic(null);
      onPieceSelect?.(null);
      onMove?.(origin, dropSq, validation.move);
    } else {
      triggerDiagnostic(validation);
    }
  };

  const checkedGeneralSq = gameState.inCheck
    ? findGeneral(gameState.board, gameState.inCheck)
    : null;

  const redGeneralSq = findGeneral(gameState.board, 'red');
  const blackGeneralSq = findGeneral(gameState.board, 'black');

  const bottomFiles = flipped ? ARABIC_FILES_BLACK.slice().reverse() : CHINESE_NUMERALS_RED;
  const topFiles = flipped ? CHINESE_NUMERALS_RED.slice().reverse() : ARABIC_FILES_BLACK;

  const renderCannonArc = (from: Square, to: Square, mount: Square) => {
    const p1 = toVisualCoords(from);
    const p2 = toVisualCoords(to);
    const pm = toVisualCoords(mount);
    const isHorizontal = from.row === to.row;
    const ctrlX = isHorizontal ? (p1.x + p2.x) / 2 : pm.x - 42;
    const ctrlY = isHorizontal ? pm.y - 42 : (p1.y + p2.y) / 2;
    return (
      <g className="pointer-events-none">
        {/* Highlight the Cannon Mount (炮架) */}
        <circle
          cx={pm.x}
          cy={pm.y}
          r={29}
          fill="none"
          stroke="#C1913B"
          strokeWidth="3"
          strokeDasharray="5 4"
        />
        <path
          d={`M ${p1.x} ${p1.y} Q ${ctrlX} ${ctrlY} ${p2.x} ${p2.y}`}
          fill="none"
          stroke="#B62E26"
          strokeWidth="3.2"
          strokeDasharray="7 5"
          strokeLinecap="round"
        />
        <circle cx={p2.x} cy={p2.y} r="7" fill="#B62E26" opacity="0.85" />
      </g>
    );
  };

  const renderArrow = (arrow: BoardArrow, idx: number) => {
    const p1 = toVisualCoords(arrow.from);
    const p2 = toVisualCoords(arrow.to);
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const startX = p1.x + ux * 18;
    const startY = p1.y + uy * 18;
    const endX = p2.x - ux * 20;
    const endY = p2.y - uy * 20;
    const palette =
      arrow.color === 'cinnabar'
        ? '#B62E26'
        : arrow.color === 'gold'
        ? '#C1913B'
        : '#2F6F5E';
    const markerId = `arrow-${arrow.color ?? 'jade'}`;
    return (
      <line
        key={`arr-${idx}`}
        x1={startX}
        y1={startY}
        x2={endX}
        y2={endY}
        stroke={palette}
        strokeWidth="5"
        strokeLinecap="round"
        strokeOpacity="0.82"
        markerEnd={`url(#${markerId})`}
        className="pointer-events-none"
      />
    );
  };

  return (
    <div
      className={`relative select-none rounded-2xl p-2 sm:p-3 bg-gradient-to-b from-[#493221] via-[#3B2618] to-[#2C1B10] shadow-[0_22px_50px_-18px_rgba(38,24,14,0.48),0_4px_12px_-2px_rgba(38,24,14,0.28)] border border-[#6E4D31]/70 ${className}`}
    >
      {/* Decorative antique brass corner clasps */}
      <div className="pointer-events-none absolute top-1.5 left-1.5 w-3.5 h-3.5 border-t-2 border-l-2 border-[#C1913B]/65 rounded-tl-sm" />
      <div className="pointer-events-none absolute top-1.5 right-1.5 w-3.5 h-3.5 border-t-2 border-r-2 border-[#C1913B]/65 rounded-tr-sm" />
      <div className="pointer-events-none absolute bottom-1.5 left-1.5 w-3.5 h-3.5 border-b-2 border-l-2 border-[#C1913B]/65 rounded-bl-sm" />
      <div className="pointer-events-none absolute bottom-1.5 right-1.5 w-3.5 h-3.5 border-b-2 border-r-2 border-[#C1913B]/65 rounded-br-sm" />

      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="w-full h-auto block rounded-xl touch-none"
        onPointerMove={handlePointerMoveBoard}
        onPointerUp={handlePointerUpBoard}
        onPointerLeave={() => {
          setHoveredSquare(null);
          if (draggingFrom) {
            setDraggingFrom(null);
            setDragPoint(null);
          }
        }}
      >
        <defs>
          {/* Warm camphor/cedar board wood gradient */}
          <linearGradient id="cedarBoard" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ECDFC3" />
            <stop offset="48%" stopColor="#E1C392" />
            <stop offset="100%" stopColor="#CFA76F" />
          </linearGradient>
          {/* Subtle river watercolor wash */}
          <linearGradient id="riverTint" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2F6F5E" stopOpacity="0.06" />
            <stop offset="50%" stopColor="#2F6F5E" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#2F6F5E" stopOpacity="0.06" />
          </linearGradient>
          <radialGradient id="palaceGlow" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#C1913B" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#C1913B" stopOpacity="0" />
          </radialGradient>
          {/* Arrowhead markers */}
          {(['jade', 'gold', 'cinnabar'] as const).map((c) => (
            <marker
              key={c}
              id={`arrow-${c}`}
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="4.8"
              markerHeight="4.8"
              orient="auto-start-reverse"
            >
              <path
                d="M 0 1 L 9 5 L 0 9 z"
                fill={c === 'cinnabar' ? '#B62E26' : c === 'gold' ? '#C1913B' : '#2F6F5E'}
              />
            </marker>
          ))}
        </defs>

        {/* Cedar wood slab */}
        <rect x="0" y="0" width={VIEW_W} height={VIEW_H} rx="10" fill="url(#cedarBoard)" />

        {/* Subtle organic horizontal cedar grain lines */}
        <g stroke="#8F6739" strokeOpacity="0.09" strokeWidth="1.2">
          {Array.from({ length: 18 }).map((_, i) => (
            <path
              key={`grain-${i}`}
              d={`M 0 ${22 + i * 36} Q ${VIEW_W * 0.35} ${16 + i * 36} ${VIEW_W * 0.7} ${24 + i * 36} T ${VIEW_W} ${20 + i * 36}`}
              fill="none"
            />
          ))}
        </g>

        {/* Subtle palace tint & double outer frame */}
        <rect
          x={PAD_X - 10}
          y={PAD_Y - 10}
          width={(BOARD_COLS - 1) * CELL + 20}
          height={(BOARD_ROWS - 1) * CELL + 20}
          fill="none"
          stroke="#4A321F"
          strokeWidth="2.4"
          strokeOpacity="0.72"
        />

        {/* Top & Bottom Nine-Point Palace subtle architectural wash */}
        <rect
          x={PAD_X + 3 * CELL}
          y={PAD_Y}
          width={2 * CELL}
          height={2 * CELL}
          fill="url(#palaceGlow)"
        />
        <rect
          x={PAD_X + 3 * CELL}
          y={PAD_Y + 7 * CELL}
          width={2 * CELL}
          height={2 * CELL}
          fill="url(#palaceGlow)"
        />

        {/* Chu River watercolor tint between row 4 and row 5 */}
        <rect
          x={PAD_X}
          y={PAD_Y + 4 * CELL}
          width={(BOARD_COLS - 1) * CELL}
          height={CELL}
          fill="url(#riverTint)"
        />
        {/* Delicate celadon water wave motif in river */}
        <g stroke="#2F6F5E" strokeOpacity="0.22" strokeWidth="1.1" fill="none">
          <path d={`M ${PAD_X + 26} ${PAD_Y + 4.35 * CELL} Q ${PAD_X + 66} ${PAD_Y + 4.22 * CELL} ${PAD_X + 106} ${PAD_Y + 4.35 * CELL}`} />
          <path d={`M ${PAD_X + 380} ${PAD_Y + 4.68 * CELL} Q ${PAD_X + 425} ${PAD_Y + 4.55 * CELL} ${PAD_X + 468} ${PAD_Y + 4.68 * CELL}`} />
          <path d={`M ${PAD_X + 205} ${PAD_Y + 4.5 * CELL} Q ${PAD_X + 248} ${PAD_Y + 4.38 * CELL} ${PAD_X + 290} ${PAD_Y + 4.5 * CELL}`} />
        </g>

        {/* Horizontal grid lines (10 ranks) */}
        <g stroke="#3C291B" strokeWidth="1.45" strokeOpacity="0.86">
          {Array.from({ length: BOARD_ROWS }).map((_, r) => (
            <line
              key={`h-${r}`}
              x1={PAD_X}
              y1={PAD_Y + r * CELL}
              x2={PAD_X + (BOARD_COLS - 1) * CELL}
              y2={PAD_Y + r * CELL}
            />
          ))}
        </g>

        {/* Vertical grid lines (outer edges continuous; interior lines pause across Chu River) */}
        <g stroke="#3C291B" strokeWidth="1.45" strokeOpacity="0.86">
          {Array.from({ length: BOARD_COLS }).map((_, c) => {
            const x = PAD_X + c * CELL;
            if (c === 0 || c === BOARD_COLS - 1) {
              return (
                <line
                  key={`v-${c}`}
                  x1={x}
                  y1={PAD_Y}
                  x2={x}
                  y2={PAD_Y + (BOARD_ROWS - 1) * CELL}
                />
              );
            }
            return (
              <g key={`v-${c}`}>
                <line x1={x} y1={PAD_Y} x2={x} y2={PAD_Y + 4 * CELL} />
                <line
                  x1={x}
                  y1={PAD_Y + 5 * CELL}
                  x2={x}
                  y2={PAD_Y + (BOARD_ROWS - 1) * CELL}
                />
              </g>
            );
          })}
        </g>

        {/* Nine-Point Palace Diagonals */}
        <g stroke="#4E3521" strokeWidth="1.35" strokeOpacity="0.72">
          <line
            x1={PAD_X + 3 * CELL}
            y1={PAD_Y}
            x2={PAD_X + 5 * CELL}
            y2={PAD_Y + 2 * CELL}
          />
          <line
            x1={PAD_X + 5 * CELL}
            y1={PAD_Y}
            x2={PAD_X + 3 * CELL}
            y2={PAD_Y + 2 * CELL}
          />
          <line
            x1={PAD_X + 3 * CELL}
            y1={PAD_Y + 7 * CELL}
            x2={PAD_X + 5 * CELL}
            y2={PAD_Y + 9 * CELL}
          />
          <line
            x1={PAD_X + 5 * CELL}
            y1={PAD_Y + 7 * CELL}
            x2={PAD_X + 3 * CELL}
            y2={PAD_Y + 9 * CELL}
          />
        </g>

        {/* Authentic Star-Point Corner Notches on Cannon & Soldier points */}
        <g stroke="#3C291B" strokeWidth="1.25" strokeOpacity="0.68" fill="none">
          {STAR_POINTS.map((sp, i) => {
            const x = PAD_X + sp.col * CELL;
            const y = PAD_Y + sp.row * CELL;
            const d = 5;
            const l = 9;
            return (
              <g key={`sp-${i}`}>
                {(sp.side === 'both' || sp.side === 'left') && (
                  <>
                    <path d={`M ${x - d - l} ${y - d} H ${x - d} V ${y - d - l}`} />
                    <path d={`M ${x - d - l} ${y + d} H ${x - d} V ${y + d + l}`} />
                  </>
                )}
                {(sp.side === 'both' || sp.side === 'right') && (
                  <>
                    <path d={`M ${x + d + l} ${y - d} H ${x + d} V ${y - d - l}`} />
                    <path d={`M ${x + d + l} ${y + d} H ${x + d} V ${y + d + l}`} />
                  </>
                )}
              </g>
            );
          })}
        </g>

        {/* Chu River & Han Border Calligraphy */}
        <g
          fill="#3E2B1C"
          fillOpacity="0.68"
          fontSize="26"
          fontWeight="700"
          className="font-hanzi pointer-events-none"
        >
          <text x={PAD_X + 1.85 * CELL} y={PAD_Y + 4.66 * CELL} textAnchor="middle" letterSpacing="0.28em">
            {flipped ? '漢界' : '楚河'}
          </text>
          <text x={PAD_X + 6.15 * CELL} y={PAD_Y + 4.66 * CELL} textAnchor="middle" letterSpacing="0.28em">
            {flipped ? '楚河' : '漢界'}
          </text>
        </g>

        {/* File Coordinates along outer margins — clear of back-rank pieces */}
        <g fill="#4E3824" fillOpacity="0.72" fontSize="12.5" fontWeight="600" className="pointer-events-none">
          {topFiles.map((label, idx) => (
            <text
              key={`tf-${idx}`}
              x={PAD_X + idx * CELL}
              y={PAD_Y - 38}
              textAnchor="middle"
              className="font-hanzi"
            >
              {label}
            </text>
          ))}
          {bottomFiles.map((label, idx) => (
            <text
              key={`bf-${idx}`}
              x={PAD_X + idx * CELL}
              y={PAD_Y + (BOARD_ROWS - 1) * CELL + 46}
              textAnchor="middle"
              className="font-hanzi"
            >
              {label}
            </text>
          ))}
        </g>

        {/* Target Highlight Squares (for Story Mode mini-game goals) */}
        {targetHighlights.map((sq, idx) => {
          const { x, y } = toVisualCoords(sq);
          return (
            <g key={`target-${idx}`} className="pointer-events-none">
              <circle
                cx={x}
                cy={y}
                r={24}
                fill="#C1913B"
                fillOpacity="0.18"
                stroke="#C1913B"
                strokeWidth="2.2"
                strokeDasharray="5 4"
              />
              <circle cx={x} cy={y} r={5} fill="#C1913B" fillOpacity="0.85" />
            </g>
          );
        })}

        {/* Hint Highlight Squares (for Puzzle Hints) */}
        {hintSquares.map((sq, idx) => {
          const { x, y } = toVisualCoords(sq);
          return (
            <circle
              key={`hint-${idx}`}
              cx={x}
              cy={y}
              r={29}
              fill="#2F6F5E"
              fillOpacity="0.16"
              stroke="#2F6F5E"
              strokeWidth="2.8"
              className="pointer-events-none"
            />
          );
        })}

        {/* Last Move Origin & Destination Subtle Glow */}
        {lastMove && (
          <g className="pointer-events-none">
            {(() => {
              const pFrom = toVisualCoords(lastMove.from);
              const pTo = toVisualCoords(lastMove.to);
              return (
                <>
                  <circle
                    cx={pFrom.x}
                    cy={pFrom.y}
                    r={11}
                    fill="#C1913B"
                    fillOpacity="0.34"
                    stroke="#A17425"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx={pTo.x}
                    cy={pTo.y}
                    r={29}
                    fill="#C1913B"
                    fillOpacity="0.18"
                    stroke="#C1913B"
                    strokeWidth="2"
                  />
                </>
              );
            })()}
          </g>
        )}

        {/* Instructional Strategy Arrows */}
        {arrows.map((a, idx) => renderArrow(a, idx))}

        {/* Interactive Click Targets on All 90 Intersections */}
        {Array.from({ length: BOARD_ROWS }).map((_, r) =>
          Array.from({ length: BOARD_COLS }).map((__, c) => {
            const sq = { row: r, col: c };
            const { x, y } = toVisualCoords(sq);
            return (
              <circle
                key={`hit-${r}-${c}`}
                cx={x}
                cy={y}
                r={28}
                fill="transparent"
                className={interactive ? 'cursor-pointer' : 'cursor-default'}
                onClick={() => attemptMoveOrSelect(sq)}
              />
            );
          })
        )}

        {/* Blocked Horse-Leg / Elephant-Eye Subtle Pedagogical Indicators */}
        {blockedHints.map((bh, idx) => {
          const pb = toVisualCoords(bh.blocker);
          const pt = toVisualCoords(bh.target);
          return (
            <g key={`bh-${idx}`} className="pointer-events-none" opacity="0.65">
              <line
                x1={pb.x}
                y1={pb.y}
                x2={pt.x}
                y2={pt.y}
                stroke="#B87A1E"
                strokeWidth="1.5"
                strokeDasharray="3 4"
              />
              <circle
                cx={pb.x}
                cy={pb.y}
                r={29}
                fill="none"
                stroke="#D48A21"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
            </g>
          );
        })}

        {/* Legal Move Dots & Capture Brackets */}
        {legalMoves.map((m) => {
          const { x, y } = toVisualCoords(m.to);
          if (m.captured) {
            // Crisp vermilion capture bracket
            return (
              <g key={`lm-${m.iccs}`} className="pointer-events-none">
                <circle
                  cx={x}
                  cy={y}
                  r={29.5}
                  fill="none"
                  stroke="#B62E26"
                  strokeWidth="3"
                  strokeDasharray="8 5"
                />
              </g>
            );
          }
          return (
            <g key={`lm-${m.iccs}`} className="pointer-events-none">
              <circle cx={x} cy={y} r={9.5} fill="#2F6F5E" fillOpacity="0.28" />
              <circle cx={x} cy={y} r={5} fill="#2F6F5E" fillOpacity="0.92" />
            </g>
          );
        })}

        {/* Active Illegal Move Pedagogical Overlay (Blocker Ring or Imperial Staredown Beam) */}
        <AnimatePresence>
          {activeDiagnostic?.blockerSquare && (
            <motion.g
              key="diag-blocker"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none"
            >
              {(() => {
                const p = toVisualCoords(activeDiagnostic.blockerSquare);
                return (
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={32}
                    fill="#D48A21"
                    fillOpacity="0.22"
                    stroke="#D48A21"
                    strokeWidth="3.5"
                  />
                );
              })()}
            </motion.g>
          )}
          {activeDiagnostic?.reason === 'FLYING_GENERAL' && redGeneralSq && blackGeneralSq && (
            <motion.g
              key="diag-flying-gen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none"
            >
              {(() => {
                const p1 = toVisualCoords(redGeneralSq);
                const p2 = toVisualCoords(blackGeneralSq);
                return (
                  <line
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke="#C9332A"
                    strokeWidth="5"
                    strokeDasharray="10 6"
                    strokeLinecap="round"
                  />
                );
              })()}
            </motion.g>
          )}
        </AnimatePresence>

        {/* Pieces Layer (smooth spring motion on intersection placement) */}
        {Array.from({ length: BOARD_ROWS }).map((_, r) =>
          Array.from({ length: BOARD_COLS }).map((__, c) => {
            const piece = gameState.board[r][c];
            if (!piece) return null;
            const sq = { row: r, col: c };
            const isBeingDragged =
              Boolean(draggingFrom && dragMovedRef.current && squaresEqual(draggingFrom, sq));
            const { x, y } = toVisualCoords(sq);
            const isSelected = activeSelected ? squaresEqual(activeSelected, sq) : false;
            const isChecked = checkedGeneralSq ? squaresEqual(checkedGeneralSq, sq) : false;
            const crossed = piece.type === 'soldier' && hasCrossedRiver(r, piece.color);

            const drawX = isBeingDragged && dragPoint ? dragPoint.x : x;
            const drawY = isBeingDragged && dragPoint ? dragPoint.y : y;

            return (
              <motion.g
                key={`piece-${r}-${c}-${piece.color}-${piece.type}`}
                initial={false}
                animate={{
                  x: drawX - 27,
                  y: drawY - 27,
                  scale: isBeingDragged ? 1.1 : isSelected ? 1.06 : 1,
                }}
                transition={
                  isBeingDragged
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 420, damping: 32 }
                }
                style={{
                  cursor: interactive ? 'grab' : 'default',
                  zIndex: isBeingDragged ? 50 : 10,
                }}
                onPointerDown={(e) => handlePointerDownPiece(sq, e)}
                onClick={(e) => {
                  e.stopPropagation();
                  if (suppressNextClickRef.current) {
                    suppressNextClickRef.current = false;
                    return;
                  }
                  attemptMoveOrSelect(sq);
                }}
              >
                <PieceToken
                  piece={piece}
                  skin={skin}
                  size={54}
                  selected={isSelected}
                  inCheck={isChecked}
                  crossedRiver={crossed}
                />
              </motion.g>
            );
          })
        )}

        {/* Animated Cannon Fire Arc (on hover over a valid cannon capture) */}
        {hoveredCannonMove && hoveredCannonMove.cannonMount &&
          renderCannonArc(
            hoveredCannonMove.from,
            hoveredCannonMove.to,
            hoveredCannonMove.cannonMount
          )}

        {/* Recent Cannon Fire Arc Echo after capture */}
        {!hoveredCannonMove && lastMove?.cannonMount &&
          renderCannonArc(lastMove.from, lastMove.to, lastMove.cannonMount)}
      </svg>
    </div>
  );
}
