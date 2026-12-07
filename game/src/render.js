// Canvas painting: the keeper's study, drawn fresh every frame.
// All art is procedural (gradients, shapes, seeded grain) — no image files, no network.

import { VIEW, HOTSPOTS, mulberry32 } from './config.js';
import { currentLine, inventoryItems } from './world.js';

const rand = mulberry32(20261206);

// Pre-rendered grain so the "painted" texture is stable frame to frame.
const grain = document.createElement('canvas');
grain.width = 256; grain.height = 256;
{
  const g = grain.getContext('2d');
  const img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 118 + Math.floor(rand() * 20);
    img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 14;
  }
  g.putImageData(img, 0, 0);
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function grainOver(ctx) {
  ctx.save();
  ctx.globalAlpha = 0.5;
  const pat = ctx.createPattern(grain, 'repeat');
  ctx.fillStyle = pat;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.restore();
}

function vignette(ctx) {
  const g = ctx.createRadialGradient(640, 340, 260, 640, 360, 780);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(10,8,20,0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}

export function drawScene(ctx, world, time, hover) {
  drawRoom(ctx, world, time);
  drawMira(ctx, world, time);
  drawHotspotMarkers(ctx, world, time, hover);
  drawUI(ctx, world, time, hover);
  if (world.ended) drawEnding(ctx, time);
  grainOver(ctx);
  vignette(ctx);
}

function drawRoom(ctx, world, time) {
  // Wall: warm plaster, darker toward the storm window.
  const wall = ctx.createLinearGradient(0, 0, 0, 620);
  wall.addColorStop(0, '#6b4a35');
  wall.addColorStop(0.6, '#7d5a40');
  wall.addColorStop(1, '#5a3d2c');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.w, 620);
  // Wainscot line.
  ctx.fillStyle = '#4a2f22';
  ctx.fillRect(0, 596, VIEW.w, 8);
  // Floor: wooden planks.
  const floor = ctx.createLinearGradient(0, 604, 0, 720);
  floor.addColorStop(0, '#4e3423');
  floor.addColorStop(1, '#33200f');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 604, VIEW.w, 116);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW.w; x += 160) {
    ctx.beginPath(); ctx.moveTo(x, 604); ctx.lineTo(x - 24, 720); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 664); ctx.lineTo(VIEW.w, 664); ctx.stroke();

  drawWindow(ctx, world, time);
  drawBookshelf(ctx);
  drawPortrait(ctx);
  drawDesk(ctx, world, time);
  drawFireplace(ctx, time);
}

