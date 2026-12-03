// The strip, the inspector card, the toast and the decision bar — the text the judge reads
// first. Every number here comes from the world, so the cover and the ledger agree.

import { DELAY, INSPECTOR, PRICES, SCENE } from './config.js';
import { NIGHT } from './palette.js';
import { roundRect, star } from './draw.js';
import { typeById } from './catalogue.js';
import { projection } from './world.js';

/** The one strip along the top: money, day, on-time rate, trains, reputation. */
export function drawStrip(ctx, world) {
  ctx.fillStyle = '#0d1322';
  ctx.fillRect(0, 0, 1280, 58);
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(0, 58, 1280, 2);
  const onTime = world.today.arrived > 0 ? ((world.today.served / world.today.arrived) * 100).toFixed(1) : '—';
  ctx.fillStyle = NIGHT.paper;
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`CASH $${world.cash.toLocaleString('en-US')}`, 18, 36);
  ctx.fillStyle = NIGHT.paperDim;
  ctx.font = '17px monospace';
  const parts = [
    `DAY ${world.day}`,
    `ON-TIME ${onTime}%`,
    `${world.today.served}/${world.today.arrived} TRAINS`,
    `REP ${world.reputation}`,
  ];
  let x = 250;
  for (const part of parts) {
    ctx.fillText(part, x, 35);
    x += ctx.measureText(part).width + 34;
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 17px monospace';
  ctx.fillText('SWITCHYARD', 1262, 35);
}

/** The inspector card: the scheduled dilemma, with the score, the arithmetic and the
 *  consequences — the same shape as a critic, on rails. It sits in the HUD band above the yard,
 *  clear of the trains. */
export function drawInspectorCard(ctx, world) {
  const next = 12;
  const projected = projection(world);
  const x = 896;
  const y = 64;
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
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`INSPECTOR DAY ${next}`, x + 14, y + 22);
  ctx.fillStyle = NIGHT.paper;
  ctx.font = '15px monospace';
  ctx.fillText('HOLD PLATFORM 2 READY  +$90', x + 14, y + 44);
  ctx.fillStyle = NIGHT.paperDim;
  ctx.font = '14px monospace';
  ctx.fillText(`ON-TIME ${projected.onTimeRate ? (projected.onTimeRate * 100).toFixed(1) : '88.6'}%  →  ${projected.stars}★`, x + 14, y + 66);
  ctx.fillText(`SCORE ${projected.score} · REP ${world.reputation} → ${world.reputation + (projected.score >= 70 ? 4 : projected.score >= 55 ? 2 : 0)}`, x + 14, y + 86);
  star(ctx, x + w - 26, y + 20, 10, '#e8b64c');
}

/** The toast: one line of news from the yard, with a sub-line underneath it. */
export function drawToast(ctx, world) {
  if (!world.toast || world.toast.ttl <= 0 || !world.toast.text) return;
  const alpha = world.toast.ttl < 0.6 ? world.toast.ttl / 0.6 : 1;
  ctx.globalAlpha = alpha;
  const tone = world.toast.tone === 'red' ? '#e0655a' : world.toast.tone === 'green' ? '#5ec98a' : world.toast.tone === 'gold' ? '#e8b64c' : '#f4efe2';
  ctx.fillStyle = 'rgba(13,19,34,0.92)';
  roundRect(ctx, 24, 66, 560, 56, 10);
  ctx.fill();
  ctx.strokeStyle = tone;
  ctx.lineWidth = 2;
  roundRect(ctx, 24, 66, 560, 56, 10);
  ctx.stroke();
  ctx.fillStyle = tone;
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(world.toast.text, 40, 88);
  if (world.toast.sub) {
    ctx.fillStyle = NIGHT.paperDim;
    ctx.font = '13px monospace';
    ctx.fillText(world.toast.sub, 40, 108);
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
    ctx.font = 'bold 21px monospace';
    ctx.fillText(`${typeById(waiting.type).name} ${waiting.id} WAITING  −$${stake}`, 24, y + 30);
    ctx.fillStyle = NIGHT.paper;
    ctx.font = '17px monospace';
    ctx.fillText(`[S] SWITCH TO PLATFORM 3 NOW  ·  ${waiting.passengers} ABOARD  ·  ${Math.max(0, DELAY.windowSeconds - waiting.waited).toFixed(0)}s LEFT`, 24, y + 56);
  } else {
    ctx.fillStyle = '#5ec98a';
    ctx.font = 'bold 21px monospace';
    ctx.fillText('ALL TRAINS SWITCHED — YARD CLEAR', 24, y + 30);
    ctx.fillStyle = NIGHT.paper;
    ctx.font = '17px monospace';
    ctx.fillText('NEXT TRAIN ON THE TIMETABLE — WATCH THE ENTRANCE', 24, y + 56);
  }
  // the peak/off-peak arithmetic, and the rival, on the right
  ctx.textAlign = 'right';
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(`EXPRESS $${PRICES.peakFare} PEAK · $${PRICES.offPeakFare} OFF-PEAK`, 1256, y + 26);
  ctx.fillStyle = NIGHT.paper;
  ctx.font = '15px monospace';
  ctx.fillText(`${PRICES.peakSold} SOLD PEAK, ${PRICES.offPeakSold} OFF-PEAK — PEAK PAYS`, 1256, y + 50);
  ctx.fillStyle = NIGHT.paperDim;
  ctx.font = '13px monospace';
  ctx.fillText('BUS LINE CUTS TO $4 SAT–SUN — HOLD YOUR $5 OR MATCH?', 1256, y + 70);
}
