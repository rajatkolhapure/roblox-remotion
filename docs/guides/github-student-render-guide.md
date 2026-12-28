# GitHub Student Pack Render Cost Guide

Practical compute math, caching verification, safety guardrails, and backend selection for rendering `roblox-remotion` Shorts on a **GitHub Pro / Student Developer Pack `$18.00/mo` included compute** budget.

> [!NOTE]
> **Check repo visibility first.** [`scripts/colab_remote_render.py`](../../scripts/colab_remote_render.py) clones `https://github.com/rajatkolhapure/roblox-remotion.git` without credentials, which means this repository is currently **public**. Standard `ubuntu-latest` GitHub Actions runners are **free and unlimited on public repositories**—the `$0.006/min` Actions math below applies if you run from a **private** fork or make the repository private.

---

## 1. Exact Compute Math (`$18.00/mo` Included Pool)

Standard compute rates for GitHub Pro / Student Developer Pack (Linux runners):

| Resource | Rate | Included Capacity at `$18.00/mo` | Notes |
| :--- | :--- | :--- | :--- |
| **Actions — Public repo** (`ubuntu-latest`, 2-core) | **`$0.00 / min`** | **Unlimited** | Does not consume `$18.00` compute (artifact storage & concurrency limits still apply) |
| **Actions — Private repo** (`ubuntu-latest`, 2-core) | **`$0.006 / min`** (`$0.36 / hr`) | **`3,000 min/mo`** (`50.0 hrs`) | Billed **per job**, rounded **up to the nearest whole minute** |
| **Codespaces — 2-core** (`2-core, 8 GB`) | **`$0.18 / hr`** (`$0.003 / min`) | **`100.0 hrs/mo`** (`6,000 min`) | Half the per-minute cost of private Actions; zero per-job rounding |
| **Codespaces — 4-core** (`4-core, 16 GB`) | **`$0.36 / hr`** (`$0.006 / min`) | **`50.0 hrs/mo`** (`3,000 min`) | Same `$ / hr` as private 2-core Actions, with 2× CPU & zero reinstall tax |
| **Codespaces — 8-core** (`8-core, 32 GB`) | **`$0.72 / hr`** (`$0.012 / min`) | **`25.0 hrs/mo`** (`1,500 min`) | Best reserved for short burst renders or local Studio sessions |

> [!TIP]
> GitHub accounts vary between separate product quotas (e.g., dedicated Actions minutes + dedicated Codespaces core-hours) and unified metered pools. Check **Settings → Billing and licensing** on your account; the conservative shared-pool budget equation below guarantees you never exceed `$18.00/mo` either way:
>
> `actions_min × $0.006 + cs2_hrs × $0.18 + cs4_hrs × $0.36 + cs8_hrs × $0.72 ≤ $18.00`

### Example Monthly Mixes (Private Repo)

| Monthly Scenario | Actions Usage | Actions Cost | Remaining Budget | Equivalent Codespaces Left |
| :--- | :--- | :--- | :--- | :--- |
| 1× 75s Short/day (`k=4`, cache hit, `33 min/vid`) | `990 min` (30 vids) | `$5.94` | `$12.06` | `67.0 hrs` (2-core) or `33.5 hrs` (4-core) |
| 1× 75s Short/day (`k=8`, cache hit, `45 min/vid`) | `1,350 min` (30 vids) | `$8.10` | `$9.90` | `55.0 hrs` (2-core) or `27.5 hrs` (4-core) |
| 2× 75s Shorts/day (`k=8`, cache hit, `45 min/vid`) | `2,700 min` (60 vids) | `$16.20` | `$1.80` | `10.0 hrs` (2-core) or `5.0 hrs` (4-core) |

---

## 2. `num_chunks` Trade-Off Table (4 vs 8 vs 12 vs 16)

In [`.github/workflows/daily-reels.yml`](../../.github/workflows/daily-reels.yml):
- `num_chunks` is a `workflow_dispatch` input defaulting to **`8`** and clamped to **`1–16`** inside `compute-chunks` (`total = durationInFrames + 15` at 30 fps: `1,815` frames for 60s, `2,265` for 75s, `2,655` for 88s).
- **Every** `render-chunk` matrix job repeats: `actions/checkout`, `setup-node`, `npm ci`, `download-artifact` (`render-bundle-*`), `cache-remotion-browser`, `apt-get install` (Chromium headless-shell deps — **not cached**), optional `npx remotion browser ensure`, and `upload-artifact`.
- Because GitHub rounds **each job up to a whole minute**, increasing `num_chunks` shaves wall-clock time with diminishing returns while multiplying setup overhead and rounding waste.

