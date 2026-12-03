// The inspector: a scheduled visit every third day that scores the yard on what it actually ran
// on time, then moves reputation for the following days. The cover prints the dilemma with the
// score, the arithmetic and the consequences — the same shape as a critic, on rails.

import { clamp } from './draw.js';

/**
 * Scores a day (or a train) on the numbers the inspector can see: how much ran on time, how
 * much walked away, and whether the yard is gouging on price.
 */
export function inspectorScore({ onTimeRate, delayRate, priceGap = 0, bonus = 0 }) {
  const base = 40 + Math.round(onTimeRate * 50) - Math.round(delayRate * 30) - Math.round(priceGap * 2) + bonus;
  const score = clamp(base, 0, 100);
  const stars = score >= 85 ? 5 : score >= 70 ? 4.5 : score >= 55 ? 4 : score >= 40 ? 3.5 : score >= 25 ? 3 : 2.5;
  const line =
    score >= 70
      ? 'A yard that runs on time'
      : score >= 50
        ? 'A yard that mostly runs'
        : 'A yard that keeps its passengers waiting';
  return { score, stars, line };
}

/** Reputation after the inspector's visit: a good score lifts it, a bad one drops it. */
export function reputationAfter(reputation, score) {
  const move = score >= 70 ? 4 : score >= 55 ? 2 : score >= 40 ? 0 : score >= 25 ? -3 : -6;
  const after = clamp(reputation + move, 0, 100);
  return { move, after };
}

/** The next inspection day after the given day. */
export function nextInspectionDay(day, days = [3, 6, 9, 12, 15, 18, 21, 24, 27, 30]) {
  return days.find((d) => d > day) ?? null;
}
