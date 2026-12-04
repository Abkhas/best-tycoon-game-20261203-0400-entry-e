// The buildable buildings: the yard is a building tycoon, not a dispatcher. Each has a
// price and one job, and the freight crane is already standing — built on Day 9, so the
// cover can show a building that exists, not just a list. Names are distinct from the five
// upgrades (QUICK SWITCHES, LONG PLATFORMS, SECOND ENGINE, DINING CAR, SIGNAL TOWER), so
// no building is ever confused with an upgrade.

export const BUILDINGS = [
  { id: 'coal-depot', name: 'COAL DEPOT', cost: 90, effect: 'COAL $10 CHEAPER A DAY', builtDay: null },
  { id: 'waiting-hall', name: 'WAITING HALL', cost: 150, effect: 'PASSENGERS WAIT 2s LONGER', builtDay: null },
  { id: 'freight-crane', name: 'FREIGHT CRANE', cost: 200, effect: 'LIFTS 2 FREIGHT A DAY', builtDay: 9 },
  { id: 'water-tower', name: 'WATER TOWER', cost: 110, effect: 'ENGINES NEVER RUN DRY', builtDay: null },
];

/** One building's silhouette, drawn small: a depot, a hall, a crane, a tower. Never a text row. */
export function drawBuildingIcon(ctx, id, x, y, size, color) {
  const s = size / 24;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  if (id === 'coal-depot') {
    // a low depot with a coal pile beside it
    ctx.fillRect(2, 12, 14, 10);
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(9, 4);
    ctx.lineTo(18, 12);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(21, 19, 4, Math.PI, 0);
    ctx.fill();
  } else if (id === 'waiting-hall') {
    // an arched hall, doors open
    ctx.fillRect(3, 10, 18, 12);
    ctx.beginPath();
    ctx.arc(12, 10, 9, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#0d1322';
    ctx.fillRect(9, 14, 6, 8);
  } else if (id === 'freight-crane') {
    // a tower crane: mast, jib, hook and load
    ctx.fillRect(10, 2, 3, 20);
    ctx.fillRect(2, 4, 20, 2);
    ctx.beginPath();
    ctx.moveTo(23, 12);
    ctx.lineTo(19, 6);
    ctx.lineTo(19, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(18, 6, 1, 6);
    ctx.fillRect(16, 12, 4, 4);
  } else {
    // a water tower: tank on legs
    ctx.beginPath();
    ctx.ellipse(12, 8, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(5, 12, 2, 10);
    ctx.fillRect(17, 12, 2, 10);
    ctx.fillRect(3, 5, 18, 2);
  }
  ctx.restore();
}
