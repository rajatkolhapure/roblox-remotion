import React, {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';

export type ShotType =
  | 'veryWideEstablishing'
  | 'establishingWide'
  | 'fullBody'
  | 'medium'
  | 'mediumCloseUp'
  | 'closeUp'
  | 'overShoulder'
  | 'lowAngleHero'
  | 'toweringReveal'
  | 'reactionPunch'
  | 'wideCalamity';

export type DynamicShotType =
  | 'overShoulder'
  | 'lowAngleHero'
  | 'toweringReveal'
  | 'reactionPunch'
  | 'wideCalamity';

export interface CameraShot {
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
}

export interface CameraBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
  /** Optional extra inward safety padding in world units (default 0) */
  margin?: number;
}

export type RoomCameraId =
  | 'DanielBedroom'
  | 'SchoolClassroom'
  | 'SchoolHallway'
  | 'CafeteriaInterior'
  | 'BakeryInterior'
  | 'MansionInterior'
  | 'MansionWestHallway'
  | 'MansionKitchen'
  | 'MayorsVault'
  | 'SecretAuraFarm'
  | 'SecretSleepBunker'
  | 'IndoorLoungeCorner'
  | 'SchoolBasement'
  | 'VIPLounge'
  | 'CrystalAbyss'
  | 'SCPContainmentLab'
  | 'InvertedAbyssBasement'
  | 'SubwayTrainCar'
  | 'PrincipalsOffice'
  | 'CourtroomInterior'
  | 'RetroDiner'
  | 'ArcadeHall'
  | 'GrandMuseumHall';

/**
 * Verified interior camera bounds derived directly from the wall, floor, and ceiling
 * geometry in `src/locations/*.tsx` (already inset by ~0.5-0.9 units for wall/trim clearance).
 */
