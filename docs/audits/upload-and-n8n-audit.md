# Upload Scripts, n8n Automation & Colab GPU Pipeline Audit

**Scope:**
- `scripts/upload-instagram.mjs` (173 lines)
- `scripts/upload-youtube.mjs` (204 lines)
- `n8n/telegram-to-roblox-reel.json` (556 lines)
- `scripts/colab_remote_render.py` (111 lines)
- `scripts/colab_gpu_bench.py` (72 lines)
- `.env.local.example` (14 lines)

**Status:** Read-only audit. No code files were modified.

---

## Executive Summary

| Component | Critical | High | Medium | Low | Key Risk |
|---|---:|---:|---:|---:|---|
| `n8n/telegram-to-roblox-reel.json` | 2 | 4 | 3 | 1 | Unauthenticated status webhook (`x-webhook-secret` never checked!), no Telegram user allowlist (anyone can burn CI minutes), double-tap triggers duplicate runs, stale gatekeeper prompt. |
| `scripts/upload-instagram.mjs` | 0 | 3 | 3 | 2 | Token leaked in URL query string on GET polls, no retry on container creation, retry on `media_publish` without checking `PUBLISHED` first. |
| `scripts/upload-youtube.mjs` | 0 | 3 | 3 | 1 | Full MP4 buffered in RAM (`readFile`), zero retry/backoff or resumable recovery, `400/403` fallback masks quota/auth errors. |
| `scripts/colab_remote_render.py` & `colab_gpu_bench.py` | 0 | 2 | 3 | 1 | No subprocess timeout, `swangle` fallback omits `REMOTION_FAST_RENDER=1`, hardcoded `REPO_URL`. |
| `.env.local.example` | 0 | 0 | 2 | 1 | Missing `GEMINI_API_KEY`, `GEMINI_MODEL`, `VIDEO_PUBLIC_URL`, `VOICE_STYLE`, `REMOTION_FAST_RENDER`; no token-expiry notes. |

---

## 1. `n8n/telegram-to-roblox-reel.json` Audit

### 1.1 Findings

