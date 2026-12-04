// The yard itself: the day's clock, the timetable, the till, the inspector's visit and the
// books. Everything the player changes and everything the screen draws reads this one object,
// and it runs headless so the same rules can be played out without a browser.

import { DAY, DELAY, INSPECTOR, REPUTATION, SAVE } from './config.js';
import { typeById } from './catalogue.js';
import { closeDay, createLedger, recordArrival, recordCoal, recordDelay, recordOil, recordSale } from './ledger.js';
import { createCrew, dailyWages } from './crew.js';
import { createPlatforms } from './platforms.js';
import { inspectorScore, nextInspectionDay, reputationAfter } from './inspector.js';
import { upgradeBonus } from './upgrades.js';
import { clamp, seeded } from './draw.js';

export const PHASE = {
  idle: 'idle',
  window: 'window',
  arrivals: 'arrivals',
  clearing: 'clearing',
  ledger: 'ledger',
};

export function createWorld(seed = 20261203) {
  const world = {
    seed,
    rand: seeded(seed),
    screen: 'title',
    phase: PHASE.idle,
    clock: 0,
    day: SAVE.day,
    cash: SAVE.cash,
    reputation: SAVE.reputation,
    platforms: createPlatforms(),
    crew: createCrew(),
    upgrades: [],
    trains: [],
    queue: [],
    waiting: null,
    coins: [],
    floats: [],
    ledger: null,
    books: null,
    timer: 0,
    arrived: 0,
    departed: 0,
    delayed: 0,
    today: { arrived: 0, served: 0, walked: 0, ring: 0, walkedLoss: 0 },
    inspector: null,
    visiting: false,
    toast: { text: '', ttl: 0, tone: 'ink', sub: '' },
    shake: 0,
    frozen: false,
    week: [],
  };
  startDay(world, SAVE.day);
  return world;
}

export function say(world, text, tone = 'ink', sub = '') {
  world.toast = { text, tone, sub, ttl: 2.8 };
}

/** How many trains a day brings: the yard grows with the day and with reputation. */
export function trainsToday(world) {
  const base = 40 + world.day * 3;
  const rep = Math.round((world.reputation - REPUTATION.neutral) / 2);
  return clamp(base + rep, 20, 120);
}

/** The day's timetable, deterministic from the seed and the day: type, line, fare, load, arrival. */
export function buildSchedule(world) {
  const rand = seeded(world.seed + world.day * 7919);
  const count = trainsToday(world);
  const weights = [
    ['express', 0.26],
    ['local', 0.46],
    ['freight', 0.11],
    ['sleeper', 0.17],
  ];
  const trains = [];
  for (let i = 0; i < count; i += 1) {
    let pick = rand();
    let typeId = 'local';
    for (const [id, weight] of weights) {
      if (pick < weight) {
        typeId = id;
        break;
      }
      pick -= weight;
    }
    const type = typeById(typeId);
    const fare = type.fare + (typeId === 'express' || typeId === 'sleeper' ? upgradeBonus(world.upgrades, 'fareAdd') : 0);
    trains.push({
      id: i + 1,
      type: typeId,
      line: type.line,
      fare,
      passengers: typeId === 'express' ? 12 + Math.floor(rand() * 8) : typeId === 'local' ? 24 + Math.floor(rand() * 16) : typeId === 'freight' ? 6 + Math.floor(rand() * 4) : 9 + Math.floor(rand() * 6),
      arrivesAt: (i / count) * DAY.arrivalSeconds + rand() * 1.5,
      deadline: 0,
      state: 'scheduled',
      platform: -1,
      waited: 0,
    });
  }
  for (const train of trains) train.deadline = train.arrivesAt + DELAY.windowSeconds;
  return trains;
}

export function startDay(world, day) {
  world.day = day;
  world.phase = PHASE.window;
  world.timer = DAY.windowSeconds;
  world.clock = 0;
  world.trains = buildSchedule(world);
  world.queue = [];
  world.waiting = null;
  world.coins.length = 0;
  world.floats.length = 0;
  world.arrived = 0;
  world.departed = 0;
  world.delayed = 0;
  world.today = { arrived: 0, served: 0, walked: 0, ring: 0, walkedLoss: 0 };
  world.inspector = null;
  world.visiting = false;
  world.books = null;
  world.ledger = createLedger(day, world.cash, DAY.rent);
  world.cash -= DAY.rent;
  recordCoal(world.ledger, DAY.coal, 1);
  world.cash -= DAY.coal;
  recordOil(world.ledger, DAY.oil);
  world.cash -= DAY.oil;
  say(world, `DAY ${day} — RENT $${DAY.rent} · COAL $${DAY.coal} · OIL $${DAY.oil}`, 'ink', `${world.trains.length} trains on the timetable`);
}