export const ROOM_CAMERA_BOUNDS: Record<RoomCameraId, CameraBounds> = {
  // DanielBedroom: walls at x=+-7.1, back wall z=-8.15, open front ends at z=+9.0, ceiling y=8.9
  DanielBedroom: {
    minX: -6.2,
    maxX: 6.2,
    minY: 0.8,
    maxY: 8.1,
    minZ: -7.2,
    maxZ: 8.2,
  },
  // SchoolClassroom: walls at x=+-9.5, z=+-11.0, ceiling y=7.2 (light panels y=7.02)
  SchoolClassroom: {
    minX: -8.6,
    maxX: 8.6,
    minY: 0.8,
    maxY: 6.7,
    minZ: -10.1,
    maxZ: 10.1,
  },
  // CafeteriaInterior: walls at x=+-11.8, z=-11.5..+11.5, ceiling y=8.2
  CafeteriaInterior: {
    minX: -10.8,
    maxX: 10.8,
    minY: 0.8,
    maxY: 7.4,
    minZ: -10.6,
    maxZ: 10.6,
  },
  // SchoolHallway: walls at x=+-5.4 (wainscoting +-5.23), far glass doors z=-25.6, ends at z=+20.0, ceiling y=7.2
  SchoolHallway: {
    minX: -4.5,
    maxX: 4.5,
    minY: 0.8,
    maxY: 6.6,
    minZ: -24.8,
    maxZ: 19.0,
  },
  // BakeryInterior: walls at x=+-8.1, back brick wall z=-8.65, ends at z=+18.0, timber beams y=8.9
  BakeryInterior: {
    minX: -7.3,
    maxX: 7.3,
    minY: 0.8,
    maxY: 8.3,
    minZ: -7.9,
    maxZ: 16.5,
  },
  // MansionInterior (Grand Entrance Hall): walls at x=+-9.75, back wall z=-11.75, ends at z=+10.0, ceiling y=9.4
  MansionInterior: {
    minX: -9.0,
    maxX: 9.0,
    minY: 0.8,
    maxY: 8.6,
    minZ: -11.0,
    maxZ: 9.2,
  },
  // MansionInterior (West Hallway): end wall x=-23.75, archway x=-10, walls z=-5.8..+0.8, ceiling y=6.2
  MansionWestHallway: {
    minX: -23.1,
    maxX: -9.5,
    minY: 0.8,
    maxY: 5.6,
    minZ: -5.2,
    maxZ: 0.2,
  },
  // MansionInterior (Kitchen & Dining): archway x=+10, right wall x=24.78, back wall z=-6.78, floor front z=+6.25, ceiling y=6.8
  MansionKitchen: {
    minX: 9.8,
    maxX: 24.1,
    minY: 0.8,
    maxY: 6.2,
    minZ: -6.1,
    maxZ: 5.6,
  },
  // MayorsVault: walls at x=+-11.2 (steel arches +-10.25), z=-10.9..+11.9, ceiling y=10.6 (arches y=9.75)
  MayorsVault: {
    minX: -10.0,
    maxX: 10.0,
    minY: 0.8,
    maxY: 9.2,
    minZ: -10.2,
    maxZ: 11.4,
  },
  // SecretAuraFarm: walls at x=+-11.2, z=-10.9..+11.9, ceiling y=10.6 (trusses y=9.8)
  SecretAuraFarm: {
    minX: -10.4,
    maxX: 10.4,
    minY: 0.8,
    maxY: 9.2,
    minZ: -10.2,
    maxZ: 11.4,
  },
  // SecretSleepBunker: walls at x=+-11.2, z=-10.9 (foam -10.58)..+11.9, ceiling y=10.6 (beams y=9.78)
  SecretSleepBunker: {
    minX: -10.4,
    maxX: 10.4,
    minY: 0.8,
    maxY: 9.2,
    minZ: -10.0,
    maxZ: 11.4,
  },
  // IndoorLoungeCorner: walls at x=+-9.0, back wall z=-9.0, ends at z=+10.0, ceiling y=9.5
  IndoorLoungeCorner: {
    minX: -8.3,
    maxX: 8.3,
    minY: 0.8,
    maxY: 8.8,
    minZ: -8.2,
    maxZ: 9.2,
  },
  // SchoolBasement: walls at x=+-10.5, z=+-11.5, ceiling y=8.4 (steel beams y=7.95, conduits >= 7.5)
  SchoolBasement: {
    minX: -9.5,
    maxX: 9.5,
    minY: 0.8,
    maxY: 7.0,
    minZ: -10.5,
    maxZ: 10.5,
  },
  // VIPLounge: walls at x=+-10.0, z=+-10.5, ceiling y=8.2
  VIPLounge: {
    minX: -9.1,
    maxX: 9.1,
    minY: 0.85,
    maxY: 7.4,
    minZ: -9.5,
    maxZ: 9.5,
  },
  // CrystalAbyss: obsidian cavern walls at x=+-15.0 (pillars inner edge +-11.35), z=+-15.5 (crystals +-13.2), ceiling y=14.0 (stalactites >= 11.2)
  CrystalAbyss: {
    minX: -10.8,
    maxX: 10.8,
    minY: 0.9,
    maxY: 10.4,
    minZ: -12.2,
    maxZ: 12.2,
  },
  // SCPContainmentLab: blast walls at x=+-11.5 (ribs +-10.6), z=-11.5..+12.5 (tubes -8.8), ceiling y=10.2
  SCPContainmentLab: {
    minX: -9.6,
    maxX: 9.6,
    minY: 0.9,
    maxY: 9.0,
    minZ: -8.2,
    maxZ: 10.5,
  },
  // InvertedAbyssBasement: walls at x=+-9.8 (pillars +-8.8), z=-10.5..+11.0, ceiling y=9.8
  InvertedAbyssBasement: {
    minX: -8.3,
    maxX: 8.3,
    minY: 0.9,
    maxY: 8.4,
    minZ: -8.8,
    maxZ: 9.5,
  },
  // SubwayTrainCar: side walls at x=+-5.2 (bench inner edge +-3.7), bulkheads z=+-13.6, ceiling y=6.95
  SubwayTrainCar: {
    minX: -3.6,
    maxX: 3.6,
    minY: 0.9,
    maxY: 6.1,
    minZ: -12.4,
    maxZ: 12.4,
  },
  // PrincipalsOffice: walls at x=+-10.0, z=-9.5..+10.5, ceiling y=8.4
  PrincipalsOffice: {
    minX: -9.0,
    maxX: 9.0,
    minY: 0.9,
    maxY: 7.4,
    minZ: -8.6,
    maxZ: 9.6,
  },
  // CourtroomInterior: walls at x=+-12.0 (columns +-10.85), z=-12.0..+12.5, ceiling y=10.6
  CourtroomInterior: {
    minX: -10.0,
    maxX: 10.0,
    minY: 0.9,
    maxY: 9.0,
    minZ: -10.8,
    maxZ: 11.4,
  },
  // RetroDiner: walls at x=+-11.5, z=-10.5..+11.5, ceiling y=8.4
  RetroDiner: {
    minX: -10.2,
    maxX: 10.2,
    minY: 0.9,
    maxY: 7.4,
    minZ: -9.4,
    maxZ: 10.4,
  },
  // ArcadeHall: walls at x=+-12.0, back wall z=-11.0, open front z=+12.5, ceiling y=9.4
  ArcadeHall: {
    minX: -10.6,
    maxX: 10.6,
    minY: 0.9,
    maxY: 8.2,
    minZ: -9.8,
    maxZ: 11.4,
  },
  // GrandMuseumHall: walls at x=+-15.6 (wings x=+-10.2..+-14.2), back wall z=-15.6, open front z=+12.0, ceiling y=13.4 (pendant globes y>=10.55)
  GrandMuseumHall: {
    minX: -11.8,
    maxX: 11.8,
    minY: 0.9,
    maxY: 10.0,
    minZ: -12.6,
    maxZ: 10.9,
  },
};

