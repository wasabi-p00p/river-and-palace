import type { Metadata } from 'next';
import {
  Newsreader,
  Noto_Serif_SC,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from 'next/font/google';
import { AppProvider } from '@/components/providers/AppProvider';
import './globals.css';

const displayFont = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
});

const hanziFont = Noto_Serif_SC({
  subsets: ['latin'],
  weight: ['500', '700', '900'],
  variable: '--font-hanzi',
  display: 'swap',
});

const bodyFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

const codeFont = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-code',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'River & Palace — Xiangqi Storybook & Tactical Dojo',
  description:
    'Learn Chinese Chess (Xiangqi) through an illustrated StoryTime adventure, master classic Killing Method puzzles, explore opening & endgame strategy, and challenge an adaptive tabletop AI.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${hanziFont.variable} ${bodyFont.variable} ${codeFont.variable}`}
    >
      <body className="paper-grain antialiased selection:bg-[#B62E26]/15 selection:text-[#8F1F19]">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
