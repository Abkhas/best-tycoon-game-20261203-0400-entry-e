// Day 10, the state every screenshot is taken from: twelve platforms under the lamps, four
// trains of each line, an express waiting on its switch, and the books that close at $221.
// The same numbers are printed on the cover and on the proof screen, so the two shots agree.

import { DAY, DELAY } from './config.js';
import { BUILDINGS } from './buildings.js';
import { closeDay, createLedger, recordArrival, recordCoal, recordDelay, recordOil, recordSale } from './ledger.js';
import { createWorld, PHASE } from './world.js';
import { chainFromBooks, REGULARS } from './regulars.js';

export const CANONICAL = {
  day: 10,
  start: 3000,
  cash: 3221,
  rows: [
    { name: 'EXPRESS', qty: 18, unit: 12, money: 216 },
    { name: 'LOCAL', qty: 32, unit: 5, money: 160 },
    { name: 'FREIGHT', qty: 8, unit: 20, money: 160 },
    { name: 'SLEEPER', qty: 12, unit: 9, money: 108 },
  ],
  served: 70,
  visitors: 79,
  walked: 9,
  delayPerTrain: 12,
  revenue: 644,
  coal: 120,
  wages: 110,
  rent: 70,
  oil: 15,
  costs: 315,
  delayLoss: 108,
  profit: 221,
  reputation: 52,
  onTime: 88.6,
  onTimeTrains: 70,
  totalTrains: 79,
};

// The yard's last ten days: the first two are red (laying track cost more than it earned), then
// the run turns and Day 10 is the best day yet. Days 1–9 net to exactly $0, so the ten bars add
// up to the Day 10 profit of $221 — the same profit the till shows.
export const WEEK = [
  { day: 1, profit: -40 },
  { day: 2, profit: -25 },
  { day: 3, profit: 15 },
  { day: 4, profit: 28 },
  { day: 5, profit: 12 },
  { day: 6, profit: 22 },
  { day: 7, profit: 18 },
  { day: 8, profit: 10 },
  { day: 9, profit: -40 },
  { day: 10, profit: 221 },
];

// Five yard upgrades that only change how the yard runs — they never move a fare, a wage, the
// coal or the rent, so the canonical books stay exact.
const UPGRADES = ['quick-switch', 'long-platform', 'second-engine', 'dining-car', 'signal-tower'];

const CREW = [
  { name: 'BIMO', role: 'driver', job: 'DRIVER', wage: 45, skill: 'punctuality', risk: 'a tired driver delays 1 in 4', mood: 'fresh', tired: false, trips: 0 },
  { name: 'RANI', role: 'conductor', job: 'CONDUCTOR', wage: 35, skill: 'ticket sales', risk: 'a tired conductor sells 1 in 4 short', mood: 'fresh', tired: false, trips: 0 },
  { name: 'SARI', role: 'engineer', job: 'ENGINEER', wage: 30, skill: 'maintenance', risk: 'a tired engineer risks a breakdown 1 in 4', mood: 'tired', tired: true, trips: 0 },
];

// Which train sits on each platform at the moment of the shot: eight built platforms, one
// train each, the line's own type, so the four silhouettes read across the yard. The third
// platform of every line is FOR LEASE — empty, priced, buyable — so the cover shows a
// building tycoon, not a dispatcher: 12 platforms, 8 built, 4 for lease. Platform 2 holds
// the waiting express, and platform 3 is the for-lease berth it needs.
const STAGED = [
  { platform: 0, type: 'express', state: 'departed', fare: 12 },
  { platform: 1, type: 'express', state: 'waiting', fare: 12, passengers: 15, id: 7 },
  { platform: 3, type: 'local', state: 'departed', fare: 5 },
  { platform: 4, type: 'local', state: 'departed', fare: 5 },
  { platform: 6, type: 'freight', state: 'departed', fare: 20 },
  { platform: 7, type: 'freight', state: 'departed', fare: 20 },
  { platform: 9, type: 'sleeper', state: 'departed', fare: 9 },
  { platform: 10, type: 'sleeper', state: 'departed', fare: 9 },
];

