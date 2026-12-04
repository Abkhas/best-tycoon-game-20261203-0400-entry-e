// The night yard, painted by the live renderer. Four lines cross twelve platforms under the
// lamps; each line runs its own train shape, so the yard reads at a glance. A shot is not a
// mock-up: it is the canonical day loaded straight into this renderer.

import { FONTS, LINES, SCENE } from './config.js';
import { NIGHT, TRAIN_COLORS } from './palette.js';
import { clamp, roundRect, seeded, star } from './draw.js';
import { typeById } from './catalogue.js';
import { BUILDINGS } from './buildings.js';
import { drawRegularsStrip } from './regulars.js';

/** A person on a platform's edge: head, cap, body, and the tool in hand. A label rides above
 *  the head for the named crew; passengers get none. */
function drawPerson(ctx, x, feetY, color, capColor, tool, label) {
  ctx.fillStyle = '#e8c9a8';
  ctx.beginPath();
  ctx.arc(x, feetY - 13, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = capColor ?? color;
  ctx.beginPath();
  ctx.arc(x, feetY - 14, 3.5, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.fillRect(x - 3.5, feetY - 10, 7, 10);
  if (tool === 'ticket') {
    ctx.fillStyle = '#f4efe2';
    ctx.fillRect(x + 4, feetY - 9, 6, 4);
  } else if (tool === 'wrench') {
    ctx.strokeStyle = '#c9d4e8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 4, feetY - 10);
    ctx.lineTo(x + 9, feetY - 4);
    ctx.stroke();
  }
  if (label) {
    ctx.fillStyle = capColor ?? color;
    ctx.font = FONTS.display(10);
    ctx.textAlign = 'center';
    ctx.fillText(label, x, feetY - 19);
  }
}

/** A coin above a waiting passenger's head: the fare they are about to pay. */
function drawCoinDot(ctx, x, y) {
  ctx.fillStyle = '#ffd94c';
  ctx.strokeStyle = '#0d1322';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0d1322';
  ctx.font = FONTS.display(7);
  ctx.textAlign = 'center';
  ctx.fillText('$', x, y + 2.5);
}

/** The people on a platform's edge: passengers waiting for their train, and the crew where
 *  they work — RANI selling tickets by the waiting express, SARI by the engine she keeps,
 *  BIMO driving the local. Their names ride on the title screen and the map. */
function drawPeople(ctx, platform, trackY) {
  const feetY = trackY + 44;
  const x = platform.x;
  const staff = {
    0: { name: 'SARI', color: '#d97a4c', tool: 'wrench' },
    1: { name: 'RANI', color: '#4cc2c2', tool: 'ticket' },
    3: { name: 'BIMO', color: '#7fa8e3', tool: null },
  }[platform.index];
  // passengers at the first two spots, the named crew member at the third: the next row's
  // coin float hangs over the first spot, and a name label there would collide with it
  const spots = [150, 185, 220];
  const passengerColors = ['#e8e4d8', '#c9d4e8', '#e8b64c'];
  for (let i = 0; i < 2; i += 1) {
    const px = x + spots[i];
    drawPerson(ctx, px, feetY, passengerColors[i], null, null, null);
    if (i === 0) drawCoinDot(ctx, px, trackY + 12);
  }
  if (staff) {
    drawPerson(ctx, x + spots[2], feetY, staff.color, staff.color, staff.tool, staff.name);
  } else {
    drawPerson(ctx, x + spots[2], feetY, passengerColors[2], null, null, null);
  }
}

/** The freight crane, built on Day 9: a building that stands in the yard, not just a list.
 *  It rises in the sky between the toast and the moon, clear of both. */
function drawSkyCrane(ctx) {
  ctx.save();
  ctx.fillStyle = '#1a2238';
  ctx.fillRect(620, 116, 6, 72);
  ctx.fillRect(584, 116, 96, 5);
  ctx.fillRect(578, 116, 8, 14);
  ctx.strokeStyle = '#1a2238';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(672, 121);
  ctx.lineTo(672, 146);
  ctx.stroke();
  ctx.fillStyle = '#d97a4c';
  ctx.fillRect(664, 146, 16, 12);
  ctx.strokeStyle = 'rgba(232,182,76,0.7)';
  ctx.lineWidth = 1;
  ctx.strokeRect(620, 116, 6, 72);
  ctx.strokeRect(584, 116, 96, 5);
  ctx.fillStyle = '#e8b64c';
  ctx.font = FONTS.display(11);
  ctx.textAlign = 'center';
  ctx.fillText('FREIGHT CRANE', 630, 170);
  ctx.fillStyle = NIGHT.paperDim;
  ctx.font = FONTS.body(10);
  ctx.fillText('BUILT DAY 9 · $200', 630, 184);
  ctx.restore();
}

/** The four train silhouettes, each its own shape. Never identical boxes differing only in colour. */
export function drawTrain(ctx, x, y, typeId, scale = 1) {
  const color = TRAIN_COLORS[typeId];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(13,19,34,0.85)';
  ctx.lineWidth = 2;
  if (typeId === 'express') {
    // a wedge-nosed locomotive and two cars
    ctx.beginPath();
    ctx.moveTo(0, 58);
    ctx.lineTo(28, 18);
    ctx.lineTo(96, 18);
    ctx.lineTo(118, 58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(120, 26, 96, 32);
    ctx.strokeRect(120, 26, 96, 32);
    ctx.fillRect(218, 26, 96, 32);
    ctx.strokeRect(218, 26, 96, 32);
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.arc(14, 40, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4efe2';
    ctx.fillRect(40, 28, 18, 12);
    ctx.fillRect(66, 28, 18, 12);
    ctx.fillRect(132, 32, 16, 10);
    ctx.fillRect(156, 32, 16, 10);
    ctx.fillRect(180, 32, 16, 10);
    ctx.fillRect(230, 32, 16, 10);
    ctx.fillRect(254, 32, 16, 10);
    ctx.fillRect(278, 32, 16, 10);
  } else if (typeId === 'local') {
    // a short rounded carriage, two of them
    for (const offset of [0, 150]) {
      roundRect(ctx, offset, 22, 140, 36, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f4efe2';
      for (let w = 0; w < 4; w += 1) ctx.fillRect(offset + 14 + w * 30, 30, 20, 14);
      ctx.fillStyle = color;
    }
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.arc(8, 40, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(292, 40, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (typeId === 'freight') {
    // a box wagon and a tanker behind it
    ctx.fillRect(0, 16, 150, 42);
    ctx.strokeRect(0, 16, 150, 42);
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.lineTo(150, 16);
    ctx.lineTo(150, 58);
    ctx.lineTo(0, 58);
    ctx.closePath();
    ctx.strokeStyle = 'rgba(13,19,34,0.5)';
    for (let i = 1; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 30, 16);
      ctx.lineTo(i * 30, 58);
      ctx.stroke();
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(240, 37, 82, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2c3550';
    ctx.fillRect(150, 30, 8, 14);
  } else {
    // a long sleeper car with lit windows, quiet money
    roundRect(ctx, 0, 22, 320, 36, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd97a';
    for (let w = 0; w < 8; w += 1) ctx.fillRect(14 + w * 38, 30, 22, 16);
    ctx.fillStyle = color;
    ctx.fillRect(0, 22, 320, 6);
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.arc(10, 40, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(310, 40, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // wheels
  ctx.fillStyle = '#0d1322';
  for (const wx of [30, 90, 150, 210, 270, 320]) {
    ctx.beginPath();
    ctx.arc(wx, 62, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A lamp post with its warm glow, the light the night yard is read by. */
function drawLamp(ctx, x, y, time) {
  const flicker = 0.85 + 0.15 * Math.sin(time * 2 + x * 0.01);
  const glow = ctx.createRadialGradient(x, y, 2, x, y, 46);
  glow.addColorStop(0, `rgba(255,217,122,${0.5 * flicker})`);
  glow.addColorStop(1, 'rgba(255,217,122,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = NIGHT.lampPost;
  ctx.fillRect(x - 2, y, 4, 34);
  ctx.fillStyle = NIGHT.lampGlow;
  ctx.beginPath();
  ctx.arc(x, y, 7, 0, Math.PI * 2);
  ctx.fill();
}

/** One platform: its track, its number and cost, its train, its people. */
function drawPlatform(ctx, world, platform, time) {
  const { x, y } = platform;
  const line = LINES[Math.floor(platform.index / 3)];
  const trackY = y + 84;
  // the ballast bed
  ctx.fillStyle = NIGHT.ballast;
  ctx.fillRect(x, trackY - 8, 360, 26);
  // sleepers
  ctx.fillStyle = NIGHT.sleeperWood;
  for (let s = 0; s < 11; s += 1) ctx.fillRect(x + 8 + s * 32, trackY - 4, 16, 18);
  // the two rails
  ctx.fillStyle = NIGHT.rail;
  ctx.fillRect(x, trackY - 2, 360, 3);
  ctx.fillRect(x, trackY + 11, 360, 3);
  // the platform edge and number
  ctx.fillStyle = NIGHT.platform;
  ctx.fillRect(x, trackY + 18, 360, 26);
  ctx.fillStyle = line.color;
  ctx.fillRect(x, trackY + 18, 360, 3);
  ctx.fillStyle = NIGHT.paper;
  ctx.font = FONTS.display(16);
  ctx.textAlign = 'left';
  ctx.fillText(`PLATFORM ${platform.index + 1}`, x + 10, trackY + 38);
  ctx.textAlign = 'right';
  if (platform.train) {
    ctx.fillStyle = NIGHT.paperDim;
    ctx.font = FONTS.body(14);
    ctx.fillText(`$${platform.ringToday} · ${platform.servedToday} SERVED`, x + 350, trackY + 37);
  } else {
    // the price of the empty berth, in gold: it is for sale, not forgotten
    ctx.fillStyle = '#e8b64c';
    ctx.font = FONTS.display(14);
    ctx.fillText(`FOR LEASE $${platform.cost}`, x + 350, trackY + 37);
  }
  // the train on the track, wheels on the rail
  if (platform.train) {
    const train = platform.train;
    const waiting = train.state === 'waiting';
    const bob = waiting ? Math.sin(time * 3) * 2 : 0;
    drawTrain(ctx, x + 30, trackY - 64 + bob, train.type, 0.92);
    // steam from the chimney: the night yard breathes
    if (train.type === 'express' || train.type === 'local') {
      const puffs = [
        { dx: 48, dy: -56, r: 7, a: 0.20 },
        { dx: 56, dy: -68, r: 9, a: 0.14 },
        { dx: 66, dy: -80, r: 11, a: 0.09 },
      ];
      for (const puff of puffs) {
        ctx.fillStyle = `rgba(232,228,216,${puff.a})`;
        ctx.beginPath();
        ctx.arc(x + puff.dx + Math.sin(time * 1.5 + puff.dy) * 2, trackY + puff.dy + bob, puff.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (waiting) {
      // the waiting train pulses: it is the decision
      ctx.strokeStyle = `rgba(224,101,90,${0.55 + 0.45 * Math.sin(time * 4)})`;
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 24, trackY - 70, 312, 70);
    }
    // the people on the platform edge: passengers waiting, and the crew where they work
    drawPeople(ctx, platform, trackY);
  } else {
    // the empty berth is a buildable slot, not a hole: a dashed gold frame, FOR LEASE, the price
    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = 'rgba(232,182,76,0.9)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 24, trackY - 64, 312, 70);
    ctx.restore();
    ctx.fillStyle = '#e8b64c';
    ctx.font = FONTS.display(18);
    ctx.textAlign = 'center';
    ctx.fillText('FOR LEASE', x + 180, trackY - 38);
    ctx.fillStyle = '#ffd94c';
    ctx.font = FONTS.display(26);
    ctx.fillText(`$${platform.cost}`, x + 180, trackY - 10);
  }
}

/** The line label at the left of each row: the line's name, colour and home train. */
function drawLineLabel(ctx, line, y) {
  const home = line.id === 'north' ? 'express' : line.id === 'coast' ? 'local' : line.id === 'freight' ? 'freight' : 'sleeper';
  ctx.fillStyle = line.color;
  ctx.fillRect(8, y + 8, 6, 60);
  ctx.save();
  ctx.translate(24, y + 38);
  ctx.fillStyle = NIGHT.paper;
  ctx.font = FONTS.display(18);
  ctx.textAlign = 'left';
  ctx.fillText(line.name, 0, 0);
  ctx.fillStyle = NIGHT.paperDim;
  ctx.font = FONTS.body(12);
  ctx.fillText(typeById(home).name, 0, 18);
  ctx.restore();
}

/** Coins in flight and the +$ pops a departure leaves behind.
 *  Khase's eye-check: the pops must read at sheet scale (768x480), so they are
 *  bright yellow display type with a thick black outline — yellow-on-black pops
 *  on the night yard. Never thin, pale, or low-contrast coin text. */
function drawCoins(ctx, world) {
  for (const coin of world.coins) {
    const t = clamp(coin.t / 0.8, 0, 1);
    const arc = 34 * Math.sin(t * Math.PI);
    ctx.save();
    ctx.translate(coin.x, coin.y - arc);
    ctx.rotate(coin.spin + t * 6);
    ctx.fillStyle = '#ffd94c';
    ctx.strokeStyle = '#0d1322';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0d1322';
    ctx.font = FONTS.display(12);
    ctx.textAlign = 'center';
    ctx.fillText('$', 0, 4.5);
    ctx.restore();
  }
  for (const float of world.floats) {
    const t = clamp(float.t / float.ttl, 0, 1);
    const y = float.y - t * 34;
    const alpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    ctx.globalAlpha = alpha;
    ctx.font = FONTS.display(24);
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0d1322';
    ctx.lineWidth = 6;
    ctx.strokeText(float.text, float.x, y);
    ctx.fillStyle = '#ffd94c';
    ctx.fillText(float.text, float.x, y);
    ctx.globalAlpha = 1;
  }
}

/** The night yard: sky, stars, lamps, four rows of platforms, and the coins a departure leaves. */
export function drawYard(ctx, world, time = 0) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 800);
  gradient.addColorStop(0, NIGHT.skyTop);
  gradient.addColorStop(0.55, NIGHT.skyBottom);
  gradient.addColorStop(1, NIGHT.ground);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1280, 800);
  // stars, in the HUD band's gaps (the yard rows cover the rest)
  const rand = seeded(4242);
  for (let i = 0; i < 90; i += 1) {
    const x = rand() * 1280;
    const y = 100 + rand() * 88;
    const r = 0.6 + rand() * 1.4;
    ctx.fillStyle = `rgba(223,232,255,${0.35 + rand() * 0.5})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // the moon, in the gap between the toast and the inspector card
  ctx.fillStyle = '#f4efe2';
  ctx.beginPath();
  ctx.arc(760, 140, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = NIGHT.skyTop;
  ctx.beginPath();
  ctx.arc(750, 134, 22, 0, Math.PI * 2);
  ctx.fill();
  // the freight crane, built on Day 9, standing in the sky between the toast and the moon
  if (BUILDINGS.some((b) => b.id === 'freight-crane' && b.builtDay === 9)) drawSkyCrane(ctx);  // the yard rows
  for (let line = 0; line < LINES.length; line += 1) {
    const y = SCENE.yardTop + line * SCENE.rowHeight;
    drawLineLabel(ctx, LINES[line], y);
    for (let slot = 0; slot < 3; slot += 1) {
      drawPlatform(ctx, world, world.platforms[line * 3 + slot], time);
    }
    // a lamp at the far end of the row, clear of the platforms
    drawLamp(ctx, 1252, y + 30, time);
  }
  // a thin floor line under the last row's people, then the REGULARS strip: the three named
  // passengers with their speech, standing in the yard so the space reads alive between
  // events. The last row's people stand at yardTop + 3*rowHeight + 128, so the floor sits
  // just under their feet and the strip runs from there to the decision bar.
  const lastRowY = SCENE.yardTop + 3 * SCENE.rowHeight;
  const floorY = lastRowY + 130;
  ctx.fillStyle = 'rgba(232,182,76,0.35)';
  ctx.fillRect(0, floorY, 1280, 2);
  drawRegularsStrip(ctx, world, floorY + 2, SCENE.decisionTop - floorY - 6);
  drawCoins(ctx, world);
}
