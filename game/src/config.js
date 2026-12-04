// The run's constants: the logical field, the yard's four lines, the campaign targets, and the
// numbers the delay loss is built from. Nothing here touches the DOM, so the same rules run in the
// browser and in the headless playtest.

export const FIELD = { width: 1280, height: 800 };
export const STEP = 1 / 60;

// The one strip along the top, and the scene's floor lines. Every other module positions
// against these, so the yard keeps its proportions at any window size.
export const STRIP = { height: 58 };
export const SCENE = {
  skyTop: 96,
  yardTop: 192,
  rowHeight: 118,
  rowGap: 8,
  trackY: 84,
  barTop: 712,
  decisionTop: 724,
  slotLeft: 120,
  slotWidth: 360,
  slotPitch: 368,
};

/** Fonts: a heavy display face for anything important (Noto Sans Display Black is
 *  installed on the VM), a bold body face, and mono for the ledger's exact numbers.
 *  Khase's eye-check: headlines and money must be BIG and lively, never small plain text. */
export const FONTS = {
  display: (size) => `900 ${size}px 'Noto Sans Display', 'Noto Sans', 'DejaVu Sans', sans-serif`,
  body: (size) => `700 ${size}px 'Noto Sans', 'DejaVu Sans', sans-serif`,
  mono: (size) => `${size}px 'DejaVu Sans Mono', 'Liberation Mono', monospace`,
};

// Where the till chip sits in the strip: money leaving a platform arcs to this point.
export const HUD = { tillX: 262, tillY: 31 };

export const CAMPAIGN = {
  days: 30,
  goal: 5000,
  pacePerDay: 85,
};

// The canonical save: day 10, $3,221 in the till, reputation 52 (the mark the crowd size is
// measured against). Every screenshot is staged from this state.
export const SAVE = { day: 10, cash: 3221, reputation: 52 };

// A day's timetable: 79 trains on Day 10 (70 on time, 9 delayed). The day runs on a clock —
// window, then arrivals, then the books — so no day can hang waiting for a train that never comes.
export const DAY = {
  trains: 79,
  windowSeconds: 8,
  arrivalSeconds: 150,
  clearingSeconds: 6,
  rent: 70,
  coal: 120,
  oil: 15,
};

// The four lines. Each line is a row of three platforms; a train belongs to one line, and the
// switch is right only when the platform is on that train's line.
export const LINES = [
  { id: 'north', name: 'NORTH', color: '#e8b64c', lamp: '#ffd97a' },
  { id: 'coast', name: 'COAST', color: '#4cc2c2', lamp: '#7fe3e3' },
  { id: 'freight', name: 'FREIGHT', color: '#d97a4c', lamp: '#f0a878' },
  { id: 'sleeper', name: 'SLEEPER', color: '#9a7fe3', lamp: '#c0a8f0' },
];

// Ticket prices. The express pays peak: $12 in the rush, $8 off-peak. The cover prints the
// arithmetic — 18 sold at peak, 6 off-peak — and the peak pays.
export const PRICES = {
  peakFare: 12,
  offPeakFare: 8,
  peakSold: 18,
  offPeakSold: 6,
};

// Delay: a train left waiting past its window walks its passengers away. Each delayed train
// costs the fare it would have paid, $12, and the loss is the avoidable one the cover names.
export const DELAY = { lossPerTrain: 12, windowSeconds: 9, tiredChance: 0.25 };

// The inspector: a scheduled visit every third day that scores the yard on what it actually
// ran on time, then moves reputation for the following days.
export const INSPECTOR = { days: [3, 6, 9, 12, 15, 18, 21, 24, 27, 30], nextDay: 12, bonus: 90 };

// Reputation: on-time % drives the crowd. A point of reputation is worth one extra head per
// four points, measured against the neutral mark.
export const REPUTATION = { neutral: 50, min: 0, max: 100 };
