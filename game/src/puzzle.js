// The puzzle: one small chain solved from the story, not by combining
// everything with everything. Aldous remembers what Wren did, and every
// hotspot answers differently depending on the stage.
// Pure logic: no drawing here, so the autopilot can drive it directly.

import { STAGE, LINES, HOTSPOTS } from './config.js';

/** A fresh game state. */
export function freshState() {
  return {
    stage: STAGE.INTRO,
    screen: 'title', // title | play | won
    hasKey: false,
    hasGear: false,
    drawerOpen: false,
    selectedItem: null, // 'key' | 'gear' | null
    dialogue: null, // { speaker, text, queue } or null
    wrenX: 640,
    wrenDir: -1,
    walking: false,
    walkTarget: null, // { x, then } — walk first, act when arrived
    clicks: 0,
    startedAt: 0,
    wonAt: 0,
    talking: false,
  };
}

/** Which hotspots glow right now (the ones that can still change something). */
export function usableHotspots(state) {
  const ids = ['aldous', 'window'];
  if (!state.hasKey) ids.push('drawer');
  if (state.stage < 2) ids.push('clock');
  // The shelf stops glowing once its spare gear is fitted into the clock.
  if (!state.hasGear && state.stage >= 1 && state.stage < STAGE.FITTED) ids.push('shelf');
  if (state.stage >= 2 && state.stage < 5) ids.push('clock');
  if (state.stage >= 4) ids.push('clock');
  return [...new Set(ids)];
}

/** Queue a list of [speaker, text] lines into the dialogue box. */
export function say(state, lines) {
  if (!lines || lines.length === 0) return;
  const [speaker, text] = lines[0];
  state.dialogue = { speaker, text, queue: lines.slice(1) };
  state.talking = true;
}

/** Advance the dialogue box; returns true when a line was shown. */
export function advanceDialogue(state) {
  if (!state.dialogue) return false;
  if (state.dialogue.queue.length > 0) {
    const [speaker, text] = state.dialogue.queue.shift();
    state.dialogue.speaker = speaker;
    state.dialogue.text = text;
    return true;
  }
  state.dialogue = null;
  state.talking = false;
  return false;
}

/** The verb each hotspot shows on hover, for this stage. */
export function hotspotVerb(state, id) {
  switch (id) {
    case 'aldous': return 'Talk to Master Aldous';
    case 'drawer': return state.hasKey ? 'The empty drawer' : 'Open the old drawer';
    case 'clock':
      if (state.stage === 0) return 'The great clock';
      if (state.stage === 1) return 'Unlock the great clock';
      if (state.stage === 2) return 'Look inside the clock';
      if (state.stage === 3) return 'Fit the brass gear';
      if (state.stage === 4) return 'Wind the great clock';
      return 'The great clock, ticking';
    case 'shelf': return (state.hasGear || state.stage >= STAGE.FITTED) ? 'The gear shelf' : 'Take the brass gear';
    case 'window': return 'Look out the window';
    default: return 'Look';
  }
}

/**
 * What happens when Wren reaches a hotspot. Returns the sound to play.
 * Every branch is story-gated: the right item at the right stage.
 */
export function actOnHotspot(state, id) {
  state.clicks += 1;
  switch (id) {
    case 'aldous': {
      if (state.stage === 0) {
        say(state, LINES.aldousIntro);
        state.stage = STAGE.KEY;
        return 'talk';
      }
      if (state.stage === 1 && state.hasKey) {
        say(state, LINES.aldousAfterKey);
        return 'talk';
      }
      if (state.stage === 2) {
        say(state, LINES.aldousAfterUnlock);
        return 'talk';
      }
      if (state.stage === 3 && state.hasGear) {
        say(state, LINES.aldousAfterGear);
        return 'talk';
      }
      say(state, LINES.aldousIdle);
      return 'talk';
    }
    case 'drawer': {
      if (!state.hasKey) {
        state.hasKey = true;
        state.drawerOpen = true;
        say(state, LINES.drawerFirst);
        if (state.stage === 0) state.stage = STAGE.KEY;
        return 'key';
      }
      say(state, LINES.drawerEmpty);
      return 'talk';
    }
    case 'clock': {
      if (state.stage === 0) {
        say(state, LINES.clockLocked);
        return 'locked';
      }
      if (state.stage === 1) {
        if (state.selectedItem === 'key' || state.hasKey) {
          state.stage = STAGE.UNLOCKED;
          state.selectedItem = null;
          say(state, LINES.clockUnlocked);
          return 'unlock';
        }
        say(state, LINES.clockLocked);
        return 'locked';
      }
      if (state.stage === 2) {
        say(state, LINES.clockNeedsGear);
        return 'talk';
      }
      if (state.stage === 3) {
        if (state.selectedItem === 'gear' || state.hasGear) {
          state.stage = STAGE.FITTED;
          // The gear leaves the pocket: it is in the works now, not
          // in the inventory as well.
          state.hasGear = false;
          state.selectedItem = null;
          say(state, LINES.gearFitted);
          return 'fit';
        }
        say(state, LINES.clockNeedsGear);
        return 'talk';
      }
      if (state.stage === 4) {
        state.stage = STAGE.WON;
        state.wonAt = Date.now();
        say(state, LINES.winding);
        return 'wind';
      }
      say(state, LINES.windowLit);
      return 'talk';
    }
    case 'shelf': {
      if (state.stage === 0) {
        say(state, LINES.shelfTooSoon);
        return 'talk';
      }
      // Once the gear is fitted, the shelf is done: the spare is in
      // the works, and clicking again must not hand out a second one.
      if (state.stage >= STAGE.FITTED) {
        say(state, LINES.shelfEmpty);
        return 'talk';
      }
      if (!state.hasGear) {
        state.hasGear = true;
        say(state, LINES.shelfFirst);
        if (state.stage < 3) state.stage = STAGE.GEAR;
        return 'gear';
      }
      say(state, LINES.shelfEmpty);
      return 'talk';
    }
    case 'window': {
      say(state, state.stage >= 5 ? LINES.windowLit : LINES.windowDusk);
      return 'talk';
    }
    default:
      return 'click';
  }
}

/** The win screen appears once the winding line has been read. */
export function maybeShowWin(state) {
  if (state.stage === STAGE.WON && !state.dialogue && state.screen === 'play') {
    state.screen = 'won';
  }
}

/** Clicking an inventory slot selects (or deselects) that item. */
export function toggleItem(state, itemId) {
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  return 'click';
}

/** Where Wren must stand to act on a hotspot. */
export function walkTargetFor(id) {
  const hs = HOTSPOTS[id];
  return hs ? hs.walkX : 640;
}
