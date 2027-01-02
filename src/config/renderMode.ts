/**
 * Global opt-in fast-render mode for CPU/CI environments (e.g. GitHub Actions swangle).
 * Set REMOTION_FAST_RENDER=1 in the environment before bundling/rendering.
 */
const _env = typeof process !== 'undefined' ? process.env : undefined;

function parseShadowSize(raw: string | undefined, fallback: number): number {
  if (raw === undefined) return fallback;
  const trimmed = raw.trim();
  if (trimmed === '') return fallback;
  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isFinite(parsed) || String(parsed) !== trimmed) return fallback;
  if (parsed < 256 || parsed > 4096) return fallback;
  return parsed;
}

export const IS_FAST_RENDER = _env?.REMOTION_FAST_RENDER === '1';

/** RoundedBoxGeometry segments for character limbs/torso */
export const FAST_ROUNDED_SEGMENTS = IS_FAST_RENDER ? 3 : 6;

/** RoundedBoxGeometry segments for environment props/architecture */
export const FAST_PROP_SEGMENTS = IS_FAST_RENDER ? 3 : 4;

/** Enable real key-light shadows in fast mode (override with REMOTION_FAST_SHADOWS=0) */
export const FAST_CAST_SHADOWS = _env?.REMOTION_FAST_SHADOWS !== '0';

/** Enable character Fresnel rim lighting (override with REMOTION_FAST_RIM=0) */
export const FAST_ENABLE_RIM = _env?.REMOTION_FAST_RIM !== '0';

/** Directional shadow map edge resolution (override with REMOTION_SHADOW_SIZE in [256, 4096]) */
export const FAST_SHADOW_SIZE = parseShadowSize(
  _env?.REMOTION_SHADOW_SIZE,
  IS_FAST_RENDER ? 1024 : 4096,
);

/** Directional sun shadow map resolution */
export const FAST_SHADOW_MAP_SIZE: [number, number] = [
  FAST_SHADOW_SIZE,
  FAST_SHADOW_SIZE,
];