export function beginArrivals(world) {
  if (world.phase !== PHASE.window) return;
  world.phase = PHASE.arrivals;
  world.timer = DAY.arrivalSeconds;
}

function arriveTrain(world, train) {
  train.state = 'waiting';
  train.waited = 0;
  world.arrived += 1;
  world.today.arrived += 1;
  recordArrival(world.ledger, 1);
  // the entrance holds six trains; a seventh cannot get in and is delayed on the spot — yard
  // congestion is a real way to lose money, and it keeps the queue bounded so no day can hang
  if (world.queue.length >= 6) {
    delayTrain(world, train, 'yard full');
    return;
  }
  world.queue.push(train);
  world.waiting = world.queue[0];
  say(world, `${typeById(train.type).name} ${train.id} IN — ${train.passengers} ABOARD`, 'green', `switch it to a ${train.line.toUpperCase()} platform before it waits too long`);
}

/** The front of the queue, after a train leaves it. */
function refreshWaiting(world) {
  world.waiting = world.queue.length > 0 ? world.queue[0] : null;
}

/** Removes a train from the waiting queue, wherever it sits. */
function dequeue(world, train) {
  const at = world.queue.indexOf(train);
  if (at >= 0) world.queue.splice(at, 1);
  refreshWaiting(world);
}

/** The switch: route the waiting train at the front of the queue to a platform. Right line and
 *  on time, it departs and pays; a wrong line, or a platform already holding a train, and it is
 *  delayed. */
export function switchTrain(world, platformIndex) {
  const train = world.queue[0];
  if (!train || train.state !== 'waiting') return { ok: false, reason: 'no train waiting' };
  const platform = world.platforms[platformIndex];
  if (!platform) return { ok: false, reason: 'no such platform' };
  if (platform.train) return { ok: false, reason: 'platform occupied' };
  train.platform = platformIndex;
  dequeue(world, train);
  if (platform.line !== train.line) {
    delayTrain(world, train, 'wrong line');
    return { ok: false, reason: 'wrong line' };
  }
  departTrain(world, train, platform);
  return { ok: true, reason: 'departed' };
}

export function departTrain(world, train, platform) {
  train.state = 'departed';
  platform.train = train;
  platform.clearAt = world.clock + 5;
  platform.servedToday += 1;
  platform.ringToday += train.fare;
  world.cash += train.fare;
  world.today.served += 1;
  world.today.ring += train.fare;
  world.departed += 1;
  if (world.ledger) recordSale(world.ledger, train.type, train.fare);
  // the till sits left of the staff label, as in the staged canonical day: the float is
  // ~48px wide and the name ~30px, so +180 leaves only a 2px gap — +160 is clean
  const centre = { x: platform.x + 160, y: platform.y + 84 };
  world.coins.push({ x: centre.x, y: centre.y - 52, t: 0, spin: world.rand() * 6.28 });
  world.floats.push({ x: centre.x, y: centre.y - 74, text: `+$${train.fare}`, tone: 'green', ttl: 1.1, t: 0 });
}

export function delayTrain(world, train, reason) {
  train.state = 'delayed';
  dequeue(world, train);
  world.cash -= DELAY.lossPerTrain;
  world.today.walked += 1;
  world.today.walkedLoss += DELAY.lossPerTrain;
  world.delayed += 1;
  if (world.ledger) recordDelay(world.ledger, DELAY.lossPerTrain, train.type);
  const platform = train.platform >= 0 ? world.platforms[train.platform] : null;
  if (platform) platform.delayedToday += 1;
  world.floats.push({ x: 640, y: 300, text: `−$${DELAY.lossPerTrain}`, tone: 'red', ttl: 1.5, t: 0 });
  say(world, `${typeById(train.type).name} ${train.id} DELAYED — −$${DELAY.lossPerTrain}`, 'red', reason === 'wrong line' ? 'switched to the wrong line' : reason === 'yard full' ? 'the entrance was full' : 'left waiting past its window');
}

