'use client';

import React from 'react';

export type IllustrationScene =
  | 'hero-river-palace'
  | 'palace-courtyard'
  | 'river-soldiers'
  | 'cavalry-chariot'
  | 'cannon-artillery';

interface StoryIllustrationProps {
  scene: IllustrationScene;
  className?: string;
}

/**
 * Handcrafted Modern Ink & Lacquer Storybook sumi-e scroll illustrations.
 * Infinite-resolution layered SVG with organic ink washes, warm rice-paper integration,
 * and restrained cinnabar, celadon, and antique-gold accents.
 */
export function StoryIllustration({ scene, className = '' }: StoryIllustrationProps) {
  switch (scene) {
    case 'hero-river-palace':
      return <HeroRiverPalaceSVG className={className} />;
    case 'palace-courtyard':
      return <PalaceCourtyardSVG className={className} />;
    case 'river-soldiers':
      return <RiverSoldiersSVG className={className} />;
    case 'cavalry-chariot':
      return <CavalryChariotSVG className={className} />;
    case 'cannon-artillery':
      return <CannonArtillerySVG className={className} />;
  }
}

function HeroRiverPalaceSVG({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 960 440"
      preserveAspectRatio="xMidYMid slice"
      className={`w-full h-full block ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Misty ink-wash panorama of the Chu River and twin ancient palaces"
    >
      <defs>
        <linearGradient id="skyWarm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F6F1E5" />
          <stop offset="52%" stopColor="#EFE5D1" />
          <stop offset="100%" stopColor="#E6D9BF" />
        </linearGradient>
        <radialGradient id="sunGlow" cx="68%" cy="28%" r="32%">
          <stop offset="0%" stopColor="#DFB668" stopOpacity="0.45" />
          <stop offset="48%" stopColor="#C1913B" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#F6F1E5" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="farMountain" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3B4952" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#6C7C7D" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id="midMountain" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#26313A" stopOpacity="0.78" />
          <stop offset="100%" stopColor="#46575C" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id="riverWash" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2F6F5E" stopOpacity="0.22" />
          <stop offset="50%" stopColor="#4C8B7B" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#2F6F5E" stopOpacity="0.18" />
        </linearGradient>
        <linearGradient id="mistBand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F6F1E5" stopOpacity="0" />
          <stop offset="50%" stopColor="#F6F1E5" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#F6F1E5" stopOpacity="0" />
        </linearGradient>
        <filter id="inkSoft" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
      </defs>

      {/* Rice-paper parchment sky */}
      <rect width="960" height="440" fill="url(#skyWarm)" />
      <rect width="960" height="440" fill="url(#sunGlow)" />

      {/* Warm cinnabar-gold morning sun */}
      <circle cx="656" cy="112" r="44" fill="#C94B3B" opacity="0.16" />
      <circle cx="656" cy="112" r="32" fill="#B62E26" opacity="0.22" />

      {/* Distant mountain scroll silhouette */}
      <path
        d="M0 245 Q90 150 185 185 T390 148 T585 176 T785 118 T960 165 L960 280 L0 280 Z"
        fill="url(#farMountain)"
      />
      {/* Mid-ground ink peaks */}
      <path
        d="M-10 278 Q120 198 228 215 Q310 230 370 195 Q440 165 510 218 Q625 268 745 182 Q845 128 970 212 L970 305 L-10 305 Z"
        fill="url(#midMountain)"
      />

      {/* Northern Jade Palace on far right cliff */}
      <g transform="translate(692, 146)">
        <path d="M18 44 L106 44 L98 62 L26 62 Z" fill="#1D242B" opacity="0.82" />
        {/* Tiered upturned eaves */}
        <path d="M4 44 Q62 24 120 44 Q62 36 4 44 Z" fill="#1D242B" />
        <path d="M22 28 Q62 12 102 28 Q62 22 22 28 Z" fill="#1D242B" />
        <rect x="34" y="28" width="56" height="16" fill="#2B363F" />
        <rect x="52" y="10" width="20" height="14" fill="#2F6F5E" opacity="0.85" />
        <path d="M40 12 Q62 0 84 12 Z" fill="#1D242B" />
        {/* Tiny warm lantern glow */}
        <circle cx="62" cy="36" r="3.5" fill="#E8B95B" />
        <circle cx="62" cy="36" r="9" fill="#E8B95B" opacity="0.24" />
      </g>

      {/* Drifting mountain mist */}
      <rect x="0" y="224" width="960" height="72" fill="url(#mistBand)" />

      {/* The Chu River — tranquil celadon ink wash */}
      <path
        d="M0 272 Q220 258 470 276 T960 264 L960 368 Q710 385 450 364 T0 374 Z"
        fill="url(#riverWash)"
      />
      {/* Delicate hand-drawn water ripple strokes */}
      <g stroke="#2F6F5E" strokeOpacity="0.34" strokeWidth="1.4" strokeLinecap="round">
        <path d="M120 304 Q175 299 230 304" />
        <path d="M270 322 Q345 316 420 322" />
        <path d="M475 298 Q540 293 605 298" />
        <path d="M580 334 Q665 328 745 334" />
        <path d="M350 348 Q420 343 495 348" />
        <path d="M760 308 Q825 304 885 308" />
      </g>
      {/* Distant wooden ferry boat */}
      <g transform="translate(492, 306)" opacity="0.78">
        <path d="M0 10 Q18 17 44 10 L38 15 Q18 19 5 15 Z" fill="#1D242B" />
        <path d="M14 10 L18 3 L26 10 Z" fill="#B62E26" opacity="0.85" />
        <circle cx="33" cy="8" r="2.2" fill="#E6B85C" />
      </g>

      {/* Southern Cinnabar Palace & Cedar Terrace on foreground left */}
      <path
        d="M-10 338 Q135 288 290 322 Q370 340 430 382 L430 445 L-10 445 Z"
        fill="#222B33"
        opacity="0.92"
      />
      <path
        d="M-10 358 Q115 318 258 346 Q335 362 395 445 L-10 445 Z"
        fill="#192026"
      />
      {/* Southern Pavilion */}
      <g transform="translate(88, 228)">
        {/* Cedar pillars & crimson walls */}
        <rect x="28" y="64" width="116" height="44" fill="#3B251E" />
        <rect x="44" y="72" width="84" height="34" fill="#8F1F19" />
        {/* Golden glowing courtyard doorway */}
        <rect x="75" y="80" width="22" height="26" rx="11" fill="#F0C774" opacity="0.85" />
        {/* Lower sweeping roof */}
        <path d="M0 68 Q86 38 172 68 Q86 58 0 68 Z" fill="#1D242B" />
        <path d="M12 65 Q86 43 160 65" stroke="#C1913B" strokeWidth="1.5" opacity="0.65" />
        {/* Upper pavilion story */}
        <rect x="48" y="36" width="76" height="22" fill="#B62E26" />
        <path d="M22 39 Q86 14 150 39 Q86 31 22 39 Z" fill="#1D242B" />
        <circle cx="86" cy="14" r="4" fill="#C1913B" />
        {/* Warm hanging vermilion lanterns */}
        <circle cx="24" cy="76" r="4" fill="#DF5645" />
        <circle cx="148" cy="76" r="4" fill="#DF5645" />
        <circle cx="24" cy="76" r="10" fill="#E89B54" opacity="0.22" />
        <circle cx="148" cy="76" r="10" fill="#E89B54" opacity="0.22" />
      </g>

      {/* Pine tree branches framing foreground corners */}
      <g fill="#1D2A29" opacity="0.88">
        <path d="M-10 155 Q52 145 108 168 Q68 172 34 180 Q76 190 124 202 Q58 206 -10 198 Z" />
        <path d="M970 365 Q875 335 790 368 Q845 380 885 398 L970 445 Z" />
      </g>
      {/* Distant cranes in ink */}
      <g stroke="#2C353D" strokeWidth="1.4" strokeLinecap="round" opacity="0.62">
        <path d="M412 108 Q418 102 424 108 Q430 102 436 108" />
        <path d="M446 92 Q451 87 456 92 Q461 87 466 92" />
        <path d="M472 114 Q476 110 480 114 Q484 110 488 114" />
      </g>

      {/* Subtle parchment bottom fade */}
      <rect x="0" y="388" width="960" height="52" fill="url(#mistBand)" opacity="0.7" />
    </svg>
  );
}

function PalaceCourtyardSVG({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 640 320"
      preserveAspectRatio="xMidYMid slice"
      className={`w-full h-full block ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Nine-Point Imperial Palace courtyard with General and Advisors"
    >
      <defs>
        <linearGradient id="palaceBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F6F1E5" />
          <stop offset="100%" stopColor="#E9DEC8" />
        </linearGradient>
      </defs>
      <rect width="640" height="320" fill="url(#palaceBg)" />
      {/* Subtle architectural 3x3 palace grid motif in background */}
      <g stroke="#C1913B" strokeOpacity="0.22" strokeWidth="1.5">
        <rect x="190" y="46" width="260" height="220" />
        <line x1="190" y1="46" x2="450" y2="266" strokeDasharray="6 6" />
        <line x1="450" y1="46" x2="190" y2="266" strokeDasharray="6 6" />
      </g>
      {/* Sweeping cedar eaves at top */}
      <path d="M24 72 Q320 18 616 72 Q320 56 24 72 Z" fill="#1D242B" />
      <path d="M68 72 L68 278 M572 72 L572 278" stroke="#8F1F19" strokeWidth="14" opacity="0.82" />
      {/* Hanging imperial lanterns */}
      <g>
        <line x1="142" y1="62" x2="142" y2="96" stroke="#3B281B" strokeWidth="2" />
        <ellipse cx="142" cy="112" rx="15" ry="18" fill="#B62E26" />
        <ellipse cx="142" cy="112" rx="8" ry="12" fill="#E8B95B" opacity="0.45" />
        <line x1="498" y1="62" x2="498" y2="96" stroke="#3B281B" strokeWidth="2" />
        <ellipse cx="498" cy="112" rx="15" ry="18" fill="#B62E26" />
        <ellipse cx="498" cy="112" rx="8" ry="12" fill="#E8B95B" opacity="0.45" />
      </g>
      {/* Stylized General & two Jade Advisors silhouettes */}
      <g transform="translate(226, 128)">
        {/* Left Advisor */}
        <circle cx="28" cy="36" r="14" fill="#2F6F5E" />
        <path d="M8 124 Q28 56 48 124 Z" fill="#2F6F5E" opacity="0.88" />
        {/* Right Advisor */}
        <circle cx="160" cy="36" r="14" fill="#2F6F5E" />
        <path d="M140 124 Q160 56 180 124 Z" fill="#2F6F5E" opacity="0.88" />
        {/* Sovereign General center */}
        <circle cx="94" cy="24" r="17" fill="#1D242B" />
        <path d="M74 14 L114 14 L108 6 L80 6 Z" fill="#C1913B" />
        <path d="M58 134 Q94 42 130 134 Z" fill="#B62E26" />
        <path d="M76 62 L112 62 L106 134 L82 134 Z" fill="#8F1F19" opacity="0.7" />
        <circle cx="94" cy="78" r="7" fill="#E8C273" />
      </g>
      {/* Stone courtyard floor */}
      <rect x="0" y="258" width="640" height="62" fill="#D9CEBA" opacity="0.55" />
    </svg>
  );
}

function RiverSoldiersSVG({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 640 320"
      preserveAspectRatio="xMidYMid slice"
      className={`w-full h-full block ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Crimson banner soldiers crossing an arched stone bridge over the Chu River"
    >
      <rect width="640" height="320" fill="#F6F1E5" />
      {/* Distant hills */}
      <path d="M0 158 Q145 92 295 135 T640 112 L640 205 L0 205 Z" fill="#3D4C55" opacity="0.28" />
      {/* Misty river */}
      <rect x="0" y="186" width="640" height="134" fill="#2F6F5E" opacity="0.2" />
      <g stroke="#2F6F5E" strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round">
        <path d="M55 242 Q125 236 190 242" />
        <path d="M395 256 Q475 250 560 256" />
        <path d="M210 278 Q290 272 375 278" />
      </g>
      {/* Arched stone bridge */}
      <path
        d="M40 218 Q320 112 600 218 L600 246 Q320 154 40 246 Z"
        fill="#3B2E26"
        opacity="0.88"
      />
      <path d="M72 204 Q320 108 568 204" stroke="#C1913B" strokeWidth="2.5" strokeOpacity="0.5" />
      {/* Three brave crimson-banner soldiers crossing */}
      {[
        { x: 185, y: 122, scale: 0.9 },
        { x: 300, y: 102, scale: 1.05 },
        { x: 422, y: 128, scale: 0.95 },
      ].map((s, idx) => (
        <g key={idx} transform={`translate(${s.x}, ${s.y}) scale(${s.scale})`}>
          {/* Banner pole */}
          <line x1="22" y1="-16" x2="22" y2="54" stroke="#1D242B" strokeWidth="2.5" />
          <path d="M22 -14 L52 -6 L22 4 Z" fill="#B62E26" />
          {/* Helmet & cloak */}
          <circle cx="12" cy="14" r="9" fill="#1D242B" />
          <path d="M1 12 Q12 0 23 12 Z" fill="#B62E26" />
          <path d="M0 54 Q12 22 24 54 Z" fill="#8F1F19" />
        </g>
      ))}
    </svg>
  );
}

function CavalryChariotSVG({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 640 320"
      preserveAspectRatio="xMidYMid slice"
      className={`w-full h-full block ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="War steed, iron chariot, and homeland elephant along an ancient cedar road"
    >
      <rect width="640" height="320" fill="#F6F1E5" />
      {/* Ink mountain wash */}
      <path d="M0 198 Q180 86 355 154 T640 120 L640 245 L0 245 Z" fill="#26313A" opacity="0.22" />
      {/* Warm golden sun disc */}
      <circle cx="496" cy="94" r="38" fill="#C1913B" opacity="0.22" />
      {/* Stone avenue */}
      <path d="M0 248 L640 226 L640 320 L0 320 Z" fill="#DFC9A4" opacity="0.65" />
      {/* Stylized spoked Chariot wheel on left */}
      <g transform="translate(132, 186)" stroke="#3B281B" strokeWidth="4">
        <circle cx="0" cy="48" r="38" fill="#E8D3AE" />
        <circle cx="0" cy="48" r="10" fill="#B62E26" stroke="none" />
        <line x1="-38" y1="48" x2="38" y2="48" strokeWidth="2.5" />
        <line x1="0" y1="10" x2="0" y2="86" strokeWidth="2.5" />
        <line x1="-27" y1="21" x2="27" y2="75" strokeWidth="2.5" />
        <line x1="27" y1="21" x2="-27" y2="75" strokeWidth="2.5" />
        <path d="M-46 18 L52 18 L36 -16 L-34 -16 Z" fill="#8F1F19" stroke="#1D242B" strokeWidth="3" />
      </g>
      {/* Expressive leaping ink Steed center-right */}
      <g transform="translate(310, 128)" fill="#1D242B">
        <path d="M32 68 Q68 38 118 46 Q146 28 168 32 Q154 52 142 64 Q166 86 184 114 L168 120 Q144 96 120 84 Q92 94 58 96 L28 124 L14 116 L40 84 Q12 80 0 64 Q18 62 32 68 Z" />
        {/* Crimson saddle cloth */}
        <path d="M74 48 L108 50 L102 74 L68 70 Z" fill="#B62E26" />
        {/* Golden leaping trail */}
        <path
          d="M-24 118 Q48 76 106 104"
          stroke="#C1913B"
          strokeWidth="2.5"
          strokeDasharray="6 6"
          fill="none"
        />
      </g>
    </svg>
  );
}

function CannonArtillerySVG({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 640 320"
      preserveAspectRatio="xMidYMid slice"
      className={`w-full h-full block ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Bronze siege cannon firing an arc over a misty pavilion mount"
    >
      <rect width="640" height="320" fill="#F6F1E5" />
      <path d="M0 232 Q210 176 410 218 T640 185 L640 320 L0 320 Z" fill="#26313A" opacity="0.2" />
      {/* Glowing parabolic cannon fire arc leaping over the center pavilion mount */}
      <path
        d="M158 192 Q335 28 518 176"
        stroke="#B62E26"
        strokeWidth="3.5"
        strokeDasharray="8 7"
        strokeLinecap="round"
      />
      <circle cx="335" cy="108" r="6" fill="#E8B95B" />
      <circle cx="335" cy="108" r="16" fill="#E8B95B" opacity="0.26" />
      {/* Center Mount Pavilion (the Cannon Screen!) */}
      <g transform="translate(286, 174)">
        <path d="M0 32 Q48 8 96 32 Z" fill="#2F6F5E" />
        <rect x="20" y="32" width="56" height="44" fill="#1D242B" opacity="0.82" />
      </g>
      {/* Bronze Cannon on left ridge */}
      <g transform="translate(82, 182)">
        <path d="M18 32 L86 4 L94 20 L26 48 Z" fill="#2B3136" />
        <circle cx="90" cy="12" r="8" fill="#DF5645" opacity="0.7" />
        <circle cx="48" cy="48" r="22" fill="#C1913B" stroke="#3B281B" strokeWidth="4" />
        <circle cx="48" cy="48" r="6" fill="#3B281B" />
      </g>
      {/* Target lantern on right cliff */}
      <g transform="translate(502, 168)">
        <circle cx="18" cy="18" r="24" fill="#B62E26" opacity="0.16" />
        <circle cx="18" cy="18" r="12" fill="#B62E26" />
        <circle cx="18" cy="18" r="5" fill="#F8E2A8" />
      </g>
    </svg>
  );
}
