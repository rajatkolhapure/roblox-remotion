# Roblox Remotion Factory (`roblox-remotion`)

This repository is a modular **9:16 (`1080x1920 @ 30fps`, `30–60s`) 3D Roblox Storytelling Shorts Factory** built with Remotion, Three.js (`@remotion/three`), bevelled/rounded rigged Roblox Toolbox assets, procedural PBR materials, 360° painted cloud skyboxes with ACES Filmic lighting, and local Kokoro TTS (`am_adam` helium voice).

## Agent Instructions
- Whenever asked to create, edit, or render a Roblox Short video, **always load and follow the project-local skill**:
  `.agents/skills/roblox-short-factory/SKILL.md`
- When running inside the **network-restricted remote VM / scheduled automation**, also load and follow `.agents/skills/remote-automation-pipeline/SKILL.md` (offload TTS, typecheck, and preview stills to `generate-assets.yml`; poll and inspect `daily-reels.yml` via `gh api`).
- **Hard Production Rules**:
  - **NO floating cards, head badges, UI popups, or Unicode emojis** — render ONLY clean word-by-word captions (`<ShortsHUD />`).
  - **Direct 0-second hook (ages 13–18)**: Beat 1 MUST open immediately in conflict, action, or a punchy **`< 12`-word** hook—**no slow `'In this town...'` / `'In this world...'` setup** when direct tension hits harder. Keep PG-13 `'naughty-lite'` cheeky/juicy clickbait hooks completely Instagram-safe.
  - **Strong Main Character (MC)**: Default the MC to confident, composed, clever, or overpowered (`smug`, `crossedArms`, `yeah`, `calmSmile`) who outsmarts/dominates rivals, bullies, or strict authorities—avoid weak or panicking MCs unless required by a brief twist.
  - **Fast ADHD editing**: cut shots every **1.8–2.6s** (`54–78` frames) on **90–120s** stories (`cinematic_90s` / `epic_120s`), or **3–5s** (`90–150` frames) on classic 30–60s Shorts, with constant visual action/motion and active-speaker/noun-matched framing.
  - **Active-speaker camera**: whenever a character speaks, cut to frame that speaking character while **prioritizing wider environmental composition** (`fullBody` or `medium` rather than automatic close-ups).
  - **Richer worlds**: include **3–6 seeded background characters (`createCharacterFromSeed`)** plus **foreground and midground 3D props** in every major exterior and interior scene so backgrounds never feel sparse.
  - **Zero character clipping**: keep characters spaced **`>= 2.6` units** apart (`>= 3.2` when moving/gesturing) so bodies/arms never clip through each other.
  - **Wall-occlusion & smoothness guardrail**: clamp interior cameras using interior camera bounds / `clampCameraShot` from `src/camera/shotSystem.ts` (`CameraBounds` / `ROOM_CAMERA_BOUNDS`), use smooth pose transitions (`poses` array with `blendFrames`) + `smootherstep` camera motion, and inspect a preview still at **~9s (around beat 3–4) plus every interior shot** before full render so a wall NEVER blocks the camera.
  - **Always `am_adam` helium slightly fast voice** (`base_speed=1.02`, `pitch_factor=1.35`).
- Consult `public/assets/catalog-index.json` and `src/assets/catalog.ts` for available outfits, hairstyles, faces, hats, and skyboxes.
- If a script requires a setting beyond `RobloxTown`, build a new reusable 3D location inside `src/locations/` using `<RobloxSkybox />` (for exteriors), `<NoiseMaterial />`, and rounded/layered architectural geometry (never flat untextured boxes or solid-color skies).
- Always use `npx.cmd` / `npm.cmd` on Windows PowerShell.

## Cinematic Visual Quality Standard (Permanent — All Future Shorts)
1. **Environment-First Composition & Interior Wall-Occlusion Guardrail (`src/camera/shotSystem.ts`)**:
   - The environment is the star; characters are smaller elements living inside a rich world (`DEFAULT_CHARACTER_SCALE = 0.544`, ~2.96 units tall — 20% smaller for stronger environmental scale).
   - Frame-height targets: `veryWideEstablishing` (**8–15%**), `establishingWide` (**12–22%**), `fullBody` (**20–35%**), `medium` (**35–50%**), `closeUp` (**rarely above 60%**).
   - Default to `establishingWide`, `fullBody`, `medium`, and smooth `composeTrackingShot` / `interpolateShot` camera moves using **`smootherstep`** camera motion (never robotic linear snaps).
   - **Mandatory interior bounds**: always pass interior camera bounds / call `clampCameraShot` (`CameraBounds` / `ROOM_CAMERA_BOUNDS` in `src/camera/shotSystem.ts`) for every interior shot so the camera never drifts outside or behind a room wall.
2. **Smooth, Rounded Character Appearance (`src/components/RobloxSeedCharacter.tsx`, `src/components/CustomCharacterRig.tsx`)**:
   - R6 limbs, torso, and box heads use smoothly rounded UV-preserving `RoundedBoxGeometry` (`radius ~0.20`, `segments = 6`) plus **rounded 3D hand and shoe/foot caps**, lightweight **raised 3D `surfaceLines`** (seam/piping relief on clothes & bodies, `true` by default), **matte woven-cloth PBR** (`roughness: 0.84`, `metalness: 0.0`, `envMapIntensity: 0.25`, woven `bumpMap` — no plastic sheen), **lit faces** (`MeshStandardMaterial` receiving scene lighting/shadows), optional `emissiveEyes`, modular **3D layered outfit trim** (`outfitTrim`: collars, belts, cuffs, scarves) + tasteful `details` (`watch`, `pocketSquare`, `headphones`), and clean outfits (avoid `Casual_GreyHoodie` gibberish sleeve text).
   - **Mandatory Non-Human & Custom Models (`archetype` / `customAnatomy` via `CustomCharacterRig`)**: Whenever a story mentions non-human or unique custom characters (demons, robots, shadow entities, beasts), always pass `archetype="demon" | "robot" | "shadow_entity" | "beast"` and/or `customAnatomy: Partial<CustomAnatomySpec>` so they route to `CustomCharacterRig` and render with genuinely distinct 3D proportions, anatomy (horns, claws, spines, visors, glowing cores), and materials.
   - Characters are scaled (`0.544`, ~2.96 units tall) to fit believably against doors (`~4.1` high), houses (`~9.5–12` high), trees (`~9–11` high), cars, and interior furniture.