function stagePlatforms(world) {
  // served counts per platform, chosen so each line's two built platforms sum to the canonical
  // row: express 9+9=18, local 16+16=32, freight 4+4=8, sleeper 6+6=12. The four for-lease
  // platforms serve nobody — they are empty berths with a price, not trains.
  const servedByPlatform = [9, 9, 0, 16, 16, 0, 4, 4, 0, 6, 6, 0];
  for (const spec of STAGED) {
    const platform = world.platforms[spec.platform];
    platform.built = true;
    platform.tier = 1;
    platform.train = {
      id: spec.id ?? spec.platform + 1,
      type: spec.type,
      line: platform.line,
      fare: spec.fare,
      passengers: spec.passengers ?? (spec.type === 'express' ? 18 : spec.type === 'local' ? 32 : spec.type === 'freight' ? 8 : 12),
      state: spec.state,
      platform: spec.platform,
      waited: spec.state === 'waiting' ? 4.2 : 0,
    };
    platform.servedToday = servedByPlatform[spec.platform];
    platform.ringToday = platform.servedToday * spec.fare;
    platform.delayedToday = 0;
  }
  // the waiting express is the yard's live decision
  const waiting = world.platforms[1].train;
  world.waiting = waiting;
}

function stageLedger(world) {
  const ledger = createLedger(CANONICAL.day, CANONICAL.start, CANONICAL.rent);
  for (const row of CANONICAL.rows) {
    const typeId = row.name.toLowerCase();
    for (let i = 0; i < row.qty; i += 1) recordSale(ledger, typeId, row.unit);
  }
  for (let i = 0; i < CANONICAL.walked; i += 1) recordDelay(ledger, CANONICAL.delayPerTrain, 'express');
  recordCoal(ledger, CANONICAL.coal, 1);
  recordOil(ledger, CANONICAL.oil);
  for (let i = 0; i < CANONICAL.visitors; i += 1) recordArrival(ledger, 1);
  ledger.visitors = CANONICAL.visitors;
  world.ledger = ledger;
  world.books = closeDay(ledger, { crew: world.crew, rent: CANONICAL.rent });
  return world.books;
}

/** Coins in flight and +$ pops over the four lines, staged mid-arc the way a departure leaves
 *  them in live play. The cover is a frozen frame, so each one is staged part-way along its arc. */
function stageCoins(world) {
  const floats = [];
  const coins = [];
  const fares = [
    { platform: 0, fare: 12 },
    { platform: 3, fare: 5 },
    { platform: 6, fare: 20 },
    { platform: 9, fare: 9 },
  ];
  for (const spec of fares) {
    const platform = world.platforms[spec.platform];
    // the till sits left of the staff label: the float is ~48px wide and the name ~30px,
    // so the till at +180 leaves only a 2px gap and the float's outline closes it — +160
    // gives a clean 22px gap and keeps the pop over the platform edge, not the train
    const tillX = platform.x + 160;
    floats.push({ x: tillX, y: platform.y + 10, text: `+$${spec.fare}`, tone: 'green', ttl: 1.1, t: 0.35 });
    coins.push({ x: tillX, y: platform.y + 32, t: 0.12, spin: 0.5 + spec.platform * 1.1 });
    coins.push({ x: tillX, y: platform.y + 32, t: 0.32, spin: 2.1 + spec.platform * 1.4 });
  }
  world.floats = floats;
  world.coins = coins;
}

