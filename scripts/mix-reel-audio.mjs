#!/usr/bin/env node
/**
 * mix-reel-audio.mjs
 *
 * Post-renders a complete, drop-synced, -14 LUFS mastered soundtrack for daily reels.
 * Runs in merge-and-publish (or locally) on top of the clean voice+SFX WAV produced by
 * Kokoro TTS (--no-bgm), so audio can be upgraded or remixed without re-rendering 3D video.
 *
 * Music source priority:
 *   1. Explicit --music <file>
 *   2. Any audio file in public/music/ (deterministically rotated by story title/seed)
 *   3. Built-in procedural dark beat (100% copyright-safe for automated YT/IG uploads)
 *
 * Usage:
 *   node scripts/mix-reel-audio.mjs \
 *     --voice public/audio/dynamic-story.wav \
 *     --cues src/data/dynamic-cues.json \
 *     --out out/mixed-audio.wav \
 *     [--out-nosong out/mixed-audio-nosong.wav] \
 *     [--music path/to/track.mp3] \
 *     [--lufs -14]
 */

import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SR = 48000;
const {min, max, log10, sqrt, abs, PI, sin, exp, pow, tanh} = Math;

function parseArgs(argv) {
  const args = {
    voice: null,
    cues: null,
    out: null,
    outNosong: null,
    music: null,
    lufs: -14,
    musicGain: 0.48,
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === '--voice' && v) { args.voice = v; i++; }
    else if (k === '--cues' && v) { args.cues = v; i++; }
    else if (k === '--out' && v) { args.out = v; i++; }
    else if (k === '--out-nosong' && v) { args.outNosong = v; i++; }
    else if (k === '--music' && v) { args.music = v; i++; }
    else if (k === '--lufs' && v) { args.lufs = Number(v); i++; }
    else if (k === '--music-gain' && v) { args.musicGain = Number(v); i++; }
  }
  return args;
}

function findFfmpeg() {
  const probe = spawnSync('ffmpeg', ['-version'], {stdio: 'ignore'});
  if (probe.status === 0) return 'ffmpeg';
  throw new Error('ffmpeg not found on PATH');
}

function decodeStereoF32(ff, filePath) {
  const res = spawnSync(
    ff,
    ['-v', 'error', '-i', filePath, '-ac', '2', '-ar', String(SR), '-f', 'f32le', '-'],
    {maxBuffer: 2 ** 30},
  );
  if (res.status !== 0 || !res.stdout || res.stdout.length === 0) {
    throw new Error(`ffmpeg decode failed for ${filePath}: ${res.stderr?.toString() || ''}`);
  }
  const buf = res.stdout;
  const x = new Float32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length));
  const n = x.length >> 1;
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    L[i] = x[2 * i];
    R[i] = x[2 * i + 1];
  }
  return [L, R];
}

function simpleHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function findMusicFile(explicit, seedStr) {
  if (explicit) {
    if (!fs.existsSync(explicit)) throw new Error(`Music file not found: ${explicit}`);
    return path.resolve(explicit);
  }
  const musicDir = path.join(ROOT, 'public', 'music');
  if (!fs.existsSync(musicDir)) return null;
  const files = fs
    .readdirSync(musicDir)
    .filter((f) => /\.(mp3|wav|m4a|aac|flac|ogg|opus|webm)$/i.test(f))
    .sort((a, b) => a.localeCompare(b));
  if (files.length === 0) return null;
  const idx = simpleHash(seedStr || 'default') % files.length;
  return path.join(musicDir, files[idx]);
}

/**
 * Analyse track to locate high-energy bass drops and calmer sections for dialogue.
 * Ported from the Aura Reel song analysis method.
 */
