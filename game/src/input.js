// Input: mouse + keyboard. Hover changes the cursor and names the hotspot;
// a click walks Mira there and uses it. Inventory clicks select an item.

import { HOTSPOTS } from './config.js';
import { activateHotspot, advanceDialogue, currentLine, takeLetter } from './world.js';
import { ensureAudio, playClick, toggleMute } from './audio.js';
import { setHoverPoint } from './render.js';

export function hotspotAt(x, y, world) {
  // The letter inside the open drawer is its own target.
  if (world.drawerOpen && !world.hasLetter && x >= 596 && x <= 664 && y >= 520 && y <= 560) {
    return 'letter';
  }
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const hs = HOTSPOTS[i];
    if (hs.id === 'key' && world.hasKey) continue;
    if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) return hs.id;
  }
  return null;
}

export function inventorySlotAt(x, y) {
  if (y < 678 || y > 704) return null;
  if (x >= 92 && x <= 180) return 'key';
  if (x >= 196 && x <= 284) return 'letter';
  return null;
}

export function attachInput(canvas, world) {
  let hover = null;

  function toGame(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('pointermove', (e) => {
    const { x, y } = toGame(e);
    setHoverPoint(x, y);
    hover = hotspotAt(x, y, world) || inventorySlotAt(x, y) ? (hotspotAt(x, y, world) || null) : null;
    canvas.style.cursor = hover || inventorySlotAt(x, y) ? 'pointer' : 'default';
    canvas.dataset.hover = hover || '';
  });

  canvas.addEventListener('pointerdown', (e) => {
    ensureAudio();
    const { x, y } = toGame(e);
    // Dialogue bar: click advances the line.
    if (y >= 612 && y <= 664) {
      if (currentLine(world)) { advanceDialogue(world); playClick(); }
      return;
    }
    // Inventory strip: click selects the item.
    const slot = inventorySlotAt(x, y);
    if (slot) {
      const has = slot === 'key' ? world.hasKey : world.hasLetter;
      if (has) {
        world.selected = world.selected === slot ? null : slot;
        playClick();
      }
      return;
    }
    // The letter in the open drawer.
    if (hotspotAt(x, y, world) === 'letter') {
      takeLetter(world);
      return;
    }
    const id = hotspotAt(x, y, world);
    if (id) {
      playClick();
      activateHotspot(world, id);
    }
  });

  window.addEventListener('keydown', (e) => {
    ensureAudio();
    if (e.key === ' ' || e.key === 'Enter') {
      if (currentLine(world)) { advanceDialogue(world); playClick(); e.preventDefault(); }
    } else if (e.key === 'Escape') {
      if (currentLine(world)) advanceDialogue(world);
      world.selected = null;
    } else if (e.key === '1' && world.hasKey) {
      world.selected = world.selected === 'key' ? null : 'key';
    } else if (e.key === '2' && world.hasLetter) {
      world.selected = world.selected === 'letter' ? null : 'letter';
    } else if (e.key === 'm' || e.key === 'M') {
      toggleMute();
    } else if ((e.key === 'r' || e.key === 'R') && world.ended) {
      // Restart handled by main.js via a custom event.
      window.dispatchEvent(new CustomEvent('keepers-letter-restart'));
    }
  });

  return {
    getHover() { return canvas.dataset.hover || null; },
  };
}