/** Every train still waiting past its window is delayed, wherever it sits in the queue. */
function resolveOverdue(world) {
  for (const train of world.queue.slice()) {
    if (train.waited >= DELAY.windowSeconds) delayTrain(world, train, 'left waiting');
  }
}

export function endArrivals(world) {
  world.phase = PHASE.clearing;
  world.timer = DAY.clearingSeconds;
  for (const train of world.queue.slice()) delayTrain(world, train, 'day ended');
}

/** The inspector's visit, on inspection days: score the day and move reputation. */
export function reviewYard(world) {
  const heads = Math.max(1, world.today.arrived);
  const onTimeRate = world.today.served / heads;
  const delayRate = world.today.walked / heads;
  const scored = inspectorScore({ onTimeRate, delayRate, bonus: upgradeBonus(world.upgrades, 'fareAdd') });
  const moved = reputationAfter(world.reputation, scored.score);
  world.reputation = moved.after;
  world.inspector = { score: scored.score, stars: scored.stars, line: scored.line, move: moved.move, after: moved.after, day: world.day };
  if (world.ledger) world.ledger.inspector = world.inspector;
  say(world, `INSPECTOR SCORES ${scored.score}`, scored.score >= 50 ? 'green' : 'red', `reputation ${moved.move >= 0 ? '+' : '−'}${Math.abs(moved.move)} → ${moved.after}`);
}

export function closeBooks(world) {
  world.phase = PHASE.ledger;
  world.screen = 'ledger';
  if (INSPECTOR.days.includes(world.day)) reviewYard(world);
  world.books = closeDay(world.ledger, { crew: world.crew, rent: DAY.rent });
  world.books.reconciled = Math.abs(world.cash - world.books.wages - world.books.endCash) < 0.001;
  world.cash = world.books.endCash;
  world.books.licence = world.day >= 30 ? world.cash >= 5000 : null;
}

export function nextDay(world) {
  startDay(world, world.day + 1);
  world.screen = 'market';
}

/** The score the yard is heading for right now — the number the inspector card prints. */
export function projection(world) {
  const heads = Math.max(1, world.today.arrived);
  const onTimeRate = world.today.served / heads;
  const delayRate = world.today.walked / heads;
  const scored = inspectorScore({ onTimeRate, delayRate });
  return { ...scored, onTimeRate, delayRate, arrived: heads };
}

export function stepWorld(world, dt) {
  world.clock += dt;
  if (world.toast.ttl > 0) world.toast.ttl -= dt;
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 3);
  for (const coin of world.coins) coin.t += dt;
  if (world.coins.length > 0) world.coins = world.coins.filter((coin) => coin.t < 0.8);
  for (const float of world.floats) float.t += dt;
  if (world.floats.length > 0) world.floats = world.floats.filter((float) => float.t < float.ttl);

  // a departed train pulls out five seconds after it leaves, freeing its platform for the next
  // arrival — without this the twelve platforms fill and every later train is delayed
  for (const platform of world.platforms) {
    if (platform.train && platform.train.state === 'departed' && platform.clearAt !== undefined && world.clock >= platform.clearAt) {
      platform.train = null;
      platform.clearAt = undefined;
    }
  }

  if (world.phase === PHASE.window) {
    world.timer -= dt;
    if (world.timer <= 0) beginArrivals(world);
  } else if (world.phase === PHASE.arrivals) {
    world.timer -= dt;
    for (const train of world.trains) {
      if (train.state === 'scheduled' && world.clock >= train.arrivesAt + DAY.windowSeconds) {
        arriveTrain(world, train);
        break;
      }
    }
    // every train in the queue is waiting, front or back: the clock runs on all of them, and
    // any of them past its window is delayed where it stands
    for (const train of world.queue) train.waited += dt;
    resolveOverdue(world);
    if (world.timer <= 0) endArrivals(world);
  } else if (world.phase === PHASE.clearing) {
    world.timer -= dt;
    if (world.timer <= 0) closeBooks(world);
  }
}

/** The next inspection day after today — the date the inspector card prints. */
export function nextInspection(world) {
  return nextInspectionDay(world.day, INSPECTOR.days);
}

export { dailyWages, INSPECTOR, REPUTATION };
