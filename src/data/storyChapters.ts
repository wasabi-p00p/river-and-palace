import { IllustrationScene } from '@/components/art/StoryIllustrations';
import { PieceSkin } from '@/lib/progress';
import { PieceType, Square } from '@/lib/xiangqi/types';
import { BoardArrow } from '@/components/board/XiangqiBoard';

export type StoryObjectiveType =
  | 'reach_square'
  | 'capture_all_black'
  | 'deliver_checkmate'
  | 'cross_river_and_capture'
  | 'survive_check'
  | 'guided_skirmish';

export interface StoryChapter {
  id: string;
  number: number;
  title: string;
  hanziSubtitle: string;
  featuredPiece?: PieceType;
  illustration: IllustrationScene;
  recommendedSkin: PieceSkin;
  storyBeats: string[];
  ruleTakeaway: string;
  westernChessBridge?: string;
  miniGameTitle: string;
  miniGameGoal: string;
  fen: string;
  objective: StoryObjectiveType;
  targetSquares?: Square[];
  arrows?: BoardArrow[];
  allowMissingGenerals?: boolean;
  ignoreTurn?: boolean;
  opponentAutoReply?: boolean;
  completionPraise: string;
}

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'ch-1-two-kingdoms',
    number: 1,
    title: 'The Two Kingdoms',
    hanziSubtitle: '楚河漢界 · The River & The Palace',
    featuredPiece: 'soldier',
    illustration: 'hero-river-palace',
    recommendedSkin: 'story',
    storyBeats: [
      'Long ago, two rival kingdoms met across the misty waters of the Chu River. Unlike Western Chess where armies stand inside tiled squares, in Xiangqi every warrior stands on the crossroads—the 90 engraved intersections of cedar wood.',
      'At the heart of each homeland sits a sacred Nine-Point Palace marked with diagonal golden corridors. Between the realms flows the Chu River, a living boundary that transforms the pieces who dare to cross it.',
    ],
    ruleTakeaway:
      'Pieces sit ON line intersections (9 files × 10 ranks). Your Red army begins below the Chu River; the Black army waits above.',
    westernChessBridge:
      'Think of Go intersections rather than Chess squares—every straight line is a road leading right into the enemy Palace.',
    miniGameTitle: 'Step onto the Riverbank',
    miniGameGoal: 'Click or drag your Red Soldier forward one step onto the highlighted riverbank crossroads.',
    fen: '4k4/9/9/9/9/9/4P4/9/9/4K4 w - - 0 1',
    objective: 'reach_square',
    targetSquares: [{ row: 5, col: 4 }],
    arrows: [{ from: { row: 6, col: 4 }, to: { row: 5, col: 4 }, color: 'gold' }],
    ignoreTurn: true,
    completionPraise:
      'Splendid! You have claimed the crossroads at the edge of the Chu River. Now let us meet the brave Soldiers who cross it.',
  },
  {
    id: 'ch-2-river-soldiers',
    number: 2,
    title: 'The Brave Soldiers',
    hanziSubtitle: '过河卒子 · Courage Across the Water',
    featuredPiece: 'soldier',
    illustration: 'river-soldiers',
    recommendedSkin: 'story',
    storyBeats: [
      'A homeland Soldier marches with quiet resolve: one step straight forward, never turning back in retreat. Before crossing the river, he cannot even glance sideways.',
      'Yet the moment a Soldier leaps across the Chu River into enemy territory, his banner catches the northern wind! He awakens new sideways strength—still never retreating, but now able to march left, right, or straight ahead.',
      'One royal secret before you charge: in Xiangqi, the two opposing Generals may NEVER look directly at each other down an empty column! Right now your center Soldier is the only shield standing between them—so move your Red General one step to the side inside the Palace first to free your Soldier to sweep side to side across the river.',
    ],
    ruleTakeaway:
      'Soldiers move 1 step forward before the river, and 1 step forward OR sideways after crossing (never retreating). And because the two Generals can never face each other on an open file, step your General aside first whenever your Soldier is the only piece between them!',
    westernChessBridge:
      'Unlike Chess Pawns, Xiangqi Soldiers capture the exact same way they move (straight or sideways—never diagonally) and never promote.',
    miniGameTitle: 'River Crossing Skirmish',
    miniGameGoal:
      '1) First, step your Red General 1 point sideways inside the Palace so the Generals aren’t looking at each other. 2) Cross the Chu River with your Soldier (notice the jade badge appear!) and march side-to-side to capture BOTH Black scouts.',
    fen: '4k4/9/9/9/2p3p2/4P4/9/9/9/4K4 w - - 0 1',
    objective: 'capture_all_black',
    targetSquares: [
      { row: 4, col: 2 },
      { row: 4, col: 6 },
    ],
    arrows: [{ from: { row: 9, col: 4 }, to: { row: 9, col: 3 }, color: 'gold' }],
    ignoreTurn: true,
    completionPraise:
      'Well done! By stepping your General aside to prevent the Generals from facing each other, your river-crossed Soldier was free to sweep side-to-side and clear both scouts.',
  },
  {
    id: 'ch-3-palace-royals',
    number: 3,
    title: 'The Sovereign & Jade Advisors',
    hanziSubtitle: '九宫帅仕 · Inside the Imperial Courtyard',
    featuredPiece: 'general',
    illustration: 'palace-courtyard',
    recommendedSkin: 'story',
    storyBeats: [
      'Inside the Nine-Point Palace dwells the Sovereign General (帥 / 將), stepping calmly one intersection orthogonally at a time—never crossing the palace walls. At his elbow wait two Jade Advisors (仕 / 士), gliding one step along the diagonal palace halls.',
      'And remember the ancient law of the Imperial Staredown (Flying General): the two opposing Generals may NEVER face each other along an open column with no piece standing between them!',
    ],
    ruleTakeaway:
      'General moves 1 step orthogonally in the Palace; Advisors move 1 step diagonally in the Palace. Generals can never face each other unobstructed.',
    westernChessBridge:
      'Because of the Flying General rule, your General acts like an invisible laser beam down an open center file—a mighty weapon in endgames!',
    miniGameTitle: 'Guard the Imperial Courtyard',
    miniGameGoal:
      'Use your diagonal Jade Advisor to capture the infiltrating Black Soldier at the center of your Palace—without exposing an Imperial Staredown!',
    fen: '4k4/9/9/9/9/9/9/3A5/4p4/3K5 w - - 0 1',
    objective: 'capture_all_black',
    targetSquares: [{ row: 8, col: 4 }],
    arrows: [{ from: { row: 7, col: 3 }, to: { row: 8, col: 4 }, color: 'jade' }],
    ignoreTurn: true,
    completionPraise:
      'Masterful! Your Advisor secured the throne room while keeping the Imperial Staredown safely sealed.',
  },
  {
    id: 'ch-4-homeland-elephants',
    number: 4,
    title: 'The Homeland Elephants',
    hanziSubtitle: '飞象护河 · Guardians of the South',
    featuredPiece: 'elephant',
    illustration: 'homeland-elephants',
    recommendedSkin: 'story',
    storyBeats: [
      'Two noble ceremonial Elephants patrol the homeland meadows. They stride gracefully two steps diagonally in a single sweep (tracing the Chinese character 田, a field).',
      'Being grand and heavy, Elephants never swim across the Chu River—and if any piece stands right at the midpoint of their diagonal path (blocking the "Elephant’s Eye"), they pause politely rather than trampling over it.',
    ],
    ruleTakeaway:
      'Elephants move exactly 2 steps diagonally on their own side of the river. Blocked if any piece occupies the diagonal midpoint.',
    westernChessBridge:
      'Think of Elephants as defensive short-range Bishops—they protect your home camp and can only ever visit 7 specific homeland points.',
    miniGameTitle: 'Clear the Homeland Bridges',
    miniGameGoal:
      'Glide your Red Elephant diagonally to capture the two invading Black Soldiers—watch out for the central piece blocking the Elephant’s Eye!',
    fen: '4k4/9/9/9/9/4p4/3P5/2B3p2/9/4K4 w - - 0 1',
    objective: 'capture_all_black',
    targetSquares: [
      { row: 5, col: 4 },
      { row: 7, col: 6 },
    ],
    ignoreTurn: true,
    completionPraise:
      'Wonderful footwork! Navigating around a blocked Elephant Eye (塞象眼) is a hallmark of clean Xiangqi defense.',
  },
  {
    id: 'ch-5-iron-chariot',
    number: 5,
    title: 'The Iron Chariot',
    hanziSubtitle: '一车十子寒 · Ruler of Open Roads',
    featuredPiece: 'chariot',
    illustration: 'iron-chariot',
    recommendedSkin: 'hybrid',
    storyBeats: [
      'Hear the rumble of cedar wheels! The Iron Chariot (俥 / 車) is the single mightiest warrior on the board—worth nearly two Horses or Cannons combined.',
      'It races any unobstructed distance straight along ranks and files. An old proverb says: "One Chariot chills ten pieces." Developing your Chariots onto open highways early is the #1 rule of winning Xiangqi.',
    ],
    ruleTakeaway:
      'The Chariot slides any number of unobstructed intersections horizontally or vertically—identical to a Chess Rook.',
    westernChessBridge:
      'Your most familiar friend from Western Chess—except in Xiangqi it is even stronger because there is no Queen!',
    miniGameTitle: 'Sweep the Royal Highway',
    miniGameGoal:
      'Pilot your Iron Chariot along the open avenues to sweep up all three Black outpost pieces.',
    fen: '4k4/9/1p5p1/9/9/9/9/7p1/9/1R1K5 w - - 0 1',
    objective: 'capture_all_black',
    ignoreTurn: true,
    completionPraise:
      'Clean sweep! Notice how quickly the Chariot controls the entire 9×10 board once its lanes are open.',
  },
  {
    id: 'ch-6-swift-steed',
    number: 6,
    title: 'The Swift Steed',
    hanziSubtitle: '八面威风 · The Horse & Its Hobbled Leg',
    featuredPiece: 'horse',
    illustration: 'swift-steed',
    recommendedSkin: 'hybrid',
    storyBeats: [
      'The Swift Steed (傌 / 馬) moves in two graceful beats: first one step straight forward (or sideways), then one step diagonally outward—reaching up to eight surrounding points.',
      'Here is Xiangqi’s famous twist: if ANY piece stands directly beside the Horse on that first orthogonal step, it "hobbles the Horse’s leg" (绊马腿)! Try clicking a blocked square on the board to see the amber hobble ring in action.',
    ],
    ruleTakeaway:
      'Horse moves 1 step orthogonally + 1 step diagonally. If a piece sits on the first orthogonal step, both leaps in that direction are blocked.',
    westernChessBridge:
      'Same landing squares as a Chess Knight, but it does NOT jump over adjacent pieces! Watch the amber hobble indicators.',
    miniGameTitle: 'Steed Obstacle Course',
    miniGameGoal:
      'Guide your Horse around the wooden barrier to capture both Black targets. Notice how the blocker hobbles upward leaps!',
    fen: '4k4/9/9/3p5/4P4/4N2p1/9/9/9/4K4 w - - 0 1',
    objective: 'capture_all_black',
    targetSquares: [
      { row: 3, col: 3 },
      { row: 5, col: 7 },
    ],
    ignoreTurn: true,
    completionPraise:
      'Brilliant riding! Spotting hobbled Horse legs—both protecting your own Horse and blocking your rival’s—is pure Xiangqi magic.',
  },
  {
    id: 'ch-7-siege-cannon',
    number: 7,
    title: 'The Siege Cannon',
    hanziSubtitle: '隔山打牛 · Leaping Over the Mount',
    featuredPiece: 'cannon',
    illustration: 'cannon-artillery',
    recommendedSkin: 'hybrid',
    storyBeats: [
      'Meet Xiangqi’s most iconic and beloved piece: the Bronze Siege Cannon (炮 / 砲). When rolling to an empty intersection, it slides straight down roads just like a Chariot.',
      'To CAPTURE an enemy, however, the Cannon MUST leap over exactly one piece in between—called the Cannon Mount (炮架)! That mount can belong to either Red or Black. Hover over an enemy target to see the glowing artillery arc!',
    ],
    ruleTakeaway:
      'Cannon slides unobstructed to empty points, but captures ONLY by leaping over exactly 1 piece (of either color) along the same line.',
    westernChessBridge:
      'There is nothing like the Cannon in Western Chess! Early in the game, Cannons are terrifying because the crowded board provides mounts everywhere.',
    miniGameTitle: 'Artillery Target Practice',
    miniGameGoal:
      'Use the central pieces as Cannon Mounts to fire over them and capture BOTH Black targets!',
    fen: '4k4/1p5p1/9/9/1P5P1/9/9/1C7/9/3K5 w - - 0 1',
    objective: 'capture_all_black',
    targetSquares: [
      { row: 1, col: 1 },
      { row: 1, col: 7 },
    ],
    ignoreTurn: true,
    completionPraise:
      'Boom! Watching that vermilion artillery arc soar over a Cannon Mount never gets old.',
  },
  {
    id: 'ch-8-first-checkmate',
    number: 8,
    title: 'Check & Your First Checkmate',
    hanziSubtitle: '绝杀妙手 · Closing the Palace Net',
    featuredPiece: 'chariot',
    illustration: 'first-checkmate',
    recommendedSkin: 'hybrid',
    storyBeats: [
      'Victory comes when the enemy General is trapped with no legal escape—either in Checkmate or in Stalemate (in Xiangqi, leaving your opponent with zero legal moves ALSO wins the game!).',
      'Look closely at the board: your Red General stands on file 6, projecting the Imperial Staredown! Your Chariot is poised to sweep into the top rank for a classic one-move checkmate.',
    ],
    ruleTakeaway:
      'Combine two threats (here: Chariot + Flying General support) so the opposing General has zero safe intersections.',
    westernChessBridge:
      'Remember: Stalemate (困毙) is a WIN in Xiangqi, not a draw! Every trapped General falls.',
    miniGameTitle: 'Deliver the Imperial Checkmate',
    miniGameGoal: 'Move your Red Chariot to deliver checkmate in 1 move!',
    fen: '4k4/R8/9/9/9/9/9/1R7/9/3K5 w - - 0 1',
    objective: 'deliver_checkmate',
    arrows: [{ from: { row: 7, col: 1 }, to: { row: 0, col: 1 }, color: 'cinnabar' }],
    completionPraise:
      'Checkmate! Your Chariot on the 8th rank sealed the escape below while your second Chariot swept the top rank—the classic Double Chariot Ladder!',
  },
  {
    id: 'ch-9-first-skirmish',
    number: 9,
    title: 'First Royal Skirmish',
    hanziSubtitle: '初试锋芒 · Across the Chu River',
    featuredPiece: 'cannon',
    illustration: 'royal-skirmish',
    recommendedSkin: 'hybrid',
    storyBeats: [
      'You now know every piece, the Chu River, the Nine-Point Palace, Horse-leg blocking, Cannon mounts, and the Imperial Staredown. Your apprenticeship is nearly complete!',
      'Put it all together in a swift mini-battle against the Lantern Apprentice: coordinate your Chariot, Horse, and Cannon to checkmate the Northern General.',
    ],
    ruleTakeaway:
      'Keep your General safe, activate your Chariot first, and team up two pieces against the enemy Palace.',
    miniGameTitle: 'Win Your First Skirmish',
    miniGameGoal: 'Defeat the Lantern Apprentice in this streamlined royal skirmish (Red to move).',
    fen: '3aka3/9/1c5c1/p3p3p/9/9/P3P3P/1C5C1/9/R2AKA2R w - - 0 1',
    objective: 'guided_skirmish',
    opponentAutoReply: true,
    completionPraise:
      'Congratulations, Chronicler! You have mastered the foundations of Xiangqi. The Puzzle Dojo, Strategy Hall, and Full Skirmish Table now await.',
  },
];
