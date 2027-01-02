#!/usr/bin/env node
/**
 * build-grade-filter.mjs
 *
 * Ports aura-reel's `pFin` final-pass film grade (from test/engine/gl.js)
 * into a single zero-overhead FFmpeg `-vf` filtergraph applied during the
 * existing 1080x1920 upscale & mux step in merge-and-publish.
 *
 * Filter order:
 *   1. scale=W:H:flags=bicubic
 *   2. unsharp=3:3:<clarity>:3:3:0.0
 *   3. curves=master='...'  (S-curve contrast mirroring mix(c, c*c*(3-2*c), con))
 *   4. colorbalance=rs:gs:bs:rh:gh:bh (cool shadows / warm highlights)
 *   5. eq=saturation:gamma
 *   6. vignette=angle=...   (optional, smooth radial falloff)
 *   7. noise=alls=...:allf=t+u (optional, anti-banding temporal dither like pFin hash)
 *
 * Usage:
 *   node scripts/build-grade-filter.mjs [--preset cinematic_clean|aura_moody|golden_warm|night_cool]
 *                                       [--width 1080] [--height 1920]
 *                                       [--no-grain] [--no-vignette] [--raw] [--self-test]
 */

import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const GRADE_PRESETS = {
  cinematic_clean: {
    description: 'Crisp, rich, punchy, and natural (default Shorts master)',
    sharpen: 0.35,
    contrast: 0.28,
    toeLift: 0.015,
    shoulderRoll: 0.012,
    colorbalance: {
      rs: -0.025,
      gs: -0.008,
      bs: 0.032,
      rh: 0.028,
      gh: 0.008,
      bh: -0.018,
    },
    saturation: 1.08,
    gamma: 1.02,
    vignetteAngle: 0.38,
    grain: 4,
  },
  aura_moody: {
    description: 'Punchier cool-shadow aura-reel film look',
    sharpen: 0.42,
    contrast: 0.36,
    toeLift: 0.01,
    shoulderRoll: 0.018,
    colorbalance: {
      rs: -0.04,
      gs: -0.012,
      bs: 0.055,
      rh: 0.022,
      gh: 0.004,
      bh: -0.01,
    },
    saturation: 0.98,
    gamma: 0.97,
    vignetteAngle: 0.46,
    grain: 5,
  },
  golden_warm: {
    description: 'Warm sunlit / sunset golden-hour film grade',
    sharpen: 0.34,
    contrast: 0.26,
    toeLift: 0.02,
    shoulderRoll: 0.016,
    colorbalance: {
      rs: -0.01,
      gs: -0.005,
      bs: 0.018,
      rh: 0.052,
      gh: 0.018,
      bh: -0.036,
    },
    saturation: 1.12,
    gamma: 1.04,
    vignetteAngle: 0.36,
    grain: 3,
  },
  night_cool: {
    description: 'Crisp moonlit blue-cyan night grade with readable shadows',
    sharpen: 0.38,
    contrast: 0.32,
    toeLift: 0.022,
    shoulderRoll: 0.015,
    colorbalance: {
      rs: -0.048,
      gs: -0.014,
      bs: 0.068,
      rh: 0.012,
      gh: 0.01,
      bh: 0.028,
    },
    saturation: 1.02,
    gamma: 1.05,
    vignetteAngle: 0.44,
    grain: 5,
  },
};

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

function fmt(n, digits = 3) {
  return Number(n).toFixed(digits);
}

/**
 * Generate FFmpeg `curves=master='...'` control points mirroring aura-reel's
 * S-curve `mix(c, c*c*(3-2*c), con)` plus gentle toe lift and shoulder roll-off.
 */
