# Pipeline, TTS, Story Generation & CI/CD Audit Report

**Scope:**
- `.github/workflows/daily-reels.yml` (517 lines — audited baseline; note `@ci-optimizer` has active optimizations in progress)
- `scripts/colab_remote_render.py` (111 lines)
- `scripts/generate-daily-story.mjs` (1,606 lines)
- `scripts/generate-kokoro-tts.py` (368 lines)
- `scripts/location-presets.mjs` (1,052 lines)
- Cross-referenced against `src/locations/index.ts`, `src/locations/sceneVariants.ts`, and `src/camera/shotSystem.ts`

**Status:** Read-only audit. No files outside `docs/audits/` were modified.

---

## Executive Summary

| Area | Critical | High | Medium | Low | Headline Finding |
|---|---:|---:|---:|---:|---|
| 1. GitHub Actions & Colab Cost | 2 | 4 | 3 | 2 | 16-way matrix fan-out + uncached Chromium burns ~35–55 billed min/video (~$0.28–$0.44 each), exhausting an $18/mo credit in ~40–60 runs. |
| 2. Gemini Story Generation | 1 | 4 | 4 | 2 | All narrative clarity checks (orphan Beat 1 pronoun, pronoun drift, missing literal nouns) are WARN-only; slow `"In this town..."` hooks are not checked in code; `headNumber` is still emitted. |
| 3. Kokoro TTS & Audio Sync | 1 | 3 | 4 | 2 | `pitch_factor=1.24` / `base_speed=0.94` contradicts `AGENTS.md` (`1.35` / `1.02`) and its own `+5.20 semitones` comment; no `try/except` around `kokoro.create()`; caption rounding forces `>= 2` frames/chunk causing overlap/drift. |
| 4. Location Presets & Bounds | 0 | 2 | 2 | 2 | All 27 exported locations exist in `BASE_LOCATION_PRESETS` and all 19 interior camera presets fit inside `ROOM_CAMERA_BOUNDS`, but 7 legacy locations are omitted from `BASE_LOCATION_IDS` while `SCPContainmentLab` is still referenced in `GENRE_CATALOG` and silently remapped by `sceneVariants.ts`. |

---

## 1. GitHub Actions Minute Waste & $18/mo Student Credit Optimization

> **Credit Math Assumption:** Standard GitHub-hosted `ubuntu-latest` (2-vCPU) Linux runners bill at **$0.008/min** (after any included free minutes). An **$18/mo** GitHub Student credit covers **2,250 billed minutes/month**. Each job rounds **up** to the nearest whole minute.

### 1.1 Findings

