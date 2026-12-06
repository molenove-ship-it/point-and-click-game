// THE KEEPER'S LAST LIGHT — draws the whole study on one canvas: the dusk
// window and its gull, the stopped clock, the desk and its drawer, the lamp,
// Mara the keeper, the dialogue box and the inventory strip. No images, no
// web fonts: every visual is canvas shapes and system type, so the game
// loads with no network request.
import { DIALOGUE, FIELD, FONT, HOTSPOTS, INVENTORY, PALETTE, UI_FONT } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './state.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** The stage: a <canvas> that fills the fixed 1280x720 area. */
export function buildStage(stage) {
  const canvas = document.createElement('canvas');
  canvas.id = 'game';
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  canvas.setAttribute('aria-label', 'The Keeper\u2019s Last Light: a point and click game in a lighthouse keeper\u2019s study');
  stage.appendChild(canvas);
  return { canvas, ctx: canvas.getContext('2d') };
}

/** Fewest-moves best, kept in this browser only. */
export function readBest() {
  try {
    const value = window.localStorage.getItem('keepers-last-light.best-moves');
    return value === null ? null : Number(value);
  } catch {
    return null;
  }
}

export function saveBest(moves) {
  try {
    window.localStorage.setItem('keepers-last-light.best-moves', String(moves));
  } catch {
    // A browser that refuses storage still plays fine.
  }
}

function drawWall(ctx, game) {
  const wall = ctx.createLinearGradient(0, 0, 0, 500);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wall);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, FIELD.width, 500);
  // Wainscot.
  ctx.fillStyle = PALETTE.wainscot;
  ctx.fillRect(0, 470, FIELD.width, 30);
  ctx.fillStyle = '#1e150e';
  ctx.fillRect(0, 468, FIELD.width, 3);
  // Floor planks.
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, 500, FIELD.width, 220);
  ctx.fillStyle = PALETTE.floorDark;
  for (let y = 530; y < 720; y += 30) ctx.fillRect(0, y, FIELD.width, 2);
  for (let x = 0; x < FIELD.width; x += 160) {
    ctx.fillRect(x, 500, 2, 220);
  }
  // Rug under the desk and Mara.
  ctx.fillStyle = PALETTE.rug;
  ctx.fillRect(120, 560, 560, 120);
  ctx.strokeStyle = PALETTE.rugEdge;
  ctx.lineWidth = 4;
  ctx.strokeRect(132, 572, 536, 96);
  ctx.strokeStyle = 'rgba(200,162,74,0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(148, 588, 504, 64);
  void game;
}

