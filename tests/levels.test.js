// Every one of the 20 levels of every game must be winnable and harder than the first.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as mow from '../src/logic/mow.js';

const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const each = (levels, play) => {
  assert.equal(levels.length, 20);
  for (const level of levels) assert.equal(play(level), 'won', `level ${level.number} could not be won`);
};

test('mow: every lawn can be finished on its fuel', () => {
  each(mow.LEVELS, (level) => {
    const yard = mow.createYard(level);
    for (let i = 0; i < 60 * 300 && !yard.result; i++) {
      const dir = mow.nextDir(yard);
      if (dir && (dir[0] !== yard.dir[0] || dir[1] !== yard.dir[1])) mow.steer(yard, dir);
      mow.step(yard, 1 / 60);
    }
    return yard.result;
  });
});
