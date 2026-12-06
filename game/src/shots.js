// The screenshot scenes behind ?shot=title|play|dialogue|win. Each one plays
// the real rules forward from a fresh game, using the game's own actions
// (click the clock, unlock the drawer, feed the gull, light the lamp), so
// every frame is what a real playthrough looks like and the same seed always
// gives the same frame.
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './state.js';

/** The full winning playthrough, in the order a player would do it. */
function playToWin(game) {
  game.startGame();
  game.clickHotspot('clock'); // Mara: the clock stopped at 7:42.
  game.selectItem('key');
  game.clickHotspot('drawer'); // unlocked — the spare wick joins the pocket.
  game.clickHotspot('drawer'); // take the wick.
  game.selectItem('sardine');
  game.clickHotspot('window'); // the gull eats and flies off.
  game.selectItem('wick');
  game.clickHotspot('lamp'); // the light is lit.
  for (let step = 0; step < 150; step += 1) game.tick(1 / 60);
}

/**
 * Set `game` to the named scene (title, play, dialogue or win; any other name
 * is title) and return the screen to draw over it.
 */
export function stageShot(name, game) {
  if (name === 'play') {
    // Mid-play: the drawer is open, the wick is in the pocket, the gull is
    // still guarding the window — the puzzle half-solved, Mara mid-thought.
    game.startGame();
    game.selectItem('key');
    game.clickHotspot('drawer');
    game.clickHotspot('drawer');
    game.hovered = 'window';
    game.mouse = { x: 1050, y: 240 };
    game.say('Mara', 'The wick is mine. Now — that gull. It wants a sardine, and it knows I have one.');
    game.elapsed = 14;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'dialogue') {
    // The dialogue moment: the gull fed, the shutter open, Mara remembering
    // the night the old lamp died.
    game.startGame();
    game.selectItem('key');
    game.clickHotspot('drawer');
    game.clickHotspot('drawer');
    game.selectItem('sardine');
    game.clickHotspot('window');
    game.elapsed = 22;
    for (let step = 0; step < 90; step += 1) game.tick(1 / 60);
    game.say('Mara', 'Off it goes, fed and forgiven. The shutter can open now — the light has somewhere to go.');
    game.hovered = 'lamp';
    game.mouse = { x: 722, y: 420 };
    return { screen: SCREEN_PLAY };
  }
  if (name === 'win') {
    playToWin(game);
    return { screen: SCREEN_WIN };
  }
  // Title: the study at dusk, the lamp dark, the gull still on the sill.
  game.elapsed = 6;
  return { screen: SCREEN_TITLE };
}