function analyseTrack([L, R]) {
  const h = (0.02 * SR) | 0;
  const n = (L.length / h) | 0;
  const E = new Float64Array(n + 1);
  const B = new Float64Array(n + 1);
  const a = 1 - exp((-2 * PI * 130) / SR);
  let p = 0;
  let q = 0;
  for (let i = 0; i < n; i++) {
    let e = 0;
    let b = 0;
    for (let j = 0; j < h; j++) {
      const v = (L[i * h + j] + R[i * h + j]) * 0.5;
      p += (v - p) * a;
      q += (p - q) * a;
      e += v * v;
      b += q * q;
    }
    E[i + 1] = E[i] + e / h;
    B[i + 1] = B[i] + b / h;
  }
  const mean = (A, s, t) => {
    const ss = max(0, s);
    const tt = min(n, t);
    return tt > ss ? (A[tt] - A[ss]) / (tt - ss) : 0;
  };
  const T = mean(E, 0, n);
  const TB = mean(B, 0, n);
  const rise = (A, total, i, x, y, k) =>
    log10((mean(A, i, i + x) + k * total) / (mean(A, i - y, i - 2) + k * total));

  const candidates = [];
  for (let i = 10; i < n - 50; i++) {
    const score =
      rise(B, TB, i, 75, 60, 0.02) +
      rise(E, T, i, 75, 60, 0.02) +
      0.6 * log10((mean(E, i, i + 4) + 0.01 * T) / (mean(E, i - 5, i) + 0.01 * T));
    candidates.push([i, score]);
  }
  candidates.sort((x, y) => y[1] - x[1]);

  const drops = [];
  for (const [i, s] of candidates) {
    if (s < max(1.2, (candidates[0]?.[1] ?? 0) * 0.45) || drops.length > 5) break;
    if (drops.every((d) => abs(d.i - i) > 150)) drops.push({i, s});
  }
  if (drops.length === 0) drops.push({i: candidates[0]?.[0] ?? 0, s: 0});

  const top = max(1e-12, ...drops.map((d) => mean(E, d.i, d.i + 100)));
  const lv = (i) => 10 * log10((mean(E, i, i + 25) + 1e-12) / top);

  for (const d of drops) {
    let e = d.i + 50;
    while (e < n - 25 && !(lv(e) < -6 && lv(e + 12) < -6)) e++;
    d.at = d.i * 0.02;
    d.run = (e - d.i) * 0.02;
    let s = d.i - 6;
    while (
      s > 0 &&
      lv(s - 25) < -4.5 &&
      lv(s - 25) > (d.i - s < 70 ? -32 : -18) &&
      d.i - s < 250
    ) {
      s--;
    }
    d.lead = max(0, (d.i - 6 - s) * 0.02);
  }

  const calm = [];
  for (let i = 0, s = -1; i <= n; i += 5) {
    const ok = i < n - 25 && lv(i) < -4.5 && lv(i) > -18;
    if (ok && s < 0) s = i;
    if (!ok && s >= 0) {
      const z = min(i, ...drops.map((d) => d.i - 6).filter((x) => x > s));
      if ((z - s) * 0.02 >= 2) calm.push([s * 0.02, z * 0.02]);
      s = -1;
    }
  }
  if (calm.length === 0) calm.push([0, min(4, n * 0.02)]);
  return {drops: drops.sort((x, y) => x.at - y.at), calm, len: n * 0.02, top: sqrt(top)};
}

/**
 * Copyright-safe procedural dark beat (D-minor, 84 BPM):
 *   calm 0-5.7s, drop 5.7-17.1s, calm 17.1-22.9s, drop 22.9-34.3s
 */
