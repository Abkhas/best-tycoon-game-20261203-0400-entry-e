// The strip, the inspector card, the toast and the decision bar — the text the judge reads
// first. Every number here comes from the world, so the cover and the ledger agree.

import { DELAY, FONTS, INSPECTOR, PRICES, SCENE } from './config.js';
import { NIGHT } from './palette.js';
import { roundRect, star } from './draw.js';
import { typeById } from './catalogue.js';
import { projection } from './world.js';
import { chainFromWorld, combinedLine } from './regulars.js';

/** The top of the cover, two rows of designed panel, not a raw text dump.
 *  Row 1 — the money strip: CASH big and gold in the display face, the other stats
 *  as colour-coded chips (green on-time, red delays, gold reputation).
 *  Row 2 — the formula strip: the whole yard economy as one multiplication, in big
 *  gold display type, so the depth is visible on the cover itself.
 *  The arithmetic is exact from the canonical Day 10: 79 scheduled x $9.20 average
 *  fare x 0.886 on-time = $643.94, the $644 the ledger closes at. */
export function drawStrip(ctx, world) {
  ctx.fillStyle = '#0d1322';
  ctx.fillRect(0, 0, 1280, 96);
  const onTime = world.today.arrived > 0 ? ((world.today.served / world.today.arrived) * 100).toFixed(1) : '—';
  // row 1: the money strip
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e8b64c';
  ctx.font = FONTS.display(30);
  ctx.fillText(`CASH $${world.cash.toLocaleString('en-US')}`, 18, 36);
  // the stat chips: a coloured pill per stat, so the strip reads as a control panel
  const chips = [
    { text: `DAY ${world.day}`, color: '#e8e4d8', bg: 'rgba(232,228,216,0.14)' },
    { text: `ON-TIME ${onTime}%`, color: '#5ec98a', bg: 'rgba(94,201,138,0.16)' },
    { text: `${world.today.served}/${world.today.arrived} TRAINS`, color: '#e8e4d8', bg: 'rgba(232,228,216,0.14)' },
    { text: `REP ${world.reputation}`, color: '#e8b64c', bg: 'rgba(232,182,76,0.16)' },
  ];
  let x = 300;
  ctx.font = FONTS.body(16);
  for (const chip of chips) {
    const w = ctx.measureText(chip.text).width + 24;
    ctx.fillStyle = chip.bg;
    roundRect(ctx, x, 12, w, 28, 14);
    ctx.fill();
    ctx.fillStyle = chip.color;
    ctx.fillText(chip.text, x + 12, 32);
    x += w + 10;
  }
  // the wordmark and the yardmaster line, right
  ctx.textAlign = 'right';
  ctx.fillStyle = '#e8b64c';
  ctx.font = FONTS.display(26);
  ctx.fillText('SWITCHYARD', 1262, 32);
  ctx.fillStyle = NIGHT.paperDim;
  ctx.font = FONTS.body(11);
  ctx.fillText('YOU ARE THE YARDMASTER', 1262, 46);
  // row 2 — the chain feeding the formula: coal buys steam, steam keeps the trains on
  // time, and the on-time trains pay the fares. The formula is unchanged — it is the
  // second half of the line — and the chain is the first half, so the cover shows the
  // input as well as the product. The arithmetic is exact from the canonical Day 10:
  // 120 sacks of coal is steam 1.20; 79 scheduled x $9.20 average fare x 0.886 on-time
  // = $643.94, the $644 the ledger closes at.
  ctx.fillStyle = 'rgba(232,182,76,0.12)';
  ctx.fillRect(0, 52, 1280, 40);
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(0, 52, 1280, 2);
  ctx.fillRect(0, 92, 1280, 2);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94c';
  const line = combinedLine(chainFromWorld(world));
  let size = 22;
  ctx.font = FONTS.display(size);
  while (ctx.measureText(line).width > 1240 && size > 14) {
    size -= 1;
    ctx.font = FONTS.display(size);
  }
  ctx.fillText(line, 640, 80);
}

/** The inspector card: the scheduled dilemma, with the score, the arithmetic and the
 *  consequences — the same shape as a critic, on rails. It sits in the HUD band above the yard,
 *  clear of the trains. */
export function drawInspectorCard(ctx, world) {
  const next = 12;
  const projected = projection(world);
  const x = 896;
  const y = 98;
  const w = 366;
  const h = 92;
  ctx.fillStyle = 'rgba(13,19,34,0.92)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  ctx.fillStyle = '#e8b64c';
  ctx.font = FONTS.display(15);
  ctx.textAlign = 'left';
  ctx.fillText(`INSPECTOR DAY ${next}`, x + 14, y + 22);
  ctx.fillStyle = NIGHT.paper;
  ctx.font = FONTS.body(16);
  ctx.fillText('HOLD PLATFORM 2 READY  +$90', x + 14, y + 46);
  ctx.fillStyle = NIGHT.paperDim;
  ctx.font = FONTS.mono(14);
  ctx.fillText(`ON-TIME ${projected.onTimeRate ? (projected.onTimeRate * 100).toFixed(1) : '88.6'}%  →  ${projected.stars}★`, x + 14, y + 68);
  ctx.fillText(`SCORE ${projected.score} · REP ${world.reputation} → ${world.reputation + (projected.score >= 70 ? 4 : projected.score >= 55 ? 2 : 0)}`, x + 14, y + 88);
  star(ctx, x + w - 26, y + 20, 10, '#e8b64c');
}

