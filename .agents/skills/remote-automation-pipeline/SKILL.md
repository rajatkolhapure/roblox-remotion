---
name: remote-automation-pipeline
description: >-
  Hybrid Antigravity VM and GitHub Actions runbook for rajatkolhapure/roblox-remotion.
  Use when running scheduled or remote Roblox Short automations that offload Kokoro TTS,
  TypeScript checks, preview still rendering (generate-assets.yml), and parallel MP4
  rendering/publishing (daily-reels.yml) from a network-restricted VM.
---

# Remote Automation Pipeline (Hybrid VM + GitHub Actions)

The Antigravity remote VM only reaches connected plugin hosts (e.g., `github.com`), not
PyPI, npm, model release CDNs, or `results-receiver.actions.githubusercontent.com`.
Run creative authoring and visual still inspection on the VM; offload TTS, typecheck,
preview stills, and full MP4 rendering/upload to GitHub Actions.

## Workflow Steps

1. **Sync Cleanly**
   - Stash or commit any local edits before pulling (`git pull --ff-only origin main`).
   - Never run `git pull --rebase` with unstaged changes.
2. **Author Story, Custom 3D Assets & History**
   - Follow `AGENTS.md` and `.agents/skills/roblox-short-factory/SKILL.md`.
   - When adding a beat-reactive hero prop to `src/components/ModularSceneProps.tsx`,
     pass `currentBeatIndex?: number` cleanly through `renderHeroModularProp` and call sites.
   - Commit & push story/component changes to `main`.
3. **Offload TTS & Typecheck via `generate-assets.yml`**
   - Dispatch `gh workflow run generate-assets.yml --repo rajatkolhapure/roblox-remotion --ref main -f action=tts`.
   - Wait for completion via `gh run view <id> --repo rajatkolhapure/roblox-remotion --json status,conclusion,jobs`.
   - Pull bot commit (`git pull --ff-only origin main`) to retrieve `public/audio/dynamic-story.wav`
     and `src/data/dynamic-cues.json`. Verify duration is ~110–135s for `epic_120s`.
4. **Build Storyboard & Render Preview Stills via `generate-assets.yml`**
   - Author `src/data/dynamic-storyboard.json` using exact `beatTimings` from `src/data/dynamic-cues.json`.
   - Commit & push, then dispatch:
     `gh workflow run generate-assets.yml --repo rajatkolhapure/roblox-remotion --ref main -f action=stills -f frames="30,270,<interior_and_reveal_frames>,<finale>"`
   - Pull bot commit and inspect **every** PNG in `preview_stills/` using `view_file`.
   - Fix any issues and re-run `action=stills` for affected frames if needed.
5. **Clean Preview PNGs Before Final Dispatch**
   - Delete `preview_stills/*.png` before pushing the final story commit so temporary stills
     do not accumulate in `main`.
6. **Dispatch `daily-reels.yml`**
   - Run:
     ```bash
     gh workflow run daily-reels.yml \
       --repo rajatkolhapure/roblox-remotion \
       --ref main \
       -f use_committed_story=true \
       -f duration_preset=epic_120s \
       -f voice_style=am_adam_helium \
       -f caption_style=classic_pop \
       -f skip_upload=false
     ```
   - Note: `daily-reels.yml` dynamically sizes chunks (~68 frames/chunk, `16–36` chunks) with a hard `timeout-minutes: 26` per chunk, Remotion Chromium caching, `scripts/mix-reel-audio.mjs` drop-sync `-14 LUFS` audio mastering (copyright-safe procedural beat by default, or any MP3 placed in `public/music/`), and a slowest-chunk telemetry log.
   - **3 Reels/Day Stagger Rule**: Space the 3 daily dispatches at least **40 minutes apart** so runs never compete for the same concurrent GitHub-hosted runner pool.
7. **Monitor & Verify via `gh api` (Not `--log`)**
   - Prefer `gh run view <id> --repo rajatkolhapure/roblox-remotion --json status,conclusion,jobs` over long
     `gh run watch` streams (which can drop transiently).
   - Because `gh run view --log` fails on `results-receiver.actions.githubusercontent.com` in the VM,
     inspect step timing/status and MP4 artifact size with:
     - `gh api /repos/rajatkolhapure/roblox-remotion/actions/jobs/<job_id>`
     - `gh api /repos/rajatkolhapure/roblox-remotion/actions/runs/<run_id>/artifacts`
   - **YouTube Secret Caveat**: `scripts/upload-youtube.mjs` exits `0` and skips if
     `YOUTUBE_CLIENT_ID` / `YOUTUBE_CLIENT_SECRET` / `YOUTUBE_REFRESH_TOKEN` are unset.
     A `0s` duration on `Upload to YouTube Shorts` means skipped, not uploaded — report that explicitly.
