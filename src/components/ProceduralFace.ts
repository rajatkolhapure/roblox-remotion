import * as THREE from 'three';
import type {FaceId} from '../assets/catalog';

export type FaceStyle = 'hero' | 'standard' | 'intense';

export interface FaceBaseParams {
  /** Eye openness: 0 = closed, 1 = normal, >1 = wide shocked/scared */
  eyeOpen: number;
  /** Horizontal eye aperture scale (0.65..1.35) */
  eyeWidth: number;
  /** Vertical eye aperture scale (0.55..1.45) */
  eyeHeight: number;
  /** 0 = normal aperture, 1 = curved happy closed arc (^ ^) */
  eyeHappyArc: number;
  /** 0 = normal, 1 = energetic/pained squeezed wince (> <) */
  eyeWince: number;
  /** Top eyelid slope: + = angry inner-down slant, - = sad outer-down slant */
  lidTopSlope: number;
  /** Bottom eyelid raise (0..1): smiling cheek push / narrow squint */
  lidBottomRaise: number;
  /** Pupil radius multiplier (0.45..1.45) */
  pupilScale: number;
  /** Eyebrow vertical offset (-1 = furrowed low, +1 = raised high) */
  browLift: number;
  /** Eyebrow angle (-1 = sad/worried /\, +1 = angry V) */
  browTilt: number;
  /** Left/right brow asymmetry (-1..1, positive raises right brow) */
  browAsym: number;
  /** Eyebrow curvature arch (-0.6..1) */
  browArch: number;
  /** Mouth smile/frown curve (-1 = frown, 0 = flat, +1 = wide smile) */
  mouthCurve: number;
  /** Mouth horizontal width factor (0.35..1.35) */
  mouthWidth: number;
  /** Expression base mouth openness (0 = closed, 1 = wide open) */
  mouthOpen: number;
  /** Horizontal smirk skew (-1..1) */
  mouthSkew: number;
  /** Blend weight toward rounded 'O' vowel mouth (0..1) */
  oShape: number;
  /** Blend weight toward clenched/gritted teeth mouth (0..1) */
  gritShape: number;
  /** Blend weight toward wavy/confused/trembling mouth (0..1) */
  waveShape: number;
  /** Subtle pink tongue peek for goofy/silly smiles (0..1) */
  tonguePeek: number;
  /** Soft cheek blush intensity (0..1) */
  blush: number;
  /** Anime/Roblox sweat drop intensity (0..1) */
  sweat: number;
  /** Tear streak intensity (0..1) */
  tears: number;
  /** Subtle under-eye tired/intense line (0..1) */
  eyeBags: number;
  /** Playful asymmetric gaze offset for silly expressions (0..1) */
  sillyOffset: number;
  /** Asymmetric right-eye squint offset (0..0.8, used by smug/confused/silly) */
  rightEyeSquint: number;
}

export interface FaceRuntimeParams extends FaceBaseParams {
  /** Top-down blink closure in [0, 1] */
  blink: number;
  /** Runtime talking jaw opening in [0, 1] (only driven when speaking) */
  talkOpen: number;
  /** Runtime vowel roundness in [0, 1] (0 = wide 'eh/ah', 1 = round 'oo/oh') */
  talkRound: number;
  /** Normalized gaze X in [-1, 1] */
  lookX: number;
  /** Normalized gaze Y in [-1, 1] */
  lookY: number;
}

export interface FaceRenderOptions {
  style?: FaceStyle;
  /** Optional custom iris hex color (defaults per style) */
  irisColor?: string;
  /** Renders luminous neon iris ring + inner highlight (for powered eyes) */
  glowIris?: boolean;
  /** Hides eyes & brows completely so blindfolded characters never show double eyes */
  hasBlindfold?: boolean;
}

const INK = '#141216';
const DEFAULT_HERO_IRIS = '#3b82f6';
const DEFAULT_STANDARD_IRIS = '#2b2421';
const DEFAULT_INTENSE_IRIS = '#e11d48';
const MAX_CACHE_ENTRIES = 160;
const CANVAS_SIZE = 512;

export const NEUTRAL_FACE_PARAMS: FaceBaseParams = {
  eyeOpen: 1.0,
  eyeWidth: 1.0,
  eyeHeight: 1.0,
  eyeHappyArc: 0,
  eyeWince: 0,
  lidTopSlope: 0,
  lidBottomRaise: 0,
  pupilScale: 1.0,
  browLift: 0,
  browTilt: 0,
  browAsym: 0,
  browArch: 0.16,
  mouthCurve: 0.08,
  mouthWidth: 0.72,
  mouthOpen: 0,
  mouthSkew: 0,
  oShape: 0,
  gritShape: 0,
  waveShape: 0,
  tonguePeek: 0,
  blush: 0,
  sweat: 0,
  tears: 0,
  eyeBags: 0,
  sillyOffset: 0,
  rightEyeSquint: 0,
};

function makePreset(overrides: Partial<FaceBaseParams>): FaceBaseParams {
  return {...NEUTRAL_FACE_PARAMS, ...overrides};
}

/**
 * Complete parametric preset mapping for every FaceId in src/assets/catalog.ts.
 */
