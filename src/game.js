import { createYard, step, steer, coverage, grade, W, H, LEVELS } from './logic.js';

const DIRS = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };

export function createGame(ctx) {
  const { THREE, scene, camera, box, mesh } = ctx;
  box(40, 0.2, 40, '#a88a5c', scene, 0, -0.4, 0);
  for (let x = 0; x <= W; x++) for (const z of [-H / 2 - 0.7, H / 2 + 0.7]) box(0.2, 0.7, 0.2, '#f4f0e6', scene, x - W / 2, 0.2, z);
  const tiles = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) tiles.push(box(0.98, 0.3, 0.98, '#3f8f34', scene, x - W / 2 + 0.5, 0, y - H / 2 + 0.5));
  const flowers = new THREE.Group();
  scene.add(flowers);
  const mower = new THREE.Group();
  box(0.8, 0.3, 0.8, '#e0392b', mower, 0, 0.45, 0);
  box(0.35, 0.3, 0.35, '#30302e', mower, 0, 0.72, 0.1);
  box(0.6, 0.06, 0.06, '#30302e', mower, 0, 0.9, 0.55);
  scene.add(mower);
  let yard = createYard(0);
  let wait = 0;

  function load(level, score) {
    yard = createYard(level, score);
    flowers.clear();
    for (const cell of yard.beds) {
      const x = (cell % W) - W / 2 + 0.5;
      const z = Math.floor(cell / W) - H / 2 + 0.5;
      box(0.95, 0.35, 0.95, '#6b4a2f', flowers, x, 0.1, z);
      ['#ff6fa5', '#ffd23d', '#9b7bff'].forEach((c, i) => mesh(new THREE.IcosahedronGeometry(0.17), c, flowers, x - 0.25 + i * 0.25, 0.45, z + (i === 1 ? -0.2 : 0.2)));
    }
    draw();
  }
  function draw() {
    tiles.forEach((tile, i) => {
      const cut = yard.cut.get(i);
      tile.scale.y = cut ? 0.4 : 1;
      tile.material.color.set(cut === 1 ? '#b7e36a' : cut === 2 ? '#94cc52' : '#3f8f34');
    });
    mower.position.set(yard.x - W / 2, 0, yard.y - H / 2);
    ctx.score(yard.score);
    ctx.status(`Garden ${yard.level + 1}/5 · ${Math.floor(coverage(yard) * 100)}% · fuel ${Math.ceil(yard.fuel)}`);
  }
  load(0, 0);

  return {
    reset() { wait = 0; load(0, 0); },
    resize(aspect) {
      const d = Math.max(1, 1.35 / aspect);
      camera.position.set(0, 13 * d, 9 * d);
      camera.lookAt(0, 0, 0.3);
    },
    key(code) {
      const dir = DIRS[code];
      if (!dir || wait) return;
      steer(yard, dir);
      mower.rotation.y = Math.atan2(-dir[0], -dir[1]);
    },
    update(dt) {
      if (wait) {
        wait = Math.max(0, wait - dt);
        if (!wait) load(yard.level + 1, yard.score);
        return;
      }
      for (const event of step(yard, dt)) {
        if (event === 'cut') ctx.tone(150 + Math.random() * 30, 0.05, 'sawtooth', 0.04);
        if (event === 'bump') ctx.tone(90, 0.3, 'square');
        if (event === 'empty') { draw(); ctx.over('Out of fuel', `You reached garden ${yard.level + 1} with ${Math.floor(coverage(yard) * 100)}% mown.`); return; }
        if (event === 'cleared') {
          ctx.tone(880, 0.5);
          draw();
          if (yard.level === LEVELS.length - 1) { ctx.over('All gardens done', `Final grade ${grade(yard)}.`); return; }
          ctx.status(`Garden cleared: grade ${grade(yard)}`);
          wait = 1.5;
          return;
        }
      }
      draw();
    },
    info() { return { level: yard.level, coverage: coverage(yard) }; },
  };
}
