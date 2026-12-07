// Game state and puzzle logic: what happens when Mira reaches a hotspot.
// The story: find Grandfather's letter (key -> drawer -> letter -> Mira) before the lamp dies.

import { DIALOGUE } from './config.js';
import { playPickup, playUnlock, playEnding } from './audio.js';

export function createWorld() {
  return {
    // Mira's position: she walks to the hotspot she was sent to.
    miraX: 900,
    miraTargetX: 900,
    miraWalking: false,
    miraFacing: -1, // -1 left, 1 right
    walkPhase: 0,
    // Story flags — Mira remembers what you did.
    hasKey: false,
    drawerOpen: false,
    hasLetter: false,
    letterGiven: false,
    talked: { window: false, portrait: false, fireplace: false },
    ended: false,
    // Dialogue queue: { who, text } shown one at a time.
    dialogue: [],
    // Inventory selection: null | 'key' | 'letter'
    selected: null,
    // Action waiting for Mira to arrive.
    pendingAction: null,
  };
}

export function inventoryItems(world) {
  const items = [];
  if (world.hasKey) items.push({ id: 'key', name: 'Brass Key' });
  if (world.hasLetter) items.push({ id: 'letter', name: "Grandfather's Letter" });
  return items;
}

export function say(world, lines) {
  world.dialogue.push(...lines);
}

export function currentLine(world) {
  return world.dialogue.length > 0 ? world.dialogue[0] : null;
}

export function advanceDialogue(world) {
  if (world.dialogue.length > 0) world.dialogue.shift();
}

export function resetWorld(world) {
  const fresh = createWorld();
  Object.assign(world, fresh);
  say(world, DIALOGUE.intro);
}

// Send Mira walking to x, then run the action when she arrives.
export function walkTo(world, x, action) {
  world.miraTargetX = Math.max(120, Math.min(1160, x));
  world.pendingAction = action;
  world.miraWalking = true;
}

export function updateWorld(world, dt) {
  if (world.miraWalking) {
    const speed = 260; // px per second
    const dx = world.miraTargetX - world.miraX;
    const step = speed * dt;
    if (Math.abs(dx) <= step) {
      world.miraX = world.miraTargetX;
      world.miraWalking = false;
      const action = world.pendingAction;
      world.pendingAction = null;
      if (action) action(world);
    } else {
      world.miraX += Math.sign(dx) * step;
      world.miraFacing = Math.sign(dx);
      world.walkPhase += dt * 10;
    }
  }
}

// What clicking a hotspot does. Returns nothing; effects land via walkTo.
export function activateHotspot(world, id) {
  const walkXFor = {
    key: 500, drawer: 630, window: 230, portrait: 630, fireplace: 1110, mira: 900,
  };
  switch (id) {
    case 'key': {
      if (world.hasKey) { say(world, [{ who: 'Mira', text: 'The key is already in my pocket.' }]); return; }
      walkTo(world, walkXFor.key, (w) => {
        w.hasKey = true;
        playPickup();
        say(w, DIALOGUE.keyTaken);
      });
      return;
    }
    case 'drawer': {
      walkTo(world, walkXFor.drawer, (w) => {
        if (w.drawerOpen) {
          say(w, [{ who: 'Mira', text: 'The drawer stands open. The letter was inside.' }]);
        } else if (!w.hasKey) {
          say(w, DIALOGUE.drawerLocked);
        } else {
          w.drawerOpen = true;
          playUnlock();
          say(w, DIALOGUE.drawerOpened);
        }
      });
      return;
    }
    case 'window': {
      walkTo(world, walkXFor.window, (w) => {
        say(w, w.talked.window ? DIALOGUE.windowAgain : DIALOGUE.windowFirst);
        w.talked.window = true;
      });
      return;
    }
    case 'portrait': {
      walkTo(world, walkXFor.portrait, (w) => {
        say(w, w.talked.portrait ? DIALOGUE.portraitAgain : DIALOGUE.portraitFirst);
        w.talked.portrait = true;
      });
      return;
    }
    case 'fireplace': {
      walkTo(world, walkXFor.fireplace, (w) => {
        say(w, w.talked.fireplace ? DIALOGUE.fireplaceAgain : DIALOGUE.fireplaceFirst);
        w.talked.fireplace = true;
      });
      return;
    }
    case 'mira': {
      walkTo(world, walkXFor.mira, (w) => {
        if (w.letterGiven || w.ended) {
          say(w, [{ who: 'Mira', text: 'The beam is bright again. The night is ours.' }]);
        } else if (w.hasLetter) {
          w.letterGiven = true;
          w.ended = true;
          playEnding();
          say(w, DIALOGUE.ending);
        } else if (w.hasKey) {
          say(w, DIALOGUE.miraAfterKey);
        } else {
          say(w, DIALOGUE.miraIdle);
        }
      });
      return;
    }
    default:
      return;
  }
}

// Clicking the letter inside the open drawer picks it up.
export function takeLetter(world) {
  if (!world.drawerOpen || world.hasLetter) return;
  walkTo(world, 630, (w) => {
    w.hasLetter = true;
    playPickup();
    say(w, DIALOGUE.letterTaken);
  });
}