function drawWindow(ctx, game) {
  const box = HOTSPOTS.window;
  const t = game.elapsed;
  // Frame.
  ctx.fillStyle = '#2a1c11';
  ctx.fillRect(box.x - 10, box.y - 10, box.w + 20, box.h + 20);
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, box.y, 0, box.y + box.h);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.duskDeep);
  sky.addColorStop(1, PALETTE.dusk);
  ctx.fillStyle = sky;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  // Low sun.
  ctx.fillStyle = '#ffd98a';
  ellipse(ctx, box.x + 210, box.y + 150, 34, 34);
  ctx.fillStyle = 'rgba(255,217,138,0.35)';
  ellipse(ctx, box.x + 210, box.y + 150, 52, 52);
  // Sea.
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(box.x, box.y + 210, box.w, box.h - 210);
  ctx.strokeStyle = 'rgba(188,216,232,0.55)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const y = box.y + 232 + row * 32;
    ctx.beginPath();
    for (let x = box.x; x <= box.x + box.w; x += 12) {
      const wave = Math.sin((x + t * 40 + row * 60) / 46) * 4;
      if (x === box.x) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  // Distant ship, waiting for the light.
  ctx.fillStyle = '#14100c';
  ctx.fillRect(box.x + 60, box.y + 196, 46, 8);
  ctx.fillRect(box.x + 78, box.y + 172, 4, 26);
  // Window crossbars.
  ctx.fillStyle = '#2a1c11';
  ctx.fillRect(box.x + box.w / 2 - 4, box.y, 8, box.h);
  ctx.fillRect(box.x, box.y + 200, box.w, 8);
  // Sill.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(box.x - 14, box.y + box.h, box.w + 28, 12);
  // The gull: perched, bobbing — then fed, flying off to the right.
  const bob = Math.sin(t * 1.6) * 2;
  if (game.gullFlying < 1) {
    const p = game.gullFlying;
    const gx = box.x + 150 + p * 260;
    const gy = box.y + box.h - 22 - p * 200 + bob * (1 - p);
    const flap = Math.sin(t * 14) * (p > 0 ? 14 : 0);
    ctx.save();
    ctx.globalAlpha = p > 0.85 ? Math.max(0, 1 - (p - 0.85) / 0.15) : 1;
    ctx.fillStyle = PALETTE.gull;
    ellipse(ctx, gx, gy, 26, 15); // body
    ellipse(ctx, gx + 22, gy - 12, 10, 9); // head
    ctx.fillStyle = '#e8875a';
    ctx.beginPath();
    ctx.moveTo(gx + 30, gy - 14);
    ctx.lineTo(gx + 42, gy - 10);
    ctx.lineTo(gx + 30, gy - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a3a3a';
    ellipse(ctx, gx + 25, gy - 14, 2, 2); // eye
    // Wing, raised when flying.
    ctx.fillStyle = '#d5d0c2';
    ctx.beginPath();
    ctx.moveTo(gx - 18, gy - 2);
    ctx.quadraticCurveTo(gx - 6, gy - 22 - flap, gx + 12, gy - 6);
    ctx.quadraticCurveTo(gx - 2, gy + 2, gx - 18, gy - 2);
    ctx.fill();
    ctx.fillStyle = '#8a6f3f'; // legs
    ctx.fillRect(gx - 6, gy + 12, 2, 8);
    ctx.fillRect(gx + 4, gy + 12, 2, 8);
    ctx.restore();
  }
  // Once the gull is fed, evening light pours through the open shutter.
  if (game.gullFed) {
    const shaft = ctx.createLinearGradient(box.x, 0, box.x - 260, 0);
    shaft.addColorStop(0, 'rgba(255,207,110,0.20)');
    shaft.addColorStop(1, 'rgba(255,207,110,0)');
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(box.x, box.y + 40);
    ctx.lineTo(box.x, box.y + box.h);
    ctx.lineTo(box.x - 260, 640);
    ctx.lineTo(box.x - 260, 300);
    ctx.closePath();
    ctx.fill();
  }
}

function drawClock(ctx, game) {
  const box = HOTSPOTS.clock;
  const cx = box.x + box.w / 2;
  const cy = box.y + 62;
  // Case and face.
  ctx.fillStyle = '#241a12';
  roundRect(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ellipse(ctx, cx, cy, 56, 56);
  ctx.fillStyle = '#f6ecd2';
  ellipse(ctx, cx, cy, 48, 48);
  // Tick marks.
  ctx.fillStyle = PALETTE.ink;
  for (let tick = 0; tick < 12; tick += 1) {
    const a = (tick / 12) * Math.PI * 2;
    const x1 = cx + Math.sin(a) * 40;
    const y1 = cy - Math.cos(a) * 40;
    const x2 = cx + Math.sin(a) * 46;
    const y2 = cy - Math.cos(a) * 46;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineWidth = tick % 3 === 0 ? 3 : 1;
    ctx.stroke();
  }
  // Hands: stopped at 7:42.
  const hourA = ((7 + 42 / 60) / 12) * Math.PI * 2;
  const minA = (42 / 60) * Math.PI * 2;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(hourA) * 26, cy - Math.cos(hourA) * 26);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(minA) * 38, cy - Math.cos(minA) * 38);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, cx, cy, 4, 4);
  // Pendulum, swinging (or still, until the lamp is lit — a small joke the player can spot).
  const swing = game.lampLit ? Math.sin(game.elapsed * 2.2) * 0.28 : Math.sin(game.elapsed * 0.4) * 0.03;
  const px = cx + Math.sin(swing) * 26;
  const py = cy + 52 + Math.cos(swing) * 26;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 48);
  ctx.lineTo(px, py);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, px, py, 11, 13);
  // A small brass plaque.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 34, box.y + box.h - 16, 68, 10);
}