function buildSCurvePoints(contrast, toeLift, shoulderRoll) {
  const xs = [0, 0.12, 0.25, 0.5, 0.75, 0.88, 1];
  let prevY = 0;
  const pairs = xs.map((c, idx) => {
    const smooth = c * c * (3 - 2 * c);
    let y = c + (smooth - c) * contrast;
    // Soft toe lift (never crushed pure-black floor) and smooth shoulder roll-off
    y += toeLift * Math.pow(1 - c, 2.2);
    y -= shoulderRoll * Math.pow(c, 2.4);
    y = clamp01(y);
    if (idx > 0 && y < prevY) {
      y = prevY;
    }
    prevY = y;
    return `${fmt(c, 2)}/${fmt(y, 3)}`;
  });
  return pairs.join(' ');
}

/**
 * Build a complete FFmpeg `-vf` filtergraph string.
 *
 * @param {string | object} preset - Preset name from GRADE_PRESETS or preset object
 * @param {object} [opts]
 * @param {number} [opts.width=1080]
 * @param {number} [opts.height=1920]
 * @param {boolean} [opts.grain=true]
 * @param {boolean} [opts.vignette=true]
 * @returns {string}
 */
export function buildGradeFilter(preset = 'cinematic_clean', opts = {}) {
  const cfg =
    typeof preset === 'string'
      ? GRADE_PRESETS[preset] ?? GRADE_PRESETS.cinematic_clean
      : preset && typeof preset === 'object'
        ? {...GRADE_PRESETS.cinematic_clean, ...preset}
        : GRADE_PRESETS.cinematic_clean;

  const width =
    Number.isFinite(Number(opts.width)) && Number(opts.width) > 0
      ? Math.round(Number(opts.width))
      : 1080;
  const height =
    Number.isFinite(Number(opts.height)) && Number(opts.height) > 0
      ? Math.round(Number(opts.height))
      : 1920;
  const enableGrain = opts.grain !== false;
  const enableVignette = opts.vignette !== false;

  const cb = cfg.colorbalance;
  const curvePoints = buildSCurvePoints(cfg.contrast, cfg.toeLift, cfg.shoulderRoll);

  const stages = [
    `scale=${width}:${height}:flags=bicubic`,
    `unsharp=3:3:${fmt(cfg.sharpen, 2)}:3:3:0.0`,
    `curves=master='${curvePoints}'`,
    `colorbalance=rs=${fmt(cb.rs, 3)}:gs=${fmt(cb.gs, 3)}:bs=${fmt(cb.bs, 3)}:rh=${fmt(cb.rh, 3)}:gh=${fmt(cb.gh, 3)}:bh=${fmt(cb.bh, 3)}`,
    `eq=saturation=${fmt(cfg.saturation, 2)}:gamma=${fmt(cfg.gamma, 2)}`,
  ];

  if (enableVignette && cfg.vignetteAngle > 0) {
    stages.push(`vignette=angle=${fmt(cfg.vignetteAngle, 3)}`);
  }

  if (enableGrain && cfg.grain > 0) {
    stages.push(`noise=alls=${Math.round(cfg.grain)}:allf=t+u`);
  }

  return stages.join(',');
}

function parseArgs(argv) {
  const args = {
    preset: 'cinematic_clean',
    width: 1080,
    height: 1920,
    grain: true,
    vignette: true,
    raw: false,
    selfTest: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--preset' && argv[i + 1]) {
      args.preset = argv[++i];
    } else if (a.startsWith('--preset=')) {
      args.preset = a.slice('--preset='.length);
    } else if (a === '--width' && argv[i + 1]) {
      args.width = Number(argv[++i]);
    } else if (a.startsWith('--width=')) {
      args.width = Number(a.slice('--width='.length));
    } else if (a === '--height' && argv[i + 1]) {
      args.height = Number(argv[++i]);
    } else if (a.startsWith('--height=')) {
      args.height = Number(a.slice('--height='.length));
    } else if (a === '--no-grain') {
      args.grain = false;
    } else if (a === '--no-vignette') {
      args.vignette = false;
    } else if (a === '--raw') {
      args.raw = true;
    } else if (a === '--self-test') {
      args.selfTest = true;
    }
  }
  return args;
}

