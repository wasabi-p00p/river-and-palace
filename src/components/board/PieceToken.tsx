'use client';

import React from 'react';
import { PIECE_INFO } from '@/lib/xiangqi/constants';
import { Piece, PieceType } from '@/lib/xiangqi/types';
import { PieceSkin } from '@/lib/progress';

interface PieceTokenProps {
  piece: Piece;
  skin: PieceSkin;
  size?: number;
  selected?: boolean;
  inCheck?: boolean;
  crossedRiver?: boolean;
  className?: string;
}

/**
 * Tactile circular Xiangqi piece disc rendered in SVG with directional lighting,
 * recessed ring bevels, and 3 progressive visual skins:
 *  - 'story': Expressive minimalist ink-emblem artwork + faint Hanzi watermark
 *  - 'hybrid': Clean emblem + traditional Hanzi + subtle English label
 *  - 'classic': Authentic carved calligraphy disc (wood/ivory + vermilion/lacquer ink)
 */
export function PieceToken({
  piece,
  skin,
  size = 54,
  selected = false,
  inCheck = false,
  crossedRiver = false,
  className = '',
}: PieceTokenProps) {
  const info = PIECE_INFO[piece.type];
  const isRed = piece.color === 'red';
  const inkColor = isRed ? '#AD241D' : '#1B222A';
  const ringAccent = isRed ? '#C43A2F' : '#2C3743';
  const uid = `${piece.color}-${piece.type}-${skin}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`select-none overflow-visible ${className}`}
      aria-label={`${isRed ? 'Red' : 'Black'} ${info.english} (${info.hanzi[piece.color]})`}
    >
      <defs>
        {/* Warm carved wood/ivory base gradient */}
        <radialGradient id={`disc-${uid}`} cx="36%" cy="28%" r="72%">
          <stop offset="0%" stopColor={isRed ? '#FFFBF0' : '#F6F1E4'} />
          <stop offset="68%" stopColor={isRed ? '#F2E3C6' : '#E7DAC0'} />
          <stop offset="100%" stopColor={isRed ? '#D7BA8B' : '#C8B38E'} />
        </radialGradient>
        <linearGradient id={`rim-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFDF7" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#B69463" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#5C4126" stopOpacity="0.85" />
        </linearGradient>
      </defs>

      {/* Check or selection aura */}
      {inCheck && (
        <circle
          cx="32"
          cy="32"
          r="31"
          fill="none"
          stroke="#D63229"
          strokeWidth="3"
          opacity="0.9"
        />
      )}
      {selected && !inCheck && (
        <circle
          cx="32"
          cy="32"
          r="31"
          fill="none"
          stroke="#C1913B"
          strokeWidth="2.8"
        />
      )}

      {/* Soft tabletop directional shadow */}
      <ellipse cx="33.5" cy="36" rx="26.5" ry="25.5" fill="#2A1B0F" opacity="0.28" />

      {/* Outer carved rim depth */}
      <circle cx="32" cy="33.2" r="27" fill={isRed ? '#99754A' : '#6A5B47'} />

      {/* Top carved disc face */}
      <circle
        cx="32"
        cy="31.5"
        r="26.5"
        fill={`url(#disc-${uid})`}
        stroke={`url(#rim-${uid})`}
        strokeWidth="1.2"
      />

      {/* Recessed inner engraved ring */}
      <circle
        cx="32"
        cy="31.5"
        r="22.5"
        fill="none"
        stroke={ringAccent}
        strokeWidth={skin === 'classic' ? '1.6' : '1.25'}
        strokeOpacity={skin === 'classic' ? '0.82' : '0.68'}
      />
      {skin === 'classic' && (
        <circle
          cx="32"
          cy="31.5"
          r="20"
          fill="none"
          stroke={ringAccent}
          strokeWidth="0.6"
          strokeOpacity="0.35"
        />
      )}

      {/* Subtle river-awakened jade crest for crossed Soldiers */}
      {crossedRiver && piece.type === 'soldier' && (
        <circle cx="49" cy="14" r="5" fill="#2F6F5E" stroke="#FBF8F1" strokeWidth="1.4" />
      )}

      {/* SKIN 1: Story Art — expressive ink emblem + subtle Hanzi watermark */}
      {skin === 'story' && (
        <g>
          <text
            x="32"
            y="40"
            textAnchor="middle"
            fill={inkColor}
            opacity="0.12"
            fontSize="26"
            fontWeight="700"
            className="font-hanzi"
          >
            {info.hanzi[piece.color]}
          </text>
          <g transform="translate(15.5, 11.5) scale(1.03)">
            <PieceEmblem type={piece.type} color={inkColor} accent={isRed ? '#C98A24' : '#246655'} />
          </g>
          <text
            x="32"
            y="48.5"
            textAnchor="middle"
            fill={inkColor}
            opacity="0.92"
            fontSize="6.8"
            fontWeight="800"
            letterSpacing="0.06em"
          >
            {info.english.toUpperCase()}
          </text>
        </g>
      )}

      {/* SKIN 2: Hybrid Bridge — crisp mini emblem + bold Hanzi + clean rim clearance */}
      {skin === 'hybrid' && (
        <g>
          <g transform="translate(23.5, 10.5) scale(0.53)">
            <PieceEmblem type={piece.type} color={inkColor} accent={isRed ? '#C1913B' : '#246655'} />
          </g>
          <text
            x="32"
            y="41.2"
            textAnchor="middle"
            fill={inkColor}
            fontSize="21"
            fontWeight="800"
            className="font-hanzi"
          >
            {info.hanzi[piece.color]}
          </text>
          <text
            x="32"
            y="49.2"
            textAnchor="middle"
            fill={inkColor}
            opacity="0.78"
            fontSize="5.7"
            fontWeight="700"
            letterSpacing="0.06em"
          >
            {info.english.toUpperCase()}
          </text>
        </g>
      )}

      {/* SKIN 3: Classic Carved Calligraphy */}
      {skin === 'classic' && (
        <g>
          {/* Subtle carved emboss highlight */}
          <text
            x="32"
            y="42.2"
            textAnchor="middle"
            fill="#FFFDF8"
            opacity="0.65"
            fontSize="28"
            fontWeight="800"
            className="font-hanzi"
          >
            {info.hanzi[piece.color]}
          </text>
          <text
            x="32"
            y="41.2"
            textAnchor="middle"
            fill={inkColor}
            fontSize="28"
            fontWeight="800"
            className="font-hanzi"
          >
            {info.hanzi[piece.color]}
          </text>
        </g>
      )}
    </svg>
  );
}

