// Bootstrap: fixed 1280x720 canvas, animation loop, restart support.
// Exposes window.__game so screenshots can drive the real game by clicks.

import { VIEW, DIALOGUE } from './config.js';
import { createWorld, updateWorld, say, resetWorld } from './world.js';
import { drawScene } from './render.js';
import { attachInput } from './input.js';
import { ensureAudio } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');

const world = createWorld();
say(world, DIALOGUE.intro);
const input = attachInput(canvas, world);

window.addEventListener('keepers-letter-restart', () => resetWorld(world));
window.addEventListener('pointerdown', () => ensureAudio(), { once: true });

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  updateWorld(world, dt);
  drawScene(ctx, world, now / 1000, input.getHover());
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test/screenshot hook: state + helpers, no network, no cheating the game itself.
window.__game = {
  world,
  state() {
    return {
      hasKey: world.hasKey,
      drawerOpen: world.drawerOpen,
      hasLetter: world.hasLetter,
      letterGiven: world.letterGiven,
      ended: world.ended,
      miraX: Math.round(world.miraX),
      dialogue: world.dialogue.length,
    };
  },
};
