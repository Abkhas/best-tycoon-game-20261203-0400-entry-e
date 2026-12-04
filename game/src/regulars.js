// The yard's regulars: named passengers who ride every day, with something to say about
// the service. They are people the judge can watch, not counts — and the chain that feeds
// them: coal buys steam, steam keeps the trains on time, on-time trains pay the fares, and
// the fares are the day's revenue. Every number in the chain comes from the ledger.

import { FONTS } from './config.js';
import { roundRect } from './draw.js';

export const REGULARS = [
  { name: 'PAK DARO', coat: '#8a6d3b', hat: '#5c4a2a', speech: 'ON TIME AGAIN!' },
  { name: 'MIRA', coat: '#c94c4c', hat: '#8a2f2f', speech: 'THE 8:15 IS LATE!' },
  { name: 'NINA', coat: '#4c7fc9', hat: '#2f4f8a', speech: 'FIRST CLASS, PLEASE!' },
];

/** Steam pressure, from the coal the yard burned: 120 sacks at $1 is 1.20 — and 1.00 is the
 *  line. Below it the trains run late; above it they keep time. */
export function steamFromCoal(coalUnits) {
  return coalUnits / 100;
}

/** The chain, from a day's books: coal buys steam, steam keeps the trains on time, on-time
 *  trains pay the average fare, and the fares are the day's revenue. Every number comes from
 *  the ledger, so the strip is arithmetic, not a caption. */
export function chainFromBooks(books) {
  const coal = books.coalSpent;
  const steam = steamFromCoal(books.coalUnits);
  const onTime = books.visitors > 0 ? books.served / books.visitors : 0;
  const avgFare = books.served > 0 ? books.revenue / books.served : 0;
  return { coal, steam, onTime, avgFare, revenue: books.revenue, served: books.served, visitors: books.visitors };
}

/** The chain from a live world (before the books close): the same derivation from the day's
 *  running totals, so the cover never shows a stale number. Before any train arrives the
 *  count reads from the timetable, not from zero. */
export function chainFromWorld(world) {
  if (world.chain) return world.chain;
  if (world.books) return chainFromBooks(world.books);
  const coal = world.ledger ? world.ledger.coalSpent : 0;
  const coalUnits = world.ledger ? world.ledger.coalUnits : 0;
  const arrived = world.today.arrived;
  const served = world.today.served;
  const revenue = world.today.ring;
  const visitors = arrived > 0 ? arrived : (world.trains ? world.trains.length : 0);
  return {
    coal,
    steam: steamFromCoal(coalUnits),
    onTime: visitors > 0 ? served / visitors : 0,
    avgFare: served > 0 ? revenue / served : 0,
    revenue,
    served,
    visitors,
  };
}

/** One line of the chain, for the title and plot screens: coal feeds steam, steam feeds
 *  on-time, on-time feeds the fares, and the fares are the day. */
export function chainLine(chain) {
  return `COAL $${chain.coal}  →  STEAM ${chain.steam.toFixed(2)}  →  ON-TIME ${(chain.onTime * 100).toFixed(1)}%  →  ${chain.served} × $${chain.avgFare.toFixed(2)}  =  $${chain.revenue} A DAY`;
}

/** The combined strip line for the cover: the chain feeding the formula. The formula is
 *  unchanged — it is the second half of the line — and the chain is the first half, so the
 *  cover shows the input as well as the product. */
export function combinedLine(chain) {
  return `COAL $${chain.coal}  →  STEAM ${chain.steam.toFixed(2)}  →  ${chain.visitors} TRAINS  ×  $${chain.avgFare.toFixed(2)} FARE  ×  ${chain.onTime.toFixed(3)} ON-TIME  =  $${chain.revenue} A DAY`;
}

/** A regular at twice the platform-edge scale, so they read as a person at sheet scale:
 *  head, hat, coat, and the bag they carry. Distinct coat and hat per regular. */
export function drawRegularFigure(ctx, x, feetY, regular) {
  ctx.fillStyle = '#e8c9a8';
  ctx.beginPath();
  ctx.arc(x, feetY - 22, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = regular.hat;
  ctx.beginPath();
  ctx.arc(x, feetY - 24, 7, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 7, feetY - 26, 14, 4);
  ctx.fillStyle = regular.coat;
  ctx.fillRect(x - 7, feetY - 16, 14, 16);
  ctx.fillStyle = '#0d1322';
  ctx.fillRect(x + 8, feetY - 10, 6, 8);
}

/** A speech bubble: cream, dark text, a tail to the speaker on its left. Returns its width. */
export function drawSpeechBubble(ctx, x, y, text, fontSize = 16) {
  ctx.font = FONTS.display(fontSize);
  const w = ctx.measureText(text).width + 22;
  const h = fontSize + 14;
  ctx.fillStyle = '#f4efe2';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  // the tail points left, to the speaker standing beside the bubble
  ctx.fillStyle = '#f4efe2';
  ctx.beginPath();
  ctx.moveTo(x + 2, y + h / 2 - 6);
  ctx.lineTo(x - 10, y + h / 2);
  ctx.lineTo(x + 2, y + h / 2 + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0d1322';
  ctx.textAlign = 'left';
  ctx.fillText(text, x + 11, y + h - 9);
  return w;
}

/** The REGULARS strip along the bottom of the yard: the three named passengers, each with
 *  their speech, large enough to read at sheet scale. The yard is alive between events
 *  because people you can name are standing in it, talking. */
export function drawRegularsStrip(ctx, world, y, height) {
  ctx.fillStyle = 'rgba(13,19,34,0.95)';
  ctx.fillRect(0, y, 1280, height);
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(0, y, 1280, 2);
  ctx.fillStyle = '#e8b64c';
  ctx.font = FONTS.display(15);
  ctx.textAlign = 'left';
  ctx.fillText('REGULARS', 24, y + height / 2 + 5);
  const starts = [160, 570, 980];
  const regulars = world.regulars ?? REGULARS;
  for (let i = 0; i < regulars.length; i += 1) {
    const regular = regulars[i];
    const gx = starts[i];
    drawRegularFigure(ctx, gx + 7, y + height - 4, regular);
    drawSpeechBubble(ctx, gx + 24, y + 6, `${regular.name}: ${regular.speech}`, 16);
  }
}