function runSelfTest() {
  const requiredStages = [
    'scale=1080:1920:flags=bicubic',
    'unsharp=3:3:',
    "curves=master='",
    'colorbalance=rs=',
    'eq=saturation=',
    'vignette=angle=',
    'noise=alls=',
  ];
  const presetNames = Object.keys(GRADE_PRESETS);
  if (presetNames.length === 0) {
    throw new Error('GRADE_PRESETS is empty');
  }

  const results = [];
  for (const name of presetNames) {
    const vf = buildGradeFilter(name, {width: 1080, height: 1920});
    if (!vf || typeof vf !== 'string') {
      throw new Error(`Preset "${name}" produced empty filter`);
    }
    let lastPos = -1;
    for (const token of requiredStages) {
      const pos = vf.indexOf(token);
      if (pos === -1) {
        throw new Error(`Preset "${name}" missing required stage token: ${token}`);
      }
      if (pos < lastPos) {
        throw new Error(`Preset "${name}" stage out of order: ${token}`);
      }
      lastPos = pos;
    }
    if (vf.includes('NaN') || vf.includes('undefined') || vf.includes('Infinity')) {
      throw new Error(`Preset "${name}" contains invalid numeric value: ${vf}`);
    }
    // Check monotonic S-curve points in [0, 1]
    const curveMatch = vf.match(/curves=master='([^']+)'/);
    if (!curveMatch) {
      throw new Error(`Preset "${name}" missing curves control points`);
    }
    const pts = curveMatch[1].split(' ').map((pair) => pair.split('/').map(Number));
    if (pts.length < 5) {
      throw new Error(`Preset "${name}" has too few curve points: ${pts.length}`);
    }
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > 1 || y < 0 || y > 1) {
        throw new Error(`Preset "${name}" curve point out of range: ${pts[i]}`);
      }
      if (i > 0 && (x <= pts[i - 1][0] || y < pts[i - 1][1])) {
        throw new Error(`Preset "${name}" curve is not monotonically non-decreasing`);
      }
    }
    results.push({name, length: vf.length, preview: vf});
  }

  // Verify toggles
  const stripped = buildGradeFilter('cinematic_clean', {
    width: 720,
    height: 1280,
    grain: false,
    vignette: false,
  });
  if (!stripped.startsWith('scale=720:1280:flags=bicubic')) {
    throw new Error('Custom resolution failed');
  }
  if (stripped.includes('vignette=') || stripped.includes('noise=')) {
    throw new Error('--no-grain / --no-vignette failed to omit stages');
  }

  // Verify unknown preset falls back safely to cinematic_clean
  const fallback = buildGradeFilter('does_not_exist');
  const clean = buildGradeFilter('cinematic_clean');
  if (fallback !== clean) {
    throw new Error('Unknown preset fallback did not match cinematic_clean');
  }

  console.log(`SELF-TEST PASS (${results.length} presets validated):`);
  for (const r of results) {
    console.log(`  - ${r.name} (${r.length} chars): ${r.preview}`);
  }
  console.log(`  - stripped (720x1280, no-grain, no-vignette): ${stripped}`);
}

const isMain =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1] &&
  path.resolve(fileURLToPath(import.meta.url)) === path.resolve(process.argv[1]);

if (isMain) {
  const args = parseArgs(process.argv.slice(2));
  if (args.selfTest) {
    try {
      runSelfTest();
      process.exit(0);
    } catch (err) {
      console.error('SELF-TEST FAIL:', err instanceof Error ? err.message : err);
      process.exit(1);
    }
  }
  const vf = buildGradeFilter(args.preset, {
    width: args.width,
    height: args.height,
    grain: args.grain,
    vignette: args.vignette,
  });
  if (args.raw) {
    process.stdout.write(vf);
  } else {
    console.log(vf);
  }
}