| Severity | File & Lines | Issue | Impact |
|---|---|---|---|
| **Critical** | `.github/workflows/daily-reels.yml:157-166`, `184-191` | **Hardcoded 16-way matrix fan-out (`const numChunks = 16;`)**: Spins up 16 separate `ubuntu-latest` runners for every video, plus `prepare` and `merge-and-publish` (**18 jobs minimum per run**). | Every worker pays 1.5–3.0 min of cold setup (`checkout`, `npm ci`, `download-artifact`, `apt-get`, `browser ensure`) + 1-min billing rounding. **~24–48 wasted minutes per video** before a single frame renders. |
| **Critical** | `.github/workflows/daily-reels.yml:218` | **No caching for Remotion Chromium headless-shell**: `npx remotion browser ensure` downloads Chromium from scratch on **every one of the 16 chunk workers** per run. | 16 redundant browser downloads per video (~20–45s each = **5–12 min/video wasted** + flaky network failures). |
| **High** | `.github/workflows/daily-reels.yml:194-204` | **Full `actions/checkout@v4` + `npm ci` repeated 16× in `render-chunk`**: Workers already receive the pre-built Remotion `build/` bundle from `prepare` (lines 171-181). | Installing full devDependencies/Three.js 16× adds ~25–60s per runner (**7–16 min/video**). |
| **High** | `.github/workflows/daily-reels.yml:186` | **Excessive `timeout-minutes` on matrix workers (`30` min × 16 = 480 min)**: `prepare` is `20`, `merge-and-publish` is `15`. | A single hung SwiftShader/Chromium run can consume **480 billed minutes (~$3.84)** — over **21%** of the entire monthly budget in one failed job. |
| **High** | `.github/workflows/daily-reels.yml:1-56` | **No `concurrency:` block**: Repeated Telegram/n8n dispatches launch full duplicate 18-job pipelines in parallel. | Accidental double-tap burns 2× the minutes (~$0.60–$0.88). |
| **High** | `.github/workflows/daily-reels.yml:279-284` | **`merge-and-publish` downloads ALL artifacts blindly** (no `pattern:` filter) and runs `npm ci` (line 277) just to execute two small Node upload scripts. | Unnecessary artifact transfer and ~20–40s `npm ci` overhead on every published run. |
| **Medium** | `.github/workflows/daily-reels.yml:229`, `296-300` | **Double-encode / upscale**: Chunks render at `--scale=0.5 --crf=22` and `merge-and-publish` re-encodes with `libx264 -vf scale=1080:1920:flags=lanczos -preset veryfast -crf 21`. | Extra CPU time in `merge-and-publish` and minor generation loss vs native 1080×1920 GPU render. |
| **Medium** | `.github/workflows/daily-reels.yml:466-517` | **`notify-failure` spawns a dedicated `ubuntu-latest` VM** solely to run a 10-line `fetch()` webhook. | Minimum 1 billed minute wasted per failed run; can instead be a step inside `merge-and-publish` (`if: failure()` / `always()`) or triggered by GitHub webhook. |
| **Medium** | `scripts/colab_remote_render.py:6`, `67-68`, `80-85` | **Colab script rough edges**: (a) Line 6 hardcodes `REPO_URL = "https://github.com/rajatkolhapure/roblox-remotion.git"` (breaks forks/private repos). (b) Lines 67-68 run cold `npm ci` + `browser ensure` every VM start. (c) `swangle` fallback (line 80) does **not** set `REMOTION_FAST_RENDER=1`, so CPU fallback renders full `<CinematicPostProcessing />` extremely slowly. | Fragile on forks; slow CPU fallback if T4 GPU initialization fails. |
| **Low** | `.github/workflows/daily-reels.yml:15`, `23` | **Stale input descriptions**: Line 15 claims `'126 realistic scene IDs or 14 base locations'` (actually **180** variant IDs across **20** base locations, with **27** total exported). Line 23 omits `cinematic_90s` and `epic_120s` (defined in `scripts/generate-daily-story.mjs:159-180`). | Confuses manual and Telegram users. |
| **Low** | `.github/workflows/daily-reels.yml:379-388` | **`git pull --rebase ... || true` / `git push ... || true` silently swallows history push failures**. | Anti-repetition `stories/history.json` can fall out of sync without alerting anyone. |

### 1.2 Optimization Plan & Monthly Credit Budget Table

| Strategy | Est. Billed Min / Video | Est. Cost / Video (@ $0.008/min) | Videos / Month ($18 credit) |
|---|---:|---:|---:|
| **Baseline (current 16-chunk, uncached Chromium)** | ~50–65 min | $0.40–$0.52 | ~34–45 videos |
| **Quick Win (`num_chunks: 4–8` + cache Chromium + tight timeouts)** | ~20–28 min | $0.16–$0.22 | ~80–112 videos |
| **Single-runner render (for 60s shorts, cached `node_modules` + Chromium)** | ~12–16 min | $0.10–$0.13 | ~140–187 videos |
| **Hybrid: GitHub Actions `prepare` + Colab T4 render (`colab_remote_render.py`)** | ~3–5 min (CPU prep + publish only) | $0.024–$0.04 | **450–750 videos** |

**Exact actionable optimizations for `.github/workflows/daily-reels.yml`:**
1. Add `concurrency: { group: daily-reels-${{ github.ref }}, cancel-in-progress: false }` at workflow top level.
2. Expose `num_chunks` input (default `'4'` or `'8'`, capped at `16`) and remove hardcoded `const numChunks = 16;` at line 157.
3. Add `actions/cache@v4` for Remotion's browser cache (`~/.cache/remotion` and `node_modules/.remotion`) in `render-chunk` before `npx remotion browser ensure`.
4. Tighten `timeout-minutes`: `prepare: 12`, `render-chunk: 12`, `merge-and-publish: 8`.
5. Filter `merge-and-publish` downloads or skip `npm ci` by using a minimal upload-only dependency list or cached `node_modules`.
6. Pass `REMOTION_FAST_RENDER=1` explicitly into the `swangle` fallback branch of `scripts/colab_remote_render.py:80-85`, and allow `REPO_URL` override via env var.
7. Update stale input descriptions at lines 15 and 23 to match actual `BASE_LOCATION_IDS` (20) / `SCENE_VARIANT_IDS` (180) and `DURATION_PRESETS` (including `cinematic_90s`, `epic_120s`).

