import type { HallId, HistoricalFigure } from '../data/figures';

export interface Vec2 {
  x: number;
  z: number;
}

export interface ObstacleCircle {
  x: number;
  z: number;
  radius: number;
}

export const MUSEUM_BOUNDS = {
  lobbyRadius: 13.1,
  corridorHalfWidth: 3.7,
  corridorStart: 12.0,
  corridorEnd: 18.4,
  hallHalfWidth: 9.2,
  hallStart: 18.0,
  hallEnd: 39.2,
  playerRadius: 0.65,
  worldSpan: 42, // [-42, 42] for mini-map projection
};

/**
 * Returns true if point (x, z) is inside any connected hall or corridor floor footprint.
 */
export function isInsideWalkableArea(x: number, z: number): boolean {
  const { lobbyRadius, corridorHalfWidth, corridorStart, corridorEnd, hallHalfWidth, hallStart, hallEnd } =
    MUSEUM_BOUNDS;

  // Central circular lobby
  if (x * x + z * z <= lobbyRadius * lobbyRadius) return true;

  // North corridor & Hall 1 (Ancient Civilization, -Z)
  if (Math.abs(x) <= corridorHalfWidth && z <= -corridorStart && z >= -corridorEnd) return true;
  if (Math.abs(x) <= hallHalfWidth && z <= -hallStart && z >= -hallEnd) return true;

  // West corridor & Hall 2 (Science, -X)
  if (Math.abs(z) <= corridorHalfWidth && x <= -corridorStart && x >= -corridorEnd) return true;
  if (Math.abs(z) <= hallHalfWidth && x <= -hallStart && x >= -hallEnd) return true;

  // East corridor & Hall 3 (Literature & Art, +X)
  if (Math.abs(z) <= corridorHalfWidth && x >= corridorStart && x <= corridorEnd) return true;
  if (Math.abs(z) <= hallHalfWidth && x >= hallStart && x <= hallEnd) return true;

  return false;
}

/**
 * Determines which hall the visitor is currently standing in based on world coordinates.
 */
export function detectCurrentHall(x: number, z: number): HallId {
  if (z < -15) return 'ancient';
  if (x < -15) return 'science';
  if (x > 15) return 'literature';
  return 'lobby';
}

/**
 * Resolves circle obstacles (central obelisk plinth + exhibit pedestals) and keeps visitor inside walls.
 */
export function resolveMuseumPosition(
  currentX: number,
  currentZ: number,
  targetX: number,
  targetZ: number,
  obstacles: ObstacleCircle[],
): Vec2 {
  let x = targetX;
  let z = targetZ;

  // Try sliding independently along X and Z if diagonal hits a wall
  if (!isInsideWalkableArea(x, z)) {
    if (isInsideWalkableArea(x, currentZ)) {
      z = currentZ;
    } else if (isInsideWalkableArea(currentX, z)) {
      x = currentX;
    } else {
      x = currentX;
      z = currentZ;
    }
  }

  // Push smoothly out of circular obstacles (obelisk + pedestals)
  const pad = MUSEUM_BOUNDS.playerRadius;
  for (let i = 0; i < obstacles.length; i++) {
    const obs = obstacles[i];
    const minDist = obs.radius + pad;
    const dx = x - obs.x;
    const dz = z - obs.z;
    const distSq = dx * dx + dz * dz;
    if (distSq < minDist * minDist) {
      const dist = Math.sqrt(distSq);
      if (dist > 0.0001) {
        const push = (minDist - dist) / dist;
        x += dx * push;
        z += dz * push;
      } else {
        x = obs.x + minDist;
      }
    }
  }

  return { x, z };
}

/**
 * Builds the canonical obstacle list from the central obelisk and all exhibit pedestals.
 */
export function buildObstacles(figures: HistoricalFigure[]): ObstacleCircle[] {
  const obstacles: ObstacleCircle[] = [
    { x: 0, z: 0, radius: 2.35 }, // Central black granite obelisk stepped plinth
  ];
  for (const fig of figures) {
    obstacles.push({
      x: fig.position[0],
      z: fig.position[2],
      radius: 1.35,
    });
  }
  return obstacles;
}

/**
 * Computes the curated camera position and look-at target when inspecting a historical figure exhibit.
 */
export function getExhibitFocusCamera(figure: HistoricalFigure): {
  position: [number, number, number];
  lookAt: [number, number, number];
} {
  const [fx, , fz] = figure.position;
  // Front normal of an object rotated around Y by rotationY (local +Z mapped to world)
  const nx = Math.sin(figure.rotationY);
  const nz = Math.cos(figure.rotationY);
  const dist = figure.focusDistance;

  return {
    position: [fx + nx * dist, 1.92, fz + nz * dist],
    lookAt: [fx, 1.95, fz],
  };
}

/**
 * Projects world (x, z) coordinates into normalized mini-map SVG coordinates [0..100, 0..100].
 * North (-Z) maps to top (y=0), South (+Z) maps to bottom (y=100).
 * West (-X) maps to left (x=0), East (+X) maps to right (x=100).
 */
export function projectToMinimap(x: number, z: number): { mx: number; my: number } {
  const span = MUSEUM_BOUNDS.worldSpan;
  const mx = ((x + span) / (span * 2)) * 100;
  const my = ((z + span) / (span * 2)) * 100;
  return {
    mx: Math.max(4, Math.min(96, mx)),
    my: Math.max(4, Math.min(96, my)),
  };
}

/**
 * Frame-rate independent exponential smoothing helper.
 */
export function dampValue(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * Math.min(dt, 0.1)));
}

/**
 * Normalizes angle difference into [-PI, PI] for shortest-path yaw interpolation.
 */
export function dampAngle(current: number, target: number, lambda: number, dt: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * (1 - Math.exp(-lambda * Math.min(dt, 0.1)));
}
