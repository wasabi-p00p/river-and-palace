'use client';

import React from 'react';

export type IllustrationScene =
  | 'hero-river-palace'
  | 'palace-courtyard'
  | 'river-soldiers'
  | 'homeland-elephants'
  | 'iron-chariot'
  | 'swift-steed'
  | 'cannon-artillery'
  | 'first-checkmate'
  | 'royal-skirmish';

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
    case 'homeland-elephants':
      return <HomelandElephantsSVG className={className} />;
    case 'iron-chariot':
      return <IronChariotSVG className={className} />;
    case 'swift-steed':
      return <SwiftSteedSVG className={className} />;
    case 'cannon-artillery':
      return <CannonArtillerySVG className={className} />;
    case 'first-checkmate':
      return <FirstCheckmateSVG className={className} />;
    case 'royal-skirmish':
      return <RoyalSkirmishSVG className={className} />;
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

function HomelandElephantsSVG({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 640 320"
      preserveAspectRatio="xMidYMid slice"
      className={`w-full h-full block ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Two noble ceremonial homeland elephants patrolling celadon riverside meadows beside the Chu River"
    >
      <defs>
        <linearGradient id="eleSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F6F1E5" />
          <stop offset="100%" stopColor="#EBE2CE" />
        </linearGradient>
        <linearGradient id="eleRiver" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2F6F5E" stopOpacity="0.18" />
          <stop offset="50%" stopColor="#2F6F5E" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#2F6F5E" stopOpacity="0.18" />
        </linearGradient>
      </defs>
      <rect width="640" height="320" fill="url(#eleSky)" />

      {/* Subtle golden 田 (2x2 field) diagonal geometry motif in background */}
      <g stroke="#C1913B" strokeOpacity="0.22" strokeWidth="1.4">
        <rect x="210" y="34" width="220" height="120" />
        <line x1="210" y1="34" x2="430" y2="154" strokeDasharray="5 5" />
        <line x1="430" y1="34" x2="210" y2="154" strokeDasharray="5 5" />
        <circle cx="320" cy="94" r="5" fill="#C1913B" fillOpacity="0.35" />
      </g>

      {/* Distant Chu River boundary elephants never cross */}
      <path d="M0 158 Q180 144 350 160 T640 150 L640 206 Q450 218 240 202 T0 210 Z" fill="url(#eleRiver)" />
      <g stroke="#2F6F5E" strokeOpacity="0.4" strokeWidth="1.4" strokeLinecap="round">
        <path d="M70 176 Q135 170 205 176" />
        <path d="M375 184 Q455 178 535 184" />
      </g>

      {/* Lush southern homeland meadow hills */}
      <path d="M0 206 Q165 176 340 206 Q490 226 640 198 L640 320 L0 320 Z" fill="#D5C6A8" opacity="0.72" />
      <path d="M0 246 Q210 220 430 248 T640 236 L640 320 L0 320 Z" fill="#C5B38F" opacity="0.6" />

      {/* Graceful willow branches framing top-left */}
      <g stroke="#2F6F5E" strokeOpacity="0.52" strokeWidth="2" strokeLinecap="round">
        <path d="M-8 24 Q64 40 94 118" />
        <path d="M22 10 Q86 38 118 104" />
        <path d="M58 2 Q112 36 142 88" />
      </g>

      {/* Ceremonial Elephant 1 (foreground left, facing right toward river) */}
      <g transform="translate(132, 138)">
        {/* Shadow */}
        <ellipse cx="78" cy="116" rx="68" ry="12" fill="#3B281B" opacity="0.16" />
        {/* Legs */}
        <rect x="34" y="70" width="18" height="44" rx="7" fill="#38444D" />
        <rect x="64" y="74" width="18" height="40" rx="7" fill="#2A343B" />
        <rect x="94" y="70" width="18" height="44" rx="7" fill="#38444D" />
        {/* Rounded noble body */}
        <path d="M22 68 Q20 20 74 20 Q124 20 132 54 Q138 78 122 86 L28 86 Z" fill="#3F4D57" />
        {/* Tail */}
        <path d="M22 52 Q8 64 12 80" stroke="#2A343B" strokeWidth="3.5" strokeLinecap="round" />
        {/* Head & graceful raised trunk */}
        <circle cx="132" cy="48" r="24" fill="#3F4D57" />
        <path
          d="M150 52 Q172 60 168 84 Q165 96 154 92"
          stroke="#3F4D57"
          strokeWidth="12"
          strokeLinecap="round"
        />
        {/* Ivory tusk */}
        <path d="M144 62 Q160 72 174 64" stroke="#FBF8F1" strokeWidth="4.5" strokeLinecap="round" />
        {/* Large expressive ear */}
        <ellipse cx="116" cy="48" rx="14" ry="20" fill="#2E3A42" />
        <circle cx="138" cy="44" r="2.5" fill="#FBF8F1" />
        {/* Cinnabar & gold royal saddle cloth */}
        <path d="M46 22 Q78 18 106 24 L100 66 L52 66 Z" fill="#B62E26" />
        <path d="M52 62 L100 62" stroke="#E8C273" strokeWidth="3.5" />
        <circle cx="76" cy="42" r="8" fill="#E8C273" opacity="0.88" />
      </g>

      {/* Ceremonial Elephant 2 (companion slightly further back right) */}
      <g transform="translate(378, 152) scale(0.82)">
        <ellipse cx="78" cy="116" rx="64" ry="11" fill="#3B281B" opacity="0.14" />
        <rect x="34" y="70" width="18" height="44" rx="7" fill="#38444D" />
        <rect x="64" y="74" width="18" height="40" rx="7" fill="#2A343B" />
        <rect x="94" y="70" width="18" height="44" rx="7" fill="#38444D" />
        <path d="M22 68 Q20 20 74 20 Q124 20 132 54 Q138 78 122 86 L28 86 Z" fill="#4A5963" />
        <circle cx="32" cy="48" r="23" fill="#4A5963" />
        <path
          d="M14 52 Q-8 60 -4 84 Q-1 96 10 92"
          stroke="#4A5963"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path d="M20 62 Q4 72 -10 64" stroke="#FBF8F1" strokeWidth="4.5" strokeLinecap="round" />
        <ellipse cx="48" cy="48" rx="13" ry="19" fill="#324049" />
        <circle cx="26" cy="44" r="2.5" fill="#FBF8F1" />
        <path d="M56 22 Q86 18 114 24 L108 66 L62 66 Z" fill="#2F6F5E" />
        <path d="M62 62 L108 62" stroke="#E8C273" strokeWidth="3.5" />
      </g>
    </svg>
  );
}

function IronChariotSVG({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 640 320"
      preserveAspectRatio="xMidYMid slice"
      className={`w-full h-full block ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Armored iron war chariot thundering straight down an open royal highway"
    >
      <defs>
        <linearGradient id="charSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F6F1E5" />
          <stop offset="100%" stopColor="#E6D7BC" />
        </linearGradient>
      </defs>
      <rect width="640" height="320" fill="url(#charSky)" />

      {/* Dramatic ink mountain cliffs framing an open straight canyon highway */}
      <path d="M0 198 L140 94 L245 190 L0 218 Z" fill="#26313A" opacity="0.34" />
      <path d="M640 188 L495 82 L390 190 L640 215 Z" fill="#26313A" opacity="0.34" />
      <circle cx="320" cy="96" r="34" fill="#B62E26" opacity="0.18" />

      {/* Grand straight perspective highway (evoking the Chariot's unstoppable straight files) */}
      <path d="M276 184 L364 184 L620 320 L20 320 Z" fill="#DFC9A3" opacity="0.82" />
      <g stroke="#8F6739" strokeOpacity="0.38" strokeWidth="1.6">
        <line x1="320" y1="184" x2="320" y2="320" strokeDasharray="10 8" />
        <line x1="276" y1="184" x2="20" y2="320" />
        <line x1="364" y1="184" x2="620" y2="320" />
      </g>

      {/* Speed wind strokes behind chariot */}
      <g stroke="#B62E26" strokeOpacity="0.4" strokeWidth="2.2" strokeLinecap="round">
        <line x1="68" y1="192" x2="176" y2="192" />
        <line x1="94" y1="214" x2="168" y2="214" />
        <line x1="56" y1="236" x2="148" y2="236" />
      </g>

      {/* Commanding Iron War Chariot */}
      <g transform="translate(210, 114)">
        {/* Shadow */}
        <ellipse cx="122" cy="156" rx="112" ry="14" fill="#2A1B0F" opacity="0.22" />
        {/* Fluttering imperial cinnabar banner */}
        <line x1="56" y1="10" x2="56" y2="96" stroke="#1D242B" strokeWidth="4" />
        <path d="M56 12 Q110 22 146 8 Q128 32 142 50 Q98 40 56 48 Z" fill="#B62E26" />
        <path d="M56 26 Q100 30 132 24" stroke="#E8C273" strokeWidth="2" />

        {/* Armored cedar & crimson chariot carriage */}
        <path d="M36 96 L186 96 L172 48 L52 48 Z" fill="#8F1F19" stroke="#1D242B" strokeWidth="3.5" />
        <path d="M22 96 L216 96 L206 114 L32 114 Z" fill="#3B281B" />
        {/* Bronze shield crest */}
        <rect x="88" y="60" width="46" height="24" rx="4" fill="#C1913B" stroke="#3B281B" strokeWidth="2.2" />
        {/* Forward bronze ram shaft */}
        <path d="M188 102 L262 84 L268 94 L190 112 Z" fill="#1D242B" />
        <circle cx="264" cy="88" r="6" fill="#C1913B" />

        {/* Rear Spoked Iron Wheel */}
        <g transform="translate(76, 116)" stroke="#1D242B" strokeWidth="4.5">
          <circle cx="0" cy="0" r="38" fill="#E8D3AE" />
          <circle cx="0" cy="0" r="32" fill="none" stroke="#8F6739" strokeWidth="1.5" />
          <line x1="-36" y1="0" x2="36" y2="0" strokeWidth="2.8" />
          <line x1="0" y1="-36" x2="0" y2="36" strokeWidth="2.8" />
          <line x1="-25" y1="-25" x2="25" y2="25" strokeWidth="2.8" />
          <line x1="25" y1="-25" x2="-25" y2="25" strokeWidth="2.8" />
          <circle cx="0" cy="0" r="10" fill="#B62E26" stroke="#1D242B" strokeWidth="2.5" />
        </g>

        {/* Front Spoked Iron Wheel */}
        <g transform="translate(174, 116)" stroke="#1D242B" strokeWidth="4.5">
          <circle cx="0" cy="0" r="38" fill="#E8D3AE" />
          <circle cx="0" cy="0" r="32" fill="none" stroke="#8F6739" strokeWidth="1.5" />
          <line x1="-36" y1="0" x2="36" y2="0" strokeWidth="2.8" />
          <line x1="0" y1="-36" x2="0" y2="36" strokeWidth="2.8" />
          <line x1="-25" y1="-25" x2="25" y2="25" strokeWidth="2.8" />
          <line x1="25" y1="-25" x2="-25" y2="25" strokeWidth="2.8" />
          <circle cx="0" cy="0" r="10" fill="#B62E26" stroke="#1D242B" strokeWidth="2.5" />
        </g>
      </g>
    </svg>
  );
}

function SwiftSteedSVG({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 640 320"
      preserveAspectRatio="xMidYMid slice"
      className={`w-full h-full block ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Spirited dark-ink war steed leaping in a golden L-arc across a misty mountain pass"
    >
      <defs>
        <linearGradient id="steedSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F6F1E5" />
          <stop offset="100%" stopColor="#ECE1CC" />
        </linearGradient>
      </defs>
      <rect width="640" height="320" fill="url(#steedSky)" />

      {/* Misty sunrise mountain ridge */}
      <circle cx="508" cy="84" r="42" fill="#E2B259" opacity="0.28" />
      <path d="M0 206 Q140 120 290 166 T640 116 L640 250 L0 250 Z" fill="#2B3741" opacity="0.24" />
      <path d="M0 242 Q200 208 420 236 T640 218 L640 320 L0 320 Z" fill="#D5C2A1" opacity="0.72" />

      {/* Golden "Step-Then-Leap" trajectory showing the Horse's signature geometry */}
      <path
        d="M116 254 L236 254 Q306 168 418 112"
        stroke="#C1913B"
        strokeWidth="3.5"
        strokeDasharray="8 6"
        strokeLinecap="round"
      />
      <circle cx="116" cy="254" r="6" fill="#C1913B" />
      {/* Orthogonal first-step pivot stone (where a blocker would hobble the leg!) */}
      <ellipse cx="236" cy="256" rx="26" ry="10" fill="#2F6F5E" opacity="0.34" />
      <circle cx="236" cy="254" r="7" fill="#2F6F5E" stroke="#FBF8F1" strokeWidth="2" />
      <circle cx="418" cy="112" r="7" fill="#B62E26" stroke="#FBF8F1" strokeWidth="2" />

      {/* Expressive Leaping War Steed in Sumi-e Brushwork */}
      <g transform="translate(226, 86)">
        {/* Flowing tail */}
        <path
          d="M46 84 Q12 78 -4 102 Q18 98 38 98 Z"
          fill="#1D242B"
          opacity="0.88"
        />
        {/* Dynamic arched body & raised forelegs */}
        <path
          d="M44 82 Q82 46 138 56 Q168 34 196 32 Q212 36 218 46 Q204 54 188 58 Q178 66 172 78 Q196 96 220 122 L204 130 Q176 106 150 94 Q118 104 82 104 L46 144 L28 134 L62 96 Q44 92 44 82 Z"
          fill="#1D242B"
        />
        {/* Secondary hind leg & foreleg */}
        <path d="M78 102 L68 150 L54 146 L66 98 Z" fill="#2C3741" />
        <path d="M156 88 L186 128 L174 134 L144 92 Z" fill="#2C3741" />
        {/* Flowing mane */}
        <path
          d="M142 54 Q158 34 184 26 Q170 42 154 56 Z"
          fill="#37434D"
        />
        {/* Cinnabar & antique-gold saddle blanket */}
        <path d="M88 56 L132 60 L124 88 L82 82 Z" fill="#B62E26" />
        <path d="M84 78 L124 83" stroke="#E8C273" strokeWidth="3" />
        {/* Bridle accent */}
        <circle cx="196" cy="40" r="2.2" fill="#FBF8F1" />
        <path d="M188 50 L152 62" stroke="#C1913B" strokeWidth="2" />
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

function FirstCheckmateSVG({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 640 320"
      preserveAspectRatio="xMidYMid slice"
      className={`w-full h-full block ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Twin crimson victory banners and converging chariot lines closing the checkmate net around the northern palace"
    >
      <defs>
        <linearGradient id="mateSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5ECD9" />
          <stop offset="100%" stopColor="#E6D2B2" />
        </linearGradient>
        <radialGradient id="mateSun" cx="50%" cy="42%" r="42%">
          <stop offset="0%" stopColor="#B62E26" stopOpacity="0.28" />
          <stop offset="60%" stopColor="#C1913B" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#F5ECD9" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="320" fill="url(#mateSky)" />
      <rect width="640" height="320" fill="url(#mateSun)" />

      {/* Dramatic crimson victory sun disc */}
      <circle cx="320" cy="134" r="68" fill="#B62E26" opacity="0.18" />
      <circle cx="320" cy="134" r="48" fill="#B62E26" opacity="0.24" />

      {/* Twin converging Double-Chariot Ladder lines sealing the top two ranks */}
      <g stroke="#B62E26" strokeWidth="3" strokeDasharray="8 6" opacity="0.72">
        <line x1="40" y1="108" x2="600" y2="108" />
        <line x1="40" y1="158" x2="600" y2="158" />
      </g>
      {/* Vertical Imperial Staredown golden beam */}
      <line x1="320" y1="42" x2="320" y2="290" stroke="#C1913B" strokeWidth="2.5" strokeDasharray="5 5" opacity="0.58" />

      {/* Northern Throne Pavilion surrounded by the checkmate net */}
      <g transform="translate(214, 126)">
        <rect x="44" y="64" width="124" height="58" fill="#1D242B" />
        <rect x="92" y="82" width="28" height="40" rx="14" fill="#E8B95B" opacity="0.82" />
        <path d="M8 68 Q106 30 204 68 Q106 54 8 68 Z" fill="#1D242B" />
        <path d="M36 44 Q106 16 176 44 Q106 34 36 44 Z" fill="#2A353F" />
        <circle cx="106" cy="20" r="5" fill="#C1913B" />
      </g>

      {/* Left & Right flanking crimson victory banners closing in */}
      <g>
        <line x1="126" y1="74" x2="126" y2="254" stroke="#1D242B" strokeWidth="4" />
        <path d="M126 78 L184 96 L126 118 Z" fill="#B62E26" />
        <line x1="514" y1="74" x2="514" y2="254" stroke="#1D242B" strokeWidth="4" />
        <path d="M514 78 L456 96 L514 118 Z" fill="#B62E26" />
      </g>

      {/* Stone palace terrace floor */}
      <path d="M0 248 L640 248 L640 320 L0 320 Z" fill="#2C241E" opacity="0.88" />
      <path d="M120 248 L520 248 L560 320 L80 320 Z" fill="#3D3127" />
    </svg>
  );
}

function RoyalSkirmishSVG({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 640 320"
      preserveAspectRatio="xMidYMid slice"
      className={`w-full h-full block ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Opposing crimson and jade banners facing each other across the misty Chu River at dawn"
    >
      <rect width="640" height="320" fill="#F6F1E5" />
      {/* Dawn mountains */}
      <path d="M0 154 Q165 76 320 124 T640 88 L640 198 L0 198 Z" fill="#2B3741" opacity="0.28" />
      {/* Misty river dividing the two royal camps */}
      <rect x="0" y="168" width="640" height="66" fill="#2F6F5E" opacity="0.22" />
      <g stroke="#2F6F5E" strokeOpacity="0.42" strokeWidth="1.4" strokeLinecap="round">
        <path d="M88 196 Q165 190 240 196" />
        <path d="M388 212 Q470 206 555 212" />
      </g>

      {/* Left Bank — Red Kingdom Banners */}
      <path d="M0 218 Q130 198 258 232 L258 320 L0 320 Z" fill="#2C211D" opacity="0.9" />
      {[
        { x: 66, y: 126 },
        { x: 126, y: 112 },
        { x: 186, y: 134 },
      ].map((b, i) => (
        <g key={`red-b-${i}`}>
          <line x1={b.x} y1={b.y} x2={b.x} y2={b.y + 110} stroke="#1D242B" strokeWidth="3" />
          <path d={`M ${b.x} ${b.y + 4} L ${b.x + 42} ${b.y + 16} L ${b.x} ${b.y + 30} Z`} fill="#B62E26" />
        </g>
      ))}

      {/* Right Bank — Black/Jade Kingdom Banners */}
      <path d="M640 218 Q510 198 382 232 L382 320 L640 320 Z" fill="#1D242B" opacity="0.9" />
      {[
        { x: 454, y: 134 },
        { x: 514, y: 112 },
        { x: 574, y: 126 },
      ].map((b, i) => (
        <g key={`blk-b-${i}`}>
          <line x1={b.x} y1={b.y} x2={b.x} y2={b.y + 110} stroke="#1D242B" strokeWidth="3" />
          <path d={`M ${b.x} ${b.y + 4} L ${b.x - 42} ${b.y + 16} L ${b.x} ${b.y + 30} Z`} fill="#2F6F5E" />
        </g>
      ))}

      {/* Central crossed golden emblem over the Chu River */}
      <g transform="translate(320, 148)">
        <circle cx="0" cy="0" r="30" fill="#FBF8F1" stroke="#C1913B" strokeWidth="2.5" opacity="0.92" />
        <line x1="-14" y1="-14" x2="14" y2="14" stroke="#B62E26" strokeWidth="3" strokeLinecap="round" />
        <line x1="14" y1="-14" x2="-14" y2="14" stroke="#1D242B" strokeWidth="3" strokeLinecap="round" />
        <circle cx="0" cy="0" r="4.5" fill="#C1913B" />
      </g>
    </svg>
  );
}
