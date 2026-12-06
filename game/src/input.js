// THE KEEPER'S LAST LIGHT — mouse and keyboard. The stage is a fixed
// 1280x720 logical area scaled by CSS, so every pointer position is mapped
// back through the canvas bounding box before it reaches the game. Tab cycles
// the hotspots, Enter uses the focused one, 1–3 pick an inventory item, Esc
// puts an item away, M mutes, Space starts, R plays again.
import { FIELD, HOTSPOTS } from './config.js';
import { EVENT_DENY, EVENT_FEED, EVENT_LIGHT, EVENT_TAKE, EVENT_UNLOCK, EVENT_WIN, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './state.js';

const HOTSPOT_ORDER = ['clock', 'drawer', 'window', 'lamp'];

function soundFor(events) {
  if (events & EVENT_WIN) return 'win';
  if (events & EVENT_LIGHT) return 'light';
  if (events & EVENT_FEED) return 'caw';
  if (events & EVENT_UNLOCK) return 'unlock';
  if (events & EVENT_TAKE) return 'take';
  if (events & EVENT_DENY) return 'deny';
  return 'select';
}

export function bindInput(nodes, game, hooks) {
  const { canvas } = nodes;
  let focusIndex = 0;
  let muted = false;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  function play(events) {
    if (muted || !events) return;
    hooks.sound(soundFor(events));
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = toLogical(event);
    game.mouse = point;
    game.hovered = game.screen === SCREEN_PLAY ? game.hotspotAt(point.x, point.y) : null;
    canvas.style.cursor = game.hovered ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    game.mouse = null;
    game.hovered = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', (event) => {
    const point = toLogical(event);
    if (game.screen === SCREEN_TITLE) {
      const events = game.startGame();
      play(events);
      return;
    }
    if (game.screen === SCREEN_WIN) {
      game.reset();
      hooks.sound('select');
      return;
    }
    // In play: an inventory slot first, then a hotspot.
    const itemId = game.itemAt(point.x, point.y);
    if (itemId) {
      game.selectItem(itemId);
      hooks.sound('select');
      return;
    }
    const hotspotId = game.hotspotAt(point.x, point.y);
    if (hotspotId) {
      const events = game.clickHotspot(hotspotId);
      play(events);
      return;
    }
    // Clicking empty space dismisses the dialogue.
    if (game.dialogue) {
      game.dialogue = null;
      hooks.sound('select');
    }
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key === 'm' || key === 'M') {
      muted = !muted;
      hooks.sound(muted ? null : 'select');
      return;
    }
    if (game.screen === SCREEN_TITLE && (key === ' ' || key === 'Enter')) {
      event.preventDefault();
      const events = game.startGame();
      play(events);
      return;
    }
    if (game.screen === SCREEN_WIN && (key === 'r' || key === 'R' || key === ' ' || key === 'Enter')) {
      event.preventDefault();
      game.reset();
      hooks.sound('select');
      return;
    }
    if (game.screen !== SCREEN_PLAY) return;
    if (key === 'Escape') {
      if (game.selected) {
        game.selected = null;
        game.selectedName = null;
        hooks.sound('select');
      } else if (game.dialogue) {
        game.dialogue = null;
      }
      return;
    }
    if (key === 'Tab') {
      event.preventDefault();
      focusIndex = (focusIndex + (event.shiftKey ? HOTSPOT_ORDER.length - 1 : 1)) % HOTSPOT_ORDER.length;
      game.hovered = HOTSPOT_ORDER[focusIndex];
      return;
    }
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      const hotspotId = game.hovered || HOTSPOT_ORDER[focusIndex];
      const events = game.clickHotspot(hotspotId);
      play(events);
      return;
    }
    if (key >= '1' && key <= '3') {
      const item = game.inventory[Number(key) - 1];
      if (item) {
        game.selectItem(item.id);
        hooks.sound('select');
      }
    }
    if (key === 'r' || key === 'R') {
      game.reset();
      hooks.sound('select');
    }
  });

  return { isMuted: () => muted };
}

export { HOTSPOTS };
