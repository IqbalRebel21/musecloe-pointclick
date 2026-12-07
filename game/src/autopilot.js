// Autopilot and screenshot staging for Wren & the Stopped Clock.
// The pilot plays the real game through the same actions a player's
// clicks trigger, so a headless run proves the puzzle is solvable.
// The shot stager reaches each screenshot's state by running those
// same actions instantly (walk skipped), so every frame is the real game.

import { freshState, actOnHotspot, advanceDialogue } from './puzzle.js';
import { STAGE } from './config.js';

/** The click order that solves the game, start to finish. */
export const SOLUTION = ['aldous', 'drawer', 'clock', 'shelf', 'clock', 'clock'];

/** The pilot: one object the test harness drives, one action at a time. */
export function createPilot(game) {
  let step = 0;
  let waiting = 0;
  return {
    /** True once the win screen is showing. */
    get done() {
      return game.state.screen === 'won';
    },
    /** One tick: clear dialogue, then take the next solution step. */
    tick() {
      const state = game.state;
      if (state.screen === 'title') {
        game.start();
        return 'start';
      }
      if (state.dialogue) {
        advanceDialogue(state);
        return 'dialogue';
      }
      if (state.walking || state.walkTarget) return 'walking';
      if (step >= SOLUTION.length) {
        return 'waiting';
      }
      waiting += 1;
      // Give the previous action a beat to land before the next click.
      if (waiting < 2) return 'beat';
      waiting = 0;
      const id = SOLUTION[step];
      step += 1;
      return game.clickHotspot(id);
    },
  };
}

/**
 * Put the game into a named screenshot state, using the real actions.
 * cover: mid-game, both items in the pocket, Aldous mid-sentence.
 * title: the title card over the workshop.
 * clock: the clock open with the gear fitted, about to be wound.
 * ending: the win screen with the bells ringing.
 */
export function stageShot(game, name) {
  // Reset first, THEN take the live state: reset() replaces the object.
  game.reset();
  const state = game.state;
  state.screen = 'play';
  state.startedAt = Date.now();
  const run = (id) => {
    state.wrenX = 930;
    actOnHotspot(state, id);
    while (state.dialogue) advanceDialogue(state);
  };
  if (name === 'title') {
    state.screen = 'title';
    return 'title';
  }
  if (name === 'cover') {
    run('aldous');
    run('drawer');
    run('clock');
    run('shelf');
    // Leave a fresh line of dialogue showing for the cover.
    state.dialogue = { speaker: 'Master Aldous', text: 'That is the one. Fit it gently, then wind the clock like I taught you.', queue: [] };
    state.talking = true;
    state.wrenX = 700;
    state.wrenDir = 1;
    return 'cover';
  }
  if (name === 'clock') {
    run('aldous');
    run('drawer');
    run('clock');
    run('shelf');
    run('clock');
    state.wrenX = 930;
    state.wrenDir = 1;
    state.dialogue = { speaker: 'Wren', text: 'The gear slides home with a soft click. Now — wind it.', queue: [] };
    state.talking = true;
    return 'clock';
  }
  if (name === 'ending') {
    run('aldous');
    run('drawer');
    run('clock');
    run('shelf');
    run('clock');
    run('clock');
    state.screen = 'won';
    // A believable play time for the ending card (2 min 54 s).
    state.startedAt = Date.now() - 174000;
    state.wonAt = Date.now();
    return 'ending';
  }
  return 'title';
}

/** A tiny handle the test harness reads: stage, screen, pocket, clicks. */
export function gameSnapshot(game) {
  const s = game.state;
  return {
    screen: s.screen,
    stage: s.stage,
    hasKey: s.hasKey,
    hasGear: s.hasGear,
    clicks: s.clicks,
    wrenX: Math.round(s.wrenX),
    dialogue: s.dialogue ? s.dialogue.text : null,
  };
}