3. **Natural Character Animation (`src/animation/poses.ts`)**:
   - Always use `poses={[{atFrame, pose, blendFrames}]}` for smooth ease-in-out pose transitions (`blendPose`) and `evaluateWalkPath` for eased locomotion and walk-to-idle settling without sliding or abrupt snaps.
   - Use restrained, grounded motion and deliberate stillness when appropriate—no robotic flailing or constant pogo-stick bouncing.
4. **Strong MC Direction & Emotion-Matched Facial Acting**:
   - Keep the MC confident, composed, clever, or overpowered by default (`smug`, `crossedArms`, `yeah`, `calmSmile`) while outsmarting/dominating rivals, bullies, or strict authorities; avoid weak/panicking MCs (`scared`, `crying`) unless brief and required by a twist.
   - Match `FACE_EMOTIONS` to exact dialogue context (`scared`, `shocked`/`woah`, `confused`, `crying`, `smug`, `yeah`, `bigSmile`, `angry`, `neutral`/`calmSmile`) and change expressions mid-scene via `expressions={[{atFrame, face}]}`.
5. **Richer Worlds & Cinematic Atmosphere (`src/scene/RobloxTown.tsx`, `src/locations/`)**:
   - **Mandatory population & prop density**: every major exterior and interior scene must feature **3–6 seeded background characters (`createCharacterFromSeed`)** (properly spaced `>= 2.6–3.2` units) plus **foreground and midground 3D props** so worlds feel alive and never sparse.
   - Exteriors and interiors must use rounded geometry everywhere (`RoundedBoxGeometry` `radius >= 0.08–0.10`, `segments = 4` — zero sharp `<boxGeometry>`), layered architecture (pitched gabled roofs, eaves, window frames/sills/shutters, framed porches, lush multi-cluster rounded trees, rounded cars, streetlights, curbs, storm drains, background skyline), and grounded interior furniture/rugs/curtains/baseboards/wall decor.
   - `<RobloxSkybox />` enables `ACESFilmicToneMapping`, `PMREMGenerator` IBL reflections, high-contrast key/rim lighting (low ambient fill for rich shadow depth), and `<CinematicPostProcessing />` (SSAO crevice darkening, auto-focused Depth of Field bokeh, Bloom on emissive lights/eyes, and subtle Vignette).
6. **Pre-Render Quality Checklist & Mandatory Still Inspection**: Before final MP4 render, render and inspect preview stills with `read_file`—explicitly including **~9s (`~frame 270`, around beat 3–4)** and **every interior shot**—against the Character, Camera, Wall-Occlusion, Environment, and Overall Quality checklist in `SKILL.md`.

## Example-Video Quality Standard (Eye Color, Haystack & Calamity)
1. **Crisp Classic R6 Hero MC** (`HeroOutfitTextures.tsx`, `HeroCharacterAccessories.tsx`, `RobloxSeedCharacter.tsx`): Default MC to a `Hero_*` preset (`Hero_Blindfold_Academy`, `Hero_BlueEye_Academy`, `Hero_GoldEye_Prodigy`) with `bevelStyle="crisp"`, `heroUniform` (`academy_navy` / `academy_crimson` / `shadow_trench` / `knight_white`), `heroAccessory` (blindfold/scarf/cuffs/emblem), and `eyeColorPower` glowing circular iris rings + additive halos.
2. **Literal Hero Objects** (`HeroStoryObjects.tsx`, `ModularSceneProps.tsx`): Place key story nouns explicitly on the beats that mention them: `HeroHaystack` (`haystack_mountain`), `LavaCrackGround` (`lava_cracks`), `LoreChalkboard` (`lore_chalkboard`), `GiantSpoon` (`giant_spoon`), `GlowingNeedle` (`glowing_needle`), `PitchforkProp` (`pitchfork`), `SimplePiano` (`simple_piano`), `ShopStall` (`shop_stall`).
3. **Multi-Part Calamity Monsters & StoryVFX** (`CalamityMonsters.tsx`, `StoryVFX.tsx`): Use beat-level `monsters` (`CinderWorm`, `CalamityTitan`) and `vfx` (`FireballVFX`, `LightningBoltVFX`, `RainStreaksVFX`, `AuraRibbonVFX`, `MagicSigilVFX`, `FloatingEmbersVFX`) driven deterministically by `useCurrentFrame()`.
4. **Pacing & Post-Processing**: Support **90–120s** stories (`cinematic_90s`, `epic_120s`) with **1.8–2.6s** cuts, active-speaker/noun-matched framing, and `<CinematicPostProcessing focusTarget={activeCam.lookAt} enabled={!IS_FAST_RENDER} />` enabled for local and remote-agent renders.
5. **Anti-Clunk Narrative & Speaker-Identity Checklist**:
   - No orphan Beat 1 pronouns (`he/she/they/it`); introduce recurring characters by name + visible trait on first appearance.
   - Strict gender/name pronoun consistency across all beats.
   - Literal object visibility for every central concrete noun in the title/premise.
   - Distinct character silhouettes (`bevelStyle="crisp"` MC vs rounded side/background cast).
