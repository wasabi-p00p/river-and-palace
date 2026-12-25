# River & Palace (河界) — Xiangqi Storybook & Tactical Dojo

An interactive, StoryTime-inspired Chinese Chess (**Xiangqi / 象棋**) learning web application designed with a **Modern Ink & Lacquer Storybook** aesthetic. Built for complete beginners through advanced players.

## Features

- **Story Mode (*Chronicles of the Chu River*):** 9 illustrated chapters introducing the 9×10 board, the Chu River, the Nine-Point Palace, all 7 pieces, Horse-leg blocking (*绊马腿*), Cannon mounts (*炮架*), and Flying General (*飞将*) through interactive mini-games.
- **Progressive 3-Stage Piece Skins:** Switch seamlessly anytime between **Story Art**, **Hybrid Bridge** (Icon + Hanzi + English), and **Classic Carved Calligraphy (漢字)**.
- **Puzzle Dojo:** 32 engine-verified puzzles spanning Beginner to Advanced (*Iron Bolt*, *Horse-After-Cannon*, *Double Chariot*, *Elbow Horse*, *Fishing Horse*, *Heavy Cannon*, *Smothered Palace*, *Chariot Sacrifices*, and *Shiqing Yaqu* inspirations) with 2-step progressive hints and plain-English explanations.
- **Master Strategy Hall:** 6 interactive lessons covering *Central Cannon*, *Screen Horse Defense*, *Same-Direction Cannons*, *Chariot File Control*, *Cannon Mounts*, and *Flying General Endgames* paired with curated English YouTube educator references.
- **Skirmish Table (Play AI):** Play full Xiangqi games against 4 calibrated Web Worker AI personalities with an optional *OnBoard*-inspired live tabletop coach, move history (`棋谱`), undo, flip board, and FEN export.

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript (strict)
- **Styling & Motion:** Tailwind CSS v4, Framer Motion, bespoke SVG sumi-e illustrations & handcrafted 9×10 intersection board
- **Engine & Verification:** Custom TypeScript pedagogical Xiangqi rules engine + Web Worker Alpha-Beta/Quiescence AI, verified with Vitest (`npm test`)

## Getting Started

```bash
npm install
npm test
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
