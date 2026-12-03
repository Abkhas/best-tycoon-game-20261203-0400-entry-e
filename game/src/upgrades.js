// The five upgrades. Each has a cost and one job; they change how the yard runs, never the
// canonical day's prices, wages or rent, so the books stay exact.

export const UPGRADES = [
  { id: 'quick-switch', name: 'QUICK SWITCHES', cost: 180, blurb: 'Switches throw in half the time — no more waiting on the lever.' },
  { id: 'long-platform', name: 'LONG PLATFORMS', cost: 240, blurb: 'Two more cars per platform — the express loads in one stop.' },
  { id: 'second-engine', name: 'SECOND ENGINE', cost: 320, blurb: 'Another engine on the roster — one more train an hour.' },
  { id: 'dining-car', name: 'DINING CAR', cost: 260, blurb: '+$2 a ticket on every sleeper and express — quiet money.' },
  { id: 'signal-tower', name: 'SIGNAL TOWER', cost: 200, blurb: 'No more wrong switches — the tower checks the line before you throw.' },
];

export function upgradeById(id) {
  return UPGRADES.find((entry) => entry.id === id) ?? null;
}

/** The bonus a set of owned upgrades gives to one lever, as a plain number. */
export function upgradeBonus(owned, key) {
  const has = (id) => owned.includes(id);
  switch (key) {
    case 'switchSpeed':
      return has('quick-switch') ? 2 : 1;
    case 'platformCars':
      return has('long-platform') ? 2 : 0;
    case 'trainsPerHour':
      return has('second-engine') ? 1 : 0;
    case 'fareAdd':
      return has('dining-car') ? 2 : 0;
    case 'wrongSwitch':
      return has('signal-tower') ? 0 : 1;
    default:
      return 0;
  }
}