export const FACE_PARAM_PRESETS: Record<FaceId, FaceBaseParams> = {
  happy: makePreset({
    eyeOpen: 1.02,
    eyeWidth: 1.02,
    eyeHeight: 1.04,
    lidBottomRaise: 0.16,
    browLift: 0.25,
    browArch: 0.35,
    mouthCurve: 0.85,
    mouthWidth: 0.88,
    blush: 0.22,
  }),
  closedSmile: makePreset({
    eyeOpen: 0,
    eyeHappyArc: 1.0,
    browLift: 0.18,
    browArch: 0.32,
    mouthCurve: 0.72,
    mouthWidth: 0.78,
    blush: 0.28,
  }),
  bigSmile: makePreset({
    eyeOpen: 1.08,
    eyeWidth: 1.05,
    eyeHeight: 1.08,
    pupilScale: 1.06,
    lidBottomRaise: 0.18,
    browLift: 0.36,
    browArch: 0.42,
    mouthCurve: 0.95,
    mouthWidth: 1.02,
    mouthOpen: 0.62,
    blush: 0.26,
  }),
  calmSmile: makePreset({
    eyeOpen: 0,
    eyeHappyArc: 0.82,
    browLift: 0.08,
    browArch: 0.2,
    mouthCurve: 0.46,
    mouthWidth: 0.66,
    blush: 0.12,
  }),
  neutral: makePreset({
    eyeOpen: 0.98,
    browLift: 0.0,
    browArch: 0.12,
    mouthCurve: 0.04,
    mouthWidth: 0.64,
  }),
  simple: makePreset({
    eyeOpen: 0.96,
    eyeWidth: 0.86,
    eyeHeight: 0.92,
    pupilScale: 1.12,
    browLift: 0.06,
    browArch: 0.15,
    mouthCurve: 0.42,
    mouthWidth: 0.56,
  }),
  smug: makePreset({
    eyeOpen: 0.72,
    lidTopSlope: 0.16,
    lidBottomRaise: 0.22,
    browLift: -0.04,
    browTilt: 0.22,
    browAsym: 0.52,
    browArch: 0.24,
    mouthCurve: 0.56,
    mouthWidth: 0.78,
    mouthSkew: 0.65,
    rightEyeSquint: 0.14,
  }),
  yeah: makePreset({
    eyeOpen: 0.84,
    eyeWidth: 1.04,
    lidTopSlope: 0.1,
    lidBottomRaise: 0.28,
    browLift: 0.22,
    browTilt: 0.14,
    browAsym: 0.28,
    browArch: 0.34,
    mouthCurve: 0.88,
    mouthWidth: 0.96,
    mouthOpen: 0.26,
    mouthSkew: 0.28,
  }),
  angry: makePreset({
    eyeOpen: 0.82,
    eyeWidth: 1.04,
    eyeHeight: 0.92,
    lidTopSlope: 0.42,
    lidBottomRaise: 0.18,
    pupilScale: 0.78,
    browLift: -0.45,
    browTilt: 0.95,
    browArch: -0.22,
    mouthCurve: -0.78,
    mouthWidth: 0.86,
    mouthOpen: 0.24,
    gritShape: 0.72,
    eyeBags: 0.25,
  }),
  hmph: makePreset({
    eyeOpen: 0.64,
    lidTopSlope: 0.24,
    lidBottomRaise: 0.2,
    pupilScale: 0.9,
    browLift: -0.28,
    browTilt: 0.58,
    browArch: -0.08,
    mouthCurve: -0.48,
    mouthWidth: 0.58,
    mouthSkew: -0.35,
  }),
  crying: makePreset({
    eyeOpen: 0.88,
    eyeHeight: 1.06,
    lidTopSlope: -0.34,
    lidBottomRaise: 0.22,
    pupilScale: 1.18,
    browLift: 0.2,
    browTilt: -0.82,
    browArch: 0.25,
    mouthCurve: -0.88,
    mouthWidth: 0.82,
    mouthOpen: 0.5,
    waveShape: 0.35,
    tears: 1.0,
    blush: 0.34,
  }),
  scared: makePreset({
    eyeOpen: 1.28,
    eyeWidth: 1.12,
    eyeHeight: 1.28,
    lidTopSlope: -0.24,
    pupilScale: 0.56,
    browLift: 0.68,
    browTilt: -0.68,
    browArch: 0.42,
    mouthCurve: -0.62,
    mouthWidth: 0.84,
    mouthOpen: 0.58,
    waveShape: 0.75,
    sweat: 0.9,
  }),
  ohMy: makePreset({
    eyeOpen: 1.22,
    eyeWidth: 1.08,
    eyeHeight: 1.22,
    pupilScale: 0.82,
    browLift: 0.62,
    browTilt: -0.18,
    browArch: 0.56,
    mouthCurve: -0.15,
    mouthWidth: 0.56,
    mouthOpen: 0.68,
    oShape: 0.88,
    blush: 0.16,
  }),
  woah: makePreset({
    eyeOpen: 1.26,
    eyeWidth: 1.1,
    eyeHeight: 1.26,
    pupilScale: 0.76,
    browLift: 0.74,
    browArch: 0.65,
    mouthCurve: 0.12,
    mouthWidth: 0.62,
    mouthOpen: 0.76,
    oShape: 0.92,
  }),
  shocked: makePreset({
    eyeOpen: 1.38,
    eyeWidth: 1.18,
    eyeHeight: 1.36,
    pupilScale: 0.48,
    browLift: 0.92,
    browTilt: -0.25,
    browArch: 0.68,
    mouthCurve: -0.35,
    mouthWidth: 0.78,
    mouthOpen: 0.96,
    oShape: 0.62,
    sweat: 0.82,
  }),
  confused: makePreset({
    eyeOpen: 0.96,
    lidTopSlope: 0.08,
    browLift: 0.12,
    browTilt: 0.15,
    browAsym: 0.85,
    browArch: 0.3,
    mouthCurve: -0.24,
    mouthWidth: 0.68,
    mouthSkew: 0.42,
    waveShape: 0.65,
    rightEyeSquint: 0.28,
    sweat: 0.32,
  }),
  tired: makePreset({
    eyeOpen: 0.52,
    lidTopSlope: -0.14,
    lidBottomRaise: 0.16,
    pupilScale: 0.86,
    browLift: -0.26,
    browTilt: -0.38,
    browArch: -0.05,
    mouthCurve: -0.32,
    mouthWidth: 0.62,
    eyeBags: 0.92,
  }),
  disgusted: makePreset({
    eyeOpen: 0.68,
    lidTopSlope: 0.28,
    lidBottomRaise: 0.36,
    pupilScale: 0.82,
    browLift: -0.34,
    browTilt: 0.62,
    browAsym: -0.45,
    browArch: -0.16,
    mouthCurve: -0.68,
    mouthWidth: 0.78,
    mouthSkew: -0.52,
    waveShape: 0.8,
    eyeBags: 0.22,
  }),
  laugh: makePreset({
    eyeOpen: 0,
    eyeHappyArc: 0.92,
    eyeWince: 0.75,
    browLift: 0.38,
    browArch: 0.48,
    mouthCurve: 1.0,
    mouthWidth: 1.12,
    mouthOpen: 0.92,
    blush: 0.42,
  }),
  silly: makePreset({
    eyeOpen: 1.12,
    eyeWidth: 1.04,
    eyeHeight: 1.1,
    pupilScale: 0.88,
    browLift: 0.3,
    browAsym: 0.7,
    browArch: 0.44,
    mouthCurve: 0.82,
    mouthWidth: 0.92,
    mouthOpen: 0.34,
    mouthSkew: 0.48,
    tonguePeek: 0.92,
    sillyOffset: 0.85,
    rightEyeSquint: 0.22,
    blush: 0.25,
  }),
};

