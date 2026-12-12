import test from 'node:test';
import assert from 'node:assert/strict';
import { createYard, step, steer, coverage, W, H, LEVELS } from '../src/logic.js';

test('rolling mows cells and spends fuel', () => {
  const yard = createYard(0);
  steer(yard, [1, 0]);
  for (let i = 0; i < 60; i++) step(yard, 1 / 60);
  assert.ok(yard.cut.size >= 4);
  assert.ok(yard.fuel < LEVELS[0].fuel);
});

test('a flower bed stops the mower and costs fuel', () => {
  const yard = createYard(0);
  Object.assign(yard, { x: 1.5, y: 3.5 });
  steer(yard, [1, 0]);
  const events = [];
  for (let i = 0; i < 60; i++) events.push(...step(yard, 1 / 60));
  assert.ok(events.includes('bump'));
  assert.ok(yard.x < 3);
});

test('running dry ends the garden', () => {
  const yard = createYard(0);
  yard.fuel = 0.1;
  steer(yard, [0, -1]);
  step(yard, 0.2);
  assert.equal(yard.over, 'empty');
});

test('mowing enough of the lawn clears it', () => {
  const yard = createYard(0);
  for (let i = 0; i < W * H; i++) if (!yard.beds.has(i)) yard.cut.set(i, 1);
  assert.equal(coverage(yard), 1);
  assert.ok(step(yard, 0.01).includes('cleared'));
});
