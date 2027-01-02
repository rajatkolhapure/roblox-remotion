export const POSE_IDS = [
  'idle',
  'walk',
  'run',
  'talk',
  'wave',
  'shocked',
  'point',
  'sit',
  'think',
  'scared',
  'laugh',
  'angry',
  'sad',
  'nod',
  'crossedArms',
  'handsOnHips',
  'handsBehindBack',
  'slowClap',
  'shrug',
  'facepalm',
  'celebrate',
  'stopHand',
  'leanIn',
  'holdPhone',
] as const;

export type PoseName = (typeof POSE_IDS)[number];

export type Vec3Tuple = [number, number, number];

export interface RigPoseState {
  torsoPosOffset: Vec3Tuple;
  torsoRot: Vec3Tuple;
  neckRot: Vec3Tuple;
  leftShoulderRot: Vec3Tuple;
  rightShoulderRot: Vec3Tuple;
  leftHipRot: Vec3Tuple;
  rightHipRot: Vec3Tuple;
}

export type PoseEasing = 'linear' | 'smoothstep' | 'smootherstep' | 'easeOutBack';

export interface PoseKeyframeSpec {
  atFrame: number;
  pose: PoseName;
  /** Number of frames to smoothly blend into this pose (default 12) */
  blendFrames?: number;
  /** Optional easing curve for this transition */
  easing?: PoseEasing;
  /** Optional travel distance metadata (world units) for distance-locked walk/run keyframes */
  distance?: number;
  /** Optional stride length metadata (world units per step) for distance-locked walk/run keyframes */
  strideLength?: number;
  /** Optional walk segment end frame used with `distance` to derive smootherstep arc length */
  walkEndFrame?: number;
}

export interface EvaluatePoseOptions {
  /** Gesture amplitude multiplier for `talk` (default 1) */
  intensity?: number;
  /** Leg height ratio vs standard R6 leg height (2.0) for `sit` torso offset and foot grounding (default 1) */
  legScale?: number;
  /** Explicit stride phase in radians for distance-locked `walk`/`run` (overrides frame/fps time cycle) */
  stridePhase?: number;
  /** Normalized speed factor in [0, 1] scaling forward lean, counter-rotation, and sway on `walk`/`run` (default 1) */
  speedFactor?: number;
}

export interface PoseSequenceOptions extends EvaluatePoseOptions {
  /** Default easing curve when a keyframe does not specify one (default 'smootherstep') */
  easing?: PoseEasing;
}

export interface WalkPathOptions {
  /** Threshold at start/end progress where `isMoving` becomes false (default 0.02) */
  stopThreshold?: number;
  /** Normalized progress window [0.02..0.45] for smooth start ramp-in and walk-to-idle settling (default 0.16) */
  settleWindow?: number;
  /** Optional starting yaw angle (radians) to smoothly turn toward travel direction */
  fromRotY?: number;
  /** Optional ending yaw angle (radians) to smoothly settle toward at walk end */
  endRotY?: number;
  /** Fallback yaw angle if `from` and `to` coincide (default 0) */
  fallbackRotY?: number;
  /** Locomotion pose while moving (default 'walk') */
  movePose?: 'walk' | 'run';
  /** Resting pose before locomotion begins (default 'idle') */
  startPose?: PoseName;
  /** Resting pose after walk-to-idle settling completes (default 'idle') */
  endPose?: PoseName;
  /** World-space distance per half-cycle step (default 1.95 for walk, 2.75 for run) */
  strideLength?: number;
  /** Optional cumulative arc length override (world units) for curved/multi-segment paths */
  distanceTraveled?: number;
}

export interface WalkPathResult {
  position: Vec3Tuple;
  rotY: number;
  isMoving: boolean;
  /** Normalized instantaneous speed factor in [0, 1] matching quintic ease-in-out */
  speedFactor: number;
  /** Smooth stride envelope in [0, 1] (0 at start/end rest, 1 at full walk/run cruise) */
  strideWeight: number;
  /** Smooth [0, 1] progress through the walk-to-idle settle window at the end of the path */
  settleProgress: number;
  /** Cumulative horizontal arc length traveled so far (world units) */
  distanceTraveled: number;
  /** Total horizontal distance between `from` and `to` (world units) */
  totalDistance: number;
  /** Distance-locked stride phase in radians: `(distanceTraveled / strideLength) * Math.PI` */
  stridePhase: number;
  /** Effective stride length used to lock foot steps to distance traveled */
  strideLength: number;
  /** Suggested discrete pose name for callers using `<RobloxSeedCharacter pose={...} />` */
  suggestedPose: PoseName;
  /** Evaluate stride-damped, distance-locked rig pose with foot grounding and seamless settle (zero snap) */
  evaluateRigPose: (frame: number, fps: number, phaseOffset?: number) => RigPoseState;
}

export interface WalkPoseOptions {
  /** Locomotion pose while walking (default 'walk') */
  movePose?: 'walk' | 'run';
  /** Resting pose at t=0 (default 'idle') */
  startPose?: PoseName;
  /** Resting pose at t=1 (default 'idle') */
  endPose?: PoseName;
  /** Normalized progress window [0.02..0.45] for ramp-in and walk-to-idle settling (default 0.16) */
  settleWindow?: number;
  /** World-space distance per step (default 1.95 for walk, 2.75 for run) */
  strideLength?: number;
  /** Cumulative arc length traveled (world units); locks walk/run phase to distance instead of wall-clock time */
  distanceTraveled?: number;
  /** Optional total path distance (world units); computes `distanceTraveled = totalDistance * smootherstep(progress)` when `distanceTraveled` is omitted */
  totalDistance?: number;
  /** Optional explicit stride phase in radians (takes priority over `distanceTraveled` and frame/fps) */
  stridePhase?: number;
  /** Optional normalized speed factor in [0, 1] scaling forward lean, twist, and sway */
  speedFactor?: number;
  /** Optional leg height ratio vs standard R6 leg height (2.0) for foot grounding (default 1) */
  legScale?: number;
}

