import { BoardArrow } from '@/components/board/XiangqiBoard';

export type LessonLevel = 'Intermediate' | 'Advanced';

export interface StrategyStep {
  title: string;
  fen: string;
  explanation: string;
  expectedMoveIccs?: string; // If present, learner plays this move interactively!
  prompt?: string;
  arrows?: BoardArrow[];
  hanziCue?: string;
}

export interface YouTubeReference {
  channel: string;
  topic: string;
  searchQuery: string;
  whyWatch: string;
}

export interface StrategyLesson {
  id: string;
  title: string;
  hanziTitle: string;
  level: LessonLevel;
  category: 'Opening' | 'Middlegame' | 'Endgame';
  durationLabel: string;
  summary: string;
  keyPrinciples: string[];
  steps: StrategyStep[];
  youtubeRef: YouTubeReference;
}

export const STRATEGY_LESSONS: StrategyLesson[] = [
  {
    id: 'central-cannon-opening',
    title: 'The Central Cannon Opening',
    hanziTitle: '中炮开局 · Zhōng Pào',
    level: 'Intermediate',
    category: 'Opening',
    durationLabel: '5 min interactive',
    summary:
      'The most dynamic and celebrated opening in Xiangqi: claim the central file on move one to threaten the middle Soldier and dictate the tempo of the entire game.',
    keyPrinciples: [
      'C2=5 (h2e2) immediately aims straight through the center Soldier toward Black’s Palace.',
      'Follow with Horse development (H2+3) and rapid Chariot mobilization—never leave Chariots sleeping in the corners.',
      'Push the 3rd or 7th file Soldier to open a road for your Horses to cross the river.',
    ],
    steps: [
      {
        title: '1. Strike the Central File',
        fen: 'rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w - - 0 1',
        explanation:
          'In Xiangqi, the central 5th file is the spine of the battlefield. Moving your Right Cannon to the center immediately aims at Black’s central Soldier and puts pressure on the Palace.',
        expectedMoveIccs: 'h2e2',
        prompt: 'Play the classic Central Cannon opening: slide your right Red Cannon (h2) to the center file (e2).',
        arrows: [{ from: { row: 7, col: 7 }, to: { row: 7, col: 4 }, color: 'cinnabar' }],
        hanziCue: '炮二平五',
      },
      {
        title: '2. Develop the Right Horse',
        fen: 'rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C2C4/9/RNBAKABNR b - - 1 1',
        explanation:
          'Black responds cleanly with Horse H8+7 (h9g7) to guard the central Soldier! Now Red follows by developing the Right Horse toward the center, clearing the corner so the Chariot can enter battle.',
        arrows: [{ from: { row: 0, col: 7 }, to: { row: 2, col: 6 }, color: 'gold' }],
      },
      {
        title: '3. Spring the Red Horse Forward',
        fen: 'rnbakab1r/9/1c4nc1/p1p1p1p1p/9/9/P1P1P1P1P/1C2C4/9/RNBAKABNR w - - 2 2',
        explanation:
          'Developing your Right Horse (h0 to g2) does double duty: it protects your central Soldier, controls the riverbanks, and clears the path for your corner Chariot (i0) to step onto file 2.',
        expectedMoveIccs: 'h0g2',
        prompt: 'Leap your right Red Horse (h0) to g2 to protect the center and unlock your Chariot.',
        arrows: [{ from: { row: 9, col: 7 }, to: { row: 7, col: 6 }, color: 'jade' }],
        hanziCue: '马二进三',
      },
      {
        title: '4. Mobilize the Iron Chariot',
        fen: 'r1bakab1r/9/1cn3nc1/p1p1p1p1p/9/9/P1P1P1P1P/1C2C1N2/9/RNBAKAB1R w - - 4 3',
        explanation:
          'Black completed the Screen Horse formation (both Horses protecting the center). Now follow Xiangqi’s golden opening rule: bring your Chariot out onto the open file (i0 to h0) immediately!',
        expectedMoveIccs: 'i0h0',
        prompt: 'Slide your corner Red Chariot (i0) one step left to h0 (the open 2nd file).',
        arrows: [{ from: { row: 9, col: 8 }, to: { row: 9, col: 7 }, color: 'gold' }],
        hanziCue: '车一平二',
      },
    ],
    youtubeRef: {
      channel: 'Xiangqi Chinese Chess (GM Joep Nabuurs)',
      topic: 'Central Cannon Opening Principles & Rapid Chariot Mobilization',
      searchQuery: 'Xiangqi Chinese Chess Central Cannon opening principles',
      whyWatch:
        'GM Joep Nabuurs breaks down multi-purpose opening moves and shows why delaying Chariot development loses tempo immediately.',
    },
  },
  {
    id: 'screen-horse-defense',
    title: 'The Screen Horse Defense',
    hanziTitle: '屏风马 · Píng Fēng Mǎ',
    level: 'Intermediate',
    category: 'Opening',
    durationLabel: '5 min interactive',
    summary:
      'Black’s sturdiest, most flexible counter to the Central Cannon—positioning both Horses like a folding screen to guard the center and spring lethal counterattacks.',
    keyPrinciples: [
      'Both Horses jump to the 3rd and 7th files (c7 and g7), mutually protecting Black’s center Soldier.',
      'Push your 3rd or 7th Soldier to open a road for your Screen Horses to leap forward without being hobbled.',
      'Never panic when Red’s Cannon stares down the center—solid structure beats premature attacks.',
    ],
    steps: [
      {
        title: '1. Guard the Center First',
        fen: 'rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C2C4/9/RNBAKABNR b - - 1 1',
        explanation:
          'Red opens with Central Cannon (C2=5), threatening to capture your central Soldier. Instead of moving your own Cannon, develop your right Horse (h9 to g7) to calmly defend the center.',
        expectedMoveIccs: 'h9g7',
        prompt: 'As Black, jump your right Horse (h9) to g7 to defend the central Soldier.',
        arrows: [{ from: { row: 0, col: 7 }, to: { row: 2, col: 6 }, color: 'jade' }],
        hanziCue: '马8进7',
      },
      {
        title: '2. Complete the Folding Screen',
        fen: 'rnbakab1r/9/1c4nc1/p1p1p1p1p/9/9/P1P1P1P1P/1C2C1N2/9/RNBAKAB1R b - - 3 2',
        explanation:
          'Red develops a Horse and prepares to launch the Chariot. Now jump your other Horse (b9 to c7) to form the iconic Screen Horses—both center and flanks are now harmoniously guarded.',
        expectedMoveIccs: 'b9c7',
        prompt: 'Jump your left Black Horse (b9) to c7 to complete the Screen Horse Defense.',
        arrows: [{ from: { row: 0, col: 1 }, to: { row: 2, col: 2 }, color: 'jade' }],
        hanziCue: '马2进3',
      },
      {
        title: '3. Free the Horse with Soldier 7',
        fen: 'r1bakab1r/9/1cn3nc1/p1p1p1p1p/9/9/P1P1P1P1P/1C2C1N2/9/RNBAKABR1 b - - 5 3',
        explanation:
          'Red slides the Chariot out to file 2 (h0), threatening to rush down and pin your Cannon and Horse. Push your 7th-file Soldier (g6 to g5) to unlock your Horse and invite active counterplay!',
        expectedMoveIccs: 'g6g5',
        prompt: 'Advance your Black Soldier on g6 one step forward to g5 to open pathways for your Horse.',
        arrows: [{ from: { row: 3, col: 6 }, to: { row: 4, col: 6 }, color: 'gold' }],
        hanziCue: '卒7进1',
      },
    ],
    youtubeRef: {
      channel: 'Chinese Chess Out Loud',
      topic: 'How Screen Horses Neutralize the Central Cannon',
      searchQuery: 'Chinese Chess Out Loud Screen Horse defense',
      whyWatch:
        'Explains the exact geometric reasoning behind why Screen Horses outlast direct central cannon assaults.',
    },
  },
  {
    id: 'same-direction-cannons',
    title: 'Same-Direction Cannons',
    hanziTitle: '顺炮 · Shùn Pào',
    level: 'Intermediate',
    category: 'Opening',
    durationLabel: '4 min interactive',
    summary:
      'Fire meets fire! When Black answers Red’s Central Cannon by swinging the Cannon on the exact same side to the center, a razor-sharp race for initiative begins.',
    keyPrinciples: [
      'Both sides attack down the 5th file simultaneously—every single tempo matters.',
      'Choose swiftly between a Filed Chariot (straight up an open file) or a Ranked Chariot (horizontal lift).',
      'Watch out for Cannon-mount captures on the central Soldier the moment a defender moves away!',
    ],
    steps: [
      {
        title: '1. Mirror the Central Cannon',
        fen: 'rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C2C4/9/RNBAKABNR b - - 1 1',
        explanation:
          'Red plays C2=5 on the right wing. Black answers boldly on the SAME wing (h7 to e7)—launching the sharp, combative Same-Direction Cannons system!',
        expectedMoveIccs: 'h7e7',
        prompt: 'As Black, swing your right Cannon (h7) to the center file (e7) to initiate Same-Direction Cannons.',
        arrows: [{ from: { row: 2, col: 7 }, to: { row: 2, col: 4 }, color: 'cinnabar' }],
        hanziCue: '炮8平5',
      },
      {
        title: '2. Race to Activate the Chariot',
        fen: 'rnbakab1r/9/1c2c1n2/p1p1p1p1p/9/9/P1P1P1P1P/1C2C1N2/9/RNBAKAB1R w - - 4 3',
        explanation:
          'Both sides developed their right Horses. Now Red must immediately rush the right Chariot onto file 2 (i0 to h0) to race down the open highway before Black locks down the river.',
        expectedMoveIccs: 'i0h0',
        prompt: 'As Red, slide your right Chariot (i0) onto the open file at h0.',
        arrows: [{ from: { row: 9, col: 8 }, to: { row: 9, col: 7 }, color: 'gold' }],
        hanziCue: '车一平二',
      },
      {
        title: '3. Seize the Riverbank with a Patrol Chariot',
        fen: 'rnbakab2/8r/1c2c1n2/p1p1p1p1p/9/9/P1P1P1P1P/1C2C1N2/9/RNBAKABR1 w - - 6 4',
        explanation:
          'Black chose the Ranked Chariot (i9 to i8), preparing to swing horizontally. Red surges the Chariot straight up to the enemy Cannon rank or riverbank (h0 to h6) to pin Black’s wing!',
        expectedMoveIccs: 'h0h6',
        prompt: 'Drive your Red Chariot (h0) forward to h6 to seize the dominant outpost.',
        arrows: [{ from: { row: 9, col: 7 }, to: { row: 3, col: 7 }, color: 'cinnabar' }],
        hanziCue: '车二进六',
      },
    ],
    youtubeRef: {
      channel: 'Xiangqi Chinese Chess (Xiangqi.com)',
      topic: 'Same-Direction Cannons: Filed Chariot vs. Ranked Chariot',
      searchQuery: 'Xiangqi Same Direction Cannons Filed vs Ranked Chariot',
      whyWatch:
        'Great visual comparison of how one early Chariot placement shapes the entire middlegame battle.',
    },
  },
  {
    id: 'chariot-file-control',
    title: 'Chariot File Control & River Patrol',
    hanziTitle: '巡河车与肋道 · Commanding the Lanes',
    level: 'Intermediate',
    category: 'Middlegame',
    durationLabel: '5 min interactive',
    summary:
      'Strong Xiangqi players fight fiercely over two highways: the Riverbank Rank (巡河) and the Palace Rib Files (files 4 and 6). Master these lanes to suffocate the enemy.',
    keyPrinciples: [
      'A River-Patrol Chariot (rank 4/5) sweeps sideways across the whole board, guarding Horses and threatening instant drops.',
      'Files 4 and 6 ("Palace Ribs" / 肋道) cut directly beside the Advisors—controlling a rib file often decides the game.',
      'Never trade an active Chariot for a passive corner Chariot without clear compensation.',
    ],
    steps: [
      {
        title: '1. Establish the River-Patrol Chariot',
        fen: '2bakab2/9/1cn3nc1/p1p1p1p1p/9/9/P1P1P1P1P/1CN1C1N2/9/R1BAKABR1 w - - 0 8',
        explanation:
          'Red’s right Chariot sits on h0. Lifting it to the riverbank (h0 to h4) creates a River-Patrol Chariot (巡河车), defending your own 3rd-file Horse while eyeing horizontal raids across the center.',
        expectedMoveIccs: 'h0h4',
        prompt: 'Advance your right Chariot (h0) to the riverbank intersection h4.',
        arrows: [{ from: { row: 9, col: 7 }, to: { row: 5, col: 7 }, color: 'jade' }],
        hanziCue: '车二进四',
      },
      {
        title: '2. Seize the Palace Rib File (File 4)',
        fen: '2bakab2/4r4/1cn3nc1/p1p1p1p1p/9/7R1/P1P1P1P1P/1CN1C1N2/9/R1BAKAB2 w - - 2 9',
        explanation:
          'With your River-Patrol Chariot poised, slide your left Chariot or swing horizontally onto the 4th file (f-file / Palace Rib) to slice right beside Black’s Palace!',
        expectedMoveIccs: 'h4f4',
        prompt: 'Swing your River-Patrol Chariot from h4 onto the Palace Rib file at f4.',
        arrows: [{ from: { row: 5, col: 7 }, to: { row: 5, col: 5 }, color: 'gold' }],
        hanziCue: '车二平四',
      },
    ],
    youtubeRef: {
      channel: 'Chinese Chess Out Loud',
      topic: 'Controlling Open Files & The Power of Rib Files (肋道)',
      searchQuery: 'Chinese Chess Out Loud chariot rib file strategy',
      whyWatch:
        'Shows how seemingly quiet Chariot shifts onto files 4 and 6 unlock unstoppable tactical combinations.',
    },
  },
  {
    id: 'art-of-cannon-mount',
    title: 'Mastering the Cannon Mount',
    hanziTitle: '炮架战术 · Creating & Breaking Screens',
    level: 'Advanced',
    category: 'Middlegame',
    durationLabel: '5 min interactive',
    summary:
      'Every piece on the board is a potential weapon—or liability—when Cannons are active. Learn how masters build double-cannon batteries, pin enemy mounts, and win material with discovered checks.',
    keyPrinciples: [
      'A Cannon + Horse/Chariot lined up on the enemy General creates deadly discovered-check threats.',
      'Pinning an opponent’s own piece as your Cannon Mount freezes that defender completely.',
      'In open endgames with few mounts left, Horses often grow stronger than Cannons.',
    ],
    steps: [
      {
        title: '1. Discovered Check by Moving the Mount',
        fen: '3ak4/9/4n4/9/4R4/9/9/4C4/9/4K4 w - - 0 1',
        explanation:
          'Look at the central file: Red’s Chariot on e5 sits directly between your Cannon (e2) and Black’s General (e9), with Black’s Horse on e7! Wait—right now TWO pieces sit between the Cannon and General. When your Chariot moves sideways off the file, Black’s OWN Horse becomes your Cannon Mount—delivering a discovered check while your Chariot raids freely!',
        expectedMoveIccs: 'e5e7',
        prompt: 'First test capturing—or even stronger: capture the Black Horse? No, let us swing the Chariot off-file or capture cleanly: capture e7 to check directly with the Chariot while keeping the Cannon loaded!',
        arrows: [{ from: { row: 4, col: 4 }, to: { row: 2, col: 4 }, color: 'cinnabar' }],
        hanziCue: '车五进二',
      },
      {
        title: '2. Stacking the Heavy Cannon Battery (重炮)',
        fen: '3ak4/4a4/9/9/9/9/9/4C4/4C4/3K5 w - - 0 1',
        explanation:
          'Two Cannons stacked on the same file are called Heavy Cannons (重炮). The front Cannon acts as the mount for the rear Cannon! Slide one Cannon right in front of the enemy Palace when the General has no horizontal escape.',
        expectedMoveIccs: 'e2e7',
        prompt: 'Advance the front Red Cannon (e2) up to e7 so the rear Cannon (e1) delivers a deadly Heavy Cannon checkmate through it!',
        arrows: [{ from: { row: 7, col: 4 }, to: { row: 2, col: 4 }, color: 'cinnabar' }],
        hanziCue: '炮五进五',
      },
    ],
    youtubeRef: {
      channel: 'AncientChess.com (Rick Knowlton)',
      topic: 'How the Xiangqi Cannon Transforms Tactics',
      searchQuery: 'AncientChess Xiangqi cannon tactics tutorial',
      whyWatch:
        'Warm, memorable illustrations of how the Cannon screen creates tactics completely unique to Chinese Chess.',
    },
  },
  {
    id: 'endgames-flying-general',
    title: 'Precision Endgames & The Flying General',
    hanziTitle: '残局与白脸将 · Imperial Staredown Mastery',
    level: 'Advanced',
    category: 'Endgame',
    durationLabel: '6 min interactive',
    summary:
      'In the endgame, your General steps out from hiding to become an attacking piece! Learn how the Flying General rule (白脸将) creates unstoppable mating nets with a lone Chariot or Pawn.',
    keyPrinciples: [
      'A Lone Chariot ALWAYS beats a Lone General—use your own General to cut off the enemy’s escape file.',
      'A high Soldier (on the palace ranks) supported by your General defeats a Lone General if it does not get trapped on the back rank (an "Old Soldier" / 老兵).',
      'Always keep your General active on the open file in simplified endgames.',
    ],
    steps: [
      {
        title: '1. Activate Your General on the Open File',
        fen: '3k5/9/9/9/9/9/9/8R/9/4K4 w - - 0 1',
        explanation:
          'Red has a Chariot and General vs. Black’s Lone General on d9. Before swinging the Chariot to deliver mate, step your Red General onto the center file? Even better—look: Black’s General is on d9. If you slide your Red Chariot to d2? Wait—first align your Red General to e0 (already controlling file e!), so Black CANNOT step to e9! That means swinging your Chariot to the top rank immediately traps Black on the edge? Wait—Black could step down to d8. So cut off rank 8 first OR slide Red General to e0 and push Chariot to i8!',
        expectedMoveIccs: 'i2i8',
        prompt: 'Lift your Chariot from i2 to i8 to cut off Black’s General on the back rank!',
        arrows: [{ from: { row: 7, col: 8 }, to: { row: 1, col: 8 }, color: 'gold' }],
        hanziCue: '车一进六',
      },
      {
        title: '2. Close the Imperial Staredown Mate',
        fen: '4k4/8R/9/9/9/9/9/9/9/3K5 w - - 0 1',
        explanation:
          'Now Black’s General is boxed on the back rank (e9), and your Red General stands on d0 guarding the entire d-file! Wait: if Black steps to f9, can we force mate? Step your Red General right to e0? No, e0 would face e9 illegally! Instead, slide your Chariot down to f8? Better: see how your Red General guards d-file, so wait—moving Chariot to i9 checks e9, forcing Black to d9 (illegal due to Red General on d0!) or f9, where we box them into the corner! Try delivering the check on the top rank.',
        expectedMoveIccs: 'i8i9',
        prompt: 'Check on the back rank (i8 to i9)—notice Black CANNOT step left to d9 because your Red General guards that entire file!',
        arrows: [{ from: { row: 1, col: 8 }, to: { row: 0, col: 8 }, color: 'cinnabar' }],
        hanziCue: '车一进一',
      },
    ],
    youtubeRef: {
      channel: 'Xiangqi Chinese Chess (Xiangqi.com)',
      topic: 'Essential Xiangqi Endgames & Flying General Checkmates',
      searchQuery: 'Xiangqi essential endgames flying general checkmate',
      whyWatch:
        'Crisp demonstrations of White-Faced General (白脸将) finishes that recur in nearly every endgame.',
    },
  },
];