| Severity | Lines | Issue | Impact |
|---|---|---|---|
| **Critical** | `414-428` | **Unauthenticated callback webhook (`GitHub Actions Callback`)**: `.github/workflows/daily-reels.yml` sends `x-webhook-secret` (`N8N_WEBHOOK_SECRET`), but this n8n webhook node accepts ANY unauthenticated `POST /webhook/roblox-reel-status` request with zero header validation. | Anyone who discovers the webhook URL can spoof success/failure Telegram alerts to arbitrary `chat_id` values. |
| **Critical** | `67`, `345` | **Placeholder API secrets directly inside HTTP headers (`YOUR_GEMINI_API_KEY`, `YOUR_GITHUB_PAT`)**: Workflow is designed for users to paste raw secrets into JSON nodes rather than n8n Credentials (`httpHeaderAuth`). | High accidental leak risk if exported/committed back to Git. |
| **High** | `4-25` | **No Telegram sender/chat allowlist after `Telegram Trigger`**: Every incoming message or callback query proceeds directly to Gemini and GitHub Actions dispatch. | Any Telegram user who finds the bot can spam Gemini calls and trigger unlimited paid GitHub Actions renders. |
| **High** | `89-91`, `235-268` | **Pending option state bugs (`$getWorkflowStaticData('global')`)**: (a) Does **not delete `store.pending[reqId]`** after selection → double-tapping a button triggers **2 full CI runs**. (b) `reqId = Date.now().toString(36)` can collide under concurrent messages. (c) Keeps only the latest 20 entries. (d) Does not check `cb.from.id === entry.chatId` (any member in a group chat can trigger another user's option). | Duplicate billed video renders and lost/stolen selections. |
| **High** | `235-380` | **Missing Telegram `answerCallbackQuery` node**: Inline button taps never acknowledge Telegram's callback query. | Mobile Telegram shows a permanent loading spinner on the tapped button until timeout. |
| **High** | `76`, `215` | **Stale Capability Gatekeeper prompt & `Reply Unsupported` text**: Claims *"NO robots, demons, angels, monsters..."*, *"126 realistic Roblox 3D scenes across 14 base locations"*, and *"maximum is 88 seconds"*. | Rejects valid stories that use `CustomCharacterRig`, `CalamityMonsters`, the 20/27 locations (`180` variants), or `cinematic_90s` / `epic_120s`. |
| **Medium** | `59-83` | **Single Gemini model call with no retry/backoff**: Uses `gemini-3.1-flash-lite` with `timeout: 30000` and no retry on `429`/`503`. | Transient Gemini errors abort user requests abruptly. |
| **Medium** | `328-362` | **No error handling on `Trigger GitHub Workflow`**: Missing `onError: continueErrorOutput` branch and Telegram failure reply. | If GitHub PAT expires or returns `422`, the user receives zero feedback. |
| **Medium** | `434-442` | **`Format Status Message` does not validate `run_url` scheme**: Escapes HTML correctly, but does not enforce `^https://github\.com/`. | Low-severity link-spoofing defense gap if webhook is compromised. |
| **Low** | `334` | **Hardcoded repository URL (`rajatkolhapure/roblox-remotion`)**. | Breaks forks without manual node edits. |

### 1.2 Copy-Pasteable Fixes for n8n

1. **Webhook Secret Check (add an `IF` node right after `GitHub Actions Callback`):**
```js
// Code node: Verify Webhook Secret
const expected = $env.N8N_WEBHOOK_SECRET || '';
const headers = $input.first().json.headers || {};
const provided = headers['x-webhook-secret'] || headers['X-Webhook-Secret'] || '';
if (!expected || provided !== expected) {
  return []; // drop unauthorized request
}
return $input.all();
```

2. **One-time button consumption + collision-safe `reqId` (in `Load Chosen Option`):**
```js
const entry = store.pending?.[reqId];
if (!entry || String(entry.chatId) !== String(chatId)) {
  return [{ json: { found: false, chat_id: chatId, message_id: messageId, reason: 'This option expired or belongs to another chat.' } }];
}
const chosen = entry.options?.[idx];
if (!chosen || entry.consumed) {
  return [{ json: { found: false, chat_id: chatId, message_id: messageId, reason: 'Already queued — please wait for the current reel.' } }];
}
entry.consumed = true; // prevent double-tap duplicate CI runs
delete store.pending[reqId];
```

3. **Telegram Allowlist Gate (add right after `Telegram Trigger`):**
```js
const ALLOWED_CHAT_IDS = new Set(($env.TELEGRAM_ALLOWED_CHAT_IDS || '').split(',').map((s) => s.trim()).filter(Boolean));
const j = $input.first().json;
const cid = String(j.message?.chat?.id ?? j.callback_query?.message?.chat?.id ?? j.callback_query?.from?.id ?? '');
if (ALLOWED_CHAT_IDS.size > 0 && !ALLOWED_CHAT_IDS.has(cid)) {
  return [];
}
return $input.all();
```

---

## 2. `scripts/upload-instagram.mjs` Audit

### 2.1 Findings

| Severity | Line(s) | Issue | Concrete Fix |
|---|---|---|---|
| **High** | `79`, `101` | **`access_token` sent in URL query string on status polling (`?fields=...&access_token=...`)**: Tokens in URLs leak into proxy logs, APM traces, and error stack strings. | Pass `headers: { Authorization: \`Bearer ${accessToken}\` }` instead of query parameter. |
| **High** | `70-86` | **No retry/backoff on Step 1 (`POST /{igUserId}/media`)**: Any transient Meta `5xx`, `429`, or timeout immediately aborts the whole upload. | Wrap in a 3-attempt retry helper with exponential backoff (respecting `Retry-After` on `429`). |
| **High** | `136-162` | **`media_publish` retries after timeout without checking container status**: If Meta accepted the publish call right before a 30s timeout, the next attempt can fail with a duplicate/already-published error. | Before retrying `media_publish`, re-check `GET /{creationId}?fields=status_code`; if `PUBLISHED`, treat as success and return. |
| **Medium** | `84`, `105`, `152` | **No Meta error code classification**: Long-lived IG/FB token expiry returns JSON error code `190` (requires re-auth); rate limits return codes `4`, `17`, `32`, `613`. | Parse JSON error payload and log actionable hint when `error.code === 190` vs rate limit (`4/17/32/613`). |
| **Medium** | `69` | **`thumb_offset` hardcoded to `3,000–18,000 ms`**: Safe for 60s+ videos, but rejects shorter test clips. | Clamp against `dynamic-cues.json` `durationInSeconds * 1000` (if available). |
| **Medium** | `8-9` | **Pinned Graph API version `v21.0`**: Meta deprecates Graph API versions ~2 years after release. | Read `process.env.IG_GRAPH_VERSION || 'v21.0'`. |
| **Low** | `11-37` | **Duplicated `loadEnvLocal()` helper** (identical to `upload-youtube.mjs:8-34`). | Extract to `scripts/lib/env.mjs`. |
| **Low** | `49-54` | **Silent `exit(0)` when credentials missing**: CI reports `success` even if secrets weren't set. | Emit `instagram_status=skipped` clearly (or fail when `REQUIRE_UPLOAD=true`). |

### 2.2 Copy-Pasteable Retry + Bearer-Header Helper

```js
async function fetchWithRetry(url, init = {}, {retries = 3, baseDelayMs = 2000} = {}) {
  let lastErr;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, init);
      if (res.ok || (res.status < 500 && res.status !== 429)) return res;
      const retryAfter = Number(res.headers.get('retry-after'));
      const waitMs = Number.isFinite(retryAfter) && retryAfter > 0
        ? retryAfter * 1000
        : baseDelayMs * 2 ** (attempt - 1);
      if (attempt < retries) {
        console.warn(`HTTP ${res.status} — retrying (${attempt}/${retries}) in ${waitMs}ms`);
        await sleep(waitMs);
        continue;
      }
      return res;
    } catch (err) {
      lastErr = err;
      if (attempt === retries) throw err;
      await sleep(baseDelayMs * 2 ** (attempt - 1));
    }
  }
  throw lastErr;
}

// Status poll using Authorization header instead of ?access_token=...
const statusRes = await fetchWithRetry(
  `${graphBase}/${encodeURIComponent(creationId)}?fields=status_code,status`,
  {
    headers: {Authorization: `Bearer ${accessToken}`},
    signal: AbortSignal.timeout(30_000),
  },
);
```

---

## 3. `scripts/upload-youtube.mjs` Audit

### 3.1 Findings

| Severity | Line(s) | Issue | Concrete Fix |
|---|---|---|---|
| **High** | `125`, `177-185` | **Entire MP4 read into memory (`fs.readFile`)**: Works for ~20–40 MB shorts, but wastes heap memory and cannot scale to larger `epic_120s` or 4K renders. | Stream the file via `fsSync.createReadStream(videoPath)` with `duplex: 'half'` (Node 20+ `fetch`) or chunked resumable upload. |
| **High** | `36-57`, `85-105`, `177-185` | **Zero retry/backoff on OAuth refresh, upload init, or PUT upload**: Any transient `429`/`500`/`502`/`503`/`504` drops the entire upload despite requesting `uploadType=resumable`. | Wrap OAuth/init in `fetchWithRetry` and add a resumable `Content-Range: bytes */${total}` status probe on PUT failure. |
| **High** | `153-167` | **Over-broad `private` fallback on ANY `400` or `403`**: Even `quotaExceeded` (`videos.insert` = **1,600 / 10,000** daily quota units → ~6 videos/day), bad title, or revoked scope triggers a doomed second `init` call with `privacyStatus="private"`. | Only retry as `private` when the error message/reason mentions unverified app or public privacy restriction. |
| **Medium** | `36-57` | **No actionable message on `invalid_grant`**: Google OAuth apps in *Testing* mode expire refresh tokens every **7 days**. | Detect `invalid_grant` in response JSON and print: `"Refresh token expired or revoked (if OAuth app is in Testing mode, tokens expire every 7 days — publish app or re-authorize)."`. |
| **Medium** | `112-115` | **Silent `exit(0)` on missing credentials**. | Emit structured status or support `REQUIRE_UPLOAD=true`. |
| **Medium** | `140` | **Static tags array (`['roblox', 'robloxstory', 'shorts', 'robloxshorts']`)**. | Merge story-specific tags/keywords if present in `dynamic-storyboard.json`. |
| **Low** | `8-34` | **Duplicated `loadEnvLocal()`**. | Share `scripts/lib/env.mjs` with `upload-instagram.mjs`. |

### 3.2 Copy-Pasteable Streaming Upload Snippet (Node 20+)

```js
import fsSync from 'node:fs';

const stat = await fs.stat(videoPath);
if (stat.size === 0) throw new Error(`YouTube upload aborted: ${videoPath} is empty.`);

const uploadRes = await fetch(uploadUrl, {
  method: 'PUT',
  duplex: 'half',
  headers: {
    'Content-Type': 'video/mp4',
    'Content-Length': String(stat.size),
  },
  body: fsSync.createReadStream(videoPath),
  signal: AbortSignal.timeout(300_000),
});
```

---

## 4. Colab GPU Scripts (`scripts/colab_remote_render.py` & `scripts/colab_gpu_bench.py`)

| Severity | File & Lines | Issue | Fix |
|---|---|---|---|
| **High** | `colab_remote_render.py:9-25`, `colab_gpu_bench.py:10-27` | **No timeout in `run()` subprocess wrapper**: A hung `npm ci`, Chromium install, or render holds the Colab T4 GPU open indefinitely until idle disconnect. | Add `timeout_sec: int = 600` parameter and kill the process cleanly if exceeded. |
| **High** | `colab_remote_render.py:80-85` | **`swangle` CPU fallback omits `REMOTION_FAST_RENDER=1`**: Falls back to software WebGL while still rendering full `<CinematicPostProcessing />` (SSAO + DoF + Bloom). | Prefix fallback command with `REMOTION_FAST_RENDER=1 ` (and keep full post-processing only on the GPU `angle-egl` path). |
| **Medium** | `colab_remote_render.py:6`, `colab_gpu_bench.py:7` | **Hardcoded `REPO_URL` (`rajatkolhapure/roblox-remotion.git`)**. | `REPO_URL = os.environ.get("REPO_URL", "https://github.com/rajatkolhapure/roblox-remotion.git")`. |
| **Medium** | `colab_remote_render.py:55`, `colab_gpu_bench.py:39` | **`tar -xzf` without validating archive contents**: Doesn't verify required files (`stories/dynamic-story.json`, `src/data/dynamic-cues.json`, `src/data/dynamic-storyboard.json`, `public/audio/dynamic-story.wav`) exist after extraction. | Verify all 4 input paths exist and are non-empty before spending time on `npm ci` + `apt-get`. |
| **Medium** | `colab_gpu_bench.py:60-66` | **Benchmark overwrites `out/bench.mp4` and skips structured output**: Only tests `vulkan` and `angle-egl` without saving JSON timing results. | Write per-backend output files and emit a JSON summary of `(backend, rc, elapsed_sec)`. |
| **Low** | `colab_remote_render.py:58-66` | **Unconditional `apt-get update && install`** even when dependencies are already installed in a warm VM session. | Check `shutil.which("ffmpeg")` / marker file before running `apt-get update`. |

---

## 5. `.env.local.example` Hygiene

| Severity | Issue | Missing Keys / Documentation |
|---|---|---|
| **Medium** | **Missing active env vars used by repo scripts** | Add `GEMINI_API_KEY=`, `GEMINI_MODEL=`, `VIDEO_PUBLIC_URL=`, `VOICE_STYLE=am_adam_helium`, `REMOTION_FAST_RENDER=0`, `IG_GRAPH_VERSION=v21.0`, and `TELEGRAM_ALLOWED_CHAT_IDS=`. |
| **Medium** | **No secret/token expiry guidance** | Document: (1) Google OAuth *Testing* mode refresh tokens expire in **7 days**, (2) Meta long-lived tokens expire in **60 days**, (3) YouTube `videos.insert` uses **1,600 / 10,000** daily quota units. |
| **Low** | **No comment distinguishing local-only vs GitHub Actions secrets** | Group variables cleanly into `Local + CI`, `CI / Hosting`, and `n8n`. |

---

## Prioritized Action Checklist

1. **P0 (Security):** Add `x-webhook-secret` verification + Telegram `ALLOWED_CHAT_IDS` allowlist to `n8n/telegram-to-roblox-reel.json`, and migrate inline `YOUR_GEMINI_API_KEY` / `YOUR_GITHUB_PAT` to n8n Credentials.
2. **P0 (Cost protection):** Mark `entry.consumed = true` + delete `store.pending[reqId]` in `Load Chosen Option` to prevent double-tap duplicate CI runs, and add `answerCallbackQuery`.
3. **P1 (Upload reliability):** Move IG `access_token` to `Authorization: Bearer` header, add `fetchWithRetry` to both uploaders, check `status_code === 'PUBLISHED'` before retrying IG publish, and switch YouTube upload to streaming.
4. **P1 (n8n accuracy):** Sync the Gatekeeper prompt & `Reply Unsupported` text with the actual repo capabilities (`20` base / `180` variants, `cinematic_90s`/`epic_120s`, non-human archetypes/monsters).
5. **P2 (Colab & env hygiene):** Add `timeout_sec` + `REMOTION_FAST_RENDER=1` fallback to `scripts/colab_remote_render.py` and expand `.env.local.example`.