export type CameraEasing = 'linear' | 'smoothstep' | 'smootherstep';

export interface InterpolateShotOptions {
  /** Easing curve applied to normalized progress (default 'smootherstep') */
  easing?: CameraEasing;
  /**
   * Optional smooth camera damping factor in [0, 0.98] (default 0, or 0.35 when `previousShot` is provided).
   * - Without `previousShot`: applies deterministic exponential settle on top of easing for feathered arrivals.
   * - With `previousShot`: exponentially damps from `previousShot` toward the target shot.
   */
  damping?: number;
  /** Optional previous frame shot for stateful frame-to-frame exponential damping */
  previousShot?: CameraShot;
  /** Optional interior room/world bounds to clamp endpoints and camera path inside room walls */
  bounds?: CameraBounds;
}

export interface ShotPresetConfig {
  /** Camera distance from subject in world units */
  distance: number;
  /** Vertical target height relative to character base Y */
  targetYOffset: number;
  /** Camera height relative to character base Y */
  cameraYOffset: number;
  /** Vertical FOV in degrees */
  fov: number;
}

/**
 * Calibrated 9:16 Environment-First framing presets for DEFAULT_CHARACTER_SCALE = 0.544 (~2.96 units tall).
 * Targets:
 * - veryWideEstablishing: 8–15% character frame height
 * - establishingWide:     12–22% character frame height
 * - fullBody:             20–35% character frame height
 * - medium:               35–50% character frame height
 * - closeUp:              Rarely above 60% character frame height
 */
export const SHOT_PRESETS: Record<ShotType, ShotPresetConfig> = {
  veryWideEstablishing: {
    distance: 38.0,
    targetYOffset: 1.84,
    cameraYOffset: 10.5,
    fov: 48,
  },
  establishingWide: {
    distance: 26.0,
    targetYOffset: 1.76,
    cameraYOffset: 7.2,
    fov: 46,
  },
  fullBody: {
    distance: 17.5,
    targetYOffset: 1.52,
    cameraYOffset: 2.7,
    fov: 44,
  },
  medium: {
    distance: 11.6,
    targetYOffset: 1.88,
    cameraYOffset: 2.75,
    fov: 42,
  },
  mediumCloseUp: {
    distance: 9.8,
    targetYOffset: 2.04,
    cameraYOffset: 2.85,
    fov: 40,
  },
  closeUp: {
    distance: 8.6,
    targetYOffset: 2.2,
    cameraYOffset: 2.9,
    fov: 38,
  },
  // Dynamic 1.8-2.6s cinematic storytelling cut presets
  overShoulder: {
    distance: 8.4,
    targetYOffset: 2.05,
    cameraYOffset: 2.65,
    fov: 42,
  },
  lowAngleHero: {
    distance: 9.2,
    targetYOffset: 2.25,
    cameraYOffset: 0.95,
    fov: 44,
  },
  toweringReveal: {
    distance: 19.0,
    targetYOffset: 5.2,
    cameraYOffset: 1.4,
    fov: 50,
  },
  reactionPunch: {
    distance: 6.8,
    targetYOffset: 2.25,
    cameraYOffset: 2.45,
    fov: 36,
  },
  wideCalamity: {
    distance: 28.5,
    targetYOffset: 4.0,
    cameraYOffset: 5.4,
    fov: 52,
  },
};

export const DYNAMIC_SHOT_PRESETS: Record<DynamicShotType, ShotPresetConfig> = {
  overShoulder: SHOT_PRESETS.overShoulder,
  lowAngleHero: SHOT_PRESETS.lowAngleHero,
  toweringReveal: SHOT_PRESETS.toweringReveal,
  reactionPunch: SHOT_PRESETS.reactionPunch,
  wideCalamity: SHOT_PRESETS.wideCalamity,
};

