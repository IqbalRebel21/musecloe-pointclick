// Pointer input: hover labels, a cursor that says what will answer
// back, and clicks that walk Wren over before anything happens.
// One module owns every pointer event, so the game logic never does.

import { VIEW_W, VIEW_H, HOTSPOTS, WALK_SPEED } from './config.js';
import { hotspotVerb, actOnHotspot, toggleItem, walkTargetFor } from './puzzle.js';

/** Convert a client pointer position to scene coordinates. */
export function toScene(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW_W,
    y: ((clientY - rect.top) / rect.height) * VIEW_H,
  };
}

/** Which hotspot (if any) sits under a scene point. */
export function hotspotAt(state, x, y) {
  if (state.screen !== 'play') return null;
  for (const id of Object.keys(HOTSPOTS)) {
    const hs = HOTSPOTS[id];
    if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) return id;
  }
  return null;
}

/** Which inventory slot (if any) sits under a scene point. */
export function itemAt(x, y) {
  if (y < 660 || y > 702) return null;
  if (x >= 470 && x <= 590) return 'key';
  if (x >= 620 && x <= 740) return 'gear';
  return null;
}

/** The mute button, top right. */
export function muteAt(x, y) {
  return x >= VIEW_W - 58 && x <= VIEW_W - 18 && y >= 52 && y <= 92;
}

/**
 * Wire the canvas to the game. `hooks` carries what input needs:
 * onHotspot(id), onSelectItem(id), onDialogue(), onMute(), onStart(),
 * onRestart(), and a getter for the live state.
 */
export function wireInput(canvas, hooks) {
  let hover = { x: -1, y: -1, id: null, label: null };

  function updateHover(clientX, clientY) {
    const state = hooks.state();
    const p = toScene(canvas, clientX, clientY);
    hover.x = p.x;
    hover.y = p.y;
    hover.id = null;
    hover.label = null;
    if (state.screen === 'play') {
      const id = hotspotAt(state, p.x, p.y);
      if (id) {
        hover.id = id;
        hover.label = hotspotVerb(state, id);
        canvas.style.cursor = 'pointer';
        return;
      }
      const item = itemAt(p.x, p.y);
      if (item && ((item === 'key' && state.hasKey) || (item === 'gear' && state.hasGear))) {
        hover.label = state.selectedItem === item ? 'Put it away' : 'Use this';
        canvas.style.cursor = 'pointer';
        return;
      }
      if (muteAt(p.x, p.y)) {
        hover.label = 'Sound on/off';
        canvas.style.cursor = 'pointer';
        return;
      }
    }
    canvas.style.cursor = 'default';
  }

  canvas.addEventListener('pointermove', (e) => updateHover(e.clientX, e.clientY));

  canvas.addEventListener('pointerdown', (e) => {
    const state = hooks.state();
    const p = toScene(canvas, e.clientX, e.clientY);
    if (state.screen === 'title') {
      hooks.onStart();
      return;
    }
    if (state.screen === 'won') {
      if (state.dialogue) {
        hooks.onDialogue();
      } else {
        hooks.onRestart();
      }
      return;
    }
    // Dialogue showing: a click reads the next line, anywhere.
    if (state.dialogue) {
      hooks.onDialogue();
      return;
    }
    if (muteAt(p.x, p.y)) {
      hooks.onMute();
      return;
    }
    const item = itemAt(p.x, p.y);
    if (item) {
      if ((item === 'key' && state.hasKey) || (item === 'gear' && state.hasGear)) {
        hooks.onSelectItem(item);
      }
      return;
    }
    const id = hotspotAt(state, p.x, p.y);
    if (id) hooks.onHotspot(id);
  });

  return {
    hover: () => hover,
  };
}

/** Ask Wren to walk to a hotspot, then act when she arrives. */
export function requestWalk(state, id, sound) {
  const target = walkTargetFor(id);
  state.walkTarget = { x: target, then: id };
  state.walking = true;
  state.wrenDir = target > state.wrenX ? 1 : -1;
  return sound;
}

/** Run one step of Wren's walk; act on arrival. Returns a sound or null. */
export function stepWalk(state, dt) {
  if (!state.walkTarget) return null;
  const dx = state.walkTarget.x - state.wrenX;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    state.wrenX = state.walkTarget.x;
    state.walking = false;
    const id = state.walkTarget.then;
    state.walkTarget = null;
    return actOnHotspot(state, id);
  }
  state.wrenX += Math.sign(dx) * step;
  state.wrenDir = Math.sign(dx);
  return null;
}