---

## 2. Gemini Story Generation Edge Cases (`scripts/generate-daily-story.mjs`)

### 2.1 Narrative Rule Gaps (Pronoun Drift, Orphan Beat 1, Missing Literal Nouns, Slow Hooks)

| Severity | Line(s) | Edge Case | Concrete Failure Mode |
|---|---|---|---|
| **Critical** | `640-696`, `1543-1551` | **All `validateNarrativeClarity()` checks are WARN-only**: Warnings are logged with `console.warn(...)` after generation completes and never trigger a retry, repair pass, or hard failure. | Broken scripts (orphan Beat 1 pronoun, wrong gender pronoun, missing literal noun) proceed straight into TTS and video rendering. |
| **High** | `642-647` | **Orphan Beat 1 pronoun regex is too narrow**: `/^(he|she|they|it|him|her|them)\b/i` only checks word 1. | Misses `"His rival..."`, `"Her locker..."`, `"Their secret..."`, `"Its shadow..."`, `"Wait until he..."`, `"That guy just..."`. |
| **High** | `589-619`, `649-663` | **Pronoun drift detection has both false positives and false negatives**: (a) `KNOWN_FEMALE_NAMES` (line 589) and `KNOWN_MALE_NAMES` (line 593) contain only 20 names each; any other name returns `'neutral'` and skips checking. (b) Single-beat regex `\b${escaped}\b[^.!?]{0,40}\b(she|her|hers|herself)\b` flags valid multi-character sentences like `"Kael smirked at Nora while she froze"` as a `Kael` mismatch. (c) Cross-beat drift (e.g., beat 2 names `Vex`, beat 3 says `She runs away`) is never checked. | Spurious warnings on normal dialogue; real cross-beat gender flips pass silently. |
| **High** | `621-638`, `665-693` | **Literal noun check is global instead of per-beat, and covers only 16 rules**: `combinedText` checks if a prop/monster/VFX appeared *anywhere* in the video, not on the specific beat that names it. Many `VALID_MODULAR_PROPS` (lines 208-247) such as `trophy_cup`, `diamond`, `gold_key`, `treasure_chest`, `briefcase`, `shield`, `magic_staff`, `basketball`, `skateboard`, `bicycle`, `scooter`, `boombox`, `megaphone`, `camera`, `gift_box` have no rule. | A beat can say `"she grabbed the haystack"` while the haystack only appears 10 beats later, and the validator stays silent. |
| **High** | `1018`, `1364-1388` | **No programmatic check for slow hooks or Beat 1 length**: Prompt asks for `< 12` words and bans `"In this town..."` / `"In this world..."`, but `buildFilesFromGenerated()` never checks Beat 1 word count or opening clichés. | If Gemini ignores the prompt rule, a slow 20-word `"In this town, ..."` hook ships unchallenged. |
| **Medium** | `1465-1508` | **Floating `headNumber` fields are still sanitized and emitted**: Lines 1473-1505 explicitly copy `mcHeadNumber`, `rivalHeadNumber`, `allyHeadNumber`, `extraHeadNumber` and their colors into `storyboard.beats[].actors`. | Directly contradicts `AGENTS.md` hard rule: *"NO floating cards, head badges, UI popups"*. |

### 2.2 Pipeline & Validation Bugs in `generate-daily-story.mjs`

