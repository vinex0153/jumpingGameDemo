import assert from 'assert';

import {
  activateSwitches,
  checkExit,
  checkHazards,
  createLevelState,
  overlaps,
  resolvePlayerAgainstPlatform,
  updateCollectibles,
} from './gameCore.js';

const tests = [];

function test(name, fn) {
  tests.push({ name, fn });
}

test('overlaps returns true only when rectangles actually overlap', () => {
  assert.equal(overlaps({ x: 0, y: 0, w: 20, h: 20 }, { x: 10, y: 10, w: 20, h: 20 }), true);
  assert.equal(overlaps({ x: 0, y: 0, w: 20, h: 20 }, { x: 20, y: 0, w: 20, h: 20 }), false);
  assert.equal(overlaps({ x: 0, y: 0, w: 20, h: 20 }, { x: 40, y: 40, w: 20, h: 20 }), false);
});

test('resolvePlayerAgainstPlatform lands a falling player on top of a platform', () => {
  const player = { x: 40, y: 82, w: 24, h: 30, vx: 0, vy: 140, onGround: false };
  const platform = { x: 20, y: 100, w: 100, h: 20 };
  const resolved = resolvePlayerAgainstPlatform(player, platform, { previousY: 68 });

  assert.equal(resolved.y, 70);
  assert.equal(resolved.vy, 0);
  assert.equal(resolved.onGround, true);
});

test('updateCollectibles marks a key as collected and updates state', () => {
  const level = {
    keys: [{ id: 'key-1', x: 50, y: 50, w: 18, h: 18 }],
    switches: [],
  };
  const state = createLevelState(level);
  const player = { x: 48, y: 48, w: 24, h: 30 };

  const result = updateCollectibles(level, state, player);

  assert.equal(result.hasKey, true);
  assert.deepEqual([...result.collectedKeys], ['key-1']);
});

test('checkExit blocks a locked door', () => {
  const door = { x: 80, y: 70, w: 36, h: 58 };
  const player = { x: 86, y: 84, w: 24, h: 30 };
  const state = { hasKey: false };

  assert.equal(checkExit(door, state, player), false);
});

test('checkExit allows an unlocked door', () => {
  const door = { x: 80, y: 70, w: 36, h: 58 };
  const player = { x: 86, y: 84, w: 24, h: 30 };
  const state = { hasKey: true };

  assert.equal(checkExit(door, state, player), true);
});

test('checkHazards requests reset when the player touches spikes', () => {
  const hazards = [{ x: 100, y: 120, w: 44, h: 18 }];
  const player = { x: 112, y: 112, w: 24, h: 30 };

  assert.equal(checkHazards(hazards, player, 540), true);
});

test('checkHazards requests reset when the player falls below the level', () => {
  const player = { x: 20, y: 600, w: 24, h: 30 };

  assert.equal(checkHazards([], player, 540), true);
});

test('activateSwitches records a switch and activates linked platforms', () => {
  const level = {
    keys: [],
    switches: [{ id: 'switch-1', target: 'bridge', x: 50, y: 80, w: 34, h: 14 }],
  };
  const state = createLevelState(level);
  const player = { x: 52, y: 72, w: 24, h: 30 };

  const result = activateSwitches(level, state, player);

  assert.equal(result.activeTargets.has('bridge'), true);
  assert.deepEqual([...result.usedSwitches], ['switch-1']);
});

let failures = 0;

for (const { name, fn } of tests) {
  try {
    fn();
    console.log(`ok - ${name}`);
  } catch (error) {
    failures += 1;
    console.error(`not ok - ${name}`);
    console.error(error);
  }
}

if (failures > 0) {
  console.error(`${failures} test(s) failed`);
  process.exitCode = 1;
} else {
  console.log(`${tests.length} test(s) passed`);
}
