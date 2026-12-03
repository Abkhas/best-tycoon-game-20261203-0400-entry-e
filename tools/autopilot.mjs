// Headless autopilot: plays eight days the way a decent player would — switch each waiting
// train to a free platform on its line, fast most of the time, late one time in nine — and
// proves every day closes, every book balances, and no day hangs. Run with
// `node tools/autopilot.mjs`.

import { createWorld, nextDay, PHASE, stepWorld, switchTrain } from '../game/src/world.js';
import { STEP } from '../game/src/config.js';
import { seeded } from '../game/src/draw.js';

const DAYS = 8;
const world = createWorld(20261204);
const rand = seeded(777001);
let worstCash = Infinity;
let totalProfit = 0;

for (let day = 1; day <= DAYS; day += 1) {
  let steps = 0;
  const maxSteps = 60 * 240;
  let reaction = 0;
  let waitingId = -1;
  while (world.phase !== PHASE.ledger && steps < maxSteps) {
    stepWorld(world, STEP);
    steps += 1;
    if (world.waiting && world.waiting.id !== waitingId) {
      waitingId = world.waiting.id;
      reaction = rand() < 0.11 ? 10 + rand() * 2 : 1 + rand() * 2;
    }
    if (world.waiting && world.waiting.waited >= reaction) {
      const train = world.waiting;
      const free = world.platforms.find((p) => p.line === train.line && !p.train);
      if (free) switchTrain(world, free.index);
      waitingId = -1;
    }
  }
  if (world.phase !== PHASE.ledger) {
    console.log(`day ${world.day}: HUNG after ${steps} steps (phase ${world.phase})`);
    process.exit(1);
  }
  const books = world.books;
  const onTime = books.visitors > 0 ? ((books.served / books.visitors) * 100).toFixed(1) : '—';
  console.log(
    `day ${books.day}: ${books.served}/${books.visitors} on time ${onTime}% · revenue $${books.revenue} · costs $${books.costs} · delay $${books.delayLoss} · profit $${books.profit} · cash $${books.endCash} · balanced ${books.balanced} · reconciled ${books.reconciled}`,
  );
  if (!books.balanced || !books.reconciled) {
    console.log('books do not balance — stopping');
    process.exit(1);
  }
  worstCash = Math.min(worstCash, books.endCash);
  totalProfit += books.profit;
  if (day < DAYS) nextDay(world);
}

console.log(`\n${DAYS} days played, every book balanced, worst cash $${worstCash}, total profit $${totalProfit}`);