/**
 * Clean 32x32 bespoke editorial ink emblems for each of the 7 Xiangqi pieces.
 */
function PieceEmblem({
  type,
  color,
  accent,
}: {
  type: PieceType;
  color: string;
  accent: string;
}) {
  switch (type) {
    case 'general':
      // Imperial ceremonial crown with hanging silk beads
      return (
        <g>
          <rect x="4" y="8" width="24" height="4" rx="1.5" fill={color} />
          <path d="M9 12 L23 12 L21 21 L11 21 Z" fill={color} />
          <circle cx="16" cy="16.5" r="2.6" fill={accent} />
          <path d="M8 12 L8 18 M24 12 L24 18" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M7 24 Q16 27 25 24" stroke={color} strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'advisor':
      // Royal jade scholar's shield & ceremonial tablet
      return (
        <g>
          <path
            d="M16 4 L25 9 L24 19 Q21 25 16 28 Q11 25 8 19 L7 9 Z"
            fill="none"
            stroke={color}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M16 9 L20 15 L16 21 L12 15 Z" fill={accent} />
        </g>
      );
    case 'elephant':
      // Noble ceremonial elephant head with curved trunk & tusk
      return (
        <g>
          <path
            d="M8 15 Q8 7 16 7 Q24 7 24 15 Q24 20 20 21 L20 25 Q20 27 23 26"
            fill="none"
            stroke={color}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path d="M6 12 Q4 18 8 20" stroke={color} strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M24 12 Q28 16 25 20" stroke={color} strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <circle cx="13" cy="13" r="1.6" fill={color} />
          <path d="M12 20 Q15 24 17 21" stroke={accent} strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'horse':
      // Spirited arched horse head & flowing mane
      return (
        <g>
          <path
            d="M11 26 L12 16 Q11 10 17 7 L20 5 L21 9 L26 12 L23 16 L18 15 Q19 20 22 26 Z"
            fill={color}
          />
          <path d="M10 10 Q7 15 9 21" stroke={accent} strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <circle cx="18.5" cy="11" r="1.2" fill="#FBF8F1" />
        </g>
      );
    case 'chariot':
      // Spoked iron war-chariot wheel & chassis crest
      return (
        <g>
          <circle cx="16" cy="16" r="10.5" fill="none" stroke={color} strokeWidth="2.5" />
          <circle cx="16" cy="16" r="3.2" fill={accent} />
          <path
            d="M16 5.5 V26.5 M5.5 16 H26.5 M8.6 8.6 L23.4 23.4 M23.4 8.6 L8.6 23.4"
            stroke={color}
            strokeWidth="1.8"
          />
        </g>
      );
    case 'cannon':
      // Antique bronze siege cannon with spark star
      return (
        <g>
          <path d="M6 19 L22 10 L25 15 L9 24 Z" fill={color} />
          <circle cx="12" cy="23" r="4.8" fill="none" stroke={color} strokeWidth="2.2" />
          <circle cx="25.5" cy="8.5" r="2.6" fill={accent} />
          <path d="M25.5 3.5 V5.5 M29.5 8.5 H27.5" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case 'soldier':
      // Brave infantry spearhead & fluttering pennant
      return (
        <g>
          <line x1="14" y1="6" x2="14" y2="27" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M14 5 L18 11 L14 10 L10 11 Z" fill={color} />
          <path d="M15 11 L25 14 L15 18 Z" fill={accent} />
          <path d="M9 26 H19" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
  }
}
