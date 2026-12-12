export const W = 12;
export const H = 10;
export const TARGET = 0.92;
export const LEVELS = [
  { beds: 3, fuel: 75 }, { beds: 6, fuel: 70 }, { beds: 8, fuel: 68 }, { beds: 11, fuel: 66 }, { beds: 14, fuel: 65 },
];
const SPEED = 4;

/** Flower beds sit on a fixed pattern so every bed can be driven around. */
const BED_SPOTS = [[3, 3], [8, 6], [9, 2], [2, 7], [5, 5], [6, 1], [10, 8], [1, 4], [5, 8], [8, 4], [3, 1], [10, 5], [7, 8], [1, 1]];

export function createYard(level, score = 0) {
  const beds = new Set(BED_SPOTS.slice(0, LEVELS[level].beds).map(([x, y]) => y * W + x));
  return { level, score, fuel: LEVELS[level].fuel, x: 0.5, y: H - 0.5, dir: [0, 0], beds, cut: new Map(), bump: 0, over: null };
}

export const coverage = (yard) => yard.cut.size / (W * H - yard.beds.size);
export const grade = (yard) => {
  const left = yard.fuel / LEVELS[yard.level].fuel;
  return left > 0.35 ? 'A' : left > 0.2 ? 'B' : 'C';
};

export function step(yard, dt) {
  const events = [];
  if (yard.over) return events;
  const [dx, dy] = yard.dir;
  yard.bump = Math.max(0, yard.bump - dt);
  if (dx || dy) {
    yard.fuel -= dt;
    const nx = Math.max(0.5, Math.min(W - 0.5, yard.x + dx * SPEED * dt));
    const ny = Math.max(0.5, Math.min(H - 0.5, yard.y + dy * SPEED * dt));
    if (yard.beds.has(Math.floor(ny + dy * 0.4) * W + Math.floor(nx + dx * 0.4))) {
      yard.dir = [0, 0];
      if (!yard.bump) { yard.fuel -= 3; yard.bump = 0.5; events.push('bump'); }
    } else {
      yard.x = nx;
      yard.y = ny;
    }
  }
  const cell = Math.floor(yard.y) * W + Math.floor(yard.x);
  if ((dx || dy) && !yard.cut.has(cell)) {
    yard.cut.set(cell, dx + dy > 0 ? 1 : 2);
    yard.score += 10;
    events.push('cut');
  }
  if (coverage(yard) >= TARGET) {
    yard.score += Math.max(0, Math.round(yard.fuel)) * 10;
    yard.over = 'cleared';
    events.push('cleared');
  } else if (yard.fuel <= 0) {
    yard.fuel = 0;
    yard.over = 'empty';
    events.push('empty');
  }
  return events;
}

/** Steering; lines the mower up with the lane so rows stay tidy. */
export function steer(yard, dir) {
  if (dir[0]) yard.y = Math.floor(yard.y) + 0.5;
  else yard.x = Math.floor(yard.x) + 0.5;
  yard.dir = dir;
}