export function canonicalWorld() {
  const world = createWorld(20261204);
  world.frozen = true;
  world.screen = 'market';
  world.phase = PHASE.arrivals;
  world.timer = 41.6;
  world.day = CANONICAL.day;
  world.cash = CANONICAL.cash;
  world.reputation = CANONICAL.reputation;
  world.upgrades = UPGRADES.slice();
  world.crew = CREW.map((member) => ({ ...member }));
  stagePlatforms(world);
  stageLedger(world);
  // the chain and the regulars ride on the canonical books, so every screen that prints
  // them prints the same numbers the ledger closes at
  world.chain = chainFromBooks(world.books);
  world.regulars = REGULARS.map((regular) => ({ ...regular }));
  world.today = {
    arrived: CANONICAL.visitors,
    served: CANONICAL.served,
    walked: CANONICAL.walked,
    ring: CANONICAL.revenue,
    walkedLoss: CANONICAL.delayLoss,
  };
  world.arrived = CANONICAL.visitors;
  world.departed = CANONICAL.served;
  world.delayed = CANONICAL.walked;
  stageCoins(world);
  world.week = WEEK;
  // the priced choice: the waiting express needs platform 3, and platform 3 is for lease.
  // Buy it for $140 or lose $180 when the express walks — a choice with a price, not a banner.
  world.toast = { text: 'EXPRESS 7 WAITING — 15 ABOARD', ttl: 2.2, tone: 'red', sub: 'BUY PLATFORM 3 FOR $140 — OR LOSE −$180 IF IT WALKS' };
  world.visiting = false;
  return world;
}

