// The four trains. Each has a fare, a line, and a silhouette that is its own shape — the
// express is a wedge-nosed locomotive, the local a short carriage, the freight a box wagon with
// a tanker behind it, the sleeper a long car with lit windows. Never identical boxes differing
// only in colour.

export const TRAIN_TYPES = [
  {
    id: 'express',
    name: 'EXPRESS',
    short: 'EXP',
    fare: 12,
    offPeakFare: 8,
    line: 'north',
    cars: 3,
    silhouette: 'loco',
    passengers: 18,
    blurb: 'The fast one — peak fare, full load, on time or it walks.',
  },
  {
    id: 'local',
    name: 'LOCAL',
    short: 'LOC',
    fare: 5,
    offPeakFare: 5,
    line: 'coast',
    cars: 2,
    silhouette: 'carriage',
    passengers: 32,
    blurb: 'The commuter — cheap, frequent, and the crowd that fills the yard.',
  },
  {
    id: 'freight',
    name: 'FREIGHT',
    short: 'FRT',
    fare: 20,
    offPeakFare: 20,
    line: 'freight',
    cars: 2,
    silhouette: 'wagon',
    passengers: 8,
    blurb: 'The heavy one — eight cars of freight at $20 a car, slow to load.',
  },
  {
    id: 'sleeper',
    name: 'SLEEPER',
    short: 'SLP',
    fare: 9,
    offPeakFare: 9,
    line: 'sleeper',
    cars: 3,
    silhouette: 'sleeper',
    passengers: 12,
    blurb: 'The night one — twelve berths at $9, lit windows, quiet money.',
  },
];

export function typeById(id) {
  return TRAIN_TYPES.find((type) => type.id === id) ?? TRAIN_TYPES[0];
}

export function typeByLine(line) {
  return TRAIN_TYPES.find((type) => type.line === line) ?? TRAIN_TYPES[0];
}