function drawDesk(ctx, game) {
  // Desk top and legs.
  ctx.fillStyle = PALETTE.desk;
  ctx.fillRect(60, 428, 500, 26);
  ctx.fillStyle = PALETTE.deskDark;
  ctx.fillRect(76, 454, 22, 166);
  ctx.fillRect(522, 454, 22, 166);
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(60, 454, 500, 14);
  // Books, inkwell, mug on the desk.
  ctx.fillStyle = '#7a2e2e';
  ctx.fillRect(96, 398, 64, 12);
  ctx.fillStyle = '#2e4a6b';
  ctx.fillRect(100, 386, 56, 12);
  ctx.fillStyle = '#1c1c1c';
  ellipse(ctx, 470, 420, 12, 8);
  ctx.fillStyle = '#c8a24a';
  ctx.fillRect(492, 396, 26, 30);
  // The drawer.
  const box = HOTSPOTS.drawer;
  const open = game.drawerOpen;
  const slide = open ? 34 : 0;
  ctx.fillStyle = open ? '#7d5230' : PALETTE.desk;
  ctx.fillRect(box.x, box.y + slide * 0.4, box.w, box.h);
  ctx.strokeStyle = '#2c1a0c';
  ctx.lineWidth = 2;
  ctx.strokeRect(box.x, box.y + slide * 0.4, box.w, box.h);
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, box.x + box.w / 2, box.y + slide * 0.4 + box.h / 2, 10, 10);
  ctx.fillStyle = '#241a12';
  ellipse(ctx, box.x + box.w / 2, box.y + slide * 0.4 + box.h / 2, 4, 4);
  if (open) {
    // The open drawer, with the wick inside until Mara takes it.
    ctx.fillStyle = '#3a2413';
    ctx.fillRect(box.x + 12, box.y + box.h + 6, box.w - 24, 26);
    if (!game.wickTaken) {
      ctx.strokeStyle = '#f6ecd2';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(box.x + 60, box.y + box.h + 19);
      ctx.quadraticCurveTo(box.x + 110, box.y + box.h + 6, box.x + 160, box.y + box.h + 19);
      ctx.stroke();
      ctx.fillStyle = '#f6ecd2';
      ellipse(ctx, box.x + 160, box.y + box.h + 19, 4, 4);
    }
  }
}