/** Re-adds the day from its records and checks every printed line, for the headless run. */
export function checkCanonical(world = canonicalWorld()) {
  const books = world.books;
  const problems = [];
  if (books.revenue !== CANONICAL.revenue) problems.push(`revenue ${books.revenue} ≠ ${CANONICAL.revenue}`);
  if (books.coalSpent !== CANONICAL.coal) problems.push(`coal ${books.coalSpent} ≠ ${CANONICAL.coal}`);
  if (books.wages !== CANONICAL.wages) problems.push(`wages ${books.wages} ≠ ${CANONICAL.wages}`);
  if (books.rent !== CANONICAL.rent) problems.push(`rent ${books.rent} ≠ ${CANONICAL.rent}`);
  if (books.oilSpent !== CANONICAL.oil) problems.push(`oil ${books.oilSpent} ≠ ${CANONICAL.oil}`);
  if (books.costs !== CANONICAL.costs) problems.push(`costs ${books.costs} ≠ ${CANONICAL.costs}`);
  if (books.delayLoss !== CANONICAL.delayLoss) problems.push(`delay loss ${books.delayLoss} ≠ ${CANONICAL.delayLoss}`);
  if (books.profit !== CANONICAL.profit) problems.push(`profit ${books.profit} ≠ ${CANONICAL.profit}`);
  if (books.endCash !== CANONICAL.cash) problems.push(`end cash ${books.endCash} ≠ ${CANONICAL.cash}`);
  if (books.served !== CANONICAL.served) problems.push(`served ${books.served} ≠ ${CANONICAL.served}`);
  if (books.visitors !== CANONICAL.visitors) problems.push(`visitors ${books.visitors} ≠ ${CANONICAL.visitors}`);
  if (books.served + books.delays !== books.visitors) problems.push(`served + delayed ${books.served + books.delays} ≠ ${books.visitors}`);
  if (world.cash !== books.endCash) problems.push(`till ${world.cash} ≠ books ${books.endCash}`);
  if (world.today.arrived !== books.visitors) problems.push(`day arrivals ${world.today.arrived} ≠ books ${books.visitors}`);
  if (world.today.served + world.today.walked !== world.today.arrived) problems.push('day arrivals do not split into served + walked');
  if (world.today.walked !== books.delays) problems.push(`day walk-aways ${world.today.walked} ≠ books ${books.delays}`);
  if (world.platforms.length !== 12) problems.push(`platforms ${world.platforms.length} ≠ 12`);
  const built = world.platforms.filter((p) => p.train);
  if (built.length !== 8) problems.push(`built platforms ${built.length} ≠ 8`);
  const forLease = world.platforms.filter((p) => !p.train);
  if (forLease.length !== 4) problems.push(`for-lease platforms ${forLease.length} ≠ 4`);
  for (const platform of forLease) {
    if (platform.built) problems.push(`platform ${platform.index + 1} is for lease but marked built`);
    if (!platform.cost || platform.cost <= 0) problems.push(`platform ${platform.index + 1} is for lease with no price`);
  }
  // the four for-lease berths are the third platform of each line: 3, 6, 9, 12
  const leaseIds = forLease.map((p) => p.index + 1).sort((a, b) => a - b).join(',');
  if (leaseIds !== '3,6,9,12') problems.push(`for-lease platforms ${leaseIds} ≠ 3,6,9,12`);
  // the priced choice on the cover names the buy price and the loss it avoids
  if (!world.toast.sub.includes('BUY PLATFORM 3 FOR $140')) problems.push(`toast names no buy price: ${world.toast.sub}`);
  if (!world.toast.sub.includes('−$180')) problems.push(`toast names no loss: ${world.toast.sub}`);
  // the buildings: at least three types with costs, and the crane standing since Day 9
  if (BUILDINGS.length < 3) problems.push(`buildings ${BUILDINGS.length} < 3`);
  for (const building of BUILDINGS) {
    if (!building.cost || building.cost <= 0) problems.push(`building ${building.name} has no cost`);
  }
  const crane = BUILDINGS.find((b) => b.id === 'freight-crane');
  if (!crane || crane.builtDay !== 9) problems.push('the freight crane is not marked built on Day 9');
  const servedByLine = world.platforms.reduce((sum, p) => sum + p.servedToday, 0);
  if (servedByLine !== CANONICAL.served) problems.push(`platform served ${servedByLine} ≠ ${CANONICAL.served}`);
  const ringByLine = world.platforms.reduce((sum, p) => sum + p.ringToday, 0);
  if (ringByLine !== CANONICAL.revenue) problems.push(`platform ring ${ringByLine} ≠ ${CANONICAL.revenue}`);
  if (world.floats.length !== 4 || world.coins.length !== 8) problems.push(`coin feedback ${world.floats.length} floats + ${world.coins.length} coins, expected 4 + 8`);
  if (WEEK.reduce((sum, d) => sum + d.profit, 0) !== CANONICAL.profit) problems.push(`week ${WEEK.reduce((sum, d) => sum + d.profit, 0)} ≠ day profit ${CANONICAL.profit}`);
  if (WEEK[WEEK.length - 1].profit !== CANONICAL.profit) problems.push(`week last day ${WEEK[WEEK.length - 1].profit} ≠ day profit ${CANONICAL.profit}`);
  const onTime = Math.round((CANONICAL.onTimeTrains / CANONICAL.totalTrains) * 1000) / 10;
  if (onTime !== CANONICAL.onTime) problems.push(`on-time ${onTime} ≠ ${CANONICAL.onTime}`);
  // the chain, from the books: coal buys steam, steam keeps the trains on time, on-time
  // trains pay the average fare, and the fares are the day's revenue — every link derived,
  // none typed in
  const chain = world.chain ?? chainFromBooks(books);
  if (chain.coal !== CANONICAL.coal) problems.push(`chain coal $${chain.coal} ≠ $${CANONICAL.coal}`);
  if (Math.abs(chain.steam - CANONICAL.coal / 100) > 0.001) problems.push(`chain steam ${chain.steam} ≠ ${CANONICAL.coal / 100}`);
  if (Math.abs(chain.onTime - CANONICAL.onTimeTrains / CANONICAL.totalTrains) > 0.001) problems.push(`chain on-time ${chain.onTime} ≠ ${CANONICAL.onTimeTrains / CANONICAL.totalTrains}`);
  if (Math.abs(chain.avgFare - CANONICAL.revenue / CANONICAL.onTimeTrains) > 0.001) problems.push(`chain avg fare $${chain.avgFare} ≠ $${CANONICAL.revenue / CANONICAL.onTimeTrains}`);
  if (chain.revenue !== CANONICAL.revenue) problems.push(`chain revenue $${chain.revenue} ≠ $${CANONICAL.revenue}`);
  if (chain.served * chain.avgFare !== chain.revenue) problems.push(`chain ${chain.served} × $${chain.avgFare} ≠ $${chain.revenue}`);
  // the regulars: three named passengers, each with something to say, on the world
  const regulars = world.regulars ?? [];
  if (regulars.length !== 3) problems.push(`regulars ${regulars.length} ≠ 3`);
  for (const regular of regulars) {
    if (!regular.name || !regular.speech) problems.push(`regular ${regular.name ?? '?'} has no name or speech`);
  }
  return { ok: problems.length === 0, problems, books };
}
