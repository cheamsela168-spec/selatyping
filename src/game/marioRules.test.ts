import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LEVEL_POOLS,
  WORLD_THEMES,
  calculateObstacleScore,
  computeAccuracy,
  computeApproachSpeed,
  computeFinishLine,
  computeProgressPct,
  computeWpm,
  generateObstacles,
  getStageStars,
  isFeverCombo,
} from './marioRules';

test('generateObstacles creates exact count matching level config and deterministic spacing', () => {
  const list = generateObstacles('homerow', () => 0);
  assert.equal(list.length, LEVEL_POOLS.homerow.count);
  assert.equal(list[0].kind, 'block');
  assert.equal(list[1].kind, 'goomba');
  assert.equal(list[2].kind, 'pipe');
  assert.equal(list[3].kind, 'brick');
  assert.equal(list[4].kind, 'star');
  assert.ok(list[1].xWorld > list[0].xWorld);
  assert.equal(list[0].cleared, false);
  assert.equal(list[0].hit, false);
});

test('every level references a valid biome theme', () => {
  for (const cfg of Object.values(LEVEL_POOLS)) {
    assert.ok(WORLD_THEMES[cfg.biome], `Missing biome ${cfg.biome} for ${cfg.id}`);
    assert.ok(cfg.items.length > 0);
  }
});

test('calculateObstacleScore applies combo bonus and fever multiplier at 5+', () => {
  const normal = calculateObstacleScore('block', 1);
  assert.equal(normal.fever, false);
  assert.equal(normal.coins, 2);
  assert.equal(normal.points, 165);

  const fever = calculateObstacleScore('star', 5);
  assert.equal(fever.fever, true);
  assert.equal(fever.coins, 3);
  assert.equal(isFeverCombo(5), true);
  assert.equal(isFeverCombo(4), false);
  assert.equal(fever.points, Math.round((200 + 75) * 1.5));
});

test('computeApproachSpeed waits in classic mode and hits player in arcade mode', () => {
  const classicWait = computeApproachSpeed({
    baseSpeed: 100,
    paceMode: 'classic',
    screenX: 200,
    hasActiveObstacle: true,
  });
  assert.equal(classicWait.waiting, true);
  assert.equal(classicWait.speed, 0);
  assert.equal(classicWait.hitPlayer, false);

  const arcadeHit = computeApproachSpeed({
    baseSpeed: 100,
    paceMode: 'arcade',
    screenX: 185,
    hasActiveObstacle: true,
  });
  assert.equal(arcadeHit.hitPlayer, true);
  assert.equal(arcadeHit.waiting, false);

  const sprintGoal = computeApproachSpeed({
    baseSpeed: 100,
    paceMode: 'classic',
    screenX: 0,
    hasActiveObstacle: false,
  });
  assert.equal(sprintGoal.speed, 200);
});

test('progress, accuracy, WPM, and star ratings clamp properly', () => {
  const finish = computeFinishLine(10);
  assert.equal(computeProgressPct(0, finish), 0);
  assert.equal(computeProgressPct(finish + 500, finish), 100);
  assert.equal(computeAccuracy(0, 0), 100);
  assert.equal(computeAccuracy(9, 1), 90);
  assert.equal(computeWpm(0, 30), 0);
  assert.equal(computeWpm(100, 60), 20);
  assert.equal(getStageStars(98, 3), 3);
  assert.equal(getStageStars(88, 2), 2);
  assert.equal(getStageStars(70, 1), 1);
});