function drawLamp(ctx, game) {
  const box = HOTSPOTS.lamp;
  // Side table.
  ctx.fillStyle = PALETTE.deskDark;
  ctx.fillRect(box.x - 16, 560, box.w + 32, 14);
  ctx.fillRect(box.x + 20, 574, 12, 46);
  ctx.fillRect(box.x + box.w - 32, 574, 12, 46);
  // Glow first, so the lamp draws over it.
  if (game.lampLit) {
    const glow = ctx.createRadialGradient(box.x + 74, 360, 10, box.x + 74, 360, 260);
    glow.addColorStop(0, 'rgba(255,207,110,0.55)');
    glow.addColorStop(1, 'rgba(255,207,110,0)');
    ctx.fillStyle = glow;
    ellipse(ctx, box.x + 74, 360, 260, 260);
    // Light spilling across the floor.
    ctx.fillStyle = 'rgba(255,207,110,0.12)';
    ellipse(ctx, box.x + 74, 630, 200, 26);
  }
  // Brass base, stem, glass chimney.
  ctx.fillStyle = PALETTE.brassDark;
  ellipse(ctx, box.x + 74, 556, 52, 10);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(box.x + 68, 400, 12, 150);
  ctx.fillStyle = 'rgba(188,216,232,0.75)';
  roundRect(ctx, box.x + 46, 330, 56, 80, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(box.x + 58, 316, 32, 16);
  if (game.lampLit) {
    // Flame, flickering.
    const flick = Math.sin(game.elapsed * 9) * 2 + Math.sin(game.elapsed * 23) * 1;
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.moveTo(box.x + 74, 336 + flick);
    ctx.quadraticCurveTo(box.x + 60, 356, box.x + 74, 372);
    ctx.quadraticCurveTo(box.x + 88, 356, box.x + 74, 336 + flick);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(box.x + 74, 348);
    ctx.quadraticCurveTo(box.x + 66, 360, box.x + 74, 370);
    ctx.quadraticCurveTo(box.x + 82, 360, box.x + 74, 348);
    ctx.fill();
  } else {
    // The empty wick-holder, waiting.
    ctx.strokeStyle = '#5a4630';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(box.x + 74, 372);
    ctx.lineTo(box.x + 74, 356);
    ctx.stroke();
  }
}

function drawMara(ctx, game) {
  const bob = Math.sin(game.elapsed * 1.2) * 1.5;
  const x = 545;
  const feetY = 622;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, x + 40, feetY + 4, 52, 8);
  // Boots.
  ctx.fillStyle = '#2a1c11';
  ctx.fillRect(x + 14, feetY - 18, 20, 18);
  ctx.fillRect(x + 46, feetY - 18, 20, 18);
  // Oilskin coat, flared, yellow as a lighthouse door.
  ctx.fillStyle = PALETTE.coat;
  ctx.beginPath();
  ctx.moveTo(x + 12, 400 + bob);
  ctx.lineTo(x + 68, 400 + bob);
  ctx.lineTo(x + 82, 566);
  ctx.lineTo(x - 2, 566);
  ctx.closePath();
  ctx.fill();
  // Coat shading and buttons.
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(x + 12, 400 + bob, 10, 166);
  ctx.fillStyle = PALETTE.brassDark;
  ellipse(ctx, x + 40, 440 + bob, 4, 4);
  ellipse(ctx, x + 40, 478 + bob, 4, 4);
  ellipse(ctx, x + 40, 516 + bob, 4, 4);
  // Arms.
  ctx.fillStyle = '#c78f14';
  ctx.beginPath();
  ctx.moveTo(x + 12, 412 + bob);
  ctx.lineTo(x - 6, 500 + bob);
  ctx.lineTo(x + 8, 504 + bob);
  ctx.lineTo(x + 22, 420 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 68, 412 + bob);
  ctx.lineTo(x + 88, 496 + bob);
  ctx.lineTo(x + 74, 502 + bob);
  ctx.lineTo(x + 58, 420 + bob);
  ctx.closePath();
  ctx.fill();
  // Hands.
  ctx.fillStyle = '#e8b98d';
  ellipse(ctx, x + 1, 504 + bob, 7, 7);
  ellipse(ctx, x + 81, 500 + bob, 7, 7);
  // Red scarf.
  ctx.fillStyle = PALETTE.scarf;
  ctx.fillRect(x + 22, 386 + bob, 36, 16);
  ctx.beginPath();
  ctx.moveTo(x + 48, 398 + bob);
  ctx.lineTo(x + 62, 448 + bob);
  ctx.lineTo(x + 50, 450 + bob);
  ctx.lineTo(x + 42, 400 + bob);
  ctx.closePath();
  ctx.fill();
  // Head, facing the lamp (three-quarter, to the right).
  ctx.fillStyle = '#e8b98d';
  ellipse(ctx, x + 40, 360 + bob, 26, 28);
  // Grey bun.
  ctx.fillStyle = '#9a9a9a';
  ellipse(ctx, x + 14, 340 + bob, 12, 12);
  ctx.fillStyle = '#7a7a7a';
  ellipse(ctx, x + 40, 334 + bob, 26, 10);
  // Face: eye, brow, smile.
  ctx.fillStyle = '#241a12';
  ellipse(ctx, x + 50, 356 + bob, 2.4, 3);
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 44, 346 + bob);
  ctx.lineTo(x + 56, 348 + bob);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 50, 366 + bob, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // A faint blush, because she is proud of this lamp.
  ctx.fillStyle = 'rgba(200,90,90,0.35)';
  ellipse(ctx, x + 56, 368 + bob, 5, 3);
}