/** C2-continuous smootherstep easing in [0, 1]. */
export function smootherstep(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
      : clean;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [59, 130, 246];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbStr(r: number, g: number, b: number, a = 1): string {
  return `rgba(${Math.round(clamp(r, 0, 255))},${Math.round(clamp(g, 0, 255))},${Math.round(clamp(b, 0, 255))},${a})`;
}

export function getFaceBaseParams(faceId: FaceId | null | undefined): FaceBaseParams {
  if (!faceId) return NEUTRAL_FACE_PARAMS;
  return FACE_PARAM_PRESETS[faceId] ?? NEUTRAL_FACE_PARAMS;
}

/**
 * Smoothly interpolates every numeric face parameter using smootherstep easing.
 */
export function interpolateFaceParams(
  a: FaceBaseParams,
  b: FaceBaseParams,
  rawT: number,
): FaceBaseParams {
  const t = smootherstep(rawT);
  if (t <= 0) return a;
  if (t >= 1) return b;
  return {
    eyeOpen: lerp(a.eyeOpen, b.eyeOpen, t),
    eyeWidth: lerp(a.eyeWidth, b.eyeWidth, t),
    eyeHeight: lerp(a.eyeHeight, b.eyeHeight, t),
    eyeHappyArc: lerp(a.eyeHappyArc, b.eyeHappyArc, t),
    eyeWince: lerp(a.eyeWince, b.eyeWince, t),
    lidTopSlope: lerp(a.lidTopSlope, b.lidTopSlope, t),
    lidBottomRaise: lerp(a.lidBottomRaise, b.lidBottomRaise, t),
    pupilScale: lerp(a.pupilScale, b.pupilScale, t),
    browLift: lerp(a.browLift, b.browLift, t),
    browTilt: lerp(a.browTilt, b.browTilt, t),
    browAsym: lerp(a.browAsym, b.browAsym, t),
    browArch: lerp(a.browArch, b.browArch, t),
    mouthCurve: lerp(a.mouthCurve, b.mouthCurve, t),
    mouthWidth: lerp(a.mouthWidth, b.mouthWidth, t),
    mouthOpen: lerp(a.mouthOpen, b.mouthOpen, t),
    mouthSkew: lerp(a.mouthSkew, b.mouthSkew, t),
    oShape: lerp(a.oShape, b.oShape, t),
    gritShape: lerp(a.gritShape, b.gritShape, t),
    waveShape: lerp(a.waveShape, b.waveShape, t),
    tonguePeek: lerp(a.tonguePeek, b.tonguePeek, t),
    blush: lerp(a.blush, b.blush, t),
    sweat: lerp(a.sweat, b.sweat, t),
    tears: lerp(a.tears, b.tears, t),
    eyeBags: lerp(a.eyeBags, b.eyeBags, t),
    sillyOffset: lerp(a.sillyOffset, b.sillyOffset, t),
    rightEyeSquint: lerp(a.rightEyeSquint, b.rightEyeSquint, t),
  };
}

function q(v: number, step: number): number {
  return Math.round(v / step);
}

/**
 * Generates a compact quantized cache key so unchanged or micro-different frames
 * reuse the exact same CanvasTexture with zero GPU upload churn.
 */
export function buildProceduralFaceKey(
  p: FaceRuntimeParams,
  options: FaceRenderOptions = {},
): string {
  const style = options.style ?? 'standard';
  const iris =
    options.irisColor ??
    (style === 'hero'
      ? DEFAULT_HERO_IRIS
      : style === 'intense'
        ? DEFAULT_INTENSE_IRIS
        : DEFAULT_STANDARD_IRIS);
  const glow = options.glowIris ? 1 : 0;
  const bf = options.hasBlindfold ? 1 : 0;
  if (bf) {
    // Only mouth/sweat/blush matter behind a blindfold
    return [
      'bf',
      style,
      q(p.mouthCurve, 0.04),
      q(p.mouthWidth, 0.04),
      q(p.mouthOpen, 0.04),
      q(p.mouthSkew, 0.05),
      q(p.oShape, 0.05),
      q(p.gritShape, 0.05),
      q(p.waveShape, 0.05),
      q(p.tonguePeek, 0.08),
      q(p.talkOpen, 0.04),
      q(p.talkRound, 0.06),
      q(p.blush, 0.08),
      q(p.sweat, 0.1),
    ].join('|');
  }
  return [
    style,
    iris,
    glow,
    q(p.eyeOpen, 0.03),
    q(p.eyeWidth, 0.04),
    q(p.eyeHeight, 0.04),
    q(p.eyeHappyArc, 0.06),
    q(p.eyeWince, 0.06),
    q(p.lidTopSlope, 0.04),
    q(p.lidBottomRaise, 0.05),
    q(p.pupilScale, 0.04),
    q(p.browLift, 0.04),
    q(p.browTilt, 0.04),
    q(p.browAsym, 0.05),
    q(p.browArch, 0.05),
    q(p.mouthCurve, 0.04),
    q(p.mouthWidth, 0.04),
    q(p.mouthOpen, 0.04),
    q(p.mouthSkew, 0.05),
    q(p.oShape, 0.05),
    q(p.gritShape, 0.05),
    q(p.waveShape, 0.05),
    q(p.tonguePeek, 0.08),
    q(p.blush, 0.08),
    q(p.sweat, 0.1),
    q(p.tears, 0.08),
    q(p.eyeBags, 0.08),
    q(p.sillyOffset, 0.1),
    q(p.rightEyeSquint, 0.05),
    q(p.blink, 0.06),
    q(p.talkOpen, 0.04),
    q(p.talkRound, 0.06),
    q(p.lookX, 0.06),
    q(p.lookY, 0.06),
  ].join('|');
}

function drawRoundedEyeContour(
  ctx: CanvasRenderingContext2D,
  rx: number,
  ry: number,
  topY: number,
  botY: number,
  slopeOffset: number,
): void {
  // Smooth anime/Roblox almond-rounded rectangle clipped cleanly by top/bottom lids
  const leftSlope = -slopeOffset;
  const rightSlope = slopeOffset;
  ctx.beginPath();
  ctx.moveTo(-rx, lerp(topY + leftSlope, botY, 0.52));
  ctx.bezierCurveTo(-rx, topY + leftSlope - ry * 0.12, -rx * 0.45, topY + leftSlope - ry * 0.12, 0, topY);
  ctx.bezierCurveTo(rx * 0.45, topY + rightSlope - ry * 0.12, rx, topY + rightSlope - ry * 0.12, rx, lerp(topY + rightSlope, botY, 0.52));
  ctx.bezierCurveTo(rx, botY + ry * 0.14, rx * 0.5, botY + ry * 0.16, 0, botY + ry * 0.12);
  ctx.bezierCurveTo(-rx * 0.5, botY + ry * 0.16, -rx, botY + ry * 0.14, -rx, lerp(topY + leftSlope, botY, 0.52));
  ctx.closePath();
}

function drawSingleEye(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  side: -1 | 1, // -1 left eye (viewer's left), +1 right eye (viewer's right)
  p: FaceRuntimeParams,
  style: FaceStyle,
  irisRgb: [number, number, number],
  glowIris: boolean,
): void {
  const isHero = style === 'hero';
  const isIntense = style === 'intense';

  const eyeSquint = side === 1 ? p.rightEyeSquint : 0;
  const baseOpen = clamp(p.eyeOpen - eyeSquint, 0, 1.45);
  const effectiveOpen = baseOpen * (1 - clamp(p.blink, 0, 1));

  // Scale base aperture to fit crisp 512x512 face plane
  const rx = (isHero ? 56 : isIntense ? 54 : 50) * p.eyeWidth;
  const ryFull = (isHero ? 58 : isIntense ? 46 : 50) * p.eyeHeight;

  ctx.save();
  ctx.translate(cx, cy);
  // Mirror horizontally for symmetrical eye-local coordinates where +X = inner (toward nose)
  ctx.scale(-side, 1);

  const inkWidth = isIntense ? 11 : isHero ? 9.5 : 8.5;

  // Under-eye blush / shadow or tired bags
  if (p.eyeBags > 0.08 && effectiveOpen > 0.15) {
    ctx.save();
    ctx.strokeStyle = `rgba(92, 66, 66, ${0.42 * p.eyeBags})`;
    ctx.lineWidth = 4.5 + p.eyeBags * 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-rx * 0.72, ryFull * 0.68);
    ctx.quadraticCurveTo(0, ryFull * 0.96, rx * 0.68, ryFull * 0.64);
    ctx.stroke();
    ctx.restore();
  }

  // Happy closed arc (^ ^) or laughing wince (> <)
  if (p.eyeHappyArc > 0.45 && p.blink < 0.85) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = inkWidth + 1.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (p.eyeWince > 0.4) {
      // Energetic laugh chevron pointing inward (> <)
      ctx.beginPath();
      ctx.moveTo(-rx * 0.82, -ryFull * 0.34);
      ctx.quadraticCurveTo(rx * 0.1, -ryFull * 0.04, rx * 0.74, 0);
      ctx.quadraticCurveTo(rx * 0.08, ryFull * 0.08, -rx * 0.76, ryFull * 0.34);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-rx * 0.82, ryFull * 0.14);
      ctx.quadraticCurveTo(0, -ryFull * 0.62, rx * 0.82, ryFull * 0.14);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Fully closed eyelid line (blink or asleep)
  if (effectiveOpen <= 0.09) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = inkWidth + 1.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const lidY = ryFull * 0.14;
    ctx.moveTo(-rx * 0.86, lidY - p.lidTopSlope * 10);
    ctx.quadraticCurveTo(0, lidY + ryFull * 0.22, rx * 0.84, lidY + p.lidTopSlope * 12);
    ctx.stroke();
    // Subtle outer lash flick
    if (isHero) {
      ctx.lineWidth = inkWidth * 0.72;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.82, lidY - p.lidTopSlope * 10);
      ctx.lineTo(-rx * 1.02, lidY - 6);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Open eye with exact top-down eyelid clipping (100% aligned, zero floating boxes)
  const openNorm = clamp(effectiveOpen, 0.09, 1.42);
  const topY = lerp(ryFull * 0.18, -ryFull * 0.94, Math.min(1, openNorm)) - Math.max(0, openNorm - 1) * ryFull * 0.38;
  const botY = ryFull * (0.88 - clamp(p.lidBottomRaise, 0, 0.75) * 0.42);
  const slopeOffset = p.lidTopSlope * ryFull * 0.56;

  // Clip aperture for sclera + iris + pupil + specular highlights
  ctx.save();
  drawRoundedEyeContour(ctx, rx, ryFull, topY, botY, slopeOffset);
  ctx.clip();

  // Warm-white sclera with subtle top lid shadow gradient (depth inside socket)
  const scleraGrad = ctx.createLinearGradient(0, topY - 4, 0, botY + 4);
  scleraGrad.addColorStop(0, glowIris ? '#e2e8f0' : '#d8d2cb');
  scleraGrad.addColorStop(0.24, '#f8f6f2');
  scleraGrad.addColorStop(1, '#f3efe9');
  ctx.fillStyle = scleraGrad;
  ctx.fillRect(-rx * 1.4, topY - ryFull * 0.8, rx * 2.8, (botY - topY) + ryFull * 1.6);

  // Gaze offset in mirrored eye-local space (+X = inner)
  const sillyX = p.sillyOffset * (side === -1 ? 10 : -12);
  const sillyY = p.sillyOffset * (side === -1 ? -6 : 7);
  const gazeX = clamp(p.lookX, -1, 1) * -side * rx * 0.24 + sillyX;
  const gazeY = clamp(p.lookY, -1, 1) * -ryFull * 0.22 + sillyY;
  const eyeCenterY = lerp(topY, botY, 0.5) + (openNorm > 1.1 ? 0 : 2);
  const ix = gazeX;
  const iy = eyeCenterY + gazeY;

  const irisBaseR = (isHero ? 36 : isIntense ? 31 : 33) * Math.min(p.eyeWidth, p.eyeHeight);
  const irisR = irisBaseR * (openNorm > 1.15 ? lerp(1, 0.84, (openNorm - 1.15) / 0.25) : 1);
  const pupilR = irisR * (isHero ? 0.44 : isIntense ? 0.4 : 0.46) * clamp(p.pupilScale, 0.45, 1.45);

  // Optional soft outer glow halo inside eye socket for powered irises
  if (glowIris) {
    const glowGrad = ctx.createRadialGradient(ix, iy, irisR * 0.4, ix, iy, irisR * 1.65);
    glowGrad.addColorStop(0, rgbStr(irisRgb[0], irisRgb[1], irisRgb[2], 0.58));
    glowGrad.addColorStop(1, rgbStr(irisRgb[0], irisRgb[1], irisRgb[2], 0));
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(ix, iy, irisR * 1.65, 0, Math.PI * 2);
    ctx.fill();
  }

  // Iris gradient (rich vertical transition inspired by gl.js MAT==2 hero eyes)
  const [ir, ig, ib] = irisRgb;
  const irisGrad = ctx.createLinearGradient(ix, iy - irisR, ix, iy + irisR);
  irisGrad.addColorStop(0, rgbStr(ir * 0.36, ig * 0.34, ib * 0.38));
  irisGrad.addColorStop(0.55, rgbStr(ir * 0.92, ig * 0.92, ib * 0.95));
  irisGrad.addColorStop(1, rgbStr(ir * 1.28 + 38, ig * 1.26 + 34, ib * 1.22 + 30));

  ctx.beginPath();
  ctx.arc(ix, iy, irisR, 0, Math.PI * 2);
  ctx.fillStyle = irisGrad;
  ctx.fill();

  // Subtle concentric ring detail on hero / powered eyes
  if (isHero || glowIris) {
    ctx.strokeStyle = glowIris
      ? rgbStr(Math.min(255, ir + 115), Math.min(255, ig + 115), Math.min(255, ib + 115), 0.85)
      : rgbStr(ir * 1.35 + 40, ig * 1.35 + 40, ib * 1.35 + 40, 0.36);
    ctx.lineWidth = glowIris ? 4.2 : 2.6;
    ctx.beginPath();
    ctx.arc(ix, iy, irisR * 0.72, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Dark limbal ring framing the iris crisply
  ctx.strokeStyle = glowIris ? rgbStr(ir * 0.25, ig * 0.25, ib * 0.25, 0.95) : INK;
  ctx.lineWidth = isHero ? 5.2 : 4.2;
  ctx.beginPath();
  ctx.arc(ix, iy, irisR, 0, Math.PI * 2);
  ctx.stroke();

  // Pupil (bright white-tinted core when glowIris, crisp ink otherwise)
  ctx.beginPath();
  ctx.arc(ix, iy, pupilR, 0, Math.PI * 2);
  ctx.fillStyle = glowIris
    ? rgbStr(ir * 0.4 + 150, ig * 0.4 + 150, ib * 0.4 + 150, 0.96)
    : INK;
  ctx.fill();

  // Top eyelid soft cast shadow band across sclera & iris
  const shadowGrad = ctx.createLinearGradient(0, topY - 4, 0, topY + 26);
  shadowGrad.addColorStop(0, 'rgba(20, 14, 18, 0.34)');
  shadowGrad.addColorStop(1, 'rgba(20, 14, 18, 0)');
  ctx.fillStyle = shadowGrad;
  ctx.fillRect(-rx * 1.2, topY - 12, rx * 2.4, 38);

  // Specular highlights (world-consistent upper-left catchlight in unmirrored space)
  const specX = ix + side * irisR * 0.34;
  const specY = iy - irisR * 0.36;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.beginPath();
  ctx.arc(specX, specY, Math.max(4.5, irisR * (isHero ? 0.27 : 0.23)), 0, Math.PI * 2);
  ctx.fill();

  if (isHero || style === 'intense') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.arc(ix - side * irisR * 0.28, iy + irisR * 0.34, Math.max(2.6, irisR * 0.12), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Crisp outer eye contour outline
  ctx.strokeStyle = INK;
  ctx.lineWidth = isIntense ? 5.5 : 4.5;
  ctx.lineJoin = 'round';
  drawRoundedEyeContour(ctx, rx, ryFull, topY, botY, slopeOffset);
  ctx.stroke();

  // Bold upper lash bar following the EXACT top eyelid contour
  ctx.strokeStyle = INK;
  ctx.lineWidth = inkWidth + (isHero ? 2.5 : 0.8);
  ctx.lineCap = 'round';
  ctx.beginPath();
  const leftSlope = -slopeOffset;
  const rightSlope = slopeOffset;
  ctx.moveTo(-rx * 1.03, topY + leftSlope + ryFull * 0.04);
  ctx.bezierCurveTo(-rx * 0.5, topY + leftSlope - ryFull * 0.12, rx * 0.45, topY + rightSlope - ryFull * 0.12, rx * 0.99, topY + rightSlope + ryFull * 0.03);
  ctx.stroke();

  // Crisp outer lash wing for hero polish
  if (isHero) {
    ctx.lineWidth = inkWidth * 0.68;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.96, topY + leftSlope + ryFull * 0.03);
    ctx.lineTo(-rx * 1.15, topY + leftSlope - 7);
    ctx.stroke();
  }

  // Subtle lower tear rim / sparkle when crying
  if (p.tears > 0.1) {
    ctx.fillStyle = `rgba(186, 230, 253, ${0.85 * p.tears})`;
    ctx.beginPath();
    ctx.ellipse(0, botY - 2, rx * 0.62, 7.5 * p.tears, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawEyebrow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  side: -1 | 1,
  p: FaceRuntimeParams,
  style: FaceStyle,
): void {
  const isHero = style === 'hero';
  const isIntense = style === 'intense';
  const asymOffset = side === 1 ? p.browAsym * 20 : -p.browAsym * 8;
  const by = cy - p.browLift * 28 - asymOffset;
  const halfW = (isHero ? 54 : isIntense ? 56 : 48) * lerp(0.95, 1.08, p.eyeWidth - 1);
  const tiltY = p.browTilt * 24 + (side === 1 ? -p.browAsym * 8 : p.browAsym * 4);
  const archY = p.browArch * 20 + (side === 1 ? Math.max(0, p.browAsym) * 8 : 0);

  ctx.save();
  ctx.translate(cx, by);
  // Mirrored so +X = inner (toward nose)
  ctx.scale(-side, 1);

  const thick = isIntense ? 18 : isHero ? 15.5 : 13.5;
  ctx.strokeStyle = INK;
  ctx.lineWidth = thick;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(-halfW, -tiltY * 0.55);
  ctx.quadraticCurveTo(0, -archY, halfW, tiltY * 0.65);
  ctx.stroke();

  ctx.restore();
}

function drawMouth(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  p: FaceRuntimeParams,
  style: FaceStyle,
): void {
  const isIntense = style === 'intense';
  const effectiveOpen = clamp(Math.max(p.mouthOpen, p.talkOpen * 0.92), 0, 1);
  // Talk roundness slightly narrows wide vowels into 'oo/oh'
  const talkO = clamp(p.oShape + p.talkOpen * p.talkRound * 0.65, 0, 1);
  const halfW = 74 * p.mouthWidth * lerp(1.0, 0.56, talkO * 0.72);
  const curve = p.mouthCurve * 36;
  const skew = p.mouthSkew * 20;
  const inkW = isIntense ? 10.5 : 9.5;

  ctx.save();
  ctx.translate(cx + p.mouthSkew * 8, cy);

  // Gritted/clenched teeth only when mouth is closed/tight (never locks active speech or shouts)
  if (p.gritShape > 0.45 && effectiveOpen <= 0.22 && p.talkOpen <= 0.22) {
    const gw = halfW * 1.05;
    const gh = 22 + effectiveOpen * 18;
    ctx.beginPath();
    ctx.roundRect(-gw, -gh * 0.5, gw * 2, gh, 10);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = inkW * 0.85;
    ctx.stroke();
    // Teeth seam lines
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-gw * 0.92, 0);
    ctx.lineTo(gw * 0.92, 0);
    for (const frac of [-0.5, 0, 0.5]) {
      ctx.moveTo(gw * frac, -gh * 0.42);
      ctx.lineTo(gw * frac, gh * 0.42);
    }
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Closed mouth (line / smile / smirk / frown / wavy)
  if (effectiveOpen <= 0.1) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = inkW;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (p.waveShape > 0.38) {
      ctx.beginPath();
      ctx.moveTo(-halfW, skew * 0.25);
      ctx.bezierCurveTo(
        -halfW * 0.45,
        -curve * 0.3 - 14 * p.waveShape,
        halfW * 0.45,
        -curve * 0.3 + 14 * p.waveShape,
        halfW,
        -skew * 0.3,
      );
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-halfW, -curve * 0.25 + skew * 0.35);
      ctx.quadraticCurveTo(0, curve * 1.15, halfW, -curve * 0.25 - skew * 0.45);
      ctx.stroke();
      // Subtle expressive corner dimple/tick on strong smirks or frowns
      if (Math.abs(p.mouthSkew) > 0.35 || p.mouthCurve > 0.6) {
        const s = p.mouthSkew >= 0 ? 1 : -1;
        ctx.lineWidth = inkW * 0.62;
        ctx.beginPath();
        ctx.moveTo(s * halfW, -curve * 0.25 - s * skew * 0.45);
        ctx.lineTo(s * (halfW + 7), -curve * 0.25 - s * skew * 0.45 - 8);
        ctx.stroke();
      }
    }

    // Playful tongue peek on closed/slightly-open silly smile
    if (p.tonguePeek > 0.25) {
      ctx.save();
      ctx.fillStyle = '#e86f7c';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(halfW * 0.24, curve * 0.62 + 12, 18, 22 * p.tonguePeek, 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
    return;
  }

  // Open mouth: smoothly blends between wide smiling/shouting D-shape and rounded 'O' vowel
  const mouthH = lerp(16, 56, effectiveOpen) * lerp(1.0, 1.08, talkO);
  const topY = -mouthH * 0.36 - curve * 0.12;
  const botY = mouthH * 0.72 + curve * 0.2;
  const oRX = Math.max(20, halfW * lerp(1.0, 0.74, talkO));

  const traceOpenPath = () => {
    ctx.beginPath();
    if (talkO > 0.55) {
      // Rounded expressive vowel 'O' / 'oh' / 'oo'
      const oy = (topY + botY) * 0.45;
      const ry = Math.max(14, (botY - topY) * 0.58);
      ctx.ellipse(0, oy, oRX, ry, 0, 0, Math.PI * 2);
    } else {
      // Classic Roblox D-mouth / animated talking mouth
      const upperSag = lerp(curve * 0.22, -curve * 0.15, effectiveOpen);
      ctx.moveTo(-oRX, topY + skew * 0.18);
      ctx.quadraticCurveTo(0, topY + upperSag, oRX, topY - skew * 0.18);
      ctx.bezierCurveTo(oRX * 0.96, botY * 0.88, oRX * 0.52, botY * 1.12, 0, botY * 1.06);
      ctx.bezierCurveTo(-oRX * 0.52, botY * 1.12, -oRX * 0.96, botY * 0.88, -oRX, topY + skew * 0.18);
      ctx.closePath();
    }
  };

  // Cavity fill (rich deep maroon gradient inspired by gl.js MAT==25)
  ctx.save();
  traceOpenPath();
  ctx.clip();

  const cavGrad = ctx.createLinearGradient(0, topY, 0, botY);
  cavGrad.addColorStop(0, '#2a0b10');
  cavGrad.addColorStop(0.55, '#4c141d');
  cavGrad.addColorStop(1, '#6e1d29');
  ctx.fillStyle = cavGrad;
  ctx.fillRect(-oRX * 1.5, topY - 40, oRX * 3, botY - topY + 80);

  // Subtle upper teeth band on wide openings (never harsh neon white)
  if (effectiveOpen > 0.22 && talkO < 0.72) {
    const teethH = Math.min(20, (botY - topY) * 0.3);
    ctx.fillStyle = '#f2ede6';
    ctx.beginPath();
    ctx.roundRect(-oRX * 0.88, topY - 6, oRX * 1.76, teethH + 6, 8);
    ctx.fill();
  }

  // Warm soft tongue tint on bottom of wide openings
  if (effectiveOpen > 0.22) {
    ctx.fillStyle = '#d95f6e';
    ctx.beginPath();
    ctx.ellipse(0, botY + 8, oRX * 0.7, Math.max(12, (botY - topY) * 0.42), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Crisp ink mouth outline
  ctx.strokeStyle = INK;
  ctx.lineWidth = inkW * 0.92;
  ctx.lineJoin = 'round';
  traceOpenPath();
  ctx.stroke();

  // Playful tongue peek sticking out slightly on silly open smile
  if (p.tonguePeek > 0.25) {
    ctx.save();
    ctx.fillStyle = '#e86f7c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(oRX * 0.22, botY - 2, 17, 20 * p.tonguePeek, 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawBlush(
  ctx: CanvasRenderingContext2D,
  eyeSep: number,
  cheekY: number,
  intensity: number,
): void {
  if (intensity <= 0.04) return;
  for (const side of [-1, 1] as const) {
    const bx = 256 + side * (eyeSep + 32);
    const grad = ctx.createRadialGradient(bx, cheekY, 4, bx, cheekY, 46);
    grad.addColorStop(0, `rgba(244, 114, 128, ${0.42 * intensity})`);
    grad.addColorStop(1, 'rgba(244, 114, 128, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(bx, cheekY, 46, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSweatDrop(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  intensity: number,
): void {
  if (intensity <= 0.1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(0.85 + 0.25 * intensity, 0.85 + 0.25 * intensity);
  ctx.globalAlpha = clamp(intensity, 0, 1);

  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.bezierCurveTo(18, -4, 22, 14, 0, 26);
  ctx.bezierCurveTo(-22, 14, -18, -4, 0, -28);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, -26, 0, 24);
  grad.addColorStop(0, '#e0f2fe');
  grad.addColorStop(1, '#7dd3fc');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.ellipse(-6, 4, 4, 9, -0.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawTears(
  ctx: CanvasRenderingContext2D,
  eyeSep: number,
  startY: number,
  intensity: number,
): void {
  if (intensity <= 0.08) return;
  ctx.save();
  ctx.globalAlpha = clamp(intensity * 0.9, 0, 1);
  for (const side of [-1, 1] as const) {
    const tx = 256 + side * (eyeSep + 8);
    const len = 76 * intensity;
    const grad = ctx.createLinearGradient(tx, startY, tx, startY + len);
    grad.addColorStop(0, 'rgba(186, 230, 253, 0.92)');
    grad.addColorStop(0.65, 'rgba(125, 211, 252, 0.82)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0.25)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(tx - 10, startY);
    ctx.quadraticCurveTo(tx - 14, startY + len * 0.72, tx - 4, startY + len);
    ctx.quadraticCurveTo(tx + 12, startY + len * 0.85, tx + 10, startY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.ellipse(tx - 3, startY + len * 0.36, 3.2, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Pure 2D Canvas renderer for parametric Roblox-style faces.
 * Clears to transparent alpha so the real 3D lit head skin always shows naturally.
 */
export function drawProceduralFace(
  ctx: CanvasRenderingContext2D,
  size: number,
  params: FaceRuntimeParams,
  options: FaceRenderOptions = {},
): void {
  const style: FaceStyle = options.style ?? 'standard';
  const irisHex =
    options.irisColor ??
    (style === 'hero'
      ? DEFAULT_HERO_IRIS
      : style === 'intense'
        ? DEFAULT_INTENSE_IRIS
        : DEFAULT_STANDARD_IRIS);
  const irisRgb = hexToRgb(irisHex);
  const glowIris = Boolean(options.glowIris);
  const hasBlindfold = Boolean(options.hasBlindfold);

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  const s = size / CANVAS_SIZE;
  ctx.scale(s, s);

  const eyeSep = 112;
  const eyeY = 208;
  const browY = 136;
  const mouthY = 330;
  const cheekY = 282;

  if (!hasBlindfold) {
    drawBlush(ctx, eyeSep, cheekY, params.blush);
    drawTears(ctx, eyeSep, eyeY + 42, params.tears);
    drawSingleEye(ctx, 256 - eyeSep, eyeY, -1, params, style, irisRgb, glowIris);
    drawSingleEye(ctx, 256 + eyeSep, eyeY, 1, params, style, irisRgb, glowIris);
    drawEyebrow(ctx, 256 - eyeSep, browY, -1, params, style);
    drawEyebrow(ctx, 256 + eyeSep, browY, 1, params, style);
    drawSweatDrop(ctx, 256 + eyeSep + 84, 152, params.sweat);
  } else {
    // Only mouth + lower-cheek expressions visible beneath blindfold
    drawBlush(ctx, eyeSep, cheekY + 14, params.blush * 0.75);
    drawSweatDrop(ctx, 256 + eyeSep + 84, 290, params.sweat);
  }

  drawMouth(ctx, 256, mouthY, params, style);
  ctx.restore();
}

const faceTextureCache = new Map<string, THREE.CanvasTexture>();

/**
 * Returns a cached 512x512 Three.js CanvasTexture for the given quantized face state.
 * Reuses the exact same texture instance across unchanged frames (zero churn).
 */
export function getProceduralFaceTexture(
  params: FaceRuntimeParams,
  options: FaceRenderOptions = {},
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const key = buildProceduralFaceKey(params, options);
  const existing = faceTextureCache.get(key);
  if (existing) {
    // Refresh insertion order for lightweight LRU behavior
    faceTextureCache.delete(key);
    faceTextureCache.set(key, existing);
    return existing;
  }

  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_SIZE;
  canvas.height = CANVAS_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  drawProceduralFace(ctx, CANVAS_SIZE, params, options);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;

  faceTextureCache.set(key, tex);

  // Evict oldest entry when cache exceeds cap
  if (faceTextureCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = faceTextureCache.keys().next().value;
    if (oldestKey !== undefined) {
      const oldestTex = faceTextureCache.get(oldestKey);
      faceTextureCache.delete(oldestKey);
      oldestTex?.dispose();
    }
  }

  return tex;
}

export function clearProceduralFaceCache(): void {
  for (const tex of faceTextureCache.values()) {
    tex.dispose();
  }
  faceTextureCache.clear();
}

export function getFaceCacheSize(): number {
  return faceTextureCache.size;
}
