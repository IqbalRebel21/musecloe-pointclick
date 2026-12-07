// Wren & the Stopped Clock — bootstrap, loop and screens.
// Owns the canvas, the frame loop and the title/play/won state machine.
// All the knowing lives in the focused modules; this file wires them.

import { VIEW_W, VIEW_H, STAGE, HOTSPOTS } from './config.js';
import { drawScene, drawHotspotHints } from './art.js';
import { drawWren, drawAldous } from './actors.js';
import { freshState, usableHotspots, actOnHotspot, advanceDialogue, maybeShowWin, toggleItem } from './puzzle.js';
import { drawDialogueBox, drawObjective, drawInventory, drawHoverPill } from './dialogue.js';
import { wireInput, requestWalk, stepWalk } from './input.js';
import { ensureAudio, playSound, toggleMute, isMuted } from './audio.js';
import { createPilot, stageShot, gameSnapshot } from './autopilot.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const game = {
  state: freshState(),
  walkPhase: 0,
  lastStepAt: 0,
  pilot: null,
};

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

game.reset = () => {
  game.state = freshState();
  game.walkPhase = 0;
};

game.start = () => {
  ensureAudio();
  game.state.screen = 'play';
  game.state.startedAt = Date.now();
  playSound('click');
  announce('The workshop. Talk to Master Aldous.');
};

game.clickHotspot = (id) => {
  const state = game.state;
  if (state.screen !== 'play' || state.dialogue) return 'busy';
  requestWalk(state, id, 'click');
  playSound('click');
  return 'walk';
};

game.restart = () => {
  game.reset();
  game.state.screen = 'play';
  game.state.startedAt = Date.now();
  announce('A new evening in the workshop.');
};

const input = wireInput(canvas, {
  state: () => game.state,
  onStart: () => game.start(),
  onRestart: () => game.restart(),
  onDialogue: () => {
    const state = game.state;
    if (!advanceDialogue(state)) maybeShowWin(state);
    playSound('click');
  },
  onMute: () => {
    toggleMute();
    playSound('click');
  },
  onSelectItem: (itemId) => {
    toggleItem(game.state, itemId);
    playSound('click');
  },
  onHotspot: (id) => game.clickHotspot(id),
});

/** Draw the title card: small, so the workshop shows around it. */
function drawTitle(t) {
  ctx.save();
  ctx.fillStyle = 'rgba(16, 22, 34, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#f3e3bd';
  const cardW = 660;
  const cardH = 300;
  const cx = (VIEW_W - cardW) / 2;
  const cy = (VIEW_H - cardH) / 2 - 20;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
  ctx.shadowBlur = 30;
  ctx.fillStyle = '#2e2118';
  ctx.beginPath();
  ctx.roundRect(cx, cy, cardW, cardH, 18);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('A POINT-AND-CLICK TALE', VIEW_W / 2, cy + 48);
  ctx.fillStyle = '#f3e3bd';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('Wren & the', VIEW_W / 2, cy + 104);
  ctx.fillText('Stopped Clock', VIEW_W / 2, cy + 154);
  ctx.fillStyle = '#c9a86a';
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText('The festival bells will not ring until the great clock ticks again.', VIEW_W / 2, cy + 196);
  const pulse = 0.65 + 0.35 * Math.sin(t * 3);
  ctx.fillStyle = `rgba(255, 214, 120, ${pulse})`;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('— click anywhere to begin —', VIEW_W / 2, cy + 246);
  ctx.fillStyle = 'rgba(243, 227, 189, 0.65)';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Click a glowing spot to walk there · Click an item, then click where to use it', VIEW_W / 2, cy + 276);
  ctx.restore();
}

function formatDuration(seconds) {
  const s = Math.max(1, Math.round(seconds));
  if (s < 60) return `${s} seconds`;
  const m = Math.floor(s / 60);
  const rest = s % 60;
  return rest === 0 ? `${m} min` : `${m} min ${rest} s`;
}

