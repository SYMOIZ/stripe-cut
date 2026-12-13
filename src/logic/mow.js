export const W = 12;
export const H = 10;
export const TARGET = 0.9;
const BED_SPOTS = [[3, 3], [8, 6], [9, 2], [2, 7], [5, 5], [6, 1], [10, 8], [1, 4], [5, 8], [8, 4], [3, 1], [10, 5], [7, 8], [1, 1]];

export const LEVELS = Array.from({ length: 20 }, (_, i) => {
  const speed = 4 + i * 0.13;
  return { number: i + 1, speed, beds: Math.min(2 + Math.floor(i * 0.65), BED_SPOTS.length), fuel: Math.round((120 / speed) * (2.6 - i * 0.04)) };
});

export function createYard(level) {
  const beds = new Set(BED_SPOTS.slice(0, level.beds).map(([x, y]) => y * W + x));
  return { level, fuel: level.fuel, x: 0.5, y: H - 0.5, dir: [0, 0], beds, cut: new Map(), bump: 0, score: 0, result: null };
}

export const coverage = (yard) => yard.cut.size / (W * H - yard.beds.size);

export function steer(yard, dir) {
  if (dir[0]) yard.y = Math.floor(yard.y) + 0.5;
  else yard.x = Math.floor(yard.x) + 0.5;
  yard.dir = dir;
}

export function step(yard, dt) {
  const events = [];
  const [dx, dy] = yard.dir;
  if (yard.result || (!dx && !dy)) return events;
  yard.bump = Math.max(0, yard.bump - dt);
  yard.fuel -= dt;
  const nx = Math.max(0.5, Math.min(W - 0.5, yard.x + dx * yard.level.speed * dt));
  const ny = Math.max(0.5, Math.min(H - 0.5, yard.y + dy * yard.level.speed * dt));
  if (yard.beds.has(Math.floor(ny + dy * 0.4) * W + Math.floor(nx + dx * 0.4))) {
    yard.dir = [0, 0];
    if (!yard.bump) { yard.fuel -= 3; yard.bump = 0.5; events.push('bad'); }
  } else {
    yard.x = nx;
    yard.y = ny;
  }
  const cell = Math.floor(yard.y) * W + Math.floor(yard.x);
  if (!yard.cut.has(cell)) {
    yard.cut.set(cell, dx + dy > 0 ? 1 : 2);
    yard.score += 10;
    events.push('cut');
  }
  if (coverage(yard) >= TARGET) {
    yard.result = 'won';
    events.push('won');
  } else if (yard.fuel <= 0) {
    yard.fuel = 0;
    yard.result = 'lost';
    events.push('lost');
  }
  return events;
}

/** First step of the shortest way to unmown grass. */
export function nextDir(yard) {
  const start = Math.floor(yard.y) * W + Math.floor(yard.x);
  const queue = [[start, null]];
  const seen = new Set([start]);
  for (const [cell, first] of queue) {
    for (const dir of [[1, 0], [-1, 0], [0, -1], [0, 1]]) {
      const x = (cell % W) + dir[0];
      const y = Math.floor(cell / W) + dir[1];
      const next = y * W + x;
      if (x < 0 || x >= W || y < 0 || y >= H || yard.beds.has(next) || seen.has(next)) continue;
      if (!yard.cut.has(next)) return first ?? dir;
      seen.add(next);
      queue.push([next, first ?? dir]);
    }
  }
  return null;
}

export function starsFor(yard) {
  if (yard.result !== 'won') return 0;
  const left = yard.fuel / yard.level.fuel;
  return left > 0.35 ? 3 : left > 0.18 ? 2 : 1;
}
