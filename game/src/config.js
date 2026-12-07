// Wren & the Stopped Clock — tuning, palette, layout and words.
// One scene, one NPC, one puzzle chain. Everything the other modules
// need to agree on lives here, so balancing never means editing code.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const FLOOR_Y = 612; // where Wren's feet walk
export const WALK_SPEED = 260; // px per second

export const PALETTE = {
  wallTop: '#22384e',
  wallBottom: '#31485f',
  wainscot: '#4a3220',
  floor: '#6b4a2f',
  floorDark: '#5a3c25',
  wood: '#7a5233',
  woodDark: '#54371f',
  brass: '#d9a441',
  brassDark: '#9c7326',
  parchment: '#f3e3bd',
  parchmentDark: '#d9c08a',
  ink: '#2e2118',
  lampGlow: 'rgba(255, 190, 90, 0.55)',
  duskTop: '#e8804a',
  duskMid: '#a05a7a',
  duskBottom: '#4a3560',
};

// Hotspots, in scene coordinates. Each has an id, a rect, a short verb
// label for the hover pill, and the floor x Wren walks to before acting.
export const HOTSPOTS = {
  aldous: { id: 'aldous', x: 356, y: 300, w: 150, h: 300, label: 'Talk to Master Aldous', walkX: 520 },
  drawer: { id: 'drawer', x: 148, y: 462, w: 180, h: 104, label: 'Open the old drawer', walkX: 300 },
  clock: { id: 'clock', x: 812, y: 96, w: 236, h: 512, label: 'The great clock', walkX: 930 },
  shelf: { id: 'shelf', x: 1062, y: 132, w: 176, h: 132, label: 'Look at the gear shelf', walkX: 1080 },
  window: { id: 'window', x: 56, y: 84, w: 228, h: 208, label: 'Look out the window', walkX: 220 },
};

export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Heavy, warm, cut for one lock.' },
  gear: { id: 'gear', name: 'Brass Gear', blurb: 'A spare gear, still warm from the lamp.' },
};

// Puzzle stages. The chain is: talk -> key -> unlock -> gear -> fit -> wind -> win.
export const STAGE = {
  INTRO: 0,
  KEY: 1,
  UNLOCKED: 2,
  GEAR: 3,
  FITTED: 4,
  WON: 5,
};

// Every line the game can say. Aldous remembers: his greeting changes
// with the stage, and he comments on each thing Wren achieves.
export const LINES = {
  aldousIntro: [
    ['Master Aldous', 'Wren! The great clock stopped at dusk. No clock, no festival bells tonight.'],
    ['Wren', "I'll fix it, Master. Where do I start?"],
    ['Master Aldous', 'The drawer holds the brass key. The spare gear hangs on the shelf. Mind the works — they are older than you.'],
  ],
  aldousAfterKey: [
    ['Master Aldous', 'Good — that key opens the great clock. Mind the gear slot inside.'],
  ],
  aldousAfterUnlock: [
    ['Master Aldous', 'The door is open. See? A gear is missing from the works. The shelf, Wren.'],
  ],
  aldousAfterGear: [
    ['Master Aldous', 'That is the one. Fit it gently, then wind the clock like I taught you.'],
  ],
  aldousIdle: [
    ['Master Aldous', 'The clock, Wren. The town is waiting for its bells.'],
  ],
  drawerFirst: [
    ['Wren', 'The brass key! It is heavier than it looks.'],
  ],
  drawerEmpty: [
    ['Wren', 'Empty now — just dust and old screws.'],
  ],
  clockLocked: [
    ['Wren', "Locked tight. The brass key should fit this."],
  ],
  clockUnlocked: [
    ['Wren', 'The door swings open... a gear is missing from the works.'],
  ],
  clockNeedsGear: [
    ['Wren', 'The works are open, but a gear is missing. The shelf should have a spare.'],
  ],
  shelfFirst: [
    ['Wren', 'A brass gear, still warm from the lamp. This is the one.'],
  ],
  shelfTooSoon: [
    ['Wren', 'Gears and springs everywhere... I should ask Master Aldous what needs doing first.'],
  ],
  shelfEmpty: [
    ['Wren', 'Only the small gears are left. The spare is already in my pocket.'],
  ],
  gearFitted: [
    ['Wren', 'The gear slides home with a soft click. Now — wind it.'],
  ],
  winding: [
    ['Wren', 'Winding... tick... tock... TICK-TOCK!'],
  ],
  windowDusk: [
    ['Wren', 'The town square is dark. The festival lanterns wait for the bells.'],
  ],
  windowLit: [
    ['Wren', 'Look — the lanterns are lit! The bells did it.'],
  ],
  win: [
    ['Master Aldous', 'You did it, Wren. Listen — the bells are ringing over the town.'],
    ['Wren', 'The festival is saved!'],
  ],
};

// Objective line shown under the title bar, one per stage: the NEXT
// thing to do, never the thing just finished.
export const OBJECTIVES = [
  'Talk to Master Aldous',
  'Find the brass key in the drawer',
  'Take the spare gear from the shelf',
  'Fit the gear into the clock',
  'Wind the great clock',
  'The bells are ringing!',
];
