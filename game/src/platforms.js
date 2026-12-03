// The twelve platforms: four lines, three platforms each. A platform is a stretch of track with
// a number, a line, a price to build on, and a train (or an empty berth). The cover counts them —
// twelve, one per slot — and the map screen shows which are built and what they cost.

import { LINES, SCENE } from './config.js';
import { typeByLine } from './catalogue.js';

export const PLATFORM_COST = [140, 90, 120, 180];

/** The twelve platforms, in line order: NORTH 1–3, COAST 1–3, FREIGHT 1–3, SLEEPER 1–3. */
export function createPlatforms() {
  const platforms = [];
  for (let line = 0; line < LINES.length; line += 1) {
    for (let slot = 0; slot < 3; slot += 1) {
      const index = line * 3 + slot;
      platforms.push({
        index,
        line: LINES[line].id,
        lineName: LINES[line].name,
        slot: slot + 1,
        name: `PLATFORM ${index + 1}`,
        cost: PLATFORM_COST[line],
        built: false,
        tier: 0,
        train: null,
        servedToday: 0,
        ringToday: 0,
        delayedToday: 0,
        x: SCENE.slotLeft + slot * SCENE.slotPitch,
        y: SCENE.yardTop + line * SCENE.rowHeight,
      });
    }
  }
  return platforms;
}

export function platformX(index) {
  return SCENE.slotLeft + (index % 3) * SCENE.slotPitch;
}

export function platformY(line) {
  return SCENE.yardTop + line * SCENE.rowHeight;
}

export function platformCentre(index) {
  return { x: platformX(index) + SCENE.slotWidth / 2, y: platformY(Math.floor(index / 3)) + SCENE.trackY };
}

export function platformByLine(platforms, line) {
  return platforms.filter((platform) => platform.line === line);
}

/** The train type a line runs: the platform's home train, and the only one a right switch serves. */
export function homeType(line) {
  return typeByLine(line);
}