| Severity | Line(s) | Issue | Recommended Fix |
|---|---|---|---|
| **Medium** | `11-34` | **Fragile `new Function(...)` extraction of `src/assets/catalog.ts`**: Uses regexes to carve out `HATS`, `SKIN_TONES`, and `CHARACTER_PRESETS` and evaluates them with `new Function`. Any formatting/TS syntax change breaks preset loading silently and falls back to `{}`. | Export a JSON sidecar or parse with a small build script / TypeScript loader (`tsx` or pre-generated `public/assets/presets-index.json`). |
| **Medium** | `1094-1102` | **Questionable Gemini model fallback list**: `['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash']` — verify all 4 model IDs exist in the Gemini v1beta API; any non-existent ID returns `404` and adds wasted latency. | Pin verified active model IDs and support `GEMINI_MODEL` cleanly. |
| **Medium** | `1126-1135` | **No retry/backoff on HTTP `429` or `503`**: Breaks immediately to the next model on rate-limit (`429`) or transient overload (`503`). | Add exponential backoff (e.g., 2s / 4s) for `429` / `503` before abandoning a model. |
| **Medium** | `1370-1384` | **Hard word-count truncation chops off the ending**: When `runningWords + wc > durationConfig.maxWordsHard`, the loop executes `break` and silently drops the final twist/payoff beats. | Either trim verbose middle beats (keeping beat 1 + final 2 payoff beats) or trigger a targeted Gemini retry asking for tighter word count. |
| **Low** | `1392-1395` | **Over-broad `UNSUPPORTED_CI_PATTERNS`**: Rejects idiomatic phrases like `"swimming in cash"` or `"flying through the hallway"`. | Tighten regex to literal contexts or downgrade to warning when combined with indoor locations. |
| **Low** | `1184-1215` | **Random outfit fallback**: If Gemini omits or slightly misspells an outfit, `sanitizeCharacterDef` falls back to `pickRandom(VALID_OUTFITS)`, which can give a hero MC a mismatched costume. | Default to preset outfit or role-appropriate outfit rather than random selection. |

---

## 3. Kokoro TTS Failure Modes & Audio Sync Drift (`scripts/generate-kokoro-tts.py`)

| Severity | Line(s) | Issue | Failure Mode / Sync Impact |
|---|---|---|---|
| **Critical** | `24-31` | **Voice profile mismatch with `AGENTS.md` AND internal comment**: Code sets `"am_adam_helium": {"voice": "am_adam", "base_speed": 0.94, "pitch_factor": 1.24}`, while line 31 comment claims **`+5.20 semitones`**. Actual math: `12 * log2(1.24) = +3.72 semitones`. `AGENTS.md` specifies `base_speed=1.02, pitch_factor=1.35` (`12 * log2(1.35) = +5.20 semitones`). | Audio sounds noticeably lower and slower than the documented `AGENTS.md` spec; switching `pitch_factor` to `1.35` without recalibrating `base_speed` will also shorten total video duration by ~8.9% (risking sub-60s clips). |
| **High** | `248-256` | **No `try/except` or text sanitization around `kokoro.create()`**: Only checks `.strip()` (line 246). Punctuation-only beats (`"..."`, `"—"`), stray Unicode, or transient ONNX errors crash the entire TTS step. | Unrecoverable CI failure in `prepare`. |
| **High** | `273-278`, `286-297` | **Caption chunk rounding causes overlap and drift**: `c_end_f = max(c_start_f + 2, int(round(((sub_cursor + dur_s) / SR) * FPS)))` enforces a minimum of 2 frames per chunk independently of `next_chunk.startFrame`. Over 100+ short chunks, captions can overlap or extend past the beat's `endFrame`. | Rapid words collide visually or linger after the beat transitions. |
| **High** | `274-275`, `307`, `.github/workflows/daily-reels.yml:155`, `299` | **Unaligned sample-to-frame beat boundaries + `-shortest` mux**: `pause_samples = int(SR * 0.16)` (3,840 samples = 4.8 frames @ 30fps) is not an integer multiple of frames (`800` samples/frame). `daily-reels.yml:155` adds `+ 15` padding frames, while `ffmpeg -shortest` (line 299) clips to whichever stream ends first. | Minor cumulative beat-cut jitter (±1 frame) and potential abrupt truncation of tail audio/video. |
| **Medium** | `58-68` | **Fixed amplitude `trim_silence(threshold=0.012, pad=720)`**: 30 ms pad and fixed threshold can clip quiet unvoiced consonants (`/s/`, `/f/`, `/t/`, `/h/`) or trailing breathy syllables. | Clipped word endings on softer lines. |
| **Medium** | `71-79` | **Quantized `resample_poly` ratio**: `down = max(1, int(round(100 * factor)))` rounds `100 * 1.24 * 1.04 = 128.96 → 129`, and couples pitch shift with speed shift. | Slight pitch-step inaccuracy and duration coupling when changing `pitchBoost`. |
| **Medium** | `118-174`, `281`, `309-319` | **Mixing & SFX shortcomings**: (a) `synth_sfx` silently returns `np.zeros(1)` for unknown SFX names (no warning). (b) SFX always fires at `start_sample` of the beat, not on the action word. (c) `bgm` has no voice ducking; `np.tanh(mix * 0.95)` applies global soft-clipping when voice (`0.86`) + SFX (`0.24`) + BGM (`0.03`) stack > `1.0`. | Audible distortion on loud SFX hits (`boom`, `gavel`, `thud`). |
| **Medium** | `39-55` | **Legacy `DEFAULT_BEATS` violates current production rules**: Still contains `"In this town..."` smile-law script and `"A glowing badge over every head"`. | If `--script` is omitted, TTS generates a non-compliant legacy story. |
| **Low** | `211`, `34-38` | **Misleading `--voice-style` help text**: Advertises `am_adam_normal`, `af_heart_fast`, `bm_george_deep`, `bf_emma_crisp`, none of which exist in `VOICE_PRESETS` (lines 24-26). Any unknown value silently falls back to `am_adam_helium`. | Confusing CLI behavior. |
| **Low** | `247` | **Hardcoded `twist_2` magic ID**: `extra_pitch = float(beat.get("pitchBoost", 1.04 if beat_id == "twist_2" else 1.0))` ties audio pitch logic to the legacy fallback script's ID naming. | Unexpected pitch jump if a generated script ever uses `id="twist_2"`. |
| **Low** | `81-116` | **Caption ALL-CAPS highlight strips digits**: `re.sub(r"[^A-Za-z]", "", chunk)` ignores numbers/symbols like `"99%"`, `"100"`, `"VIP2"`. | Missed emphasis styling on numeric hooks. |