function synthProceduralBeat() {
  const b = 60 / 84;
  const bar = 4 * b;
  const bars = 12;
  const N = Math.ceil(bars * bar * SR);
  const L = new Float32Array(N);
  const R = new Float32Array(N);
  const F = [36.71, 36.71, 29.14, 32.7];
  const CH = [
    [146.83, 174.61, 220.0],
    [146.83, 174.61, 220.0],
    [116.54, 146.83, 174.61],
    [130.81, 164.81, 196.0],
  ];
  let sd = 7;
  const rn = () => ((sd = (sd * 16807) % 2147483647) / 1073741823.5) - 1;
  const put = (t, d, g, fn, pan = 0) => {
    const o = Math.max(0, (t * SR) | 0);
    const len = Math.min((d * SR) | 0, N - o);
    for (let i = 0; i < len; i++) {
      const v = fn(i / SR) * g;
      L[o + i] += v * (1 - pan);
      R[o + i] += v * (1 + pan);
    }
  };
  for (let k = 0; k < bars; k++) {
    const t = k * bar;
    const c = CH[k % 4];
    const on = k !== 0 && k !== 1 && k !== 6 && k !== 7;
    // Warm filtered dark pad
    for (const f of c) {
      for (const q of [-0.004, 0.004]) {
        let ph = 0;
        let lp = 0;
        put(
          t,
          bar + 0.3,
          on ? 0.036 : 0.072,
          (s) => {
            ph += (f * (1 + q + 0.002 * sin(s * 5.2))) / SR;
            const saw = (ph % 1) * 2 - 1;
            lp += (saw - lp) * 0.06;
            return lp * min(1, s / 0.35, (bar + 0.3 - s) / 0.35);
          },
          q * 90,
        );
      }
    }
    // Arpeggiated bell motif
    const arp = [0, 2, 1, 2, 0, 1, 2, 1];
    for (let j = 0; j < 8; j++) {
      const freq = c[arp[j]] * 2;
      put(
        t + (j * b) / 2,
        0.9,
        on ? 0.05 : 0.068,
        (s) => (sin(2 * PI * freq * s) + 0.4 * sin(2 * PI * freq * 2.76 * s) * exp(-s * 9)) * exp(-s * 4.5),
        j % 2 ? 0.3 : -0.3,
      );
    }
    // Punchy 808 sub, snare & hi-hat on drop bars
    if (on) {
      for (const j of [0, 1.5, 2.5, 3.25]) {
        const freq = F[k % 4] * 1.5;
        put(
          t + j * b,
          b * 1.3,
          0.42,
          (s) =>
            tanh(2.6 * sin(2 * PI * (freq * s + 2.2 * (1 - exp(-s * 30))))) *
            exp(-s * 2.6) *
            min(1, s / 0.002),
        );
      }
      for (const j of [1, 3]) {
        let lp = 0;
        put(t + j * b, 0.22, 0.28, (s) => {
          const v = rn();
          lp += (v - lp) * 0.35;
          return (v - lp) * exp(-s * 22);
        });
      }
      for (let j = 0; j < 8; j++) {
        put(t + (j * b) / 2, 0.05, 0.065, (s) => rn() * exp(-s * 90), j % 2 ? 0.25 : -0.25);
      }
    }
  }
  return [L, R];
}

