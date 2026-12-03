// Small drawing helpers shared by every renderer: a seeded random so a staged shot is the same
// shot every time, a clamp, and the coin arc a sale leaves behind.

export const clamp = (value, lo, hi) => Math.max(lo, Math.min(hi, value));

/** A deterministic random stream: the same seed draws the same crowd, the same lamps, the same stars. */
export function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** The arc a coin travels from a platform to the till: up fast, then down to the chip. */
export function coinArc(t) {
  const x = t;
  const y = -Math.sin(t * Math.PI) * 46;
  return { x, y };
}

/** A rounded rectangle, the shape every panel, card and chip in the yard is built from. */
export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.arcTo(x + w, y, x + w, y + radius, radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius);
  ctx.lineTo(x + radius, y + h);
  ctx.arcTo(x, y + h, x, y + h - radius, radius);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
}

/** A five-pointed star for the night sky and the inspector's rating. */
export function star(ctx, cx, cy, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 === 0 ? r : r * 0.45;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}