### Illustrative Comparison — Typical 75s Short (`2,265` frames)

*Assumptions (illustrative model, not measured repo telemetry): `~22` runner-min pure frame rendering at `--gl=swangle --scale=0.5 --concurrency=2 --crf=22`, `prepare ≈ 3 min`, `merge-and-publish ≈ 2 min`, per-chunk setup `≈ 1.5 min` (Chromium cache hit) or `≈ 2.5 min` (cache miss).*

| `num_chunks` | Pure Render / Chunk | Raw / Billed Min per Chunk (Hit) | Total Billed Min (Hit) | Cost / Vid (Private) | Max Vids / `$18` (Hit) | Total Billed Min (Miss) | Approx. Wall-Clock (Hit) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`4`** | `5.50 m` | `7.00 m` → **`7 m`** | **`33 m`** | `$0.198` | **`90`** | `37 m` (`$0.222`) | `~12.0 m` |
| **`8`** *(default)* | `2.75 m` | `4.25 m` → **`5 m`** | **`45 m`** | `$0.270` | **`66`** | `53 m` (`$0.318`) | `~9.3 m` |
| **`12`** | `1.83 m` | `3.33 m` → **`4 m`** | **`53 m`** | `$0.318` | **`56`** | `65 m` (`$0.390`) | `~8.3 m` |
| **`16`** | `1.38 m` | `2.88 m` → **`3 m`** | **`53 m`** | `$0.318` | **`56`** | `69 m` (`$0.414`) | `~7.9 m` |

### Duration Sensitivity (Total Billed Minutes, Cache Hit)

| Preset (`frames` @ 30 fps) | `num_chunks=4` | `num_chunks=8` | `num_chunks=12` | `num_chunks=16` |
| :--- | :---: | :---: | :---: | :---: |
| **60s light** (`1,815 f`, ~16m render) | `29 m` (`$0.174`, `103`/mo) | `37 m` (`$0.222`, `81`/mo) | `41 m` (`$0.246`, `73`/mo) | `53 m` (`$0.318`, `56`/mo) |
| **75s typical** (`2,265 f`, ~22m render) | `33 m` (`$0.198`, `90`/mo) | `45 m` (`$0.270`, `66`/mo) | `53 m` (`$0.318`, `56`/mo) | `53 m` (`$0.318`, `56`/mo) |
| **88s max** (`2,655 f`, ~28m render) | `41 m` (`$0.246`, `73`/mo) | `45 m` (`$0.270`, `66`/mo) | `53 m` (`$0.318`, `56`/mo) | `69 m` (`$0.414`, `43`/mo) |

**Takeaways:**
- **Private repo budget pick:** **`num_chunks=4`** yields the lowest cost per video (`29–41 min`), saving `~20–28 min/video` vs `16` chunks at only `~3.0–5.3 min` slower wall-clock.
- **Balanced default (current workflow):** **`num_chunks=8`** keeps wall-clock under `~10 min` while cutting chunk-setup waste roughly in half vs the old 16-chunk layout.
- **Why `16` rarely pays off:** On 88s videos, `16` chunks adds only `~1.8 min` wall-clock over `8` chunks but burns **`+24` extra billed minutes** (`+53%`). Also note GitHub Free/Pro caps concurrency at **20 simultaneous Linux jobs**—two overlapping `16`-chunk runs will queue workers.
- **Override per run** (UI input or CLI):
  ```bash
  gh workflow run daily-reels.yml -f num_chunks=4 -f skip_upload=true
  ```

---

## 3. Billing Spending Limit Safety Checklist (`$0` Cap)

Set these **before** running private Actions jobs or spinning up Codespaces:

- [ ] **Set Actions budget / spending limit to `$0.00`**: Go to **GitHub Settings → Billing and licensing → Budgets and alerts** (or **Spending limit** on legacy UI) and set **Actions** to `$0.00` with **Stop usage when budget limit is reached** enabled.
- [ ] **Set Codespaces budget / spending limit to `$0.00`**: Repeat the `$0.00` hard cap for **Codespaces** so an accidentally left-on 8-core machine stops instead of charging a card.
- [ ] **Enable usage alerts**: Configure email notifications at **75%**, **90%**, and **100%** of included compute.
- [ ] **Tighten Codespaces auto-stop**: Under **Settings → Codespaces**, set default idle timeout to **10–15 minutes** and periodically delete stopped Codespaces you no longer need (storage accrues independently of compute).
- [ ] **Keep artifact retention short** (already configured in `daily-reels.yml`): `render-bundle-*` and `chunk-*` use `retention-days: 1`; final `roblox-short-*` MP4 uses `retention-days: 7`.
- [ ] **Use `skip_upload=true` for test/benchmark runs**: Skips `npm ci` and upload steps in `merge-and-publish`.
- [ ] **Reuse completed renders instead of re-rendering**: To retry muxing or publishing after a failed upload, dispatch with `options_json='{"reuse_run_id":"<run_id>"}'`—this skips both `prepare` and `render-chunk`.
- [ ] **Keep job timeouts tight**: `daily-reels.yml` currently sets `prepare: 20m`, `render-chunk: 30m`, `merge-and-publish: 15m`, `notify-failure: 5m`. Remember a single hung chunk can consume up to `30` billed minutes per worker if it hangs silently.
- [ ] **Smoke-test with `num_chunks=4`** (or preview locally / in Codespaces with `remotion still`) before launching high-chunk matrix runs.

---

## 4. Verifying Chromium Cache Hits in GitHub Actions Logs

[`.github/workflows/daily-reels.yml`](../../.github/workflows/daily-reels.yml) caches Remotion's headless Chromium browser per `package-lock.json` inside every `render-chunk` job:

- **Step:** `Cache Remotion Chromium browser binary` (`id: cache-remotion-browser`)
- **Paths:** `node_modules/.remotion` and `~/.cache/remotion`
- **Primary key:** `remotion-browser-${{ runner.os }}-${{ hashFiles('package-lock.json') }}`
- **Restore key:** `remotion-browser-${{ runner.os }}-`
- **Download step:** `Ensure Remotion Chromium browser (if not cached)` runs only when `steps.cache-remotion-browser.outputs.cache-hit != 'true'`.

### How to Read the Logs

| State | `Cache Remotion Chromium browser binary` log | `Ensure Remotion Chromium browser` step | `Post Cache Remotion Chromium browser binary` log |
| :--- | :--- | :--- | :--- |
| **Exact hit** | `Cache restored from key: remotion-browser-Linux-<hash>` | **Skipped** (`cache-hit == 'true'`) | `Cache hit occurred on the primary key ..., not saving cache.` |
| **Partial (`restore-keys`) hit** | `Cache restored from key: remotion-browser-Linux-<old-hash>` | **Runs** (`cache-hit == 'false'`, usually fast) | Saves new cache under current `<hash>` |
| **Cold miss** | `Cache not found for input keys: remotion-browser-Linux-<hash>, remotion-browser-Linux-` | **Runs** (downloads Chromium, `~1 min` extra/chunk) | First finishing chunk prints `Cache saved with key: ...`; sibling chunks printing `Unable to reserve cache with key ...` are **normal** |

### Quick CLI Check

```bash
# Bash / WSL / macOS
gh run view <RUN_ID> --log | grep -E "remotion-browser-|kokoro-v1\.0-models|Cache restored|Cache saved|Cache not found"
```

```powershell
# Windows PowerShell
gh run view <RUN_ID> --log | Select-String -Pattern "remotion-browser-|kokoro-v1\.0-models|Cache restored|Cache saved|Cache not found"
```

### Cache Gotchas in `daily-reels.yml`

1. **Do NOT move `Cache Remotion Chromium browser binary` above `npm ci`.** `npm ci` wipes `node_modules/`, so the cache restore *must* run after `npm ci` to preserve `node_modules/.remotion`.
2. **Other caches to spot-check:** In `prepare`, confirm `Cache Kokoro ONNX models` restores `kokoro-v1.0-models-v2` (skipping `Download Kokoro ONNX models`), and check `Setup Node.js 20` / `Setup Python 3.12` for `npm`/`pip` cache hits.
3. **`apt-get` is NOT cached:** `Install Chromium headless-shell dependencies` runs on every chunk (`libnss3`…`libasound2t64 || libasound2`), contributing steady per-chunk setup time.
4. **7-day eviction & 10 GB cap:** GitHub deletes cache entries unused for 7 days. If you pause runs for a week, expect one cold miss to re-seed the cache.