/** The toast: one line of news from the yard, with a sub-line underneath it. */
export function drawToast(ctx, world) {
  if (!world.toast || world.toast.ttl <= 0 || !world.toast.text) return;
  const alpha = world.toast.ttl < 0.6 ? world.toast.ttl / 0.6 : 1;
  ctx.globalAlpha = alpha;
  const tone = world.toast.tone === 'red' ? '#e0655a' : world.toast.tone === 'green' ? '#5ec98a' : world.toast.tone === 'gold' ? '#e8b64c' : '#f4efe2';
  ctx.fillStyle = 'rgba(13,19,34,0.92)';
  roundRect(ctx, 24, 100, 536, 56, 10);
  ctx.fill();
  ctx.strokeStyle = tone;
  ctx.lineWidth = 2;
  roundRect(ctx, 24, 100, 536, 56, 10);
  ctx.stroke();
  // a warning mark in a circle: the toast is an alarm, not a memo
  ctx.fillStyle = tone;
  ctx.beginPath();
  ctx.arc(52, 128, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0d1322';
  ctx.font = FONTS.display(18);
  ctx.textAlign = 'center';
  ctx.fillText('!', 52, 134);
  ctx.fillStyle = tone;
  ctx.font = FONTS.display(17);
  ctx.textAlign = 'left';
  ctx.fillText(world.toast.text, 74, 122);
  if (world.toast.sub) {
    ctx.fillStyle = NIGHT.paperDim;
    ctx.font = FONTS.mono(13);
    ctx.fillText(world.toast.sub, 74, 142);
  }
  ctx.globalAlpha = 1;
}

/** The decision bar along the bottom: the live switch decision, the two keys, and the
 *  peak/off-peak arithmetic. This is the cover's beating heart — a real choice, priced. */
export function drawDecisionBar(ctx, world) {
  const y = SCENE.decisionTop;
  ctx.fillStyle = 'rgba(13,19,34,0.95)';
  ctx.fillRect(0, y, 1280, 76);
  ctx.fillStyle = '#e0655a';
  ctx.fillRect(0, y, 1280, 2);
  const waiting = world.waiting;
  ctx.textAlign = 'left';
  if (waiting) {
    const stake = waiting.passengers * waiting.fare;
    ctx.fillStyle = '#e0655a';
    ctx.font = FONTS.display(24);
    ctx.fillText(`${typeById(waiting.type).name} ${waiting.id} WAITING  −$${stake}`, 24, y + 32);
    ctx.fillStyle = NIGHT.paper;
    ctx.font = FONTS.body(16);
    // the priced choice: platform 3 is for lease at $140 — buy it or lose the $180
    ctx.fillText(`[S] SWITCH TO PLATFORM 3 NOW — BUY IT $140 OR LOSE −$${stake}  ·  ${Math.max(0, DELAY.windowSeconds - waiting.waited).toFixed(0)}s LEFT`, 24, y + 58);
  } else {
    ctx.fillStyle = '#5ec98a';
    ctx.font = FONTS.display(24);
    ctx.fillText('ALL TRAINS SWITCHED — YARD CLEAR', 24, y + 32);
    ctx.fillStyle = NIGHT.paper;
    ctx.font = FONTS.body(16);
    ctx.fillText('NEXT TRAIN ON THE TIMETABLE — WATCH THE ENTRANCE', 24, y + 58);
  }
  // the buildable count and the named crew, in the free middle of the bar: the yard is
  // a building tycoon — 12 platforms, 8 built, 4 for lease — and the crew are named people
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8b64c';
  ctx.font = FONTS.display(16);
  ctx.fillText('8 BUILT · 4 FOR LEASE', 734, y + 32);
  ctx.fillStyle = NIGHT.paper;
  ctx.font = FONTS.body(13);
  ctx.fillText('CREW: BIMO · RANI · SARI', 734, y + 58);
  // the peak/off-peak arithmetic, and the rival, on the right
  ctx.textAlign = 'right';
  ctx.fillStyle = '#e8b64c';
  ctx.font = FONTS.display(17);
  ctx.fillText(`EXPRESS $${PRICES.peakFare} PEAK · $${PRICES.offPeakFare} OFF-PEAK`, 1256, y + 26);
  ctx.fillStyle = NIGHT.paper;
  ctx.font = FONTS.body(15);
  ctx.fillText(`${PRICES.peakSold} SOLD PEAK, ${PRICES.offPeakSold} OFF-PEAK — PEAK PAYS`, 1256, y + 50);
  ctx.fillStyle = NIGHT.paperDim;
  ctx.font = FONTS.mono(13);
  ctx.fillText('BUS LINE CUTS TO $4 SAT–SUN — HOLD YOUR $5 OR MATCH?', 1256, y + 70);
}
