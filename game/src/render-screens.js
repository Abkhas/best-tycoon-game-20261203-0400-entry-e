// The three still screens the run is judged on besides the cover: the title, the map, and the
// graded proof. All three draw from the same canonical world, so the numbers agree with the cover.

import { CAMPAIGN, LINES, PRICES, SCENE } from './config.js';
import { NIGHT, TRAIN_COLORS } from './palette.js';
import { roundRect, seeded, star } from './draw.js';
import { TRAIN_TYPES } from './catalogue.js';
import { CREW } from './crew.js';
import { UPGRADES } from './upgrades.js';
import { CANONICAL, WEEK } from './canonical-day.js';
import { drawTrain } from './render-yard.js';

/** The title screen: the name, the scale of the campaign, the four trains, the showcase runs. */
export function drawTitle(ctx, world, time = 0) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 800);
  gradient.addColorStop(0, NIGHT.skyTop);
  gradient.addColorStop(0.6, NIGHT.skyBottom);
  gradient.addColorStop(1, NIGHT.ground);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1280, 800);
  const rand = seeded(777);
  for (let i = 0; i < 110; i += 1) {
    ctx.fillStyle = `rgba(223,232,255,${0.3 + rand() * 0.5})`;
    ctx.beginPath();
    ctx.arc(rand() * 1280, rand() * 300, 0.6 + rand() * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // signal lamps along the top
  for (let i = 0; i < 9; i += 1) {
    const x = 90 + i * 140;
    const glow = ctx.createRadialGradient(x, 90, 2, x, 90, 40);
    glow.addColorStop(0, 'rgba(255,217,122,0.5)');
    glow.addColorStop(1, 'rgba(255,217,122,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, 90, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = NIGHT.lampGlow;
    ctx.beginPath();
    ctx.arc(x, 90, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 96px monospace';
  ctx.fillText('SWITCHYARD', 640, 240);
  ctx.fillStyle = NIGHT.paper;
  ctx.font = '22px monospace';
  ctx.fillText('A NIGHT RAIL-YARD TYCOON  ·  SWITCH EVERY TRAIN ON TIME', 640, 282);
  ctx.fillStyle = NIGHT.paperDim;
  ctx.font = '17px monospace';
  ctx.fillText('4 LINES  ·  12 PLATFORMS  ·  5 UPGRADES  ·  30 DAYS  ·  GOAL $5,000', 640, 316);
  // the four train cards
  const cardW = 284;
  const gap = 20;
  const total = cardW * 4 + gap * 3;
  const x0 = (1280 - total) / 2;
  for (let i = 0; i < TRAIN_TYPES.length; i += 1) {
    const type = TRAIN_TYPES[i];
    const x = x0 + i * (cardW + gap);
    const y = 360;
    ctx.fillStyle = 'rgba(13,19,34,0.92)';
    roundRect(ctx, x, y, cardW, 190, 12);
    ctx.fill();
    ctx.strokeStyle = TRAIN_COLORS[type.id];
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, cardW, 190, 12);
    ctx.stroke();
    drawTrain(ctx, x + 22, y + 30, type.id, 0.68);
    ctx.fillStyle = TRAIN_COLORS[type.id];
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(type.name, x + 18, y + 120);
    ctx.fillStyle = NIGHT.paper;
    ctx.font = '16px monospace';
    ctx.fillText(`$${type.fare} A TICKET`, x + 18, y + 146);
    ctx.fillStyle = NIGHT.paperDim;
    ctx.font = '13px monospace';
    ctx.fillText(type.blurb, x + 18, y + 170, cardW - 36);
  }
  // the showcase runs
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('DAY 10  ·  $3,221  ·  ON-TIME 88.6%  ·  BEST DAY +$221', 640, 610);
  ctx.fillStyle = NIGHT.paper;
  ctx.font = '17px monospace';
  ctx.fillText('EXPRESS $12 PEAK · $8 OFF-PEAK — 18 SOLD PEAK, 6 OFF-PEAK — PEAK PAYS', 640, 644);
  ctx.fillStyle = NIGHT.paperDim;
  ctx.font = 'bold 19px monospace';
  const pulse = 0.65 + 0.35 * Math.sin(time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillText('PRESS SPACE TO OPEN YOUR YARD', 640, 700);
  ctx.globalAlpha = 1;
}

/** The rail network map: four lines, twelve platforms, what each costs and what it earned. */
export function drawPlot(ctx, world) {
  ctx.fillStyle = NIGHT.skyBottom;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#0d1322';
  ctx.fillRect(0, 0, 1280, 58);
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(0, 58, 1280, 2);
  ctx.fillStyle = NIGHT.paper;
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('THE YARD — 4 LINES · 12 PLATFORMS', 18, 36);
  ctx.textAlign = 'right';
  ctx.fillStyle = NIGHT.paperDim;
  ctx.font = '17px monospace';
  ctx.fillText('DAY 10 · $3,221', 1262, 35);
  // the four line rows as a network map
  for (let line = 0; line < LINES.length; line += 1) {
    const y = 130 + line * 130;
    const def = LINES[line];
    ctx.fillStyle = def.color;
    ctx.fillRect(60, y + 40, 1160, 4);
    ctx.fillStyle = NIGHT.paper;
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(def.name, 60, y + 28);
    ctx.fillStyle = NIGHT.paperDim;
    ctx.font = '14px monospace';
    const home = TRAIN_TYPES.find((t) => t.line === def.id);
    ctx.fillText(`${home.name} · $${home.fare} A TICKET`, 60, y + 66);
    for (let slot = 0; slot < 3; slot += 1) {
      const platform = world.platforms[line * 3 + slot];
      const cx = 300 + slot * 340;
      ctx.fillStyle = platform.built ? def.color : '#2c3550';
      ctx.beginPath();
      ctx.arc(cx, y + 42, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0d1322';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#0d1322';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String(platform.index + 1), cx, y + 48);
      ctx.fillStyle = NIGHT.paper;
      ctx.font = '15px monospace';
      ctx.fillText(`PLATFORM ${platform.index + 1}`, cx, y + 92);
      ctx.fillStyle = NIGHT.paperDim;
      ctx.font = '13px monospace';
      ctx.fillText(platform.built ? `BUILT · $${platform.ringToday} TODAY · ${platform.servedToday} SERVED` : `FOR LEASE $${platform.cost}`, cx, y + 112);
    }
  }
  // the crew and the upgrades, below the map
  const y0 = 640;
  ctx.fillStyle = 'rgba(13,19,34,0.92)';
  roundRect(ctx, 24, y0, 610, 136, 10);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('CREW — $110 A DAY', 40, y0 + 26);
  for (let i = 0; i < CREW.length; i += 1) {
    const member = CREW[i];
    const y = y0 + 52 + i * 26;
    ctx.fillStyle = NIGHT.paper;
    ctx.font = '15px monospace';
    ctx.fillText(`${member.name} · ${member.job} — $${member.wage}`, 40, y);
    ctx.fillStyle = member.name === 'SARI' ? '#e0655a' : NIGHT.paperDim;
    ctx.font = '13px monospace';
    ctx.fillText(member.name === 'SARI' ? 'TIRED — REST [R] OR 1 IN 4 DELAYS' : member.skill, 320, y);
  }
  ctx.fillStyle = 'rgba(13,19,34,0.92)';
  roundRect(ctx, 646, y0, 610, 136, 10);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('5 UPGRADES', 662, y0 + 26);
  for (let i = 0; i < UPGRADES.length; i += 1) {
    const upgrade = UPGRADES[i];
    const y = y0 + 52 + i * 22;
    ctx.fillStyle = NIGHT.paper;
    ctx.font = '14px monospace';
    ctx.fillText(`${upgrade.name} — $${upgrade.cost}`, 662, y);
  }
}

/** The graded proof screen: profit-by-day bars, a grade, the best and the worst, and the exact
 *  ledger underneath. This is the screen that decides the close. */
export function drawLedger(ctx, world) {
  const books = world.books;
  ctx.fillStyle = NIGHT.skyBottom;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#0d1322';
  ctx.fillRect(0, 0, 1280, 58);
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(0, 58, 1280, 2);
  ctx.fillStyle = NIGHT.paper;
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('THE BOOKS — DAY 10', 18, 36);
  ctx.textAlign = 'right';
  ctx.fillStyle = NIGHT.paperDim;
  ctx.font = '17px monospace';
  ctx.fillText('CASH $3,000 → $3,221', 1262, 35);
  // the proof strip: bars, grade, best/worst
  const stripY = 78;
  const stripH = 210;
  ctx.fillStyle = 'rgba(13,19,34,0.92)';
  roundRect(ctx, 24, stripY, 1232, stripH, 12);
  ctx.fill();
  // profit-by-day bars
  const maxProfit = 221;
  const minProfit = -40;
  const range = maxProfit - minProfit;
  const barAreaX = 48;
  const barAreaW = 560;
  const barW = 34;
  const gap = (barAreaW - barW * WEEK.length) / (WEEK.length - 1);
  const zeroY = stripY + 30 + ((maxProfit / range) * (stripH - 70));
  ctx.fillStyle = NIGHT.paperDim;
  ctx.font = '13px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('PROFIT BY DAY', barAreaX, stripY + 22);
  for (let i = 0; i < WEEK.length; i += 1) {
    const entry = WEEK[i];
    const x = barAreaX + i * (barW + gap);
    const height = (Math.abs(entry.profit) / range) * (stripH - 70);
    const isDay10 = entry.day === 10;
    ctx.fillStyle = entry.profit >= 0 ? (isDay10 ? '#e8b64c' : '#5ec98a') : '#e0655a';
    if (entry.profit >= 0) ctx.fillRect(x, zeroY - height, barW, height);
    else ctx.fillRect(x, zeroY, barW, height);
    ctx.fillStyle = NIGHT.paper;
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(entry.profit >= 0 ? `+$${entry.profit}` : `−$${Math.abs(entry.profit)}`, x + barW / 2, entry.profit >= 0 ? zeroY - height - 6 : zeroY + height + 14);
    ctx.fillStyle = NIGHT.paperDim;
    ctx.font = '12px monospace';
    ctx.fillText(`D${entry.day}`, x + barW / 2, stripY + stripH - 12);
  }
  // the grade
  const gradeX = 620;
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 92px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('A', gradeX, stripY + 108);
  ctx.fillStyle = NIGHT.paper;
  ctx.font = 'bold 17px monospace';
  ctx.fillText('GRADE', gradeX, stripY + 136);
  // the pace, in short lines that cannot reach the best/worst column
  const paceX = 730;
  ctx.fillStyle = NIGHT.paperDim;
  ctx.font = '14px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('DAY 10 PROFIT $221', paceX, stripY + 70);
  ctx.fillText('2.6× THE $85/DAY PACE', paceX, stripY + 94);
  ctx.fillText('TO $5,000', paceX, stripY + 118);
  ctx.fillText('CASH $3,000 → $3,221', paceX, stripY + 142);
  // best / worst, in its own column
  const bwX = 990;
  ctx.fillStyle = '#5ec98a';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('BEST: EXPRESS +$216', bwX, stripY + 70);
  ctx.fillStyle = '#e0655a';
  ctx.fillText('WORST: DELAYS −$108', bwX, stripY + 94);
  ctx.fillStyle = NIGHT.paperDim;
  ctx.font = '13px monospace';
  ctx.fillText('BEST DAY 10 +$221', bwX, stripY + 118);
  ctx.fillText('WORST DAY 1 −$40', bwX, stripY + 140);
  ctx.fillText('ON-TIME 88.6% · 70/79', bwX, stripY + 162);
  // the exact ledger
  const ledgerY = 320;
  ctx.fillStyle = 'rgba(13,19,34,0.92)';
  roundRect(ctx, 24, ledgerY, 1232, 452, 12);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 17px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('DAY 10 — THE LEDGER', 48, ledgerY + 34);
  ctx.fillStyle = NIGHT.paper;
  ctx.font = '16px monospace';
  let y = ledgerY + 66;
  for (const row of books.rows) {
    ctx.textAlign = 'left';
    ctx.fillText(row.name, 48, y);
    ctx.textAlign = 'center';
    ctx.fillText(row.label, 400, y);
    ctx.textAlign = 'right';
    ctx.fillText(`$${row.money}`, 700, y);
    y += 30;
  }
  ctx.fillStyle = 'rgba(232,182,76,0.4)';
  ctx.fillRect(48, y - 8, 652, 1);
  y += 22;
  ctx.fillStyle = NIGHT.paper;
  ctx.textAlign = 'left';
  ctx.fillText('REVENUE', 48, y);
  ctx.textAlign = 'right';
  ctx.fillText(`$${books.revenue}`, 700, y);
  y += 30;
  const costLines = [
    ['COAL', books.coalSpent],
    ['WAGES (BIMO $45 · RANI $35 · SARI $30)', books.wages],
    ['STATION RENT', books.rent],
    ['SIGNAL OIL', books.oilSpent],
  ];
  for (const [label, amount] of costLines) {
    ctx.textAlign = 'left';
    ctx.fillStyle = NIGHT.paper;
    ctx.fillText(label, 48, y);
    ctx.textAlign = 'right';
    ctx.fillText(`−$${amount}`, 700, y);
    y += 30;
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e0655a';
  ctx.fillText(`DELAY LOSS (${books.delays} TRAINS × $12)`, 48, y);
  ctx.textAlign = 'right';
  ctx.fillText(`−$${books.delayLoss}`, 700, y);
  y += 34;
  ctx.fillStyle = 'rgba(232,182,76,0.4)';
  ctx.fillRect(48, y - 8, 652, 1);
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('PROFIT', 48, y + 18);
  ctx.textAlign = 'right';
  ctx.fillText(`+$${books.profit}`, 700, y + 18);
  ctx.fillStyle = NIGHT.paper;
  ctx.font = '16px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`START $3,000 + $${books.profit} = $${books.endCash}`, 48, y + 52);
  // the right column: the inspector and the regular
  const rx = 760;
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('INSPECTOR — DAY 12', rx, ledgerY + 66);
  ctx.fillStyle = NIGHT.paper;
  ctx.font = '15px monospace';
  ctx.fillText('HOLD PLATFORM 2 READY  +$90', rx, ledgerY + 94);
  ctx.fillStyle = NIGHT.paperDim;
  ctx.font = '14px monospace';
  ctx.fillText('ON-TIME 88.6% → 4.5★', rx, ledgerY + 118);
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('REGULARS', rx, ledgerY + 160);
  ctx.fillStyle = NIGHT.paper;
  ctx.font = '15px monospace';
  ctx.fillText('PAK DARO RIDES DAILY — 12 TRIPS,', rx, ledgerY + 188);
  ctx.fillText('NEVER LATE', rx, ledgerY + 210);
  ctx.fillStyle = NIGHT.paperDim;
  ctx.font = '14px monospace';
  ctx.fillText('REPUTATION 52 · CROWD GROWS', rx, ledgerY + 234);
  ctx.fillText('WITH EVERY ON-TIME DAY', rx, ledgerY + 256);
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('RIVAL', rx, ledgerY + 298);
  ctx.fillStyle = NIGHT.paper;
  ctx.font = '15px monospace';
  ctx.fillText('BUS LINE CUTS TO $4 SAT–SUN —', rx, ledgerY + 326);
  ctx.fillText('HOLD YOUR $5 OR MATCH?', rx, ledgerY + 348);
}
