// THE KEEPER'S LAST LIGHT — the game's rules and state, with no drawing and
// no browser in it: the study, its four hotspots, the inventory, Mara's
// dialogue, and the one small puzzle (key → drawer → wick, sardine → gull,
// wick → lamp). Every action returns what happened as events, so the caller
// can react (sounds, saving a best) without the state knowing about screens
// or sound. The same module runs in Node tests and in the browser.
import { HOTSPOTS, ITEMS, RANKS } from './config.js';
import { createRandom, range } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

export const EVENT_DIALOGUE = 1;
export const EVENT_UNLOCK = 2;
export const EVENT_FEED = 4;
export const EVENT_LIGHT = 8;
export const EVENT_WIN = 16;
export const EVENT_DENY = 32;
export const EVENT_TAKE = 64;

export const WIN_DELAY = 0.9;

function cloneItem(id) {
  return { id, name: ITEMS[id].name, blurb: ITEMS[id].blurb };
}

export function createGame(seed) {
  const random = createRandom(seed);
  // Dust motes drifting in the lamplight, fixed by the seed.
  const motes = [];
  for (let index = 0; index < 26; index += 1) {
    motes.push({
      x: range(random, 80, 1200),
      y: range(random, 60, 620),
      r: range(random, 1, 2.6),
      phase: range(random, 0, Math.PI * 2),
      speed: range(random, 0.2, 0.7),
    });
  }
  const game = {
    seed,
    screen: SCREEN_TITLE,
    // Puzzle state: the drawer holds the wick, the gull guards the shutter.
    drawerOpen: false,
    wickTaken: false,
    gullFed: false,
    gullFlying: 0, // 0 = perched, 1 = flown away (animates 0→1)
    lampLit: false,
    clockExamined: false,
    windowExamined: false,
    lampExamined: false,
    inventory: [cloneItem('key'), cloneItem('sardine')],
    selected: null, // id of the selected inventory item, or null
    selectedName: null,
    dialogue: null, // { speaker, text } or null
    hovered: null, // id of the hotspot under the mouse, or null
    moves: 0,
    elapsed: 0,
    winTimer: 0,
    best: null, // fewest moves to win, loaded by the browser
    motes,
    log: [],
  };

  function say(speaker, text) {
    game.dialogue = { speaker, text };
    game.log.push(`${speaker}: ${text}`);
    if (game.log.length > 12) game.log.shift();
    return EVENT_DIALOGUE;
  }

  function hasItem(id) {
    return game.inventory.some((item) => item.id === id);
  }

  function takeItem(id) {
    game.inventory = game.inventory.filter((item) => item.id !== id);
    if (game.selected === id) {
      game.selected = null;
      game.selectedName = null;
    }
  }

  function startGame() {
    game.screen = SCREEN_PLAY;
    game.elapsed = 0;
    game.moves = 0;
    game.dialogue = null;
    game.selected = null;
    return say('Mara', 'The lamp is dark and the dusk is coming on. Light it before the ships come round the point.');
  }

  function rankFor(moves) {
    for (const rank of RANKS) if (moves <= rank.max) return rank.name;
    return RANKS[RANKS.length - 1].name;
  }

  function rank() {
    return rankFor(game.moves);
  }

  /** Click the clock: it stopped at 7:42, the night the old lamp died. Mara remembers. */
  function clickClock() {
    game.moves += 1;
    if (game.lampLit) return say('Mara', 'Seven forty-two, and ticking again. Right on time, for once.');
    if (!game.clockExamined) {
      game.clockExamined = true;
      return say('Mara', 'The clock stopped at 7:42 — the night the storm took the old lamp. It has sulked ever since.');
    }
    if (game.gullFed) return say('Mara', 'Still 7:42. The gull is fed, the shutter is open — only the lamp is left.');
    return say('Mara', 'Tick. Tock. Tick. Tock. It only moves when it feels like it. Like me, some mornings.');
  }

  /** Click the drawer: locked until the brass key opens it; inside, the spare wick. */
  function clickDrawer() {
    game.moves += 1;
    if (!game.drawerOpen) {
      if (game.selected === 'key') {
        game.drawerOpen = true;
        game.selected = null;
        game.selectedName = null;
        let events = EVENT_UNLOCK;
        events |= say('Mara', 'There — the spare wick, wrapped in oilcloth. The drawer always did keep its secrets.');
        game.inventory.push(cloneItem('wick'));
        return events | EVENT_TAKE;
      }
      if (game.selected) return denyWith(game.selected, 'drawer');
      return say('Mara', 'Locked. The brass key should fit — it fits everything in this house except my temper.');
    }
    if (!game.wickTaken) {
      game.wickTaken = true;
      return say('Mara', 'A clean cotton wick. One careful trim and the lamp will drink again.') | EVENT_TAKE;
    }
    return say('Mara', 'Empty now. Just dust and one bent nail, and the nail is mine.');
  }

  /** Click the window: the gull guards the shutter, and it is hungry. */
  function clickWindow() {
    game.moves += 1;
    if (!game.gullFed) {
      if (game.selected === 'sardine') {
        game.gullFed = true;
        game.gullFlying = 0.0001;
        takeItem('sardine');
        let events = EVENT_FEED;
        events |= say('Mara', 'Off it goes, fed and forgiven. The shutter can open now — the light has somewhere to go.');
        return events;
      }
      if (game.selected) return denyWith(game.selected, 'window');
      if (!game.windowExamined) {
        game.windowExamined = true;
        return say('Mara', 'That gull has guarded the shutter all afternoon. It will not move while it is hungry — and it knows I know.');
      }
      return say('Mara', 'It stares at me. I stare back. One of us has a sardine, and it is not the gull.');
    }
    return say('Mara', 'The sea is turning copper. Somewhere out there a ship is looking for our light.');
  }

  /** Click the lamp: the goal. It needs the wick, and the wick needs a hand. */
  function clickLamp() {
    game.moves += 1;
    if (game.lampLit) return say('Mara', 'Burning steady. The ships will see us from ten miles out.');
    if (game.selected === 'wick') {
      game.lampLit = true;
      game.winTimer = WIN_DELAY;
      takeItem('wick');
      let events = EVENT_LIGHT;
      events |= say('Mara', 'There she burns! Oh, that is a fine light. The finest light on this coast.');
      return events;
    }
    if (game.selected) return denyWith(game.selected, 'lamp');
    if (!game.lampExamined) {
      game.lampExamined = true;
      return say('Mara', 'The lamp is dark. No wick in it — and no light without one.');
    }
    if (game.wickTaken) return say('Mara', 'The wick is in your pocket. Select it, then click the lamp.');
    return say('Mara', 'A lamp with no wick is just a brass hat. The drawer may know where one is kept.');
  }

  /** A wrong item on a hotspot: Mara answers, and remembers the attempt. */
  function denyWith(itemId, hotspotId) {
    game.selected = null;
    game.selectedName = null;
    const lines = {
      'key:window': 'The gull eyes the key, unimpressed. It wants dinner, not ironmongery.',
      'key:lamp': 'The key will not light a lamp. I have tried. Twice.',
      'sardine:drawer': 'The drawer does not eat sardines. I checked, once, in a hurry.',
      'sardine:lamp': 'A sardine in the lamp would smell for a week. No.',
      'wick:drawer': 'The wick belongs in the lamp, not back in the drawer.',
      'wick:window': 'The gull does not want a wick. The gull wants a sardine. The gull is right.',
      'wick:clock': 'The clock needs winding, not wicking.',
      'key:clock': 'The key does not fit the clock. The clock takes nothing but time.',
      'sardine:clock': 'Feeding the clock a sardine changes nothing. I have the receipts.',
    };
    const line = lines[`${itemId}:${hotspotId}`] || 'That does nothing here. Mara raises one eyebrow.';
    return say('Mara', line) | EVENT_DENY;
  }

  /** Click a hotspot by id (clock, drawer, window, lamp); the selected item, if any, is used on it. */
  function clickHotspot(id) {
    if (game.screen !== SCREEN_PLAY) return 0;
    if (!HOTSPOTS[id]) return 0;
    if (id === 'clock') return clickClock();
    if (id === 'drawer') return clickDrawer();
    if (id === 'window') return clickWindow();
    return clickLamp();
  }

  /** Select (or toggle off) an inventory item. */
  function selectItem(id) {
    if (game.screen !== SCREEN_PLAY) return 0;
    if (!hasItem(id)) return 0;
    game.selected = game.selected === id ? null : id;
    game.selectedName = game.selected ? ITEMS[game.selected].name : null;
    return EVENT_DIALOGUE;
  }

  /** The hotspot, if any, at logical point (x, y). */
  function hotspotAt(x, y) {
    for (const id of Object.keys(HOTSPOTS)) {
      const box = HOTSPOTS[id];
      if (x >= box.x && x < box.x + box.w && y >= box.y && y < box.y + box.h) return id;
    }
    return null;
  }

  /** The inventory item, if any, at logical point (x, y). Slots start after the POCKET label. */
  function itemAt(x, y) {
    if (y < 648 || y >= 712) return null;
    const slot = 64;
    const gap = 12;
    for (let index = 0; index < game.inventory.length; index += 1) {
      const x0 = 24 + 96 + index * (slot + gap);
      if (x >= x0 && x < x0 + slot) return game.inventory[index].id;
    }
    return null;
  }

  /** Ambient time: the pendulum swings, the gull bobs, the win screen arrives after the lamp is lit. */
  function tick(dt) {
    game.elapsed += dt;
    if (game.gullFlying > 0 && game.gullFlying < 1) {
      game.gullFlying = Math.min(1, game.gullFlying + dt * 0.9);
    }
    if (game.lampLit && game.screen === SCREEN_PLAY) {
      game.winTimer -= dt;
      if (game.winTimer <= 0) {
        game.screen = SCREEN_WIN;
        return EVENT_WIN;
      }
    }
    return 0;
  }

  /** Back to the title screen, keeping the best-moves record. */
  function toTitle() {
    game.screen = SCREEN_TITLE;
    game.dialogue = null;
    game.selected = null;
    game.selectedName = null;
  }

  /** A fresh playthrough: reset the puzzle data, keep this object's methods and the best record. */
  function reset() {
    const best = game.best;
    const fresh = createGame(game.seed);
    const dataKeys = ['drawerOpen', 'wickTaken', 'gullFed', 'gullFlying', 'lampLit',
      'clockExamined', 'windowExamined', 'lampExamined', 'inventory', 'selected',
      'selectedName', 'dialogue', 'hovered', 'moves', 'elapsed', 'winTimer', 'motes', 'log'];
    for (const key of dataKeys) game[key] = fresh[key];
    game.best = best;
    game.screen = SCREEN_PLAY;
    startGame();
  }

  // Return the live object itself (not a copy): the methods close over it,
  // and the caller reads the same fields the methods write.
  return Object.assign(game, {
    say, startGame, rank, rankFor, clickHotspot, selectItem, hotspotAt, itemAt,
    tick, toTitle, reset, hasItem,
  });
}
