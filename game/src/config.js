// THE KEEPER'S LAST LIGHT — every tuning number, colour and hotspot in one
// place. The scene is a fixed 1280x720 logical area; the renderer scales it
// to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Clickable regions of the study, in logical pixels. The lamp is the goal; the other three are the required hotspots. */
export const HOTSPOTS = {
  clock: { x: 386, y: 52, w: 138, h: 176, label: 'The clock' },
  drawer: { x: 178, y: 468, w: 224, h: 112, label: 'The locked drawer' },
  window: { x: 898, y: 58, w: 312, h: 366, label: 'The window — a gull' },
  lamp: { x: 648, y: 286, w: 148, h: 336, label: 'The lamp' },
};

/** The inventory strip along the bottom of the stage. */
export const INVENTORY = { x: 0, y: 640, w: 1280, h: 80, slot: 64, gap: 12, firstX: 24 };

/** The dialogue box sits just above the inventory strip. */
export const DIALOGUE = { x: 300, y: 516, w: 680, h: 112 };

export const ITEMS = {
  key: { id: 'key', name: 'Brass key', blurb: 'Heavy, warm from Mara\u2019s pocket.' },
  sardine: { id: 'sardine', name: 'Sardine', blurb: 'One whole sardine. Still shiny.' },
  wick: { id: 'wick', name: 'Spare wick', blurb: 'Clean cotton wick, drawer-kept.' },
};

/** Move counts that earn each win rank (fewer moves, better rank). */
export const RANKS = [
  { max: 8, name: 'TRUE KEEPER' },
  { max: 12, name: 'STEADY KEEPER' },
  { max: Infinity, name: 'KEEPER IN TRAINING' },
];

export const PALETTE = {
  wall: '#3a2f28',
  wallTop: '#4a3b30',
  wainscot: '#2c211a',
  floor: '#5a3d26',
  floorDark: '#4a2f1d',
  rug: '#7a2e2e',
  rugEdge: '#c8a24a',
  desk: '#6b4423',
  deskDark: '#4e2f16',
  brass: '#c8a24a',
  brassDark: '#8f6f2a',
  glass: '#bcd8e8',
  sea: '#274b63',
  seaDark: '#1c3648',
  dusk: '#e8875a',
  duskDeep: '#b8543f',
  skyTop: '#2e3a5c',
  cream: '#f2e6c9',
  ink: '#241a12',
  muted: '#b09a7a',
  dialogue: '#f6ecd2',
  dialogueEdge: '#8f6f2a',
  lampGlow: '#ffcf6e',
  gull: '#e8e4da',
  coat: '#d8a419',
  scarf: '#a83232',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best (fewest-moves) win is kept between visits (this browser only). */
export const BEST_KEY = 'keepers-last-light.best-moves';
