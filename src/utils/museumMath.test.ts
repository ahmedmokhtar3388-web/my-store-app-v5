import test from 'node:test';
import assert from 'node:assert/strict';
import { FIGURES } from '../data/figures';
import {
  buildObstacles,
  detectCurrentHall,
  getExhibitFocusCamera,
  isInsideWalkableArea,
  projectToMinimap,
  resolveMuseumPosition,
} from './museumMath';

test('walkable area includes all four halls and connecting corridors', () => {
  assert.equal(isInsideWalkableArea(0, 10), true, 'lobby spawn should be walkable');
  assert.equal(isInsideWalkableArea(0, -15), true, 'north corridor should be walkable');
  assert.equal(isInsideWalkableArea(0, -30), true, 'ancient hall center should be walkable');
  assert.equal(isInsideWalkableArea(-15, 0), true, 'west corridor should be walkable');
  assert.equal(isInsideWalkableArea(-30, 0), true, 'science hall center should be walkable');
  assert.equal(isInsideWalkableArea(15, 0), true, 'east corridor should be walkable');
  assert.equal(isInsideWalkableArea(30, 0), true, 'literature hall center should be walkable');
  assert.equal(isInsideWalkableArea(25, -25), false, 'outer empty corner should be blocked');
  assert.equal(isInsideWalkableArea(0, 18), false, 'south exterior wall should be blocked');
});

test('hall detection matches coordinate wings accurately', () => {
  assert.equal(detectCurrentHall(0, 0), 'lobby');
  assert.equal(detectCurrentHall(0, -25), 'ancient');
  assert.equal(detectCurrentHall(-28, 2), 'science');
  assert.equal(detectCurrentHall(28, -3), 'literature');
});

test('obstacle resolution pushes player outside central obelisk plinth', () => {
  const obstacles = buildObstacles(FIGURES);
  const res = resolveMuseumPosition(0, 5, 0.5, 0.5, obstacles);
  const dist = Math.hypot(res.x, res.z);
  assert.ok(dist >= 2.9, `expected distance >= 2.9 outside obelisk, got ${dist.toFixed(2)}`);
});

test('exhibit focus camera places viewer in front of exhibit inside walkable space', () => {
  for (const fig of FIGURES) {
    const cam = getExhibitFocusCamera(fig);
    assert.equal(
      isInsideWalkableArea(cam.position[0], cam.position[2]),
      true,
      `camera for ${fig.id} should be inside walkable area`,
    );
    const dist = Math.hypot(cam.position[0] - fig.position[0], cam.position[2] - fig.position[2]);
    assert.ok(Math.abs(dist - fig.focusDistance) < 0.01, `camera distance matches focusDistance`);
  }
});

test('minimap projection keeps world extremes inside canvas bounds', () => {
  const center = projectToMinimap(0, 0);
  assert.equal(center.mx, 50);
  assert.equal(center.my, 50);
  const north = projectToMinimap(0, -35);
  assert.ok(north.my < center.my, 'north wing should appear above lobby on minimap');
  const west = projectToMinimap(-35, 0);
  assert.ok(west.mx < center.mx, 'west wing should appear left of lobby on minimap');
  const east = projectToMinimap(35, 0);
  assert.ok(east.mx > center.mx, 'east wing should appear right of lobby on minimap');
});