---

## 5. GitHub Actions vs Codespaces vs Colab GPU (`colab_remote_render.py`)

### Comparison Matrix

| Dimension | GitHub Actions (`daily-reels.yml`) | GitHub Codespaces (2 / 4 / 8-core) | Colab T4 GPU ([`colab_remote_render.py`](../../scripts/colab_remote_render.py)) |
| :--- | :--- | :--- | :--- |
| **Compute & GL** | CPU `ubuntu-latest`, `--gl=swangle` | CPU VM, `--gl=swangle` (or preview) | **T4 GPU**, `--gl=angle-egl` (auto-fallback to `swangle` `--scale=0.5`) |
| **Output Resolution** | `540×960` (`--scale=0.5`, `--crf=22`) → Lanczos upscale to `1080×1920` | Your choice (`--scale=0.5` or native `1080×1920`) | **Native `1080×1920`** (`--crf=19`, `--concurrency=2`) |
| **Post-Processing** | Disabled (`REMOTION_FAST_RENDER=1`) | Configurable | **Enabled** (`REMOTION_FAST_RENDER` not set — full SSAO/DoF/Bloom/Vignette) |
| **Cost** | **`$0` public** / `$0.006/min` private (billed per job, rounded up) | `$0.18` / `$0.36` / `$0.72` per hr (no job rounding) | Colab free tier or Colab compute units (does **not** touch GitHub `$18`) |
| **Automation** | Full end-to-end (Gemini → Kokoro → render → YouTube/IG → n8n → `history.json`) | Manual / interactive CLI & Studio | Manual upload (`daily-inputs.tar.gz` `<2 MB`) → `colab exec` → download MP4 |
| **Dependency Caching** | `actions/cache@v4` (Chromium, Kokoro, npm, pip) | Persistent disk (zero reinstall tax) | Fresh `npm ci` + `remotion browser ensure` every cold VM |
| **Repo Requirement** | Public or private | Public or private | Hardcoded public `REPO_URL` (needs token change for private repos) |

### When to Choose Each

- **Use GitHub Actions (`daily-reels.yml`)** for **daily hands-free publishing** (scheduled / Telegram / n8n triggers). On a **public** repo it costs `$0`; on a **private** repo use `num_chunks=4` to minimize per-job rounding overhead, and verify Chromium cache hits after any `package-lock.json` change.
- **Use GitHub Codespaces (2-core or 4-core)** for **interactive development, visual QA, and private-repo batch debugging**: inspecting `remotion still` previews (~9s beat 3–4 & interior wall-occlusion checks), iterating on 3D locations, or running back-to-back CPU renders without paying per-job `npm ci` / `apt-get` overhead (2-core Codespaces cost half as much per minute as private Actions).
- **Use Colab T4 GPU (`scripts/colab_remote_render.py`)** when you want **maximum visual fidelity** (native `1080×1920`, `--crf=19`, full `<CinematicPostProcessing />`) or want to offload rendering from GitHub compute completely:
  1. Package `<2 MB` generated assets (story, cues, storyboard, and `dynamic-story.wav`) as `daily-inputs.tar.gz` and upload to `/content/`.
  2. *(Optional first-time check)* Run [`scripts/colab_gpu_bench.py`](../../scripts/colab_gpu_bench.py) to run `nvidia-smi` and benchmark `--gl=vulkan` vs `--gl=angle-egl` over 20 frames (`--frames=0-19`).
  3. Run `colab exec -f scripts/colab_remote_render.py` — it clones the repo (`--depth 1`), installs Node 20 + Chromium/EGL + `ffmpeg`, renders via `--gl=angle-egl` (automatically falling back to `--gl=swangle --scale=0.5` + Lanczos upscale if EGL fails), and writes `/content/out/dynamic-story.mp4`.
  4. Download `/content/out/dynamic-story.mp4` and publish separately (Colab script does not run YouTube/Instagram upload scripts).