**Recommended TTS Fixes:**
1. Reconcile `VOICE_PRESETS["am_adam_helium"]` between `scripts/generate-kokoro-tts.py:24-26` and `AGENTS.md` (either `pitch_factor=1.35, base_speed=1.02` + confirm 60s word targets, or update `AGENTS.md` & the line 31 comment to `+3.72 semitones`).
2. Wrap `kokoro.create()` in a `try/except` with fallback sanitization (strip non-ASCII/control chars, require >= 1 alphanumeric character, retry once).
3. Clamp caption `c_end_f` so it never exceeds `min(beat_end_frame, next_chunk_start_frame)` and snap `pause_samples` to an integer frame multiple (e.g., `5` frames = `4,000` samples @ 24 kHz / 30 fps).
4. Remove `if beat_id == "twist_2"` magic branch and update `--voice-style` help string.
5. Add a light peak limiter or duck BGM by `-6 dB` during active speech segments before `tanh`.

---

## 4. Location Preset Mismatches (`scripts/location-presets.mjs` vs `src/locations/index.ts` & `src/camera/shotSystem.ts`)

### 4.1 Complete Inventory Cross-Check

- **`src/locations/index.ts` exports:** **27** locations.
- **`scripts/location-presets.mjs` `BASE_LOCATION_PRESETS`:** **27** matching entries (lines `8, 44, 80, 117, 154, 190, 227, 264, 300, 336, 373, 410, 446, 482, 518, 554, 589, 625, 661, 698, 734, 771, 807, 844, 881, 917, 954`).
- **`scripts/location-presets.mjs` `BASE_LOCATION_IDS` (lines 990-1011):** **20** entries → generates **180** variant IDs (`20 × 9` mood packs).
- **`src/locations/sceneVariants.ts` `BASE_LOCATION_LIST`:** **20** entries → generates **180** variant IDs (matches `BASE_LOCATION_IDS` 1:1).
- **Automated slot spacing check (`>= 2.6` units):** **PASS** across all 27 base presets.
- **Automated interior `ROOM_CAMERA_BOUNDS` check (19 interior presets):** **PASS** on current disk state (all `start` and `end` camera positions fall inside their respective `ROOM_CAMERA_BOUNDS`).

### 4.2 Verified Mismatches & Gaps

