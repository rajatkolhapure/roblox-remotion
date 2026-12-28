# Master Fix Plan (P0 / P1 / P2)

> Synthesized from the 4 audit reports currently on disk in `docs/audits/`:
> - [`characters-and-animation-audit.md`](file:///d:/roblox-remotion/docs/audits/characters-and-animation-audit.md)
> - [`legacy-props-and-skybox-audit.md`](file:///d:/roblox-remotion/docs/audits/legacy-props-and-skybox-audit.md)
> - [`locations-audit.md`](file:///d:/roblox-remotion/docs/audits/locations-audit.md)
> - [`pipeline-and-ci-audit.md`](file:///d:/roblox-remotion/docs/audits/pipeline-and-ci-audit.md)
>
> *Not yet on disk at synthesis time:* `camera-vfx-and-props-audit.md`, `scenes-and-data-audit.md`, `upload-and-n8n-audit.md`.
>
> **No files under `src/` were modified.**

---

## P0 — Immediate (Biggest Speed, Cost, Crash & Wall-Occlusion Wins)

| ID | Area | File(s) & Lines | Issue & Fix | Est. Impact |
|---|---|---|---|---|
| **P0-1** | Rendering / Perf | [`src/components/RobloxSeedCharacter.tsx:2589-2595`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L2589-L2595), [`src/components/CustomCharacterRig.tsx:397-403`](file:///d:/roblox-remotion/src/components/CustomCharacterRig.tsx#L397-L403), [`src/components/RobloxSkybox.tsx:99-118`](file:///d:/roblox-remotion/src/components/RobloxSkybox.tsx#L99-L118) | Remove per-character and per-frame `renderFn()` / `gl.render(scene, camera)` calls inside `useLayoutEffect`. Trigger post-processing render **once** per frame at scene level. Also fix hardcoded `/ 30` fps in `RobloxSkybox.tsx:120`. | **Up to 4–6× faster** frame rendering |
| **P0-2** | CI / Cost | [`.github/workflows/daily-reels.yml:157-166`](file:///d:/roblox-remotion/.github/workflows/daily-reels.yml#L157-L166), [`L184-218`](file:///d:/roblox-remotion/.github/workflows/daily-reels.yml#L184-L218), [`L1-56`](file:///d:/roblox-remotion/.github/workflows/daily-reels.yml#L1-L56) | Replace hardcoded `numChunks = 16` with configurable `num_chunks` (default `4–8`), add `actions/cache@v4` for Remotion Chromium (`~/.cache/remotion`), add `concurrency:` guard, tighten `timeout-minutes` (`12/12/8`), and avoid redundant `npm ci` in chunk workers. | **~55–65% billed min reduction** (`$0.40–$0.52` → `$0.16–$0.22`/video) |
| **P0-3** | Camera / Bounds | [`src/camera/shotSystem.ts:38-252`](file:///d:/roblox-remotion/src/camera/shotSystem.ts#L38-L252), [`src/locations/index.ts:1-43`](file:///d:/roblox-remotion/src/locations/index.ts#L1-L43) | Register `CursedAuctionHall` in `RoomCameraId` + `ROOM_CAMERA_BOUNDS` (`minX:-10.4, maxX:10.4, minY:0.9, maxY:11.0, minZ:-11.6, maxZ:12.6`) and export it from `src/locations/index.ts`. | Eliminates wall-clipping & dead export |
| **P0-4** | GPU Leaks / Perf | [`src/components/CustomCharacterRig.tsx:310-361`](file:///d:/roblox-remotion/src/components/CustomCharacterRig.tsx#L310-L361) | Key `geos` `useMemo` on primitive dimensions (`geoKey`) and serialize `customAnatomy` so inline objects stop rebuilding/disposing all 15+ geometries every frame. | Eliminates per-frame GC stalls |
| **P0-5** | GPU Leaks / Perf | [`src/components/RobloxSeedCharacter.tsx:2399-2502`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L2399-L2502) | Depend on `hasArmCounter` boolean instead of raw `armCounter` object ref so inline props don't recreate the wristband `CanvasTexture` + 3 geometries every frame. | Eliminates per-frame texture upload |
| **P0-6** | GPU Leaks | [`src/components/RobloxSeedCharacter.tsx:1990-2016`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L1990-L2016) | Expand cleanup `useEffect` beyond `CurlyHairCrown` to dispose all owned procedural body/trim/detail/cap geometries & materials (without disposing shared cached textures). | Fixes major VRAM leak across shots |
| **P0-7** | Audio / Sync | [`scripts/generate-kokoro-tts.py:24-31`](file:///d:/roblox-remotion/scripts/generate-kokoro-tts.py#L24-L31), [`L248-256`](file:///d:/roblox-remotion/scripts/generate-kokoro-tts.py#L248-L256), [`L273-297`](file:///d:/roblox-remotion/scripts/generate-kokoro-tts.py#L273-L297) | Reconcile `am_adam_helium` (`pitch_factor=1.24, base_speed=0.94` vs `AGENTS.md` `1.35 / 1.02` + `+5.20 st` comment), wrap `kokoro.create()` in `try/except`, and clamp caption `c_end_f <= min(beat_end_frame, next_chunk_start_frame)`. | Fixes voice spec drift, crashes & caption overlap |
| **P0-8** | Policy / Leaks | [`src/components/FloatingHeadNumber.tsx:48-70`](file:///d:/roblox-remotion/src/components/FloatingHeadNumber.tsx#L48-L70), [`src/components/RuleProps.tsx:13-66`](file:///d:/roblox-remotion/src/components/RuleProps.tsx#L13-L66), [`scripts/generate-daily-story.mjs:1465-1508`](file:///d:/roblox-remotion/scripts/generate-daily-story.mjs#L1465-L1508) | Add `texture.dispose()` cleanup in `FloatingHeadNumber` and `RuleProps`; deprecate floating head badges and stop emitting `headNumber` fields from `generate-daily-story.mjs`. | Enforces `AGENTS.md` no-floating-cards rule + plugs per-frame texture leak |

---

## P1 — High-Impact Correctness & Visual Quality

| ID | Area | File(s) & Lines | Issue & Fix |
|---|---|---|---|
| **P1-1** | Story QA Gate | [`scripts/generate-daily-story.mjs:640-696`](file:///d:/roblox-remotion/scripts/generate-daily-story.mjs#L640-L696), [`L1364-1388`](file:///d:/roblox-remotion/scripts/generate-daily-story.mjs#L1364-L1388) | Upgrade `validateNarrativeClarity()` from WARN-only to retry/repair on: expanded Beat 1 orphan pronoun check (`His/Her/Their/Its`), slow `"In this town..."` hooks, per-beat literal noun presence, and cross-beat pronoun drift. |
| **P1-2** | Character Rig | [`src/components/CustomCharacterRig.tsx:392-396`](file:///d:/roblox-remotion/src/components/CustomCharacterRig.tsx#L392-L396) | Pass `{legScale: spec.legSize[1] / 2.0}` to `evaluatePose` / `evaluatePoseSequence` so tall archetypes (`scp_anomaly`, `demon`, `shadow_entity`) don't float during `sit`. |
| **P1-3** | Character Rig | [`src/components/RobloxSeedCharacter.tsx:798-808`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L798-L808) | Make `resolveActiveFace` order-independent (pick highest `atFrame <= frame`) so unsorted `expressions` keyframes behave correctly. |
| **P1-4** | Character UV | [`src/components/RobloxSeedCharacter.tsx:220-247`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L220-L247) | Guard `buildHeroUniformBoxGeometry` against indexed geometry and `totalCount % 6 !== 0` before calling `addGroup`. |
| **P1-5** | Clipping | [`src/components/RobloxSeedCharacter.tsx:1110-1128`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L1110-L1128), [`L1477`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L1477) | Suppress `wearingShades` and `details.glasses` when `heroAccessory?.blindfold` is true. |
| **P1-6** | GPU Leaks | [`src/components/HeroCharacterAccessories.tsx:167-618`](file:///d:/roblox-remotion/src/components/HeroCharacterAccessories.tsx#L167-L618) | Add `useDisposeGroup` cleanup hook to all React wrapper components and serialize `eyeLeft`/`eyeRight` deps in `GlowingEyeIrisOverlay`. |
| **P1-7** | GPU Leaks | [`src/components/StoryProps.tsx:69-73`](file:///d:/roblox-remotion/src/components/StoryProps.tsx#L69-L73), `AuraProps.tsx`, `BasementDemonProps.tsx`, `SmartboardProps.tsx`, `SchoolPhoneProp.tsx` | Add `useEffect(() => () => geo.dispose(), [geo])` to `useRBox` and add shared `useDispose()` helper for all manual `CanvasTexture` / `RoundedBoxGeometry` memos. |
| **P1-8** | Locations | 13 files in `src/locations/` (see `locations-audit.md`) + `DanielBedroom.tsx` | Bump default `RBox`/`RoundedMesh` `segments = 3` → `segments = 4` in 12 files (plus 4 inline `segments={3}` overrides in `DanielBedroom.tsx`). |
| **P1-9** | Locations | 15 files in `src/locations/` (47 meshes, see `locations-audit.md`) | Raise `radius < 0.08` → `0.08–0.12` on large structural/furniture meshes (`minDim >= 0.4`), prioritizing `MansionNeighborhood.tsx` (10) and `SchoolBasement.tsx` (9). |
| **P1-10** | Presets Sync | [`scripts/generate-daily-story.mjs:366`](file:///d:/roblox-remotion/scripts/generate-daily-story.mjs#L366), [`scripts/location-presets.mjs:990-1011`](file:///d:/roblox-remotion/scripts/location-presets.mjs#L990-L1011) | Remove dead `'SCPContainmentLab'` ref from `GENRE_CATALOG` (or promote the 7 legacy locations back into `BASE_LOCATION_IDS`), and add a preset/bounds sync check. |

---

## P2 — Performance Polish, Cleanup & Coverage

| ID | Area | File(s) & Lines | Issue & Fix |
|---|---|---|---|
| **P2-1** | Dead Code | [`src/components/RobloxSeedCharacter.tsx:1028-1060`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L1028-L1060), [`L1525-1778`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L1525-L1778) | Delete ~250 lines of unreachable non-human archetype branches (`useCustomRig` is always `true` for all 8 non-human archetypes). |
| **P2-2** | Perf | [`src/animation/poses.ts:259`](file:///d:/roblox-remotion/src/animation/poses.ts#L259) | Add `isSorted` fast path in `evaluatePoseSequence` to avoid copying/sorting `keyframes` every frame. |
| **P2-3** | Perf | [`src/components/CustomCharacterRig.tsx:318-340`](file:///d:/roblox-remotion/src/components/CustomCharacterRig.tsx#L318-L340) | Use `FAST_ROUNDED_SEGMENTS` instead of hardcoded `5`/`6`; share `skinMat`/`accentMat`/`glowMat` across child meshes. |
| **P2-4** | Perf | [`src/components/RobloxSeedCharacter.tsx:2565-2587`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L2565-L2587) | Skip `glowEyes`/`irisOverlay` `.traverse()` when blink value hasn't changed (`prevBlinkRef`). |
| **P2-5** | GPU / Code Hygiene | [`src/components/HeroOutfitTextures.tsx:49-50`](file:///d:/roblox-remotion/src/components/HeroOutfitTextures.tsx#L49-L50), `RobloxSeedCharacter.tsx:249-277`, `CustomCharacterRig.tsx:238-266` | Export `clearHeroUniformTextureCache()`; unify duplicate `getContactShadowTexture()`. |
| **P2-6** | Geometry / Seam | [`src/components/HeroCharacterAccessories.tsx:218-244`](file:///d:/roblox-remotion/src/components/HeroCharacterAccessories.tsx#L218-L244), `RobloxSeedCharacter.tsx:483,1945-1968`, `CustomCharacterRig.tsx:798-825` | Fix `buildClippedRingGeometry` upper-rim clamp; add `'crying'` to `NON_BLINK_FACES`; shorten rounded `surfaceLines`; scale claw spacing by `aw * 0.26`. |
| **P2-7** | Legacy Sharp Boxes | `AuraProps.tsx` (8), `PartyProps.tsx` (5), `RuleProps.tsx` (4), `SmartboardProps.tsx` (2), `StoryProps.tsx` (2), `BasementDemonProps.tsx` (1) | Replace 22 sharp `<boxGeometry>` occurrences with memoized+disposed `RoundedBoxGeometry`. |
| **P2-8** | Location Density & PBR | 6 sparse locations + 10+ flat-material locations (`locations-audit.md`) | Convert flat matte `<meshStandardMaterial>` to `<NoiseMaterial />` and add foreground/midground props to `InvertedAbyssBasement`, `ShadowForest`, `IndoorLoungeCorner`, `CafeteriaInterior`, `RooftopSunset`, `SinTowerStreet`. |
| **P2-9** | Colab / CI Hygiene | [`scripts/colab_remote_render.py:6,80-85`](file:///d:/roblox-remotion/scripts/colab_remote_render.py#L6), `.github/workflows/daily-reels.yml:15,23,466` | Parameterize `REPO_URL`, pass `REMOTION_FAST_RENDER=1` in `swangle` fallback, update stale workflow input docs (`180` variants / `20` base, `cinematic_90s`/`epic_120s`), and avoid spawning a separate `notify-failure` VM. |
| **P2-10** | Coverage Gaps | `src/animation/poses.ts`, `src/components/CustomCharacterRig.tsx` | Add missing poses (`crouch`, `kneel`, `fall`, `sleep`, `fightStance`, `holdObject`, `jump`, `salute`) and archetypes (`ghost`, `skeleton`, `alien`, `golem`, `dragon`, `zombie`). |

---

## Verification Commands (Windows PowerShell)

```powershell
# 1. TypeScript check across all edits
npx.cmd tsc --noEmit

# 2. Validate location rules (rounded geometry, NoiseMaterial, skyboxes, exports, bounds)
node scripts/validate-location-rules.mjs --strict

# 3. Smoke-check Remotion preview stills (~9s beat 3-4 + every interior shot)
npx.cmd remotion still src/index.ts <CompositionId> out/check-9s.png --frame=270

# 4. Dry-run TTS voice & caption timing check
python scripts/generate-kokoro-tts.py --help
```

*(Also inspect `docs/audits/camera-vfx-and-props-audit.md`, `docs/audits/scenes-and-data-audit.md`, and `docs/audits/upload-and-n8n-audit.md` once landed and merge any additional P0/P1 items into the batch above.)*
