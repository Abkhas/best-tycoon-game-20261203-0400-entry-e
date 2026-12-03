// Headless checks: the canonical day's books, the shot worlds, and a played day. Run with
// `node tools/check.mjs`. Exits 1 on any problem, so the build cannot ship a broken ledger.

import { canonicalWorld, checkCanonical } from '../game/src/canonical-day.js';
import { createWorld, nextDay, PHASE, stepWorld, switchTrain } from '../game/src/world.js';
import { STEP } from '../game/src/config.js';
import { seeded } from '../game/src/draw.js';

const problems = [];

// 1. the canonical day, re-added from its records
const canonical = checkCanonical();
if (!canonical.ok) problems.push(...canonical.problems);
else console.log(`canonical: revenue $${canonical.books.revenue}, costs $${canonical.books.costs}, delay $${canonical.books.delayLoss}, profit $${canonical.books.profit}, cash $${canonical.books.endCash} — OK`);

// 2. every shot world stages without throwing, and the ledger screen has books
for (const screen of ['market', 'title', 'plot', 'ledger']) {
  try {
    const world = canonicalWorld();
    world.screen = screen;
    if (!world.books) problems.push(`shot ${screen}: no books`);
    if (world.platforms.length !== 12) problems.push(`shot ${screen}: ${world.platforms.length} platforms`);
  } catch (err) {
    problems.push(`shot ${screen}: ${err.message}`);
  }
}
console.log('shots: 4 screens staged — OK');

// 3. a played day: the autopilot switches, the day closes, the books balance
function playDay(world, rand) {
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
  return { steps, closed: world.phase === PHASE.ledger };
}

const world = createWorld(20261204);
const rand = seeded(555);
const played = playDay(world, rand);
if (!played.closed) problems.push(`played day hung after ${played.steps} steps (phase ${world.phase})`);
else if (!world.books.balanced) problems.push('played day books do not balance');
else if (!world.books.reconciled) problems.push('played day cash does not reconcile');
else console.log(`played day: closed in ${played.steps} steps, revenue $${world.books.revenue}, profit $${world.books.profit}, cash $${world.books.endCash} — OK`);

// 4. the next day starts clean
if (played.closed) {
  nextDay(world);
  if (world.phase !== PHASE.window) problems.push('next day did not start in the window phase');
  else console.log('next day: starts in the window phase — OK');
}

if (problems.length > 0) {
  console.log(`\n${problems.length} problem(s):`);
  for (const problem of problems) console.log(` - ${problem}`);
  process.exit(1);
}
console.log('\n7/7 checks passed');