| Severity | Files & Lines | Mismatch | Impact |
|---|---|---|---|
| **High** | `scripts/location-presets.mjs:990-1011` vs `src/locations/index.ts:24-28` vs `src/locations/sceneVariants.ts:175-183` | **7 exported locations are omitted from `BASE_LOCATION_IDS` AND silently remapped by `sceneVariants.ts`**: `CelestialSanctuary`, `CrystalAbyss`, `SCPContainmentLab`, `CyberNeonArena`, `SecretAuraFarm`, `SinTowerStreet`, `InvertedAbyssBasement`. | These 7 locations get zero mood variants (`LOCATION_IDS` excludes them). If forced via `FORCE_LOCATION`, `generate-daily-story.mjs` uses the legacy camera/slot preset, while `resolveSceneVariant()` in `sceneVariants.ts:185-194` silently remaps their mood/props to a different realistic location (e.g., `SCPContainmentLab` → `SchoolBasement_Day`, `CelestialSanctuary` → `MansionInterior_Day`). |
| **High** | `scripts/generate-daily-story.mjs:366` | **Dead reference in `GENRE_CATALOG`**: `action_heist.preferredLocations` still includes `'SCPContainmentLab'`. Because `LOCATION_IDS` (lines 1027-1052 of `location-presets.mjs`) contains no `SCPContainmentLab_*` variants, `selectGenreAndStart()` (lines 828-830) can never select it naturally. | Reduces location diversity for `action_heist` stories silently. |
| **Medium** | `src/camera/shotSystem.ts:46-47`, `123-139` | **`MansionWestHallway` and `MansionKitchen` exist in `ROOM_CAMERA_BOUNDS` but have no presets in `scripts/location-presets.mjs`**. | Valid sub-room bounds are unused by the dynamic story generator. (They are sub-areas inside `MansionInterior`.) |
| **Medium** | `scripts/location-presets.mjs:1027-1052` | **No runtime check keeping `location-presets.mjs` in sync with `src/locations/index.ts` or `ROOM_CAMERA_BOUNDS`**: Adding a new location (e.g., `SchoolGymnasium`, `NeonArcade`, `GrandLibrary`, `PenthouseRooftop`) requires manually editing 4 files (`src/locations/index.ts`, `src/camera/shotSystem.ts`, `src/locations/sceneVariants.ts`, `scripts/location-presets.mjs`). | High drift risk as new locations are added. |
| **Low** | `.github/workflows/daily-reels.yml:15` | **Stale comment/description**: Says `126 realistic scene IDs or 14 base locations` instead of `180 realistic scene IDs or 20 base locations (27 total exported)`. | Misleads users configuring `start_location`. |
| **Low** | `scripts/location-presets.mjs:1013-1023` | **Duplicated `REALISTIC_MOOD_PACKS` table**: Copied separately from `src/locations/sceneVariants.ts` `MOOD_PACKS` (lines 79-170). | Mood names/colors can diverge between prompt generation and Remotion rendering. |

---

## Prioritized Remediation Roadmap

1. **P0 (Immediate cost savings):** Complete `.github/workflows/daily-reels.yml` optimizations (`num_chunks` default `4–8`, `actions/cache@v4` for Remotion Chromium, `concurrency:` guard, tighter timeouts `12/12/8`, update stale input docs).
2. **P0 (Audio accuracy):** Reconcile `am_adam_helium` speed/pitch between `generate-kokoro-tts.py:24-26` and `AGENTS.md`, add `try/except` around `kokoro.create()`, and clamp caption chunk `endFrame` against overlap.
3. **P1 (Story quality gate):** Upgrade `validateNarrativeClarity()` in `generate-daily-story.mjs:640-696` from WARN-only to retry/fail on: orphan Beat 1 pronouns (expanded regex), `"In this town..."` slow hooks, missing literal nouns per-beat, and cross-beat pronoun drift. Remove/stop emitting `headNumber` at lines `1473-1505`.
4. **P1 (Location hygiene):** Remove `'SCPContainmentLab'` from `GENRE_CATALOG` (or explicitly promote the 7 legacy locations back into `BASE_LOCATION_IDS`), and add a small CI/node consistency check script verifying `BASE_LOCATION_IDS`, `ROOM_CAMERA_BOUNDS`, and `src/locations/index.ts` stay aligned.
5. **P2 (Colab reliability):** Make `REPO_URL` configurable via env var in `scripts/colab_remote_render.py:6` and pass `REMOTION_FAST_RENDER=1` in the `swangle` fallback path (line 80).
