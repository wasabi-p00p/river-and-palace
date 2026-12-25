'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  Compass,
  Flame,
  Swords,
  Target,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PieceSkin } from '@/lib/progress';

interface AppShellProps {
  children: React.ReactNode;
  skin: PieceSkin;
  onSkinChange: (skin: PieceSkin) => void;
  soundMuted: boolean;
  onToggleSound: () => void;
  streakCount?: number;
}

const NAV_ITEMS = [
  { href: '/', label: 'Realm', shortLabel: 'Realm', icon: Compass },
  { href: '/story', label: 'Story Mode', shortLabel: 'Story', icon: BookOpen },
  { href: '/puzzles', label: 'Puzzle Dojo', shortLabel: 'Puzzles', icon: Target },
  { href: '/strategy', label: 'Strategy Hall', shortLabel: 'Strategy', icon: Flame },
  { href: '/play', label: 'Play AI', shortLabel: 'Play', icon: Swords },
];

const SKIN_OPTIONS: Array<{ id: PieceSkin; label: string; short: string }> = [
  { id: 'story', label: 'Story Art', short: 'Story' },
  { id: 'hybrid', label: 'Hybrid', short: 'Hybrid' },
  { id: 'classic', label: 'Classic 漢字', short: 'Classic' },
];

export function AppShell({
  children,
  skin,
  onSkinChange,
  soundMuted,
  onToggleSound,
  streakCount = 1,
}: AppShellProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Editorial Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[#D9CEBA]/90 bg-[#F6F1E5]/92 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand Seal & Title */}
          <Link href="/" className="flex items-center gap-2 sm:gap-3 group shrink-0 min-w-0">
            <div className="vermilion-seal w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center font-hanzi text-sm sm:text-base font-bold tracking-tight transition-transform duration-200 group-hover:scale-105 shrink-0">
              河界
            </div>
            <div className="leading-tight truncate">
              <div className="font-editorial text-[15px] sm:text-lg font-semibold text-[#1D242B] tracking-tight truncate">
                River &amp; Palace
              </div>
              <div className="text-[11px] uppercase tracking-[0.14em] text-[#6D6A63] hidden sm:block">
                Xiangqi Storybook &amp; Dojo
              </div>
            </div>
          </Link>

          {/* Primary Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-[#ECE3D0]/75 p-1 rounded-xl border border-[#D9CEBA]/80">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    active
                      ? 'bg-[#FBF8F1] text-[#1D242B] shadow-sm border border-[#D9CEBA]/70'
                      : 'text-[#5A5A56] hover:text-[#1D242B] hover:bg-[#FBF8F1]/50'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      active ? 'text-[#B62E26]' : 'text-[#7A756B]'
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Piece Skin Switcher & Audio Control */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div
              className="flex items-center bg-[#ECE3D0]/80 p-0.5 rounded-lg border border-[#D9CEBA]"
              role="group"
              aria-label="Piece visual style"
            >
              {SKIN_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSkinChange(opt.id)}
                  className={`px-2 sm:px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-medium transition-all cursor-pointer ${
                    skin === opt.id
                      ? 'bg-[#1D242B] text-[#FBF8F1] shadow-xs'
                      : 'text-[#5B5953] hover:text-[#1D242B]'
                  }`}
                  title={`Switch pieces to ${opt.label}`}
                >
                  <span className="hidden lg:inline">{opt.label}</span>
                  <span className="lg:hidden">{opt.short}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundMuted ? 'Unmute tabletop sounds' : 'Mute tabletop sounds'}
              title={soundMuted ? 'Unmute sounds' : 'Mute sounds'}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg border border-[#D9CEBA] bg-[#FBF8F1] hover:bg-[#ECE3D0] flex items-center justify-center text-[#4B4944] transition-colors cursor-pointer shrink-0"
            >
              {soundMuted ? <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
            </button>

            <div
              className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F5EBD6] border border-[#DFC797] text-xs font-semibold text-[#8A5F1B]"
              title="Study streak"
            >
              <Flame className="w-3.5 h-3.5 text-[#B62E26]" />
              <span>{streakCount}</span>
            </div>
          </div>
        </div>

        {/* Mobile Bottom-of-Header Equal 5-Column Nav Bar (Zero Overflow) */}
        <div className="md:hidden border-t border-[#D9CEBA]/70 px-2 py-1.5 grid grid-cols-5 gap-1 bg-[#F4EDE0]/95">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-lg text-[10px] font-semibold transition-colors ${
                  active
                    ? 'bg-[#1D242B] text-[#FBF8F1]'
                    : 'text-[#5A5A56] hover:text-[#1D242B]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>

      {/* Subtle Editorial Footer */}
      <footer className="border-t border-[#D9CEBA]/80 bg-[#EFE7D6]/60 py-5 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#6B675E]">
          <div className="flex items-center gap-2">
            <span className="font-hanzi text-[#B62E26] font-bold shrink-0 whitespace-nowrap">河界</span>
            <span>River &amp; Palace — Interactive Chinese Chess (Xiangqi) Storybook &amp; Dojo</span>
          </div>
          <div>
            Classic tactics inspired by <span className="font-medium text-[#4A4741]">r/xiangqi</span>,{' '}
            <span className="font-medium text-[#4A4741]">Shiqing Yaqu (适情雅趣)</span> &amp; modern English educators.
          </div>
        </div>
      </footer>
    </div>
  );
}
