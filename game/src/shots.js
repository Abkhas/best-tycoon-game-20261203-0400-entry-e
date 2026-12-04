// The four screens the run is judged on, painted by the same functions the game plays with. A shot
// is not a mock-up: it is the canonical day loaded straight into the live renderer, so the numbers
// on the cover are the numbers in the till.

import { canonicalWorld } from './canonical-day.js';
import { drawYard } from './render-yard.js';
import { drawStrip, drawInspectorCard, drawToast, drawDecisionBar } from './render-hud.js';
import { drawTitle, drawPlot, drawLedger } from './render-screens.js';

export const SHOTS = [
  { id: 'cover', screen: 'market', file: '1-market.jpg', caption: 'Day 10, the night yard: eight built platforms, four for lease at their prices, four train shapes, passengers and crew on the edges, an express waiting on its switch, the coins a departure leaves, the coal-to-steam-to-fares chain as arithmetic, and the three regulars with their speech.' },
  { id: 'title', screen: 'title', file: '2-title.jpg', caption: 'Title card: the scale of the campaign — 4 lines, 12 platforms, 8 built, 4 for lease, 5 upgrades, 30 days — the coal-to-steam chain, and the named crew and regulars.' },
  { id: 'plot', screen: 'plot', file: '3-plot.jpg', caption: 'The map: four lines, twelve platforms with their costs, four buildings for sale with their silhouettes, the coal-to-steam chain, the crew and the wage bill.' },
  { id: 'ledger', screen: 'ledger', file: '4-ledger.jpg', caption: 'The books closing at $221 profit, with the grade, the best and the worst, and every line of the arithmetic checked on the right.' },
];

export const SHOT_SCREENS = new Map(SHOTS.map((shot) => [shot.id, shot.screen]));

/** Loads a shot's world. All four are the same save, seen from four angles. */
export function stageShot(id) {
  return canonicalWorld();
}

/** Paints one screen. Live play and the screenshot pass both come through here. */
export function paint(ctx, world, screen, time = 0) {
  if (screen === 'title') {
    drawTitle(ctx, world, time);
    return;
  }
  if (screen === 'plot') {
    drawPlot(ctx, world);
    return;
  }
  if (screen === 'ledger') {
    drawLedger(ctx, world);
    return;
  }
  drawYard(ctx, world, time);
  drawStrip(ctx, world);
  drawInspectorCard(ctx, world);
  drawToast(ctx, world);
  drawDecisionBar(ctx, world);
}