export interface WalkToIdlePosesOptions {
  startFrame: number;
  endFrame: number;
  movePose?: 'walk' | 'run';
  startPose?: PoseName;
  endPose?: PoseName;
  /** Frames to ease out of `startPose` into `movePose` (default 8) */
  startBlendFrames?: number;
  /** Frames before `endFrame` to smoothly settle from walk into `endPose` (default 14) */
  settleFrames?: number;
  /** Optional travel distance (world units) for plant-aligned settle timing & distance-locked phase metadata */
  distance?: number;
  /** Optional world-space distance per step (default 1.95 for walk, 2.75 for run) */
  strideLength?: number;
  /** Optional FPS used to align settle timing to a natural foot-plant crossing when `distance` is omitted (default 30) */
  fps?: number;
}

/** Standard R6 geometry constants (local rig units before character scale) */
export const R6_LEG_HEIGHT = 2.0;
const R6_TORSO_REST_Y = 3.0;
const R6_HIP_OFFSET_X = 0.5;
const R6_HIP_OFFSET_Y = -1.0;
const R6_FOOT_HALF_W = 0.5;
/** Effective rounded shoe footprint along Z (+0.05 shoe forward offset, rounded bevel pulled slightly inside sharp edge) */
const R6_FOOT_BACK = 0.52;
const R6_FOOT_FRONT = 0.58;

/** Default world-space travel distance per half-cycle step (phase advances by Math.PI per step) */
export const DEFAULT_WALK_STRIDE_LENGTH = 1.95;
export const DEFAULT_RUN_STRIDE_LENGTH = 2.75;

const WALK_TIME_FREQ = 5.6;
const RUN_TIME_FREQ = 10.2;

function getDefaultStrideLength(movePose: 'walk' | 'run'): number {
  return movePose === 'run' ? DEFAULT_RUN_STRIDE_LENGTH : DEFAULT_WALK_STRIDE_LENGTH;
}

function resolvePositiveStrideLength(
  movePose: 'walk' | 'run',
  strideLength?: number,
): number {
  if (strideLength !== undefined && Number.isFinite(strideLength) && strideLength > 0.05) {
    return strideLength;
  }
  return getDefaultStrideLength(movePose);
}

/** Rotate vector `p` by Three.js intrinsic Euler `'XYZ'` (M = Rx * Ry * Rz, so Z -> Y -> X). */
function rotateEulerXYZ(p: Vec3Tuple, r: Vec3Tuple): Vec3Tuple {
  const [x, y, z] = p;
  const cx = Math.cos(r[0]);
  const sx = Math.sin(r[0]);
  const cy = Math.cos(r[1]);
  const sy = Math.sin(r[1]);
  const cz = Math.cos(r[2]);
  const sz = Math.sin(r[2]);

  // Rz
  const x1 = x * cz - y * sz;
  const y1 = x * sz + y * cz;
  const z1 = z;
  // Ry
  const x2 = x1 * cy + z1 * sy;
  const y2 = y1;
  const z2 = -x1 * sy + z1 * cy;
  // Rx
  const x3 = x2;
  const y3 = y2 * cx - z2 * sx;
  const z3 = y2 * sx + z2 * cx;
  return [x3, y3, z3];
}

/**
 * Compute world-Y coordinate (character root space, ground = 0, before `torsoPosOffset[1]`)
 * of the lowest foot corner across both R6 legs including hip/torso rotations and rounded shoe depth.
 * Negating this value (`-lo`) gives the exact `torsoPosOffset[1]` needed to keep the planted foot flush on y = 0.
 */
export function computeLowestFootY(
  torsoRot: Vec3Tuple,
  leftHipRot: Vec3Tuple,
  rightHipRot: Vec3Tuple,
  legScale = 1,
): number {
  const safeLegScale = Number.isFinite(legScale) && legScale > 0 ? legScale : 1;
  const legH = R6_LEG_HEIGHT * safeLegScale;
  const baseTorsoY = R6_TORSO_REST_Y + R6_LEG_HEIGHT * (safeLegScale - 1);
  let lo = Infinity;

  const legs: Array<[number, Vec3Tuple]> = [
    [R6_HIP_OFFSET_X, leftHipRot],
    [-R6_HIP_OFFSET_X, rightHipRot],
  ];

  for (let i = 0; i < legs.length; i++) {
    const [hipX, hipRot] = legs[i];
    for (let sx = -1; sx <= 1; sx += 2) {
      const fx = sx * R6_FOOT_HALF_W;
      for (const fz of [-R6_FOOT_BACK, R6_FOOT_FRONT]) {
        const inHip = rotateEulerXYZ([fx, -legH, fz], hipRot);
        const inTorso: Vec3Tuple = [inHip[0] + hipX, inHip[1] + R6_HIP_OFFSET_Y, inHip[2]];
        const inWorld = rotateEulerXYZ(inTorso, torsoRot);
        const worldY = baseTorsoY + inWorld[1];
        if (worldY < lo) lo = worldY;
      }
    }
  }
  return Number.isFinite(lo) ? lo : 0;
}

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(1, v));
}

export function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

/** Quintic C2-continuous ease-in-out curve (zero velocity and acceleration at endpoints) */
export function smootherstep(t: number): number {
  const c = clamp01(t);
  return c * c * c * (c * (c * 6 - 15) + 10);
}