function buildPlan(lengthSec, hitTimes, analysis) {
  const H = [...hitTimes].filter((t) => t > 0.8 && t < lengthSec - 0.6).sort((a, b) => a - b);
  const D = analysis.drops;
  const best = [...D].sort((a, b) => b.s - a.s)[0];
  const segments = [];
  const add = (at, to, from, db, what, fi = 0.015, fo = 0.015) => {
    const safeFrom = max(0, from);
    if (to - at > 0.15 && safeFrom + 0.1 < analysis.len) {
      segments.push({
        at,
        len: min(to - at, analysis.len - safeFrom),
        from: safeFrom,
        db,
        what,
        fi,
        fo,
      });
    }
  };

  const rest = D.filter((d) => d !== best).sort((a, b) => (b.lead >= 2) - (a.lead >= 2) || a.at - b.at);
  const use = H.map((_, i) => ((H.length > 1 && i === H.length - 1) || rest.length === 0 ? best : rest[i % rest.length]));
  const lead = H.map((h, i) => {
    const d = use[i];
    const prev = i > 0 ? H[i - 1] + 2.2 : 0;
    return max(prev, h - min(d.lead, 3.4));
  });

  const first = H.length > 0 ? lead[0] : lengthSec - 0.3;
  const hook = min(5.4, first - 0.12);
  const open = min(1.08, best.at);
  if (H.length > 0 && hook >= 2.6) {
    add(0, hook, best.at - open, -5.5, 'hook-intro', 0.004, 0.08);
  } else if (H.length === 0) {
    add(0, lengthSec - 0.1, 0, -4.0, 'continuous-bed', 0.004, 0.9);
  }

  let calmIdx = 0;
  const fillCalm = (a, b) => {
    let cur = a;
    while (b - cur > 1.2) {
      const [x, y] = analysis.calm[calmIdx++ % analysis.calm.length];
      const segEnd = min(b, cur + max(1.6, y - x));
      add(cur, segEnd, x, -3.0, 'calm-bed', 0.25, 0.35);
      cur = segEnd + 0.18;
    }
  };

  if (H.length > 0) {
    fillCalm(hook >= 2.6 ? hook + 0.02 : 0, first - 0.2);
  }

  H.forEach((h, i) => {
    const d = use[i];
    const nextStart = i < H.length - 1 ? lead[i + 1] : lengthSec;
    const s = lead[i];
    if (h - s > 0.3) {
      add(s, h - 0.03, d.at - (h - s), 2.0, `build->${h.toFixed(2)}s`, 0.28, 0.006);
    }
    let e = min(h + min(d.run, 7.2), nextStart - (i < H.length - 1 ? 0.3 : 0.1));
    if (nextStart - e < 1.8 && i < H.length - 1) {
      e = min(h + d.run, nextStart - 0.05);
    }
    add(h - 0.03, e, d.at - 0.03, i === H.length - 1 ? 1.2 : 0.4, `DROP@${h.toFixed(2)}s`, 0.003, min(0.6, (e - h) * 0.25));
    fillCalm(e + 0.1, i < H.length - 1 ? nextStart - 0.15 : lengthSec - 0.05);
  });

  // Safety tail bed so the reel never ends in dead silence
  const coveredUntil = segments.reduce((m, s) => max(m, s.at + s.len), 0);
  if (lengthSec - coveredUntil > 0.8) {
    const [x] = analysis.calm[0];
    add(max(0, coveredUntil - 0.2), lengthSec - 0.05, x, -4.5, 'outro-bed', 0.2, 0.7);
  }

  return segments;
}

function addTransitionSfx(FX, N, beatTimings, hitTimes) {
  let sd = 4242;
  const rn = () => ((sd = (sd * 16807) % 2147483647) / 1073741823.5) - 1;

  // Subtle whoosh on major scene transitions
  let prevScene = null;
  for (const bt of beatTimings) {
    const sc = bt?.scene;
    const t = Number(bt?.startSec ?? (bt?.startFrame ?? 0) / 30);
    if (prevScene !== null && sc !== prevScene && (sc === 'world' || sc === 'twist' || sc === 'finale')) {
      const start = max(0, ((t - 0.08) * SR) | 0);
      const len = min((0.36 * SR) | 0, N - start);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const u = i / max(1, len - 1);
        const env = sin(u * PI) ** 1.6;
        const alpha = 0.02 + 0.28 * u;
        const v = rn();
        lp += (v - lp) * alpha;
        const s = lp * env * 0.22;
        FX[0][start + i] += s * (1 - 0.2 * (u - 0.5));
        FX[1][start + i] += s * (1 + 0.2 * (u - 0.5));
      }
    }
    prevScene = sc;
  }

  // Riser ramping cleanly into each major hit (twist / climax)
  for (const h of hitTimes) {
    const dur = 0.85;
    const start = max(0, ((h - dur) * SR) | 0);
    const len = min((dur * SR) | 0, N - start);
    let ph = 0;
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const u = i / max(1, len - 1);
      const env = pow(u, 2.1);
      const freq = 95 + 520 * pow(u, 2.0);
      ph += (2 * PI * freq) / SR;
      const v = rn();
      lp += (v - lp) * (0.04 + 0.25 * u);
      const sig = (sin(ph) * 0.45 + lp * 0.55) * env * 0.16;
      FX[0][start + i] += sig;
      FX[1][start + i] += sig;
    }
  }
}

