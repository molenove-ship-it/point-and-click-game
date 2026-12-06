// THE KEEPER'S LAST LIGHT — boot. Serves the game at a fixed 1280x720 stage
// scaled to the window, runs the study on a fixed 1/60 s step, and stages
// the screenshot scenes when the page is opened with ?shot=title|play|dialogue|win.
import { EVENT_WIN, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, createGame } from './state.js';
import { buildStage, readBest, render, saveBest } from './render.js';
import { bindInput } from './input.js';
import { playSound } from './audio.js';
import { stageShot } from './shots.js';
import { FIELD } from './config.js';

const stage = document.getElementById('stage');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 1) || 1;
const shot = params.get('shot');

const game = createGame(seed);
game.best = readBest();
const nodes = buildStage(stage);
nodes.stage = stage;
// The live game object, for debugging and for the screenshot driver.
window.__game = game;

bindInput(nodes, game, {
  sound: (name) => playSound(name),
});

if (shot) {
  // A staged screenshot: set the scene once and render it, no timer.
  stageShot(shot, game);
  render(nodes, game);
  window.__shotReady = true;
} else {
  // The live game: fixed-step timer, win chime, best moves kept.
  let last = performance.now();
  let accumulator = 0;
  let savedBest = game.best;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (game.screen === SCREEN_PLAY) {
      accumulator += dt;
      while (accumulator >= 1 / 60) {
        const events = game.tick(1 / 60);
        accumulator -= 1 / 60;
        if (events & EVENT_WIN) {
          playSound('win');
          if (savedBest === null || game.moves < savedBest) {
            savedBest = game.moves;
            game.best = savedBest;
            saveBest(savedBest);
          }
          break;
        }
        if (game.screen !== SCREEN_PLAY) break;
      }
      if (game.dialogue) status.textContent = `${game.dialogue.speaker}: ${game.dialogue.text}`;
    } else if (game.screen === SCREEN_TITLE) {
      game.elapsed += dt;
    } else if (game.screen === SCREEN_WIN) {
      game.elapsed += dt;
    }
    render(nodes, game);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/** Scale the fixed 1280x720 stage to fit the window, keeping its shape. */
function fitStage() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  stage.style.transform = `scale(${scale})`;
  stage.style.marginTop = `${Math.max(0, (window.innerHeight - FIELD.height * scale) / 2)}px`;
}
window.addEventListener('resize', fitStage);
fitStage();