/** Crisp overshoot ease-out curve for punchy impact beats (shocked, point, handsOnHips) */
export function easeOutBack(t: number): number {
  const c = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

/** Smooth C-infinity double-frequency bounce in [0, 1] (replaces sharp Math.abs(Math.sin) V-cusps) */
function smoothBounce(angle: number): number {
  return (1 - Math.cos(angle * 2)) * 0.5;
}

function easeInOut(t: number, easing: PoseEasing = 'smootherstep'): number {
  if (easing === 'linear') return clamp01(t);
  if (easing === 'smoothstep') return smoothstep(t);
  if (easing === 'easeOutBack') return easeOutBack(t);
  return smootherstep(t);
}

function lerpVec3(a: Vec3Tuple, b: Vec3Tuple, t: number): Vec3Tuple {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function lerpAngleShortest(a: number, b: number, t: number): number {
  const twoPi = Math.PI * 2;
  let diff = ((b - a + Math.PI) % twoPi + twoPi) % twoPi - Math.PI;
  if (diff < -Math.PI) diff += twoPi;
  return a + diff * clamp01(t);
}

/**
 * Smoothly blend between two rig pose states using quintic ease-in-out interpolation (default)
 * so transitions start and settle without abrupt pose snaps.
 */
export function blendPose(
  a: RigPoseState,
  b: RigPoseState,
  progress: number,
  options?: {easing?: PoseEasing},
): RigPoseState {
  const t = easeInOut(progress, options?.easing ?? 'smootherstep');
  return {
    torsoPosOffset: lerpVec3(a.torsoPosOffset, b.torsoPosOffset, t),
    torsoRot: lerpVec3(a.torsoRot, b.torsoRot, t),
    neckRot: lerpVec3(a.neckRot, b.neckRot, t),
    leftShoulderRot: lerpVec3(a.leftShoulderRot, b.leftShoulderRot, t),
    rightShoulderRot: lerpVec3(a.rightShoulderRot, b.rightShoulderRot, t),
    leftHipRot: lerpVec3(a.leftHipRot, b.leftHipRot, t),
    rightHipRot: lerpVec3(a.rightHipRot, b.rightHipRot, t),
  };
}

/**
 * Evaluate a walk/run pose at normalized path `progress` with smooth ease-in departure,
 * optional distance-locked stride phase (preventing foot sliding during smootherstep acceleration/deceleration),
 * lowest-foot `-lo` Y grounding, and natural walk-to-idle settling without mid-stride snaps.
 */
export function evaluateWalkPose(
  progress: number,
  frame: number,
  fps: number,
  options?: WalkPoseOptions & {phaseOffset?: number},
): RigPoseState {
  const raw = clamp01(progress);
  const eased = smootherstep(raw);
  const window = Math.max(0.02, Math.min(0.45, options?.settleWindow ?? 0.16));
  const phaseOffset = Number.isFinite(options?.phaseOffset) ? (options?.phaseOffset ?? 0) : 0;
  const movePose = options?.movePose ?? 'walk';
  const startPose = options?.startPose ?? 'idle';
  const endPose = options?.endPose ?? 'idle';
  const legScale =
    options?.legScale !== undefined && Number.isFinite(options.legScale)
      ? Math.max(0.4, Math.min(2.5, options.legScale))
      : 1;

  const rampIn = raw < window ? smootherstep(raw / window) : 1;
  const settleOut = raw > 1 - window ? smootherstep((raw - (1 - window)) / window) : 0;
  const strideWeight = clamp01(rampIn * (1 - settleOut));

  const strideLength = resolvePositiveStrideLength(movePose, options?.strideLength);
  let stridePhase: number | undefined;
  if (options?.stridePhase !== undefined && Number.isFinite(options.stridePhase)) {
    stridePhase = options.stridePhase + phaseOffset;
  } else if (
    options?.distanceTraveled !== undefined &&
    Number.isFinite(options.distanceTraveled)
  ) {
    stridePhase = (Math.max(0, options.distanceTraveled) / strideLength) * Math.PI + phaseOffset;
  } else if (options?.totalDistance !== undefined && Number.isFinite(options.totalDistance)) {
    const dist = Math.max(0, options.totalDistance) * eased;
    stridePhase = (dist / strideLength) * Math.PI + phaseOffset;
  }

  const speedFactor =
    options?.speedFactor !== undefined && Number.isFinite(options.speedFactor)
      ? clamp01(options.speedFactor)
      : strideWeight;

  const moveState = evaluatePose(movePose, frame, fps, phaseOffset, {
    legScale,
    stridePhase,
    speedFactor,
  });
  const restPose = raw <= 0.5 ? startPose : endPose;
  const restState = evaluatePose(restPose, frame, fps, phaseOffset, {legScale});

  if (strideWeight <= 0) {
    return restState;
  }

  // `strideWeight` is already quintic-eased, so linear blend avoids double-sharpening the curve
  const blended = blendPose(restState, moveState, strideWeight, {easing: 'linear'});

  // Re-ground the lowest foot corner on the nonlinearly blended pose (skip sit transitions)
  if (restPose !== 'sit') {
    const lo = computeLowestFootY(
      blended.torsoRot,
      blended.leftHipRot,
      blended.rightHipRot,
      legScale,
    );
    blended.torsoPosOffset = [
      blended.torsoPosOffset[0],
      -lo,
      blended.torsoPosOffset[2],
    ];
  }

  return blended;
}

/**
 * Generate a smooth `PoseKeyframeSpec[]` timeline (for `<RobloxSeedCharacter poses={...} />`)
 * that eases smoothly into walking/running and settles back to `endPose` at a plant-aligned frame
 * before `endFrame` so characters finish balanced instead of stopping mid-stride.
 */
export function createWalkToIdlePoses(options: WalkToIdlePosesOptions): PoseKeyframeSpec[] {
  const startFrame = Math.round(options.startFrame);
  const endFrame = Math.max(startFrame + 1, Math.round(options.endFrame));
  const duration = endFrame - startFrame;
  const movePose = options.movePose ?? 'walk';
  const startPose = options.startPose ?? 'idle';
  const endPose = options.endPose ?? 'idle';
  const safeFps =
    options.fps !== undefined && Number.isFinite(options.fps) && options.fps > 0
      ? options.fps
      : 30;
  const hasDistance =
    options.distance !== undefined && Number.isFinite(options.distance) && options.distance > 0;
  const strideLength = resolvePositiveStrideLength(movePose, options.strideLength);

  const startBlend = Math.min(
    Math.max(0, Math.round(options.startBlendFrames ?? 8)),
    Math.floor(duration * 0.35),
  );
  const rawSettleFrames = Math.min(
    Math.max(4, Math.round(options.settleFrames ?? 14)),
    Math.max(4, Math.floor(duration * 0.45)),
  );
  let settleFrames = Math.min(rawSettleFrames, Math.max(1, duration - 1));
  let settleStart = Math.max(startFrame + 1, endFrame - settleFrames);

  // Align settleStart to a balanced foot-plant passing phase (sin(phase) === 0, phase = n * PI)
  const minSettleStart = Math.min(endFrame - 1, startFrame + Math.max(1, startBlend));
  const maxSettleStart = Math.max(minSettleStart, endFrame - Math.min(4, duration - 1));
  if (hasDistance && duration >= 8) {
    const totalDist = options.distance as number;
    const totalSteps = totalDist / strideLength;
    const targetStep = Math.max(1, Math.round(totalSteps));
    const targetDistRatio = clamp01(targetStep / Math.max(totalSteps, 0.001));
    // Search normalized progress for the smootherstep value nearest the balanced plant step
    let bestP = 1 - settleFrames / duration;
    let bestErr = Infinity;
    for (let i = 0; i <= 40; i++) {
      const p = i / 40;
      const err = Math.abs(smootherstep(p) - targetDistRatio);
      if (err < bestErr) {
        bestErr = err;
        bestP = p;
      }
    }
    const candidate = Math.round(startFrame + bestP * duration);
    if (candidate >= minSettleStart && candidate <= maxSettleStart) {
      settleStart = candidate;
      settleFrames = Math.max(4, endFrame - settleStart);
    }
  } else if (duration >= 16) {
    const freq = movePose === 'run' ? RUN_TIME_FREQ : WALK_TIME_FREQ;
    const framesPerPlant = (Math.PI / freq) * safeFps;
    if (framesPerPlant > 2) {
      const idealSteps = (settleStart - startFrame) / framesPerPlant;
      const aligned = Math.round(startFrame + Math.round(idealSteps) * framesPerPlant);
      if (aligned >= minSettleStart && aligned <= maxSettleStart) {
        settleStart = aligned;
        settleFrames = Math.max(4, endFrame - settleStart);
      }
    }
  }

  const walkMeta: Partial<PoseKeyframeSpec> = hasDistance
    ? {
        distance: options.distance,
        strideLength,
        walkEndFrame: endFrame,
      }
    : {};

  const keyframes: PoseKeyframeSpec[] = [];
  if (startPose !== movePose && startBlend > 0 && startFrame + 1 < settleStart) {
    keyframes.push({atFrame: startFrame, pose: startPose, blendFrames: 0, easing: 'smootherstep'});
    keyframes.push({
      atFrame: startFrame + 1,
      pose: movePose,
      blendFrames: startBlend,
      easing: 'smootherstep',
      ...walkMeta,
    });
  } else {
    keyframes.push({
      atFrame: startFrame,
      pose: movePose,
      blendFrames: startBlend,
      easing: 'smootherstep',
      ...walkMeta,
    });
  }
  keyframes.push({
    atFrame: settleStart,
    pose: endPose,
    blendFrames: settleFrames,
    easing: 'smootherstep',
  });
  return keyframes;
}

/**
 * Evaluate a `PoseKeyframeSpec[]` timeline with cascading ease transitions
 * so overlapping or rapid pose changes never snap abruptly.
 */
export function evaluatePoseSequence(
  keyframes: ReadonlyArray<PoseKeyframeSpec>,
  frame: number,
  fps: number,
  phaseOffset = 0,
  defaultPose: PoseName = 'idle',
  options?: PoseSequenceOptions,
): RigPoseState {
  const evalOpts: EvaluatePoseOptions | undefined =
    options?.intensity !== undefined ||
    options?.legScale !== undefined ||
    options?.stridePhase !== undefined ||
    options?.speedFactor !== undefined
      ? {
          intensity: options.intensity,
          legScale: options.legScale,
          stridePhase: options.stridePhase,
          speedFactor: options.speedFactor,
        }
      : undefined;

  if (!keyframes || keyframes.length === 0) {
    return evaluatePose(defaultPose, frame, fps, phaseOffset, evalOpts);
  }
  const sorted = [...keyframes].sort((a, b) => a.atFrame - b.atFrame);
  let state = evaluatePose(defaultPose, frame, fps, phaseOffset, evalOpts);
  const defaultEasing = options?.easing ?? 'smootherstep';

  for (let i = 0; i < sorted.length; i++) {
    const kf = sorted[i];
    if (frame < kf.atFrame) break;
    let targetOpts = evalOpts;
    if (
      (kf.pose === 'walk' || kf.pose === 'run') &&
      kf.distance !== undefined &&
      Number.isFinite(kf.distance) &&
      kf.distance > 0 &&
      kf.walkEndFrame !== undefined &&
      kf.walkEndFrame > kf.atFrame
    ) {
      const p = clamp01((frame - kf.atFrame) / (kf.walkEndFrame - kf.atFrame));
      const distTraveled = kf.distance * smootherstep(p);
      const sLen = resolvePositiveStrideLength(kf.pose, kf.strideLength);
      const speed = clamp01(16 * p * p * (1 - p) * (1 - p));
      targetOpts = {
        ...evalOpts,
        stridePhase: (distTraveled / sLen) * Math.PI + phaseOffset,
        speedFactor: Math.max(0.25, speed),
      };
    }
    const target = evaluatePose(kf.pose, frame, fps, phaseOffset, targetOpts);
    const blendLen = kf.blendFrames ?? (i === 0 ? 0 : 12);
    const elapsed = frame - kf.atFrame;
    if (blendLen > 0 && elapsed < blendLen) {
      state = blendPose(state, target, elapsed / blendLen, {
        easing: kf.easing ?? defaultEasing,
      });
    } else {
      state = target;
    }
  }
  return state;
}

/**
 * Evaluate a natural quintic-eased locomotion path between two world positions.
 * Derives stride phase from actual cumulative arc length traveled (`phase = (distTraveled / strideLength) * Math.PI`)
 * so feet stay locked to the ground during smootherstep acceleration/deceleration with zero sliding.
 */
export function evaluateWalkPath(
  from: Vec3Tuple,
  to: Vec3Tuple,
  progress: number,
  options?: WalkPathOptions,
): WalkPathResult {
  const raw = clamp01(progress);
  const eased = smootherstep(raw);
  const dx = to[0] - from[0];
  const dz = to[2] - from[2];
  const distXZ = Math.hypot(dx, dz);
  const pathRotY = distXZ > 0.001 ? Math.atan2(dx, dz) : (options?.fallbackRotY ?? 0);

  const window = Math.max(0.02, Math.min(0.45, options?.settleWindow ?? 0.16));
  const rampIn = raw < window ? smootherstep(raw / window) : 1;
  const settleProgress = raw > 1 - window ? smootherstep((raw - (1 - window)) / window) : 0;
  const strideWeight = distXZ > 0.05 ? clamp01(rampIn * (1 - settleProgress)) : 0;

  let rotY = pathRotY;
  if (options?.fromRotY !== undefined && raw < window) {
    rotY = lerpAngleShortest(options.fromRotY, pathRotY, rampIn);
  }
  if (options?.endRotY !== undefined && raw > 1 - window) {
    rotY = lerpAngleShortest(rotY, options.endRotY, settleProgress);
  }

  const thresh = options?.stopThreshold ?? 0.02;
  // Normalized quintic derivative: 30*r^2*(1-r)^2 / 1.875 = 16*r^2*(1-r)^2 in [0, 1]
  const speedFactor = distXZ > 0.05 ? clamp01(16 * raw * raw * (1 - raw) * (1 - raw)) : 0;
  const isMoving = raw > thresh && raw < 1 - thresh && distXZ > 0.05;

  const movePose = options?.movePose ?? 'walk';
  const startPose = options?.startPose ?? 'idle';
  const endPose = options?.endPose ?? 'idle';
  const strideLength = resolvePositiveStrideLength(movePose, options?.strideLength);
  const distanceTraveled =
    options?.distanceTraveled !== undefined && Number.isFinite(options.distanceTraveled)
      ? Math.max(0, options.distanceTraveled)
      : distXZ * eased;
  const stridePhase =
    distXZ > 0.001 || options?.distanceTraveled !== undefined
      ? (distanceTraveled / strideLength) * Math.PI
      : 0;

  const suggestedPose: PoseName = isMoving
    ? movePose
    : raw <= thresh
      ? startPose
      : endPose;

  return {
    position: [
      from[0] + dx * eased,
      from[1] + (to[1] - from[1]) * eased,
      from[2] + dz * eased,
    ],
    rotY,
    isMoving,
    speedFactor,
    strideWeight,
    settleProgress,
    distanceTraveled,
    totalDistance: distXZ,
    stridePhase,
    strideLength,
    suggestedPose,
    evaluateRigPose: (frame: number, fps: number, phaseOffset = 0) =>
      evaluateWalkPose(raw, frame, fps, {
        movePose,
        startPose,
        endPose,
        settleWindow: window,
        strideLength,
        distanceTraveled,
        totalDistance: distXZ,
        stridePhase,
        speedFactor,
        phaseOffset,
      }),
  };
}

/**
 * Three.js R6 shoulder rotation sign convention (character faces +Z, Euler 'XYZ'):
 * - `LeftShoulder` (+X, viewer's right): `rz > 0` swings OUTWARD, `rz < 0` swings INWARD across chest.
 * - `RightShoulder` (-X, viewer's left): `rz < 0` swings OUTWARD, `rz > 0` swings INWARD across chest.
 * - Both shoulders: `rx < 0` swings FORWARD/UP (+Z -> +Y), `rx > 0` swings BACKWARD (-Z).
 */
export function evaluatePose(
  pose: PoseName,
  frame: number,
  fps: number,
  phaseOffset = 0,
  options?: EvaluatePoseOptions,
): RigPoseState {
  const safeFrame = Number.isFinite(frame) ? frame : 0;
  const safeFps = Number.isFinite(fps) && fps > 0 ? fps : 30;
  const safePhase = Number.isFinite(phaseOffset) ? phaseOffset : 0;
  const intensity =
    options?.intensity !== undefined && Number.isFinite(options.intensity)
      ? Math.max(0.2, Math.min(2.5, options.intensity))
      : 1;
  const legScale =
    options?.legScale !== undefined && Number.isFinite(options.legScale)
      ? Math.max(0.4, Math.min(2.5, options.legScale))
      : 1;
  const t = safeFrame / safeFps + safePhase;
  const speedFactor =
    options?.speedFactor !== undefined && Number.isFinite(options.speedFactor)
      ? clamp01(options.speedFactor)
      : 1;
  const explicitPhase =
    options?.stridePhase !== undefined && Number.isFinite(options.stridePhase)
      ? options.stridePhase
      : undefined;

  switch (pose) {
    case 'walk': {
      // Distance-locked phase when provided; fallback to natural time cycle otherwise
      const w = explicitPhase ?? t * WALK_TIME_FREQ;
      const swing = Math.sin(w);
      const cosW = Math.cos(w);
      const pulse2 = Math.cos(w * 2 + 0.6);
      const shoulderLift = Math.cos(w * 2 + 0.5);
      // Speed-scaled forward lean + counter-rotating hip/torso/head yaw (inspired by chars.js)
      const leanScale = 0.25 + 0.75 * speedFactor;
      const torsoPitch = (0.048 + 0.024 * pulse2) * leanScale;
      const torsoYaw = -swing * 0.125 * leanScale;
      const torsoRoll = -cosW * 0.042 * leanScale;
      const hipYawCounter = swing * 0.165 * leanScale;
      const hipLeanComp = -torsoPitch * 0.35;
      const torsoRot: Vec3Tuple = [torsoPitch, torsoYaw, torsoRoll];
      const leftHipRot: Vec3Tuple = [
        swing * 0.56 + hipLeanComp,
        hipYawCounter,
        0.02 + cosW * 0.02 * leanScale,
      ];
      const rightHipRot: Vec3Tuple = [
        -swing * 0.56 + hipLeanComp,
        hipYawCounter,
        -0.02 + cosW * 0.02 * leanScale,
      ];
      // Exact lowest-foot Y grounding (-lo) so planted foot sits flush on y = 0
      const lo = computeLowestFootY(torsoRot, leftHipRot, rightHipRot, legScale);
      const leftArmSwing = Math.sin(w + 0.08);
      const rightArmSwing = Math.sin(w - 0.06);
      return {
        torsoPosOffset: [cosW * 0.055 * leanScale, -lo, 0],
        torsoRot,
        neckRot: [
          (-0.028 + 0.02 * Math.cos(w * 2 + 1.2)) * leanScale,
          swing * 0.105 * leanScale,
          cosW * 0.028 * leanScale,
        ],
        // Asymmetric arm swing + subtle shoulder lift/flare keeping arms clear of torso
        leftShoulderRot: [
          -leftArmSwing * 0.56 * leanScale,
          leftArmSwing * 0.075,
          0.075 + 0.032 * shoulderLift + 0.026 * cosW * leanScale,
        ],
        rightShoulderRot: [
          rightArmSwing * 0.51 * leanScale,
          rightArmSwing * 0.065,
          -0.07 - 0.03 * shoulderLift + 0.024 * cosW * leanScale,
        ],
        leftHipRot,
        rightHipRot,
      };
    }

    case 'run': {
      const w = explicitPhase ?? t * RUN_TIME_FREQ;
      const swing = Math.sin(w);
      const cosW = Math.cos(w);
      const pulse2 = Math.cos(w * 2 + 0.6);
      const shoulderLift = Math.cos(w * 2 + 0.5);
      const leanScale = 0.3 + 0.7 * speedFactor;
      const torsoPitch = (0.175 + 0.042 * pulse2) * leanScale;
      const torsoYaw = -swing * 0.175 * leanScale;
      const torsoRoll = -cosW * 0.052 * leanScale;
      const hipYawCounter = swing * 0.22 * leanScale;
      const hipLeanComp = -torsoPitch * 0.35;
      const torsoRot: Vec3Tuple = [torsoPitch, torsoYaw, torsoRoll];
      const leftHipRot: Vec3Tuple = [
        swing * 0.86 + hipLeanComp,
        hipYawCounter,
        0.025 + cosW * 0.025 * leanScale,
      ];
      const rightHipRot: Vec3Tuple = [
        -swing * 0.86 + hipLeanComp,
        hipYawCounter,
        -0.025 + cosW * 0.025 * leanScale,
      ];
      const lo = computeLowestFootY(torsoRot, leftHipRot, rightHipRot, legScale);
      const leftArmSwing = Math.sin(w + 0.09);
      const rightArmSwing = Math.sin(w - 0.07);
      return {
        torsoPosOffset: [cosW * 0.07 * leanScale, -lo, 0],
        torsoRot,
        neckRot: [
          (-0.135 + 0.026 * Math.cos(w * 2 + 1.2)) * leanScale,
          swing * 0.14 * leanScale,
          cosW * 0.036 * leanScale,
        ],
        leftShoulderRot: [
          (-leftArmSwing * 0.94 - 0.18) * leanScale,
          leftArmSwing * 0.11,
          0.1 + 0.045 * shoulderLift + 0.03 * cosW * leanScale,
        ],
        rightShoulderRot: [
          (rightArmSwing * 0.88 - 0.14) * leanScale,
          rightArmSwing * 0.1,
          -0.095 - 0.042 * shoulderLift + 0.028 * cosW * leanScale,
        ],
        leftHipRot,
        rightHipRot,
      };
    }

    case 'talk': {
      // Wider asymmetric conversational gestures readable at `fullBody` & `medium`
      const g1 = Math.sin(t * 3.4);
      const g2 = Math.sin(t * 2.6 + 0.8);
      const nod = Math.sin(t * 4.2) * 0.05 * intensity;
      return {
        torsoPosOffset: [Math.sin(t * 1.3) * 0.014, Math.sin(t * 2.0) * 0.016, 0],
        torsoRot: [0.025, Math.sin(t * 1.1) * 0.048, Math.sin(t * 0.9) * 0.016],
        neckRot: [nod - 0.01, Math.sin(t * 1.4) * 0.085, Math.sin(t * 1.1) * 0.03],
        leftShoulderRot: [
          -0.28 + g1 * 0.2 * intensity,
          0.08,
          0.16 + Math.max(0, g1) * 0.12 * intensity,
        ],
        rightShoulderRot: [
          -0.66 + g2 * 0.28 * intensity,
          -0.1,
          -0.18 - Math.max(0, g2) * 0.14 * intensity,
        ],
        leftHipRot: [-0.02, 0, 0.025],
        rightHipRot: [0.03, 0, -0.025],
      };
    }

    case 'wave': {
      const wave = Math.sin(t * 7.2);
      return {
        torsoPosOffset: [0, Math.sin(t * 2.0) * 0.015, 0],
        torsoRot: [0, 0.06, -0.025],
        neckRot: [-0.02, -0.06, 0.05 + wave * 0.02],
        leftShoulderRot: [0.04, 0, 0.08],
        rightShoulderRot: [-2.08, 0, -0.3 + wave * 0.24],
        leftHipRot: [0, 0, 0.02],
        rightHipRot: [0, 0, -0.02],
      };
    }

    case 'shocked': {
      const tremor = Math.sin(t * 14.0) * 0.016;
      return {
        torsoPosOffset: [tremor * 0.6, 0.04 + smoothBounce(t * 2.5) * 0.028, 0],
        torsoRot: [-0.14, -0.06, tremor * 0.35],
        neckRot: [-0.12, 0.04 + tremor * 0.8, -0.04],
        // Asymmetric recoil: left arm slightly higher & wider than right
        leftShoulderRot: [-1.96, 0.14, 0.32 + tremor],
        rightShoulderRot: [-1.72, -0.1, -0.22 - tremor],
        leftHipRot: [-0.1, 0, 0.045],
        rightHipRot: [-0.05, 0, -0.035],
      };
    }

    case 'scared': {
      const tremble = Math.sin(t * 13.0) * 0.015;
      return {
        torsoPosOffset: [tremble * 0.55, -0.035 + Math.sin(t * 3.2) * 0.012, 0],
        torsoRot: [-0.1, 0.05 + Math.sin(t * 1.4) * 0.035, tremble * 0.25],
        neckRot: [0.06, Math.sin(t * 2.3) * 0.11, 0.035],
        // Asymmetric defensive shield pose
        leftShoulderRot: [-1.06 + tremble, 0.22, -0.24],
        rightShoulderRot: [-0.84 - tremble, -0.18, 0.16],
        leftHipRot: [0.09, 0, 0.045],
        rightHipRot: [-0.07, 0, -0.035],
      };
    }

    case 'think': {
      const sway = Math.sin(t * 1.1) * 0.02;
      return {
        torsoPosOffset: [sway * 0.4, Math.sin(t * 1.8) * 0.012, 0],
        torsoRot: [0.03, -0.06 + sway, 0.015],
        neckRot: [0.09, 0.1 + sway, -0.07],
        leftShoulderRot: [0.08, 0, 0.09],
        rightShoulderRot: [-1.28 + Math.sin(t * 1.8) * 0.025, -0.32, 0.24],
        leftHipRot: [-0.02, 0, 0.02],
        rightHipRot: [0.03, 0, -0.02],
      };
    }

    case 'laugh': {
      const laughWave = Math.sin(t * 7.5);
      const bob = smoothBounce(t * 3.75) * 0.05;
      return {
        torsoPosOffset: [Math.sin(t * 2.1) * 0.012, bob, 0],
        torsoRot: [-0.12 - laughWave * 0.04, 0.04, -0.025],
        neckRot: [-0.14 + laughWave * 0.045, Math.sin(t * 1.8) * 0.06, 0.03],
        // Asymmetric laugh: right arm clutches higher than left
        leftShoulderRot: [-0.46 + laughWave * 0.12, 0.06, 0.26],
        rightShoulderRot: [-0.68 - laughWave * 0.14, -0.08, -0.18],
        leftHipRot: [0.05, 0, 0.025],
        rightHipRot: [-0.04, 0, -0.02],
      };
    }

    case 'angry': {
      const pulse = Math.sin(t * 4.2) * 0.04;
      return {
        torsoPosOffset: [0, smoothBounce(t * 1.6) * 0.016, 0],
        // Stronger forward lean + slight confrontational twist
        torsoRot: [0.14, -0.05 + Math.sin(t * 1.4) * 0.03, 0.015],
        neckRot: [0.08, 0.04, Math.sin(t * 1.8) * 0.03],
        // Raised/flared asymmetric arms so `angry` clearly reads at wide shots
        leftShoulderRot: [-0.66 + pulse, 0.1, 0.34],
        rightShoulderRot: [-0.78 - pulse, -0.12, -0.28],
        leftHipRot: [-0.09, 0, 0.05],
        rightHipRot: [0.1, 0, -0.045],
      };
    }

    case 'sad': {
      const sigh = Math.sin(t * 1.4);
      return {
        torsoPosOffset: [0, -0.055 + sigh * 0.015, 0],
        // Deepened slump + slight defeated twist
        torsoRot: [0.19, 0.035, 0.025],
        neckRot: [0.28 + sigh * 0.03, Math.sin(t * 0.6) * 0.055, -0.04],
        // Asymmetric inward drooping arms
        leftShoulderRot: [0.16, 0.06, -0.06],
        rightShoulderRot: [0.22, -0.04, 0.04],
        leftHipRot: [0.02, 0, 0.025],
        rightHipRot: [-0.02, 0, -0.02],
      };
    }

    case 'nod': {
      // Boosted amplitude (0.19 rad) + subtle torso follow-through for wide-shot readability
      const nodWave = Math.sin(t * 3.8);
      const nod = nodWave * 0.19;
      return {
        torsoPosOffset: [0, Math.sin(t * 1.9) * 0.014, 0],
        torsoRot: [0.03 + nodWave * 0.045, Math.sin(t * 0.7) * 0.03, 0],
        neckRot: [0.05 + nod, Math.sin(t * 0.9) * 0.045, 0.02],
        leftShoulderRot: [0.05, 0, 0.07],
        rightShoulderRot: [-0.09, 0, -0.08],
        leftHipRot: [-0.02, 0, 0.02],
        rightHipRot: [0.02, 0, -0.02],
      };
    }

    case 'crossedArms': {
      // Arms folded cleanly INWARD across mid-chest (not forward like a zombie):
      // Left (+X) uses negative rz, Right (-X) uses positive rz to swing across torso.
      // Slight vertical/depth offset tucks right forearm cleanly beneath left.
      const breath = Math.sin(t * 1.6);
      return {
        torsoPosOffset: [0, breath * 0.012, 0],
        torsoRot: [-0.03, Math.sin(t * 0.5) * 0.025, 0],
        neckRot: [0.01, Math.sin(t * 0.7) * 0.06, 0],
        leftShoulderRot: [-0.96 + breath * 0.02, 0.25, -0.96],
        rightShoulderRot: [-0.84 - breath * 0.02, -0.25, 0.94],
        leftHipRot: [-0.02, 0, 0.03],
        rightHipRot: [0.02, 0, -0.03],
      };
    }

    case 'handsOnHips': {
      const breath = Math.sin(t * 1.7);
      return {
        torsoPosOffset: [Math.sin(t * 0.6) * 0.015, breath * 0.014, 0],
        torsoRot: [-0.04, Math.sin(t * 0.6) * 0.03, 0],
        neckRot: [-0.02, Math.sin(t * 0.8) * 0.055, -0.02],
        leftShoulderRot: [0.18, -0.08, 0.44 + breath * 0.015],
        rightShoulderRot: [0.22, 0.08, -0.42 - breath * 0.015],
        leftHipRot: [-0.03, 0, 0.055],
        rightHipRot: [0.03, 0, -0.05],
      };
    }

    case 'handsBehindBack': {
      const breath = Math.sin(t * 1.5);
      return {
        torsoPosOffset: [0, breath * 0.012, 0],
        torsoRot: [-0.03, Math.sin(t * 0.55) * 0.035, 0],
        neckRot: [-0.02, Math.sin(t * 0.75) * 0.065, 0],
        leftShoulderRot: [0.44, 0.18, -0.34],
        rightShoulderRot: [0.48, -0.18, 0.32],
        leftHipRot: [-0.02, 0, 0.03],
        rightHipRot: [0.02, 0, -0.03],
      };
    }

    case 'slowClap': {
      // Deliberate sarcastic clap cycle across chest midline
      const clap = smoothBounce(t * 2.1);
      return {
        torsoPosOffset: [0, Math.sin(t * 1.6) * 0.012, 0],
        torsoRot: [-0.02, Math.sin(t * 0.65) * 0.03, 0.015],
        neckRot: [0.03, Math.sin(t * 0.9) * 0.06, -0.04],
        leftShoulderRot: [-1.12, 0.12, -0.26 - clap * 0.26],
        rightShoulderRot: [-1.04, -0.12, 0.26 + clap * 0.26],
        leftHipRot: [-0.02, 0, 0.03],
        rightHipRot: [0.02, 0, -0.03],
      };
    }

    case 'shrug': {
      const bob = Math.sin(t * 2.4) * 0.018;
      return {
        torsoPosOffset: [0, 0.03 + bob, 0],
        torsoRot: [-0.02, 0.04, 0.02],
        neckRot: [0.02, Math.sin(t * 1.1) * 0.06, 0.09],
        leftShoulderRot: [-0.36, 0.06, 0.64 + bob * 0.5],
        rightShoulderRot: [-0.42, -0.08, -0.56 - bob * 0.5],
        leftHipRot: [-0.02, 0, 0.03],
        rightHipRot: [0.02, 0, -0.025],
      };
    }

    case 'facepalm': {
      const sigh = Math.sin(t * 1.5);
      return {
        torsoPosOffset: [0, -0.025 + sigh * 0.012, 0],
        torsoRot: [0.09, -0.04, -0.02],
        neckRot: [0.24 + sigh * 0.02, 0.06, -0.05],
        leftShoulderRot: [0.06, 0, 0.11],
        rightShoulderRot: [-1.72, -0.22, 0.34],
        leftHipRot: [-0.01, 0, 0.025],
        rightHipRot: [0.02, 0, -0.025],
      };
    }

    case 'celebrate': {
      const cheer = smoothBounce(t * 4.2);
      const wave = Math.sin(t * 6.0);
      return {
        torsoPosOffset: [0, cheer * 0.09, 0],
        torsoRot: [-0.08, wave * 0.05, wave * 0.03],
        neckRot: [-0.14, -wave * 0.04, 0],
        leftShoulderRot: [-2.42, 0, 0.3 + wave * 0.14],
        rightShoulderRot: [-2.28, 0, -0.26 - wave * 0.14],
        leftHipRot: [-0.06, 0, 0.05],
        rightHipRot: [0.05, 0, -0.05],
      };
    }

    case 'stopHand': {
      const pulse = Math.sin(t * 2.2) * 0.02;
      return {
        torsoPosOffset: [0, Math.sin(t * 1.6) * 0.01, 0],
        torsoRot: [-0.04, -0.1, 0],
        neckRot: [0.01, 0.09, -0.02],
        leftShoulderRot: [0.06, 0, 0.12],
        rightShoulderRot: [-1.48 + pulse, 0.04, 0.06],
        leftHipRot: [-0.05, 0, 0.03],
        rightHipRot: [0.07, 0, -0.02],
      };
    }

    case 'leanIn': {
      const breath = Math.sin(t * 1.9);
      return {
        torsoPosOffset: [0, breath * 0.01, 0.08],
        torsoRot: [0.18, -0.04, 0],
        neckRot: [-0.14, 0.04, 0.025],
        leftShoulderRot: [-0.34, 0.06, 0.18],
        rightShoulderRot: [-0.46, -0.08, -0.2],
        leftHipRot: [-0.12, 0, 0.03],
        rightHipRot: [0.08, 0, -0.03],
      };
    }

    case 'holdPhone': {
      const breath = Math.sin(t * 1.6);
      return {
        torsoPosOffset: [0, breath * 0.01, 0],
        torsoRot: [0.04, -0.06, 0],
        neckRot: [0.24 + breath * 0.015, 0.14, -0.04],
        leftShoulderRot: [0.05, 0, 0.09],
        rightShoulderRot: [-1.18 + breath * 0.02, -0.18, 0.3],
        leftHipRot: [-0.02, 0, 0.02],
        rightHipRot: [0.02, 0, -0.02],
      };
    }

    case 'point': {
      const pulse = Math.sin(t * 3.2) * 0.035;
      return {
        torsoPosOffset: [0, Math.sin(t * 1.8) * 0.012, 0],
        torsoRot: [0.04, -0.14, 0],
        neckRot: [-0.02, 0.12, 0],
        leftShoulderRot: [0.08, 0, 0.08],
        rightShoulderRot: [-1.38 + pulse, 0.12, -0.06],
        leftHipRot: [-0.05, 0, 0],
        rightHipRot: [0.07, 0, 0],
      };
    }

    case 'sit': {
      const breath = Math.sin(t * 1.6);
      const handShift = Math.sin(t * 0.9) * 0.035;
      return {
        torsoPosOffset: [0, -1.25 * legScale + breath * 0.012, 0],
        torsoRot: [0.03 + breath * 0.01, Math.sin(t * 0.5) * 0.02, 0],
        neckRot: [breath * 0.015, Math.sin(t * 1.1) * 0.08, 0],
        leftShoulderRot: [-0.32 + handShift, 0, 0.08],
        rightShoulderRot: [-0.34 - handShift, 0, -0.08],
        leftHipRot: [-1.45, 0, 0.06],
        rightHipRot: [-1.45, 0, -0.06],
      };
    }

    case 'idle':
    default: {
      // Subtle grounded stillness with breathing & gentle X weight-shift sway
      const breath = Math.sin(t * 1.8);
      const sway = Math.sin(t * 0.65);
      return {
        torsoPosOffset: [sway * 0.022, breath * 0.014, 0],
        torsoRot: [0.008, sway * 0.025, sway * 0.01],
        neckRot: [breath * 0.018, Math.sin(t * 0.8) * 0.06, Math.sin(t * 0.5) * 0.015],
        leftShoulderRot: [Math.sin(t * 1.2) * 0.03, 0, 0.06 + breath * 0.01],
        rightShoulderRot: [-Math.sin(t * 1.2) * 0.03, 0, -0.06 - breath * 0.01],
        leftHipRot: [-0.01, 0, 0.015],
        rightHipRot: [0.01, 0, -0.015],
      };
    }
  }
}
