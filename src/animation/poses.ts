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
}

export interface EvaluatePoseOptions {
  /** Gesture amplitude multiplier for `talk` (default 1) */
  intensity?: number;
  /** Leg height ratio vs standard R6 leg height (2.0) for `sit` torso offset (default 1) */
  legScale?: number;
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
  /** Suggested discrete pose name for callers using `<RobloxSeedCharacter pose={...} />` */
  suggestedPose: PoseName;
  /** Evaluate stride-damped rig pose with seamless walk-to-idle settling (zero snap) */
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
 * Evaluate a walk/run pose at normalized path `progress` with smooth ease-in departure
 * and natural walk-to-idle settling so limbs decelerate to rest without mid-stride snaps.
 */
export function evaluateWalkPose(
  progress: number,
  frame: number,
  fps: number,
  options?: WalkPoseOptions & {phaseOffset?: number},
): RigPoseState {
  const raw = clamp01(progress);
  const window = Math.max(0.02, Math.min(0.45, options?.settleWindow ?? 0.16));
  const phaseOffset = options?.phaseOffset ?? 0;
  const movePose = options?.movePose ?? 'walk';
  const startPose = options?.startPose ?? 'idle';
  const endPose = options?.endPose ?? 'idle';

  const rampIn = raw < window ? smootherstep(raw / window) : 1;
  const settleOut = raw > 1 - window ? smootherstep((raw - (1 - window)) / window) : 0;
  const strideWeight = clamp01(rampIn * (1 - settleOut));

  const moveState = evaluatePose(movePose, frame, fps, phaseOffset);
  const restPose = raw <= 0.5 ? startPose : endPose;
  const restState = evaluatePose(restPose, frame, fps, phaseOffset);

  // `strideWeight` is already quintic-eased, so linear blend avoids double-sharpening the curve
  return blendPose(restState, moveState, strideWeight, {easing: 'linear'});
}

/**
 * Generate a smooth `PoseKeyframeSpec[]` timeline (for `<RobloxSeedCharacter poses={...} />`)
 * that eases smoothly into walking/running and settles back to `endPose` before `endFrame`.
 */
export function createWalkToIdlePoses(options: WalkToIdlePosesOptions): PoseKeyframeSpec[] {
  const startFrame = Math.round(options.startFrame);
  const endFrame = Math.max(startFrame + 1, Math.round(options.endFrame));
  const duration = endFrame - startFrame;
  const movePose = options.movePose ?? 'walk';
  const startPose = options.startPose ?? 'idle';
  const endPose = options.endPose ?? 'idle';

  const startBlend = Math.min(
    Math.max(0, Math.round(options.startBlendFrames ?? 8)),
    Math.floor(duration * 0.35),
  );
  const settleFrames = Math.min(
    Math.max(4, Math.round(options.settleFrames ?? 14)),
    Math.max(4, Math.floor(duration * 0.45)),
  );
  const settleStart = Math.max(startFrame + 1, endFrame - settleFrames);

  const keyframes: PoseKeyframeSpec[] = [];
  if (startPose !== movePose && startBlend > 0 && startFrame + 1 < settleStart) {
    keyframes.push({atFrame: startFrame, pose: startPose, blendFrames: 0});
    keyframes.push({atFrame: startFrame + 1, pose: movePose, blendFrames: startBlend});
  } else {
    keyframes.push({atFrame: startFrame, pose: movePose, blendFrames: startBlend});
  }
  keyframes.push({atFrame: settleStart, pose: endPose, blendFrames: settleFrames});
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
    options?.intensity !== undefined || options?.legScale !== undefined
      ? {intensity: options.intensity, legScale: options.legScale}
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
    const target = evaluatePose(kf.pose, frame, fps, phaseOffset, evalOpts);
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
 * Provides smooth acceleration, steady walking/running, and walk-to-idle settling without sliding or pose snaps.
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
    suggestedPose,
    evaluateRigPose: (frame: number, fps: number, phaseOffset = 0) =>
      evaluateWalkPose(raw, frame, fps, {
        movePose,
        startPose,
        endPose,
        settleWindow: window,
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

  switch (pose) {
    case 'walk': {
      const w = t * 5.6;
      const swing = Math.sin(w);
      // Smooth C-infinity double-frequency bounce (no V-cusp at foot plants)
      const bounce = smoothBounce(w) * 0.055;
      return {
        torsoPosOffset: [Math.sin(w) * 0.018, bounce, 0],
        torsoRot: [0.055, swing * 0.06, swing * 0.02],
        neckRot: [-0.03, -swing * 0.045, 0],
        leftShoulderRot: [-swing * 0.54, swing * 0.08, 0.065],
        rightShoulderRot: [swing * 0.54, swing * 0.08, -0.065],
        leftHipRot: [swing * 0.6, 0, 0],
        rightHipRot: [-swing * 0.6, 0, 0],
      };
    }

    case 'run': {
      const w = t * 10.2;
      const swing = Math.sin(w);
      const bounce = smoothBounce(w) * 0.13;
      return {
        torsoPosOffset: [Math.sin(w) * 0.025, bounce, 0],
        torsoRot: [0.18, swing * 0.11, swing * 0.035],
        neckRot: [-0.14, -swing * 0.065, 0],
        leftShoulderRot: [-swing * 0.94 - 0.16, swing * 0.12, 0.095],
        rightShoulderRot: [swing * 0.94 - 0.16, swing * 0.12, -0.095],
        leftHipRot: [swing * 0.96, 0, 0],
        rightHipRot: [-swing * 0.96, 0, 0],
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