function drawMotes(ctx, game) {
  ctx.fillStyle = 'rgba(242,230,201,0.5)';
  for (const mote of game.motes) {
    const y = mote.y + Math.sin(game.elapsed * mote.speed + mote.phase) * 8;
    ellipse(ctx, mote.x, y, mote.r, mote.r);
  }
}

function drawHotspotGlow(ctx, game) {
  const id = game.hovered;
  if (!id || game.screen !== SCREEN_PLAY) return;
  const box = HOTSPOTS[id];
  ctx.save();
  ctx.strokeStyle = 'rgba(200,162,74,0.95)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 6]);
  roundRect(ctx, box.x - 6, box.y - 6, box.w + 12, box.h + 12, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  // Label near the mouse.
  if (game.mouse) {
    const label = game.selected
      ? `Use ${game.selectedName || 'item'} on ${box.label.toLowerCase()}`
      : box.label;
    ctx.font = `600 15px ${UI_FONT}`;
    const w = ctx.measureText(label).width + 20;
    let lx = Math.min(FIELD.width - w - 8, game.mouse.x + 16);
    let ly = Math.min(FIELD.height - 34, game.mouse.y + 18);
    if (lx < 8) lx = 8;
    if (ly < 8) ly = 8;
    ctx.fillStyle = 'rgba(20,14,8,0.9)';
    roundRect(ctx, lx, ly, w, 28, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx + 10, ly + 15);
  }
}

function drawItemIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(16, 16, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(24, 22);
    ctx.lineTo(46, 44);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(38, 36);
    ctx.lineTo(44, 30);
    ctx.moveTo(43, 41);
    ctx.lineTo(49, 35);
    ctx.stroke();
  } else if (id === 'sardine') {
    ctx.fillStyle = '#c8ccd4';
    ctx.beginPath();
    ctx.moveTo(6, 28);
    ctx.quadraticCurveTo(24, 8, 46, 26);
    ctx.quadraticCurveTo(24, 48, 6, 28);
    ctx.fill();
    ctx.fillStyle = '#8a8f98';
    ctx.beginPath();
    ctx.moveTo(46, 26);
    ctx.lineTo(58, 16);
    ctx.lineTo(58, 36);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#241a12';
    ellipse(ctx, 16, 24, 2.4, 2.4);
    ctx.strokeStyle = '#8a8f98';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(28, 16);
    ctx.quadraticCurveTo(30, 28, 28, 40);
    ctx.stroke();
  } else if (id === 'wick') {
    ctx.strokeStyle = '#f6ecd2';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(12, 44);
    ctx.quadraticCurveTo(30, 10, 48, 40);
    ctx.stroke();
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.moveTo(48, 28);
    ctx.quadraticCurveTo(40, 40, 48, 48);
    ctx.quadraticCurveTo(56, 40, 48, 28);
    ctx.fill();
  }
  ctx.restore();
}

