import { LEVELS, W, H, TARGET, createYard, step, steer, coverage, nextDir, starsFor } from '../logic/mow.js';

const DIRS = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };

export default {
  id: 'mow', name: 'Stripe Cut', icon: '🌿', levels: LEVELS,
  about: 'Mow neat stripes around the flower beds',
  describe: (l) => `${l.beds} flower beds`,
  mount(s) {
    const { THREE, paint, mesh } = s;
    const scene = s.scene();
    const camera = s.camera(48);
    const box = (...a) => s.box(...a);
    box(40, 0.2, 40, paint.sand, scene, 0, -0.4, 0);
    for (let x = 0; x <= W; x++) for (const z of [-H / 2 - 0.7, H / 2 + 0.7]) box(0.2, 0.7, 0.2, paint.white, scene, x - W / 2, 0.2, z);
    const tiles = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) tiles.push(box(0.98, 0.3, 0.98, paint.weedA, scene, x - W / 2 + 0.5, 0, y - H / 2 + 0.5));
    const flowers = new THREE.Group();
    scene.add(flowers);
    const mower = new THREE.Group();
    box(0.8, 0.3, 0.8, paint.fish, mower, 0, 0.45, 0);
    box(0.35, 0.3, 0.35, paint.dark, mower, 0, 0.72, 0.1);
    box(0.6, 0.06, 0.06, paint.dark, mower, 0, 0.9, 0.55);
    scene.add(mower);
    let yard;
    let drag = null;

    function go(dir) {
      steer(yard, dir);
      mower.rotation.y = Math.atan2(-dir[0], -dir[1]);
    }
    function start(level) {
      yard = createYard(level);
      drag = null;
      flowers.clear();
      for (const cell of yard.beds) {
        const x = (cell % W) - W / 2 + 0.5;
        const z = Math.floor(cell / W) - H / 2 + 0.5;
        box(0.95, 0.35, 0.95, '#6b4a2f', flowers, x, 0.1, z);
        [paint.jelly, paint.fin, paint.ring].forEach((look, i) => mesh(new THREE.IcosahedronGeometry(0.17), look, flowers, x - 0.25 + i * 0.25, 0.45, z + (i === 1 ? -0.2 : 0.2)));
      }
    }

    return {
      scene,
      camera,
      resize(aspect) {
        const d = Math.max(1, 1.1 / aspect);
        camera.position.set(0, 13 * d, 9 * d);
        camera.lookAt(0, 0, 0.3);
      },
      preview() { start(LEVELS[0]); },
      start,
      advance(level) { start(level); go([1, 0]); },
      update(dt) { return step(yard, dt).map((e) => (e === 'cut' ? 'tick' : e)); },
      key(code) { if (DIRS[code]) go(DIRS[code]); },
      pointer(type, x, y) {
        if (type === 'down') drag = { x, y };
        else if (type === 'move' && drag) {
          const dx = x - drag.x;
          const dy = y - drag.y;
          if (Math.hypot(dx, dy) > 22) {
            go(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
            drag = { x, y };
          }
        } else drag = null;
      },
      draw() {
        tiles.forEach((tile, i) => {
          const cut = yard.cut.get(i);
          tile.scale.y = cut ? 0.4 : 1;
          tile.material = cut === 1 ? paint.cutA : cut === 2 ? paint.cutB : paint.weedA;
        });
        mower.position.set(yard.x - W / 2, 0, yard.y - H / 2);
      },
      hud: () => ({ goal: `✂ ${Math.floor(coverage(yard) * 100)}/${TARGET * 100}%`, extra: `⛽ ${Math.ceil(yard.fuel)}`, progress: coverage(yard) / TARGET, hint: yard.cut.size === 0 ? 'Swipe to drive' : '' }),
      stars: () => starsFor(yard),
      score: () => yard.score,
      info: () => ({ next: nextDir(yard), dir: yard.dir }),
    };
  },
};