/** Draw the ending card over the lit workshop. */
function drawWin(t) {
  const state = game.state;
  const seconds = (state.wonAt - state.startedAt) / 1000;
  ctx.save();
  // Golden rays from the window.
  ctx.fillStyle = 'rgba(255, 200, 110, 0.10)';
  for (let i = 0; i < 5; i += 1) {
    ctx.save();
    ctx.translate(170, 190);
    ctx.rotate(-0.5 + i * 0.25);
    ctx.fillRect(0, -20, 900, 40);
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(16, 22, 34, 0.5)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const cardW = 640;
  const cardH = 280;
  const cx = (VIEW_W - cardW) / 2;
  const cy = (VIEW_H - cardH) / 2 - 30;
  ctx.fillStyle = '#2e2118';
  ctx.beginPath();
  ctx.roundRect(cx, cy, cardW, cardH, 18);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffd678';
  ctx.font = 'bold 38px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('🔔 The bells ring again!', VIEW_W / 2, cy + 66);
  ctx.fillStyle = '#f3e3bd';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('The great clock ticks, the lanterns glow,', VIEW_W / 2, cy + 116);
  ctx.fillText('and the festival is saved — thanks to Wren.', VIEW_W / 2, cy + 146);
  ctx.fillStyle = '#c9a86a';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`Solved in ${formatDuration(seconds)} · ${state.clicks} clicks`, VIEW_W / 2, cy + 186);
  const pulse = 0.65 + 0.35 * Math.sin(t * 3);
  ctx.fillStyle = `rgba(255, 214, 120, ${pulse})`;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('— click to play again —', VIEW_W / 2, cy + 236);
  ctx.restore();
}

/** The mute button, top right. */
function drawMuteButton() {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 14, 8, 0.6)';
  ctx.beginPath();
  ctx.roundRect(VIEW_W - 58, 52, 40, 40, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.7)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#f3e3bd';
  ctx.font = '20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(isMuted() ? '🔇' : '🔊', VIEW_W - 38, 73);
  ctx.restore();
}

function draw(t) {
  const state = game.state;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawScene(ctx, state, t);
  drawAldous(ctx, t, state.talking);
  if (state.screen !== 'title') {
    drawWren(ctx, state.wrenX, state.wrenDir, game.walkPhase, state.walking);
  }
  if (state.screen === 'play') {
    drawHotspotHints(ctx, t, input.hover().id, usableHotspots(state));
    drawObjective(ctx, state);
    drawDialogueBox(ctx, state);
    drawInventory(ctx, state);
    drawMuteButton();
    const hover = input.hover();
    if (hover.label && !state.dialogue) drawHoverPill(ctx, hover.x, hover.y, hover.label);
  }
  if (state.screen === 'title') drawTitle(t);
  if (state.screen === 'won') {
    drawObjective(ctx, state);
    drawDialogueBox(ctx, state);
    drawInventory(ctx, state);
    drawWin(t);
  }
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const state = game.state;
  if (state.screen === 'play' || state.screen === 'won') {
    game.walkPhase += dt;
    if (state.walking) {
      const sound = stepWalk(state, dt);
      if (sound) playSound(sound);
      if (state.walking && now - game.lastStepAt > 340) {
        game.lastStepAt = now;
        playSound('step');
      }
    }
    if (state.stage === STAGE.WON && !state.dialogue && state.screen === 'play') {
      maybeShowWin(state);
      playSound('win');
    }
  }
  draw(now / 1000);
  requestAnimationFrame(loop);
}

fitCanvas();
window.addEventListener('resize', fitCanvas);

// Screenshot staging: ?shot=cover|title|clock|ending puts the real game
// into that state for a render. ?auto=1 plays the solution hands-free.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(game, shot);
  // One still frame is enough for a screenshot; keep the loop alive so
  // the canvas paints, but freeze the walk clock.
  game.state.walking = false;
  game.state.walkTarget = null;
}
if (params.get('auto') === '1') {
  game.pilot = createPilot(game);
  setInterval(() => {
    if (game.pilot && !game.pilot.done) game.pilot.tick();
  }, 120);
}

// Test handle: the harness reads state and drives clicks through it.
window.__game = {
  get state() {
    return gameSnapshot(game);
  },
  clickHotspot: (id) => game.clickHotspot(id),
  start: () => game.start(),
  stageShot: (name) => stageShot(game, name),
  reset: () => game.reset(),
};

requestAnimationFrame(loop);