function drawInventory(ctx, game) {
  const bar = INVENTORY;
  ctx.fillStyle = '#1e150e';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(bar.x, bar.y, bar.w, 3);
  ctx.font = `700 13px ${UI_FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.textBaseline = 'middle';
  ctx.fillText('POCKET', 24, bar.y + 16);
  // Slots, one per item in the pocket.
  game.inventory.forEach((item, index) => {
    const x = 24 + 96 + index * (bar.slot + bar.gap);
    const y = bar.y + 8;
    const selected = game.selected === item.id;
    ctx.fillStyle = selected ? '#3a2a12' : '#2c211a';
    roundRect(ctx, x, y, bar.slot, bar.slot, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.brass : '#5a4630';
    ctx.lineWidth = selected ? 3 : 1;
    roundRect(ctx, x, y, bar.slot, bar.slot, 8);
    ctx.stroke();
    drawItemIcon(ctx, item.id, x + 4, y + 4);
    ctx.font = `600 11px ${UI_FONT}`;
    ctx.fillStyle = selected ? PALETTE.brass : PALETTE.cream;
    ctx.textAlign = 'center';
    ctx.fillText(item.name, x + bar.slot / 2, y + bar.slot + 2);
    ctx.textAlign = 'left';
    ctx.font = `600 11px ${UI_FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`[${index + 1}]`, x + bar.slot + 2, y + 12);
  });
  // Hint on the right.
  ctx.font = `13px ${UI_FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.textAlign = 'right';
  const hint = game.selected
    ? `Holding ${game.selectedName || 'item'} — click a thing to use it, Esc to put it away`
    : 'Click a thing to look · click an item, then a thing, to use it';
  ctx.fillText(hint, FIELD.width - 24, bar.y + 40);
  ctx.textAlign = 'left';
  // Objective, top left.
  ctx.font = `italic 600 16px ${FONT}`;
  ctx.fillStyle = game.lampLit ? '#ffd98a' : PALETTE.cream;
  ctx.fillText(game.lampLit ? 'The light is lit.' : 'Light the lamp before dark.', 24, 30);
  ctx.font = `600 13px ${UI_FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.textAlign = 'right';
  ctx.fillText(`Moves: ${game.moves}${game.best !== null ? `  ·  Best: ${game.best}` : ''}  ·  M — sound`, FIELD.width - 24, 30);
  ctx.textAlign = 'left';
}