function measureLufs(ff, rawBuf) {
  const res = spawnSync(
    ff,
    ['-hide_banner', '-f', 'f32le', '-ar', String(SR), '-ac', '2', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'],
    {input: rawBuf, maxBuffer: 1 << 27},
  );
  const stderr = res.stderr?.toString() || '';
  const matches = [...stderr.matchAll(/I:\s+(-?[\d.]+)\s+LUFS/g)];
  return matches.length > 0 ? Number(matches.at(-1)[1]) : -18;
}

function masterToWav(ff, outPath, L, R, targetLufs) {
  const N = L.length;
  const raw = Buffer.alloc(N * 8);
  for (let i = 0; i < N; i++) {
    raw.writeFloatLE(tanh(L[i] * 0.92), i * 8);
    raw.writeFloatLE(tanh(R[i] * 0.92), i * 8 + 4);
  }
  const initial = measureLufs(ff, raw);
  let gainDb = targetLufs - initial;
  let finalLufs = initial;

  fs.mkdirSync(path.dirname(path.resolve(outPath)), {recursive: true});
  for (let iter = 0; iter < 5; iter++) {
    const enc = spawnSync(
      ff,
      [
        '-v', 'error', '-y',
        '-f', 'f32le', '-ar', String(SR), '-ac', '2', '-i', '-',
        '-af', `volume=${gainDb.toFixed(2)}dB,alimiter=limit=0.72:level=0:attack=2:release=60`,
        '-c:a', 'pcm_s16le', outPath,
      ],
      {input: raw, maxBuffer: 1 << 26},
    );
    if (enc.status !== 0) {
      throw new Error(`ffmpeg master failed: ${enc.stderr?.toString() || ''}`);
    }
    const probe = spawnSync(
      ff,
      ['-hide_banner', '-i', outPath, '-af', 'ebur128', '-f', 'null', '-'],
      {maxBuffer: 1 << 27},
    );
    const m = [...(probe.stderr?.toString() || '').matchAll(/I:\s+(-?[\d.]+)\s+LUFS/g)];
    if (m.length > 0) finalLufs = Number(m.at(-1)[1]);
    if (abs(finalLufs - targetLufs) < 0.4) break;
    gainDb += targetLufs - finalLufs;
  }
  return finalLufs;
}

function main() {
  const args = parseArgs(process.argv);
  if (!args.voice || !args.cues || !args.out) {
    console.error('Usage: node scripts/mix-reel-audio.mjs --voice <wav> --cues <json> --out <wav> [--out-nosong <wav>] [--music <file>]');
    process.exit(1);
  }

  const ff = findFfmpeg();
  const cues = JSON.parse(fs.readFileSync(args.cues, 'utf8'));
  const beatTimings = Array.isArray(cues.beatTimings) ? cues.beatTimings : [];

  const [vL, vR] = decodeStereoF32(ff, args.voice);
  const N = vL.length;
  const lengthSec = N / SR;

  // Pick key dramatic hit moments (climax + twist) for drop alignment
  const hitTimes = [];
  const climaxBt = beatTimings.find((b) => String(b?.scene || '').toLowerCase() === 'climax');
  const twistBt = beatTimings.find((b) => String(b?.scene || '').toLowerCase() === 'twist');
  const toSec = (bt) => Number(bt?.startSec ?? (bt?.startFrame ?? 0) / 30);
  if (climaxBt) hitTimes.push(toSec(climaxBt));
  if (twistBt) {
    const t = toSec(twistBt);
    if (hitTimes.every((prev) => abs(prev - t) > 3.5)) hitTimes.push(t);
  }
  if (hitTimes.length === 0 && beatTimings.length >= 4) {
    hitTimes.push(toSec(beatTimings[Math.floor(beatTimings.length * 0.6)]));
  }
  hitTimes.sort((a, b) => a - b);

  // Build FX bus (subtle whooshes + pre-drop risers)
  const FX = [new Float32Array(N), new Float32Array(N)];
  addTransitionSfx(FX, N, beatTimings, hitTimes);

  // Load external song from public/music/ (if present) or synthesize copyright-safe dark beat
  const musicPath = findMusicFile(args.music, `${path.basename(args.out)}-${beatTimings.length}-${lengthSec.toFixed(1)}`);
  const [mL, mR] = musicPath ? decodeStereoF32(ff, musicPath) : synthProceduralBeat();
  const analysis = analyseTrack([mL, mR]);
  const segments = buildPlan(lengthSec, hitTimes, analysis);

  console.log(`[mix-reel-audio] Voice: ${args.voice} (${lengthSec.toFixed(2)}s @ ${SR}Hz)`);
  console.log(`[mix-reel-audio] Music: ${musicPath ? path.basename(musicPath) : 'built-in procedural dark beat (copyright-safe)'}`);
  console.log(`[mix-reel-audio] Target hits: [${hitTimes.map((t) => `${t.toFixed(2)}s`).join(', ')}]`);
  for (const s of segments) {
    console.log(`  - ${s.at.toFixed(2)}s..${(s.at + s.len).toFixed(2)}s <- ${s.from.toFixed(2)}s (${s.db >= 0 ? '+' : ''}${s.db.toFixed(1)} dB) ${s.what}`);
  }

  // Render music bus
  const MU = [new Float32Array(N), new Float32Array(N)];
  const topScale = max(0.05, analysis.top);
  for (const s of segments) {
    const gain = args.musicGain * pow(10, s.db / 20) * (0.28 / topScale);
    const dstStart = max(0, (s.at * SR) | 0);
    const srcStart = max(0, (s.from * SR) | 0);
    const count = min((s.len * SR) | 0, N - dstStart, mL.length - srcStart);
    const fi = max(1, (s.fi * SR) | 0);
    const fo = max(1, (s.fo * SR) | 0);
    for (let i = 0; i < count; i++) {
      const env = min(1, i / fi, (count - 1 - i) / fo);
      MU[0][dstStart + i] += mL[srcStart + i] * gain * env;
      MU[1][dstStart + i] += mR[srcStart + i] * gain * env;
    }
  }

  // Sidechain-style auto-ducking under speech (music ducks deeper than FX)
  const duck = new Float32Array(N);
  let envFollower = 0;
  for (let i = 0; i < N; i++) {
    const v = max(abs(vL[i]), abs(vR[i]));
    envFollower = v > envFollower ? envFollower + (v - envFollower) * 0.004 : envFollower * (1 - 1 / (SR * 0.22));
    duck[i] = 1 / (1 + min(1, envFollower * 9) * 1.15);
  }

  const outL = new Float32Array(N);
  const outR = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const dFx = 0.65 + 0.35 * duck[i];
    const dMu = pow(duck[i], 1.35);
    outL[i] = vL[i] + FX[0][i] * dFx + MU[0][i] * dMu;
    outR[i] = vR[i] + FX[1][i] * dFx + MU[1][i] * dMu;
  }

  const finalLufs = masterToWav(ff, args.out, outL, outR, args.lufs);
  console.log(`[mix-reel-audio] Wrote ${args.out} (${finalLufs.toFixed(1)} LUFS)`);

  if (args.outNosong) {
    const nsL = new Float32Array(N);
    const nsR = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const dFx = 0.65 + 0.35 * duck[i];
      nsL[i] = vL[i] + FX[0][i] * dFx;
      nsR[i] = vR[i] + FX[1][i] * dFx;
    }
    const nsLufs = masterToWav(ff, args.outNosong, nsL, nsR, args.lufs);
    console.log(`[mix-reel-audio] Wrote ${args.outNosong} (${nsLufs.toFixed(1)} LUFS)`);
  }
}

main();