function drawWindow(ctx, world, time) {
  const { x, y, w, h } = { x: 84, y: 64, w: 296, h: 316 };
  // Frame.
  ctx.fillStyle = '#2e1d12';
  rr(ctx, x - 10, y - 10, w + 20, h + 20, 8);
  ctx.fill();
  // Night sky + sea.
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0b1030');
  sky.addColorStop(0.55, '#1c2f5e');
  sky.addColorStop(0.8, '#274b6d');
  sky.addColorStop(1, '#0e2438');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Stars.
  ctx.fillStyle = 'rgba(255,255,220,0.85)';
  const stars = [[30, 30], [90, 60], [150, 26], [210, 70], [250, 40], [120, 100], [190, 110], [60, 130]];
  for (const [sx, sy] of stars) {
    ctx.beginPath(); ctx.arc(x + sx, y + sy, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  // Moon.
  ctx.fillStyle = '#e8e4c8';
  ctx.beginPath(); ctx.arc(x + 240, y + 52, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(232,228,200,0.25)';
  ctx.beginPath(); ctx.arc(x + 240, y + 52, 30, 0, Math.PI * 2); ctx.fill();
  // Sea.
  ctx.fillStyle = '#12334d';
  ctx.fillRect(x, y + 220, w, h - 220);
  ctx.strokeStyle = 'rgba(180,220,255,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const wy = y + 238 + i * 18;
    ctx.beginPath();
    ctx.moveTo(x + 10, wy);
    ctx.bezierCurveTo(x + 80, wy - 6, x + 180, wy + 6, x + w - 10, wy);
    ctx.stroke();
  }
  // Lighthouse on the rocks + sweeping beam.
  const lx = x + 70, ly = y + 205;
  ctx.fillStyle = '#1a1a22';
  ctx.beginPath(); ctx.moveTo(lx - 34, ly + 16); ctx.lineTo(lx - 20, ly - 58); ctx.lineTo(lx + 20, ly - 58); ctx.lineTo(lx + 34, ly + 16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c8b89a';
  ctx.fillRect(lx - 14, ly - 58, 28, 58);
  ctx.fillStyle = '#8c2f26';
  ctx.fillRect(lx - 14, ly - 40, 28, 12);
  ctx.fillStyle = '#8c2f26';
  ctx.fillRect(lx - 14, ly - 14, 28, 12);
  const beamBright = world.ended ? 0.95 : 0.45;
  const sweep = 0.12 + Math.sin(time * 0.45) * 0.32;
  ctx.save();
  ctx.globalAlpha = beamBright;
  ctx.translate(lx, ly - 62);
  ctx.rotate(sweep);
  const beam = ctx.createLinearGradient(0, 0, 300, 0);
  beam.addColorStop(0, 'rgba(255,240,180,0.85)');
  beam.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(300, -42); ctx.lineTo(300, 42); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(lx, ly - 62, 7, 0, Math.PI * 2); ctx.fill();
  // Rain streaks.
  ctx.strokeStyle = 'rgba(200,220,255,0.4)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 26; i++) {
    const rx = x + ((i * 53 + time * 260) % w);
    const ry = y + ((i * 97 + time * 420) % h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 16); ctx.stroke();
  }
  // Mullions.
  ctx.fillStyle = '#2e1d12';
  ctx.fillRect(x + w / 2 - 4, y, 8, h);
  ctx.fillRect(x, y + h / 2 - 4, w, 8);
  // Sill.
  ctx.fillStyle = '#3a2416';
  ctx.fillRect(x - 16, y + h, w + 32, 12);
}

function drawBookshelf(ctx) {
  const x = 980, y = 80, w = 240, h = 340;
  ctx.fillStyle = '#3d2716';
  rr(ctx, x, y, w, h, 6); ctx.fill();
  ctx.fillStyle = '#2a1a0e';
  ctx.fillRect(x + 10, y + 10, w - 20, h - 20);
  const colors = ['#7a3b2e', '#2e5a4a', '#8a6d2f', '#3b4a7a', '#6b3a5e', '#4a6b2e'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = y + 24 + shelf * 106;
    for (let i = 0; i < 7; i++) {
      const bw = 26, bx = x + 18 + i * 31, bh = 78 - ((i * 13 + shelf * 7) % 18);
      ctx.fillStyle = colors[(i + shelf * 2) % colors.length];
      ctx.fillRect(bx, sy + 84 - bh, bw, bh);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(bx, sy + 84 - bh, bw, 4);
    }
    ctx.fillStyle = '#3d2716';
    ctx.fillRect(x + 10, sy + 84, w - 20, 10);
  }
  // A brass telescope resting on top of the shelf.
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 44, y - 8); ctx.lineTo(x + 138, y - 24); ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath(); ctx.arc(x + 138, y - 24, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6d1f';
  ctx.beginPath(); ctx.arc(x + 44, y - 8, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6b5a2a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 88, y - 16); ctx.lineTo(x + 88, y); ctx.stroke();
}

function drawPortrait(ctx) {
  const x = 556, y = 66, w = 148, h = 156;
  ctx.fillStyle = '#c9a227';
  rr(ctx, x - 8, y - 8, w + 16, h + 16, 6); ctx.fill();
  ctx.fillStyle = '#1c2f4a';
  ctx.fillRect(x, y, w, h);
  // Painted old keeper: grey beard, cap, coat.
  ctx.fillStyle = '#d8c9a8';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 62, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath(); ctx.moveTo(x + w / 2 - 24, y + 78); ctx.quadraticCurveTo(x + w / 2, y + 128, x + w / 2 + 24, y + 78); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2e3d55';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 44, 27, Math.PI, 0); ctx.fill();
  ctx.fillRect(x + w / 2 - 27, y + 40, 54, 8);
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(x + w / 2 - 10, y + 58, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + w / 2 + 10, y + 58, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3b4a5e';
  ctx.fillRect(x + w / 2 - 34, y + 118, 68, 38);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 128, 6, 0, Math.PI * 2); ctx.fill();
  // Plaque.
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(x + w / 2 - 30, y + h - 4, 60, 12);
}

function drawDesk(ctx, world, time) {
  // Desk top.
  ctx.fillStyle = '#4a2f1c';
  rr(ctx, 420, 428, 440, 26, 6); ctx.fill();
  ctx.fillStyle = '#5d3d24';
  ctx.fillRect(420, 428, 440, 8);
  // Desk body + drawer.
  ctx.fillStyle = '#3d2716';
  ctx.fillRect(436, 454, 408, 150);
  ctx.fillStyle = '#54371f';
  rr(ctx, 556, 498, 148, 86, 4); ctx.fill();
  ctx.strokeStyle = '#2a1a0e'; ctx.lineWidth = 3;
  ctx.strokeRect(556, 498, 148, 86);
  // Keyhole.
  ctx.fillStyle = '#1a120a';
  ctx.beginPath(); ctx.arc(630, 528, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(626, 528, 8, 14);
  // Drawer open: dark cavity + the letter inside (until it is taken).
  if (world.drawerOpen) {
    ctx.fillStyle = '#120c06';
    ctx.fillRect(560, 502, 140, 78);
  }
  if (world.drawerOpen && !world.hasLetter) {
    ctx.fillStyle = '#e8dfc0';
    ctx.save();
    ctx.translate(630, 540);
    ctx.rotate(-0.06);
    ctx.fillRect(-34, -20, 68, 40);
    ctx.strokeStyle = '#8a7a55'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(-26, -10 + i * 9); ctx.lineTo(26, -10 + i * 9); ctx.stroke();
    }
    ctx.restore();
  }
  // Brass key on the desk (until taken).
  if (!world.hasKey) {
    const bob = Math.sin(time * 2) * 2;
    ctx.save();
    ctx.translate(506, 440 + bob);
    ctx.strokeStyle = '#d8b13c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(30, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(24, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(30, 7); ctx.stroke();
    ctx.restore();
  }
  // Inkwell + quill, papers.
  ctx.fillStyle = '#1c1c26';
  ctx.beginPath(); ctx.arc(800, 442, 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8e0cc'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(812, 436); ctx.quadraticCurveTo(830, 420, 844, 424); ctx.stroke();
  ctx.fillStyle = '#ddd2ae';
  ctx.save(); ctx.translate(720, 444); ctx.rotate(0.04); ctx.fillRect(-30, -8, 60, 16); ctx.restore();
  // Candle with a live flame.
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(452, 408, 14, 26);
  const flick = Math.sin(time * 9) * 2 + Math.sin(time * 23) * 1;
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.ellipse(459, 398 + flick * 0.4, 5, 9 + flick * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,180,80,0.18)';
  ctx.beginPath(); ctx.arc(459, 400, 26, 0, Math.PI * 2); ctx.fill();
}

function drawFireplace(ctx, time) {
  const x = 1004, y = 448, w = 216, h = 156;
  ctx.fillStyle = '#5a5148';
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = '#241a12';
  rr(ctx, x + 26, y + 40, w - 52, h - 40, 6); ctx.fill();
  // Fire.
  const flick = Math.sin(time * 7) * 4 + Math.sin(time * 13) * 2;
  ctx.fillStyle = '#ff7b2e';
  ctx.beginPath();
  ctx.moveTo(x + 70, y + h - 8);
  ctx.quadraticCurveTo(x + 80, y + 70 + flick, x + 108, y + 62 + flick);
  ctx.quadraticCurveTo(x + 136, y + 70 + flick, x + 146, y + h - 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.moveTo(x + 88, y + h - 8);
  ctx.quadraticCurveTo(x + 96, y + 92 + flick, x + 108, y + 88 + flick);
  ctx.quadraticCurveTo(x + 120, y + 92 + flick, x + 128, y + h - 8);
  ctx.closePath(); ctx.fill();
  // Logs.
  ctx.fillStyle = '#3a2416';
  ctx.fillRect(x + 66, y + h - 18, 84, 10);
  // Glow on the room.
  ctx.fillStyle = 'rgba(255,140,60,0.10)';
  ctx.beginPath(); ctx.arc(x + w / 2, y + h - 20, 150, 0, Math.PI * 2); ctx.fill();
  // Mantel + kettle.
  ctx.fillStyle = '#4a4038';
  ctx.fillRect(x - 8, y - 6, w + 16, 14);
  ctx.fillStyle = '#2e2e34';
  ctx.beginPath(); ctx.arc(x + 60, y - 22, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x + 48, y - 34, 24, 12);
}

function drawMira(ctx, world, time) {
  const x = world.miraX;
  const bob = world.miraWalking ? Math.abs(Math.sin(world.walkPhase)) * 4 : Math.sin(time * 1.6) * 1.5;
  const feetY = 604;
  const topY = 330 - bob;
  ctx.save();
  ctx.translate(x, 0);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, feetY + 4, 34, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Cloak: deep teal, reads by silhouette.
  ctx.fillStyle = '#1f5a52';
  ctx.beginPath();
  ctx.moveTo(-26, feetY);
  ctx.quadraticCurveTo(-34, topY + 150, -20, topY + 96);
  ctx.lineTo(20, topY + 96);
  ctx.quadraticCurveTo(34, topY + 150, 26, feetY);
  ctx.closePath(); ctx.fill();
  // Cloak hem trim.
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-26, feetY - 2); ctx.quadraticCurveTo(0, feetY - 10, 26, feetY - 2); ctx.stroke();
  // Arms.
  ctx.strokeStyle = '#1f5a52'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-16, topY + 110); ctx.lineTo(-30, topY + 150); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, topY + 110); ctx.lineTo(30, topY + 150); ctx.stroke();
  // Head + hair.
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath(); ctx.arc(0, topY + 66, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2416';
  ctx.beginPath(); ctx.arc(0, topY + 58, 21, Math.PI, 0); ctx.fill();
  ctx.fillRect(-21, topY + 56, 8, 34);
  ctx.fillRect(13, topY + 56, 8, 34);
  // Hooded lantern in hand when the letter is given: warm light.
  if (world.ended) {
    ctx.fillStyle = 'rgba(255,220,140,0.25)';
    ctx.beginPath(); ctx.arc(34, topY + 150, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(34, topY + 150, 9, 0, Math.PI * 2); ctx.fill();
  }
  // Eyes.
  ctx.fillStyle = '#1a1a1a';
  const look = world.miraFacing * 2;
  ctx.beginPath(); ctx.arc(-7 + look, topY + 64, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(7 + look, topY + 64, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawHotspotMarkers(ctx, world, time, hover) {
  for (const hs of HOTSPOTS) {
    if (hs.id === 'key' && world.hasKey) continue;
    if (hs.id === 'mira') continue;
    const cx = hs.x + hs.w / 2;
    const cy = hs.y + 6;
    const pulse = 0.55 + Math.sin(time * 2.4 + hs.x) * 0.35;
    ctx.save();
    ctx.globalAlpha = hover === hs.id ? 1 : pulse;
    ctx.fillStyle = '#ffe9a8';
    ctx.strokeStyle = '#8a6d1f';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8a6d1f';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('?', cx, cy + 0.5);
    ctx.restore();
    if (hover === hs.id) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,233,168,0.9)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      rr(ctx, hs.x, hs.y, hs.w, hs.h, 8);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function drawUI(ctx, world, time, hover) {
  // Title bar.
  ctx.fillStyle = 'rgba(20,14,10,0.72)';
  ctx.fillRect(0, 0, VIEW.w, 34);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText("The Keeper's Letter", 16, 18);
  ctx.fillStyle = '#b8a888';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('a point-and-click tale  ·  click to walk, click to use  ·  M: sound', VIEW.w - 16, 18);

  // Dialogue bar.
  const line = currentLine(world);
  ctx.fillStyle = 'rgba(16,12,20,0.88)';
  rr(ctx, 12, 612, VIEW.w - 24, 52, 8); ctx.fill();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1.5;
  rr(ctx, 12, 612, VIEW.w - 24, 52, 8); ctx.stroke();
  if (line) {
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(line.who + ':', 28, 622);
    ctx.fillStyle = '#f2ead2';
    ctx.font = '16px Georgia, serif';
    const lines = wrapText(ctx, line.text, VIEW.w - 170);
    lines.slice(0, 2).forEach((l, i) => ctx.fillText(l, 110, 622 + i * 20));
    if (world.dialogue.length > 1 || lines.length > 2) {
      ctx.fillStyle = '#b8a888';
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText('click to continue ▸', VIEW.w - 28, 648);
    }
  } else {
    ctx.fillStyle = '#b8a888';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('Click something in the room — the window, the portrait, the desk…', 28, 638);
  }

  // Inventory strip: two slots, always visible.
  ctx.fillStyle = 'rgba(16,12,20,0.88)';
  rr(ctx, 12, 670, 300, 42, 8); ctx.fill();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1.5;
  rr(ctx, 12, 670, 300, 42, 8); ctx.stroke();
  ctx.fillStyle = '#b8a888';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('POCKET', 22, 691);
  const items = inventoryItems(world);
  const slots = [
    { id: 'key', x: 92, label: 'Brass Key' },
    { id: 'letter', x: 196, label: 'Letter' },
  ];
  for (const slot of slots) {
    const item = items.find((i) => i.id === slot.id);
    ctx.fillStyle = item ? '#3a2c1c' : 'rgba(255,255,255,0.06)';
    rr(ctx, slot.x, 678, 88, 26, 5); ctx.fill();
    ctx.strokeStyle = world.selected === slot.id ? '#ffd23e' : '#6b5a44';
    ctx.lineWidth = world.selected === slot.id ? 2.5 : 1.5;
    rr(ctx, slot.x, 678, 88, 26, 5); ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item.id, slot.x + 14, 691);
      ctx.fillStyle = '#e8dcc0';
      ctx.font = '13px Georgia, serif';
      ctx.fillText(slot.label, slot.x + 30, 691);
    } else {
      ctx.fillStyle = '#6b5a44';
      ctx.font = 'italic 12px Georgia, serif';
      ctx.fillText('— empty —', slot.x + 12, 691);
    }
  }
  // Hover label near the cursor.
  if (hover) {
    const hs = HOTSPOTS.find((h) => h.id === hover);
    if (hs) {
      ctx.fillStyle = 'rgba(16,12,20,0.9)';
      ctx.font = 'bold 14px Georgia, serif';
      const tw = ctx.measureText(hs.label).width + 20;
      const lx = Math.min(hoverX, VIEW.w - tw - 8);
      rr(ctx, lx + 14, hoverY + 14, tw, 26, 5); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(hs.label, lx + 24, hoverY + 28);
    }
  }
}

let hoverX = 0, hoverY = 0;
export function setHoverPoint(x, y) { hoverX = x; hoverY = y; }

function drawItemIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'key') {
    ctx.strokeStyle = '#d8b13c'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(13, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(10, 4); ctx.stroke();
  } else {
    ctx.fillStyle = '#e8dfc0';
    ctx.fillRect(-7, -5, 14, 10);
    ctx.strokeStyle = '#8a7a55'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-4, -1); ctx.lineTo(4, -1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 2); ctx.lineTo(4, 2); ctx.stroke();
  }
  ctx.restore();
}

function drawEnding(ctx, time) {
  ctx.fillStyle = 'rgba(8,10,24,0.45)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const glow = 0.5 + Math.sin(time * 1.4) * 0.15;
  ctx.save();
  ctx.globalAlpha = glow;
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('The light is ours again', VIEW.w / 2, 300);
  ctx.restore();
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Keeper\u2019s Letter  ·  The End  ·  press R to play again', VIEW.w / 2, 352);
}