export function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, Number.isFinite(t) ? t : 0));
  return c * c * (3 - 2 * c);
}

/** Quintic C2-continuous easing (zero velocity and acceleration at t=0 and t=1) for silky camera glides */
export function smootherstep(t: number): number {
  const c = Math.max(0, Math.min(1, Number.isFinite(t) ? t : 0));
  return c * c * c * (c * (c * 6 - 15) + 10);
}

export function lerpNum(a: number, b: number, t: number): number {
  const c = Math.max(0, Math.min(1, Number.isFinite(t) ? t : 0));
  return a + (b - a) * c;
}

function clampRange(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function resolveEffectiveBounds(bounds: CameraBounds): {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
} {
  const margin = Number.isFinite(bounds.margin) ? Math.max(0, bounds.margin!) : 0;
  const resolveAxis = (rawLo: number, rawHi: number): [number, number] => {
    const lo0 = Math.min(rawLo, rawHi);
    const hi0 = Math.max(rawLo, rawHi);
    const lo = lo0 + margin;
    const hi = hi0 - margin;
    if (lo > hi) {
      const mid = (lo0 + hi0) * 0.5;
      return [mid, mid];
    }
    return [lo, hi];
  };
  const [minX, maxX] = resolveAxis(bounds.minX, bounds.maxX);
  const [minY, maxY] = resolveAxis(bounds.minY, bounds.maxY);
  const [minZ, maxZ] = resolveAxis(bounds.minZ, bounds.maxZ);
  return {minX, maxX, minY, maxY, minZ, maxZ};
}

/**
 * Clamp a `CameraShot` inside interior room `bounds` so the camera never exits
 * or hides behind walls/ceilings. When `lookAt` is inside the room, pulls `pos`
 * inward along the lookAt-to-camera ray to preserve framing angle (falling back
 * to axis clamping if pulling in would bring the camera too close to `lookAt`
 * or if `lookAt` lies outside `bounds`, e.g. looking out a window).
 */
export function clampCameraShot(shot: CameraShot, bounds?: CameraBounds): CameraShot {
  if (!bounds) {
    return {
      pos: [shot.pos[0], shot.pos[1], shot.pos[2]],
      lookAt: [shot.lookAt[0], shot.lookAt[1], shot.lookAt[2]],
      fov: shot.fov,
    };
  }

  const b = resolveEffectiveBounds(bounds);
  const posInside =
    shot.pos[0] >= b.minX &&
    shot.pos[0] <= b.maxX &&
    shot.pos[1] >= b.minY &&
    shot.pos[1] <= b.maxY &&
    shot.pos[2] >= b.minZ &&
    shot.pos[2] <= b.maxZ;

  if (posInside) {
    return {
      pos: [shot.pos[0], shot.pos[1], shot.pos[2]],
      lookAt: [shot.lookAt[0], shot.lookAt[1], shot.lookAt[2]],
      fov: shot.fov,
    };
  }

  const axisClamped: [number, number, number] = [
    clampRange(shot.pos[0], b.minX, b.maxX),
    clampRange(shot.pos[1], b.minY, b.maxY),
    clampRange(shot.pos[2], b.minZ, b.maxZ),
  ];

  const lookAtInside =
    shot.lookAt[0] >= b.minX &&
    shot.lookAt[0] <= b.maxX &&
    shot.lookAt[1] >= b.minY &&
    shot.lookAt[1] <= b.maxY &&
    shot.lookAt[2] >= b.minZ &&
    shot.lookAt[2] <= b.maxZ;

  if (lookAtInside) {
    const dx = shot.pos[0] - shot.lookAt[0];
    const dy = shot.pos[1] - shot.lookAt[1];
    const dz = shot.pos[2] - shot.lookAt[2];
    const origDist = Math.hypot(dx, dy, dz);

    let s = 1;
    if (shot.pos[0] > b.maxX && dx > 1e-6) s = Math.min(s, (b.maxX - shot.lookAt[0]) / dx);
    else if (shot.pos[0] < b.minX && dx < -1e-6) s = Math.min(s, (b.minX - shot.lookAt[0]) / dx);

    if (shot.pos[1] > b.maxY && dy > 1e-6) s = Math.min(s, (b.maxY - shot.lookAt[1]) / dy);
    else if (shot.pos[1] < b.minY && dy < -1e-6) s = Math.min(s, (b.minY - shot.lookAt[1]) / dy);

    if (shot.pos[2] > b.maxZ && dz > 1e-6) s = Math.min(s, (b.maxZ - shot.lookAt[2]) / dz);
    else if (shot.pos[2] < b.minZ && dz < -1e-6) s = Math.min(s, (b.minZ - shot.lookAt[2]) / dz);

    s = clampRange(s, 0, 1);
    const rayPos: [number, number, number] = [
      clampRange(shot.lookAt[0] + dx * s, b.minX, b.maxX),
      clampRange(shot.lookAt[1] + dy * s, b.minY, b.maxY),
      clampRange(shot.lookAt[2] + dz * s, b.minZ, b.maxZ),
    ];
    const rayDist = Math.hypot(
      rayPos[0] - shot.lookAt[0],
      rayPos[1] - shot.lookAt[1],
      rayPos[2] - shot.lookAt[2],
    );
    const minAcceptableDist = Math.min(2.0, origDist * 0.45);
    if (rayDist >= minAcceptableDist) {
      return {
        pos: rayPos,
        lookAt: [shot.lookAt[0], shot.lookAt[1], shot.lookAt[2]],
        fov: shot.fov,
      };
    }
  }

  return {
    pos: axisClamped,
    lookAt: [shot.lookAt[0], shot.lookAt[1], shot.lookAt[2]],
    fov: shot.fov,
  };
}

/**
 * Exponentially damp from `previous` toward `target` with optional room bounds clamping.
 * Higher `damping` in [0, 0.98] produces heavier, smoother camera inertia.
 */
export function dampCameraShot(
  previous: CameraShot,
  target: CameraShot,
  damping = 0.35,
  bounds?: CameraBounds,
): CameraShot {
  const safePrev = bounds ? clampCameraShot(previous, bounds) : previous;
  const safeTarget = bounds ? clampCameraShot(target, bounds) : target;
  const d = clampRange(Number.isFinite(damping) ? damping : 0, 0, 0.98);
  const follow = 1 - d;
  const shot: CameraShot = {
    pos: [
      lerpNum(safePrev.pos[0], safeTarget.pos[0], follow),
      lerpNum(safePrev.pos[1], safeTarget.pos[1], follow),
      lerpNum(safePrev.pos[2], safeTarget.pos[2], follow),
    ],
    lookAt: [
      lerpNum(safePrev.lookAt[0], safeTarget.lookAt[0], follow),
      lerpNum(safePrev.lookAt[1], safeTarget.lookAt[1], follow),
      lerpNum(safePrev.lookAt[2], safeTarget.lookAt[2], follow),
    ],
    fov: lerpNum(safePrev.fov, safeTarget.fov, follow),
  };
  return bounds ? clampCameraShot(shot, bounds) : shot;
}

/**
 * Smoothly interpolate between two camera shots using `smootherstep` easing (default),
 * optional smooth camera damping, and optional interior room `bounds` clamping.
 */
export function interpolateShot(
  from: CameraShot,
  to: CameraShot,
  progress: number,
  easingOrOptions: boolean | InterpolateShotOptions = true,
  bounds?: CameraBounds,
): CameraShot {
  const opts: InterpolateShotOptions =
    typeof easingOrOptions === 'boolean'
      ? {easing: easingOrOptions ? 'smootherstep' : 'linear'}
      : easingOrOptions;
  const easing = opts.easing ?? 'smootherstep';
  const activeBounds = opts.bounds ?? bounds;
  const safeFrom = activeBounds ? clampCameraShot(from, activeBounds) : from;
  const safeTo = activeBounds ? clampCameraShot(to, activeBounds) : to;

  const p = clampRange(Number.isFinite(progress) ? progress : 0, 0, 1);
  let t =
    easing === 'linear'
      ? p
      : easing === 'smoothstep'
        ? smoothstep(p)
        : smootherstep(p);

  const rawDamping = opts.damping ?? (opts.previousShot ? 0.35 : 0);
  const damping = clampRange(Number.isFinite(rawDamping) ? rawDamping : 0, 0, 0.98);
  if (!opts.previousShot && damping > 0) {
    // Deterministic normalized exponential settle so arrivals feather gently into `to`
    const k = damping * 5.0;
    const denom = 1 - Math.exp(-k);
    if (denom > 1e-6) {
      t = clampRange((1 - Math.exp(-k * t)) / denom, 0, 1);
    }
  }

  let shot: CameraShot = {
    pos: [
      lerpNum(safeFrom.pos[0], safeTo.pos[0], t),
      lerpNum(safeFrom.pos[1], safeTo.pos[1], t),
      lerpNum(safeFrom.pos[2], safeTo.pos[2], t),
    ],
    lookAt: [
      lerpNum(safeFrom.lookAt[0], safeTo.lookAt[0], t),
      lerpNum(safeFrom.lookAt[1], safeTo.lookAt[1], t),
      lerpNum(safeFrom.lookAt[2], safeTo.lookAt[2], t),
    ],
    fov: lerpNum(safeFrom.fov, safeTo.fov, t),
  };

  if (opts.previousShot) {
    shot = dampCameraShot(opts.previousShot, shot, damping, activeBounds);
  }

  return activeBounds ? clampCameraShot(shot, activeBounds) : shot;
}

/**
 * Compose a properly framed 9:16 shot around a character's position & facing angle.
 * `angleOffsetRad` orbits the camera around the character's facing direction (0 = dead-on front, 0.35 = 3/4 angle).
 * Pass `bounds` (in `options.bounds` or the 5th argument) for interior rooms to prevent wall occlusion.
 */
export function composeCharacterShot(
  charPos: [number, number, number],
  charRotY: number,
  shotType: ShotType = 'medium',
  options?: {
    angleOffsetRad?: number;
    distanceScale?: number;
    targetYAdjust?: number;
    cameraYAdjust?: number;
    bounds?: CameraBounds;
  },
  bounds?: CameraBounds,
): CameraShot {
  const preset = SHOT_PRESETS[shotType];
  const angle = charRotY + (options?.angleOffsetRad ?? 0.28);
  const dist = preset.distance * (options?.distanceScale ?? 1);
  const camY = charPos[1] + preset.cameraYOffset + (options?.cameraYAdjust ?? 0);
  const targetY = charPos[1] + preset.targetYOffset + (options?.targetYAdjust ?? 0);
  const activeBounds = bounds ?? options?.bounds;

  const shot: CameraShot = {
    pos: [
      charPos[0] + Math.sin(angle) * dist,
      camY,
      charPos[2] + Math.cos(angle) * dist,
    ],
    lookAt: [charPos[0], targetY, charPos[2]],
    fov: preset.fov,
  };
  return activeBounds ? clampCameraShot(shot, activeBounds) : shot;
}

/**
 * Compose a 2-character or group conversation shot that keeps both characters
 * comfortably inside the 9:16 frame with surrounding environment context.
 * Pass `bounds` for interior rooms to keep the camera inside room walls.
 */
export function composeGroupShot(
  positions: Array<[number, number, number]>,
  shotType: 'veryWideEstablishing' | 'establishingWide' | 'fullBody' | 'medium' = 'fullBody',
  cameraDirectionRad = 0,
  distanceScale = 1.0,
  bounds?: CameraBounds,
): CameraShot {
  const preset = SHOT_PRESETS[shotType];
  let cx = 0;
  let cy = 0;
  let cz = 0;
  for (const p of positions) {
    cx += p[0];
    cy += p[1];
    cz += p[2];
  }
  const n = Math.max(1, positions.length);
  cx /= n;
  cy /= n;
  cz /= n;

  // Compute horizontal spread so wide groups automatically get extra distance
  let maxSpread = 0;
  for (const p of positions) {
    const dx = p[0] - cx;
    const dz = p[2] - cz;
    maxSpread = Math.max(maxSpread, Math.hypot(dx, dz));
  }
  const dist = (preset.distance + maxSpread * 1.4) * distanceScale;

  const shot: CameraShot = {
    pos: [
      cx + Math.sin(cameraDirectionRad) * dist,
      cy + preset.cameraYOffset,
      cz + Math.cos(cameraDirectionRad) * dist,
    ],
    lookAt: [cx, cy + preset.targetYOffset, cz],
    fov: preset.fov,
  };
  return bounds ? clampCameraShot(shot, bounds) : shot;
}

/**
 * Compose a smooth tracking shot that follows a moving character while keeping
 * rich environmental context visible around them.
 * Pass optional `bounds` for interior tracking shots.
 */
export function composeTrackingShot(
  charPos: [number, number, number],
  offsetFromChar: [number, number, number],
  lookAheadOffset: [number, number, number] = [0, 2.0, 0],
  fov = 44,
  bounds?: CameraBounds,
): CameraShot {
  const shot: CameraShot = {
    pos: [
      charPos[0] + offsetFromChar[0],
      charPos[1] + offsetFromChar[1],
      charPos[2] + offsetFromChar[2],
    ],
    lookAt: [
      charPos[0] + lookAheadOffset[0],
      charPos[1] + lookAheadOffset[1],
      charPos[2] + lookAheadOffset[2],
    ],
    fov,
  };
  return bounds ? clampCameraShot(shot, bounds) : shot;
}

/**
 * Over-the-shoulder shot framing `targetPos` past the shoulder of `anchorPos`.
 * Ideal for tense dialogue, reveals, and 1.8-2.6s active-speaker cuts.
 */
export function composeOverShoulderShot(
  anchorPos: [number, number, number],
  targetPos: [number, number, number],
  options?: {
    side?: 'left' | 'right';
    backDistance?: number;
    shoulderOffset?: number;
    cameraYOffset?: number;
    targetYOffset?: number;
    fov?: number;
    bounds?: CameraBounds;
  },
): CameraShot {
  const dx = targetPos[0] - anchorPos[0];
  const dz = targetPos[2] - anchorPos[2];
  const len = Math.max(1e-4, Math.hypot(dx, dz));
  const fx = dx / len;
  const fz = dz / len;
  const rightX = -fz;
  const rightZ = fx;
  const sideSign = options?.side === 'left' ? -1 : 1;
  const back = options?.backDistance ?? 3.6;
  const lateral = (options?.shoulderOffset ?? 1.15) * sideSign;
  const shot: CameraShot = {
    pos: [
      anchorPos[0] - fx * back + rightX * lateral,
      anchorPos[1] + (options?.cameraYOffset ?? SHOT_PRESETS.overShoulder.cameraYOffset),
      anchorPos[2] - fz * back + rightZ * lateral,
    ],
    lookAt: [
      targetPos[0],
      targetPos[1] + (options?.targetYOffset ?? SHOT_PRESETS.overShoulder.targetYOffset),
      targetPos[2],
    ],
    fov: options?.fov ?? SHOT_PRESETS.overShoulder.fov,
  };
  return options?.bounds ? clampCameraShot(shot, options.bounds) : shot;
}

/**
 * Low-angle hero shot looking slightly upward to make the MC feel powerful and iconic.
 */
export function composeLowAngleHeroShot(
  charPos: [number, number, number],
  charRotY: number,
  options?: {
    angleOffsetRad?: number;
    distanceScale?: number;
    cameraYOffset?: number;
    targetYOffset?: number;
    fov?: number;
    bounds?: CameraBounds;
  },
): CameraShot {
  const preset = SHOT_PRESETS.lowAngleHero;
  const angle = charRotY + (options?.angleOffsetRad ?? 0.22);
  const dist = preset.distance * (options?.distanceScale ?? 1);
  const shot: CameraShot = {
    pos: [
      charPos[0] + Math.sin(angle) * dist,
      charPos[1] + (options?.cameraYOffset ?? preset.cameraYOffset),
      charPos[2] + Math.cos(angle) * dist,
    ],
    lookAt: [
      charPos[0],
      charPos[1] + (options?.targetYOffset ?? preset.targetYOffset),
      charPos[2],
    ],
    fov: options?.fov ?? preset.fov,
  };
  return options?.bounds ? clampCameraShot(shot, options.bounds) : shot;
}

/**
 * Dramatic upward-tilted reveal shot for towering monsters, titans, or giant hero props.
 */
export function composeToweringRevealShot(
  subjectPos: [number, number, number],
  cameraDirectionRad = 0.22,
  options?: {
    distance?: number;
    cameraYOffset?: number;
    targetYOffset?: number;
    fov?: number;
    bounds?: CameraBounds;
  },
): CameraShot {
  const preset = SHOT_PRESETS.toweringReveal;
  const dist = options?.distance ?? preset.distance;
  const shot: CameraShot = {
    pos: [
      subjectPos[0] + Math.sin(cameraDirectionRad) * dist,
      subjectPos[1] + (options?.cameraYOffset ?? preset.cameraYOffset),
      subjectPos[2] + Math.cos(cameraDirectionRad) * dist,
    ],
    lookAt: [
      subjectPos[0],
      subjectPos[1] + (options?.targetYOffset ?? preset.targetYOffset),
      subjectPos[2],
    ],
    fov: options?.fov ?? preset.fov,
  };
  return options?.bounds ? clampCameraShot(shot, options.bounds) : shot;
}

/**
 * Tight punch-in reaction shot tuned for quick 1.8-2.6s twist/shock/smirk beats.
 */
export function composeReactionPunchShot(
  charPos: [number, number, number],
  charRotY: number,
  options?: {
    angleOffsetRad?: number;
    distanceScale?: number;
    fov?: number;
    bounds?: CameraBounds;
  },
): CameraShot {
  const preset = SHOT_PRESETS.reactionPunch;
  const angle = charRotY + (options?.angleOffsetRad ?? 0.14);
  const dist = preset.distance * (options?.distanceScale ?? 1);
  const shot: CameraShot = {
    pos: [
      charPos[0] + Math.sin(angle) * dist,
      charPos[1] + preset.cameraYOffset,
      charPos[2] + Math.cos(angle) * dist,
    ],
    lookAt: [charPos[0], charPos[1] + preset.targetYOffset, charPos[2]],
    fov: options?.fov ?? preset.fov,
  };
  return options?.bounds ? clampCameraShot(shot, options.bounds) : shot;
}

/**
 * Sweeping wide calamity shot framing a massive monster/event with the hero in foreground scale.
 */
export function composeWideCalamityShot(
  centerPos: [number, number, number],
  cameraDirectionRad = 0.35,
  options?: {
    distance?: number;
    cameraYOffset?: number;
    targetYOffset?: number;
    fov?: number;
    bounds?: CameraBounds;
  },
): CameraShot {
  const preset = SHOT_PRESETS.wideCalamity;
  const dist = options?.distance ?? preset.distance;
  const shot: CameraShot = {
    pos: [
      centerPos[0] + Math.sin(cameraDirectionRad) * dist,
      centerPos[1] + (options?.cameraYOffset ?? preset.cameraYOffset),
      centerPos[2] + Math.cos(cameraDirectionRad) * dist,
    ],
    lookAt: [
      centerPos[0],
      centerPos[1] + (options?.targetYOffset ?? preset.targetYOffset),
      centerPos[2],
    ],
    fov: options?.fov ?? preset.fov,
  };
  return options?.bounds ? clampCameraShot(shot, options.bounds) : shot;
}

/**
 * Deterministic impact micro-shake + FOV punch-zoom for slams, reveals, and twist beats.
 * Uses FOV compression for punch-zoom so the camera never clips into interior walls.
 */
export function applyCameraImpact(
  shot: CameraShot,
  localFrame: number,
  options?: {
    shakeStrength?: number;
    punchFov?: number;
    decayFrames?: number;
    seed?: number;
  },
): CameraShot {
  if (localFrame < 0) return shot;
  const decayFrames = Math.max(1, options?.decayFrames ?? 12);
  if (localFrame > decayFrames * 3.2) return shot;

  const strength = options?.shakeStrength ?? 0;
  const punchFov = options?.punchFov ?? 0;
  const seed = options?.seed ?? 0;

  const env = Math.exp(-localFrame / (decayFrames * 0.55));
  // Fast 2-frame snap-in on punch-zoom, smooth release
  const punchEnv =
    punchFov > 0
      ? Math.min(1, localFrame / 2.2) * Math.exp(-Math.max(0, localFrame - 2) / (decayFrames * 0.9))
      : 0;

  const sx =
    strength > 0 ? Math.sin((localFrame + seed) * 2.15) * strength * env : 0;
  const sy =
    strength > 0 ? Math.cos((localFrame + seed) * 2.85 + 0.7) * strength * 0.78 * env : 0;
  const nextFov = Math.max(26, shot.fov - punchFov * punchEnv);

  return {
    pos: [shot.pos[0] + sx, shot.pos[1] + sy, shot.pos[2]],
    lookAt: [shot.lookAt[0] + sx * 0.35, shot.lookAt[1] + sy * 0.35, shot.lookAt[2]],
    fov: nextFov,
  };
}

/**
 * Drop-in Remotion ThreeCanvas camera controller that synchronously updates
 * position, lookAt, fov, and triggers `gl.render(scene, camera)` for frameloop="never".
 */
export const CinematicCamera: React.FC<CameraShot> = ({pos, lookAt, fov}) => {
  const {camera, gl, scene} = useThree();
  useLayoutEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    if ('fov' in camera && typeof camera.fov === 'number') {
      (camera as {fov: number}).fov = fov;
    }
    camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    camera.updateProjectionMatrix();
    const renderFn = scene.userData.__renderPostProcessing as (() => void) | undefined;
    if (renderFn) {
      renderFn();
    } else {
      gl.render(scene, camera);
    }
  }, [camera, gl, scene, pos[0], pos[1], pos[2], lookAt[0], lookAt[1], lookAt[2], fov]);
  return null;
};