function drawDialogue(ctx, game) {
  const d = game.dialogue;
  if (!d) return;
  const box = DIALOGUE;
  ctx.fillStyle = 'rgba(20,14,8,0.55)';
  roundRect(ctx, box.x - 6, box.y - 6, box.w + 12, box.h + 12, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.dialogue;
  roundRect(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.scarf;
  ctx.font = `700 15px ${UI_FONT}`;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(d.speaker.toUpperCase(), box.x + 18, box.y + 28);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `17px ${FONT}`;
  const lines = wrapText(ctx, d.text, box.w - 36);
  lines.forEach((line, index) => {
    ctx.fillText(line, box.x + 18, box.y + 54 + index * 23);
  });
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${UI_FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▸', box.x + box.w - 14, box.y + box.h - 12);
  ctx.textAlign = 'left';
}

function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(10,8,16,0.62)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.font = `700 58px ${FONT}`;
  ctx.fillText('THE KEEPER\u2019S', FIELD.width / 2, 150);
  ctx.fillText('LAST LIGHT', FIELD.width / 2, 214);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `italic 22px ${FONT}`;
  ctx.fillText('A point-and-click tale from the lighthouse at Gull Point', FIELD.width / 2, 252);
  // How-to-play panel.
  const panel = { x: 290, y: 292, w: 700, h: 268 };
  ctx.fillStyle = 'rgba(246,236,210,0.96)';
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 14);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `700 20px ${UI_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('HOW TO PLAY', panel.x + 28, panel.y + 38);
  ctx.font = `17px ${FONT}`;
  const steps = [
    '1 · Look — click the clock, the drawer and the window. Mara answers, and she remembers.',
    '2 · Use — click an item in your pocket, then click a thing. The right pair solves the puzzle.',
    '3 · Light — the lamp needs a wick, the wick is locked away, and a hungry gull guards the shutter.',
  ];
  steps.forEach((step, index) => {
    const lines = wrapText(ctx, step, panel.w - 56);
    lines.forEach((line, lineIndex) => {
      ctx.fillText(line, panel.x + 28, panel.y + 72 + index * 44 + lineIndex * 22);
    });
  });
  ctx.font = `600 14px ${UI_FONT}`;
  ctx.fillStyle = '#5a4630';
  const controls = 'Mouse: click things and items  ·  Keys: Tab next thing, Enter use, 1–3 pick an item, Esc put it away, M sound';
  const controlLines = wrapText(ctx, controls, panel.w - 56);
  controlLines.forEach((line, lineIndex) => {
    ctx.fillText(line, panel.x + 28, panel.y + 226 + lineIndex * 20);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `700 22px ${UI_FONT}`;
  const blink = Math.sin(game.elapsed * 3) > -0.4;
  if (blink) ctx.fillText('CLICK OR PRESS SPACE TO BEGIN', FIELD.width / 2, 620);
  ctx.textAlign = 'left';
  void game;
}

function drawWin(ctx, game) {
  ctx.fillStyle = 'rgba(10,8,16,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const panel = { x: 330, y: 120, w: 620, h: 380 };
  ctx.fillStyle = 'rgba(246,236,210,0.97)';
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 16);
  ctx.stroke();
  // A small lit lamp above the title, so the win names what it shows even
  // where the panel covers the lamp itself.
  const fx = FIELD.width / 2;
  const fy = panel.y + 42;
  const glow = ctx.createRadialGradient(fx, fy, 2, fx, fy, 34);
  glow.addColorStop(0, 'rgba(255,207,110,0.9)');
  glow.addColorStop(1, 'rgba(255,207,110,0)');
  ctx.fillStyle = glow;
  ellipse(ctx, fx, fy, 34, 34);
  ctx.fillStyle = '#ff9a3c';
  ctx.beginPath();
  ctx.moveTo(fx, fy - 14);
  ctx.quadraticCurveTo(fx - 9, fy + 2, fx, fy + 10);
  ctx.quadraticCurveTo(fx + 9, fy + 2, fx, fy - 14);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(fx, fy - 4);
  ctx.quadraticCurveTo(fx - 5, fy + 6, fx, fy + 10);
  ctx.quadraticCurveTo(fx + 5, fy + 6, fx, fy - 4);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `700 44px ${FONT}`;
  ctx.fillText('THE LIGHT IS LIT', FIELD.width / 2, panel.y + 96);
  ctx.font = `italic 19px ${FONT}`;
  ctx.fillStyle = '#5a4630';
  const quote = wrapText(ctx, '\u201cThere she burns! The ships will see us from ten miles out.\u201d — Mara', panel.w - 80);
  quote.forEach((line, index) => ctx.fillText(line, FIELD.width / 2, panel.y + 138 + index * 26));
  ctx.font = `700 26px ${UI_FONT}`;
  ctx.fillStyle = PALETTE.scarf;
  ctx.fillText(game.rank(), FIELD.width / 2, panel.y + 218);
  ctx.font = `18px ${UI_FONT}`;
  ctx.fillStyle = PALETTE.ink;
  const minutes = Math.floor(game.elapsed / 60);
  const seconds = Math.floor(game.elapsed % 60);
  ctx.fillText(`Solved in ${game.moves} moves · ${minutes}:${String(seconds).padStart(2, '0')}`, FIELD.width / 2, panel.y + 260);
  if (game.best !== null) {
    ctx.fillStyle = '#5a4630';
    ctx.font = `16px ${UI_FONT}`;
    ctx.fillText(`Fewest moves: ${game.best}`, FIELD.width / 2, panel.y + 292);
  }
  ctx.fillStyle = '#5a4630';
  ctx.font = `italic 17px ${FONT}`;
  ctx.fillText('Gull Point\u2019s light burns again — the ships are safe tonight.', FIELD.width / 2, panel.y + 330);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `700 20px ${UI_FONT}`;
  if (Math.sin(game.elapsed * 3) > -0.4) ctx.fillText('PRESS R OR CLICK TO PLAY AGAIN', FIELD.width / 2, 620);
  ctx.textAlign = 'left';
}

/** Draw the current screen. `nodes` is { canvas, ctx } from buildStage. */
export function render(nodes, game) {
  const { ctx } = nodes;
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawWall(ctx, game);
  drawWindow(ctx, game);
  drawClock(ctx, game);
  drawDesk(ctx, game);
  drawLamp(ctx, game);
  drawMara(ctx, game);
  drawMotes(ctx, game);
  if (game.screen === SCREEN_PLAY) {
    drawHotspotGlow(ctx, game);
    drawDialogue(ctx, game);
    drawInventory(ctx, game);
  } else if (game.screen === SCREEN_TITLE) {
    drawTitle(ctx, game);
  } else if (game.screen === SCREEN_WIN) {
    drawWin(ctx, game);
  }
}
