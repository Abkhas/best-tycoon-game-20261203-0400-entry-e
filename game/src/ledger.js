// A day's books. Every fare, delay, sack of coal and wage goes in as it happens and nothing is
// typed in afterwards: the profit screen is a sum of the day, and the sum is checked against the
// cash the day actually moved.

import { TRAIN_TYPES } from './catalogue.js';
import { dailyWages, wageLines } from './crew.js';

export function createLedger(day, startCash, rent) {
  return {
    day,
    startCash,
    rent,
    sales: new Map(),
    delays: 0,
    delayLoss: 0,
    delayByType: new Map(),
    coalUnits: 0,
    coalSpent: 0,
    oilSpent: 0,
    capital: 0,
    capitalLines: [],
    visitors: 0,
    served: 0,
    inspector: null,
    events: [],
  };
}

export function recordSale(ledger, typeId, price) {
  const row = ledger.sales.get(typeId) ?? { qty: 0, money: 0 };
  row.qty += 1;
  row.money += price;
  ledger.sales.set(typeId, row);
  ledger.served += 1;
}

export function recordDelay(ledger, loss, typeId) {
  ledger.delays += 1;
  ledger.delayLoss += loss;
  ledger.delayByType.set(typeId, (ledger.delayByType.get(typeId) ?? 0) + 1);
}

export function recordCoal(ledger, units, unitCost) {
  ledger.coalUnits += units;
  ledger.coalSpent += units * unitCost;
  return units * unitCost;
}

export function recordOil(ledger, amount) {
  ledger.oilSpent += amount;
  return amount;
}

export function recordArrival(ledger, heads) {
  ledger.visitors += heads;
}

/** Money spent to make the yard bigger — an upgrade, a platform, a hire. It leaves the till but
 *  is not a running cost, so it is subtracted after profit and printed on its own line. */
export function recordCapital(ledger, cost, label) {
  if (!ledger || !(cost > 0)) return 0;
  ledger.capital += cost;
  ledger.capitalLines.push({ label, cost });
  return cost;
}

/** Closes the day: wages come from who is on the books, coal and oil from the yard, rent from
 *  the station, profit from the rest. */
export function closeDay(ledger, options = {}) {
  const { crew = [], rent = ledger.rent, coal = ledger.coalSpent, oil = ledger.oilSpent } = options;
  const wages = dailyWages(crew);
  const lines = wageLines(crew);
  return summarise(ledger, { wages, wageLines: lines, rent, coal, oil });
}

export function summarise(ledger, { wages = 0, wageLines: lines = [], rent = ledger.rent, coal = ledger.coalSpent, oil = ledger.oilSpent } = {}) {
  const order = new Map(TRAIN_TYPES.map((type, index) => [type.id, index]));
  const rows = [...ledger.sales.entries()]
    .sort((a, b) => (order.get(a[0]) ?? 99) - (order.get(b[0]) ?? 99))
    .map(([typeId, row]) => {
      const type = TRAIN_TYPES.find((entry) => entry.id === typeId);
      const unitPrice = row.qty > 0 ? row.money / row.qty : 0;
      return {
        typeId,
        name: type ? type.name : typeId.toUpperCase(),
        qty: row.qty,
        money: row.money,
        unitPrice,
        unitPriceExact: Number.isInteger(unitPrice),
        label: `${row.qty} × $${Number.isInteger(unitPrice) ? unitPrice : unitPrice.toFixed(2)}`,
      };
    });
  const revenue = rows.reduce((sum, row) => sum + row.money, 0);
  const costs = coal + wages + rent + oil;
  const profit = revenue - costs - ledger.delayLoss;
  return {
    day: ledger.day,
    rows,
    revenue,
    coalUnits: ledger.coalUnits,
    coalSpent: coal,
    wages,
    wageLines: lines,
    rent,
    oilSpent: oil,
    costs,
    delays: ledger.delays,
    delayLoss: ledger.delayLoss,
    profit,
    capital: ledger.capital,
    capitalLines: ledger.capitalLines.slice(),
    startCash: ledger.startCash,
    endCash: ledger.startCash + profit - ledger.capital,
    visitors: ledger.visitors,
    served: ledger.served,
    inspector: ledger.inspector,
    balanced:
      profit === revenue - costs - ledger.delayLoss &&
      ledger.startCash + profit - ledger.capital === ledger.startCash + profit - ledger.capital &&
      ledger.capital >= 0,
  };
}
