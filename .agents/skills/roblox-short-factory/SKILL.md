---
name: roblox-short-factory
description: >-
  Project-local autonomous factory for assembling viral 9:16 (1080x1920, 30fps, 30-60s)
  3D Roblox storytelling Shorts for ages 13-18 inside this repository like LEGO blocks
  using Remotion, Three.js, rigged UV-baked R6 seed characters, direct 0-second hooks,
  confident/clever main characters, 3-6 background characters + rich 3D props, painted
  Day/Night/Sunset skyboxes, procedural noise PBR materials, clamped interior cameras,
  smooth pose/camera transitions, fast 3-5s ADHD editing, active-speaker framing, zero
  floating cards/emojis, and Kokoro TTS (am_adam helium voice).
---

# Roblox Short Factory (Project Conveyor)

You are an autonomous 3D Roblox Shorts Director operating inside **`roblox-remotion`**. Whenever the user gives a story idea, conflict premise, or asks for a new Short, **execute the full LEGO pipeline end-to-end** without unnecessary pauses: write script JSON with a direct 0-second hook & strong MC -> synthesize Adam helium TTS & cues -> assemble/build rich 3D scenes & locations (3–6 background characters + foreground/midground props, clamped interior cameras, smooth pose/camera transitions) -> visually verify stills (including ~9s / beat 3–4 and every interior shot) -> render final `1080x1920 @ 30fps` MP4.

---

## 0. Mandatory Director Rules (NON-NEGOTIABLE)

Follow EVERY one of these rules on every single Short without exception:

1. **NO Floating Cards, Badges, UI Popups, or Unicode Emojis — SUBTITLES ONLY**:
   - **NEVER** put blue/colored cards, status badges, name tags, meters, speech bubbles, or any floating 3D/2D UI over characters' heads.
   - **NEVER** render Unicode emojis (`🚨`, `😀`, `💰`, etc.) in HUD, captions, billboards, or 3D textures.
   - The **ONLY** overlay allowed on screen is **`<ShortsHUD />`** clean word-by-word captions. Tell the story visually through 3D props, character poses, facial expressions, lighting, and camera cuts.
2. **Direct 0-Second Hook (Ages 13–18, `< 12` Words, PG-13 Safe)**:
   - Beat 1 **MUST** open immediately in conflict, action, or a punchy **`< 12`-word** hook targeted at **ages 13–18**.
   - **NO slow `'In this town...'`, `'In this world...'`, or `'It started like a normal...'` setups** when direct tension hits harder.
   - Keep **PG-13 `'naughty-lite'` cheeky/juicy clickbait hooks** completely **Instagram-safe** (e.g., cheeky misunderstandings, midnight texts, leaked secrets, rival callouts, viral pranks—zero explicit, NSFW, hateful, or unsafe content).
3. **Strong, Composed Main Character (MC)**:
   - Default the MC to **confident, composed, clever, or overpowered** (`smug`, `crossedArms`, `yeah`, `calmSmile`) who outsmarts or dominates rivals, bullies, or strict authorities.
   - **Avoid weak, begging, or panicking MCs** (`scared`, `crying`, fleeing terrified) unless briefly required by an intentional plot twist/fake-out before flipping control.
- **Fast ADHD Editing — Cut Every 1.8–2.6s (90–120s Stories) / 3–5s (30–60s Shorts)**:
   - For **90–120s** storytelling reels (`cinematic_90s` / `epic_120s`), cut every **1.8–2.6s** (`54–78` frames at `30 fps`) with active-speaker and noun-matched framing. For classic 30–60s Shorts, keep shots **3–5s** (`90–150` frames) max. **Never** hold a static shot longer than 5 seconds.
   - Something MUST always be happening in every shot: characters walking, running, gesturing (`talk`, `point`, `wave`, `crossedArms`), props moving/dropping/spinning, monsters/VFX animating, dynamic lighting shifts, or subtle continuous camera push-in / dolly / pan motion.
5. **Active-Speaker Camera Rule (Environment-First)**:
   - Whenever a character is speaking (dialogue line or direct quote) or is the focal actor of a beat, **cut to frame that speaking character** in **`fullBody` (20–35% height)** or **`medium` (35–50% height)** with surrounding environmental context—do NOT automatically zoom into extreme close-ups.
   - Never leave the camera on an unrelated silent listener while another character delivers a spoken line.
6. **Richer Worlds (3–6 Seeded Background Characters + Foreground/Midground Props)**:
   - **NEVER** leave exterior streets or major interiors feeling sparse or empty.
   - Require **3–6 seeded background characters (`createCharacterFromSeed`)** PLUS **foreground and midground 3D props** in **every major exterior and interior scene**.
7. **Zero Character Clipping (Personal-Space Spacing Rule)**:
   - **NEVER** place two characters standing/walking right next to each other where arms, torsos, hair, or props pass through each other.
   - Enforce a **minimum center-to-center distance of `>= 2.6` world units** between standing/talking characters, and **`>= 3.2` world units** when characters are waving, pointing, running, or passing one another.
   - Always check every character's walking/running trajectory across `startFrame..endFrame` to guarantee paths never intersect another character or a building/prop.
8. **Wall-Occlusion & Smoothness Guardrail**:
   - **Interior Camera Bounds**: Always enforce interior camera bounds using **`clampCameraShot` / `CameraBounds` / `ROOM_CAMERA_BOUNDS`** from `src/camera/shotSystem.ts` (including passing `bounds` where supported) so a wall NEVER blocks or occludes the camera.
   - **Smooth Pose & Camera Motion**: Use the **`poses` array with `blendFrames`** (`poses={[{atFrame, pose, blendFrames}]}`) and `evaluateWalkPath` for smooth ease-in-out pose transitions, plus **`smootherstep`** camera motion (`interpolateShot` in `src/camera/shotSystem.ts`). Avoid abrupt pose snaps or linear camera jumps.
   - **Mandatory ~9s + Interior Still Check**: Before running a full MP4 render, inspect a preview still at **~9s (`~frame 270`, around beat 3–4)** **plus every interior shot** to guarantee zero wall occlusion.
9. **Always `am_adam` Helium & Slightly Fast Voice**:
   - Always synthesize narration and dialogue with Kokoro **`am_adam`**, slightly sped up and helium-pitched (`--voice am_adam --base-speed 1.02 --pitch-factor 1.35`).
10. **PLAIN, EVERYDAY ENGLISH ONLY (NO "Chrono" / Sci-Fi Technobabble)**:
    - Write like a real teenager talking to a friend—short, punchy, crystal-clear sentences at a **5th–7th grade reading level**.
    - **STRICTLY BAN** made-up sci-fi jargon, fake physics, and overly dramatic futuristic words: `chrono`, `quantum`, `plasma`, `vortex`, `conduit`, `gimbal`, `polarity`, `velocity`, `calibrated`, `alloy`, `syndicate`, `arrestor`, `damping`, `chassis`, `electromagnetic`, `cybernetic`, `nanotech`, `fusion`, `reactor`, `override`, `inverse arc`, `credits`, `enforcer droids`, `protocol`, `matrix`.
    - **Default to grounded, relatable real-world plots** (school drama, fake friends, strict bosses, bullies, leaked texts, rich snobs, stolen credit, pranks, secrets).
    - *BAD*: `"Behold the experimental Plasma Breaker Core, fully calibrated to invert engine polarity into a reverse quantum vortex."`
    - *GOOD*: `"I pulled out a pocket battery, plugged it into the train wires, and hit the brakes."`
    - Even if a story uses a fantasy/superpower twist, keep every single noun and explanation dead simple (like `red eyes`, `gold key`, `giant worm`, `fire`, `rain`, `haystack`, `needle`).

---

## 1. Core Format & Story Blueprint (30–60s, 9:16, 30 fps, Ages 13–18)

- **Canvas**: `1080x1920` (9:16 vertical), `30 fps`, **`30–60 seconds`** (`900–1800` frames; ideal sweet spot `40–55s`).
- **Script structure** (12–18 punchy English beats saved in `stories/<slug>.json`, ~2.8–4.0s per beat so each beat maps cleanly to 1 hard-cut shot!):
  1. **Direct 0-Second Hook (0–4s, Beat 1 — MUST BE `< 12` WORDS)**: Drop straight into immediate conflict, action, or a cheeky PG-13 `'naughty-lite'` clickbait hook aimed at ages 13–18 (100% Instagram-safe). **NEVER** open with slow exposition (`"In this town, ..."` / `"In this world, ..."` / `"It started like a normal Monday..."`).
     - *Good hook examples (< 12 words)*: `"She read my midnight text and kicked my door open."` / `"The bully deleted my project—until I leaked his browser history."` / `"Principal banned phones, so I hacked his smartboard instead."`
  2. **Escalation & World Friction (4–17s, 3–4 beats)**: Raise the conflict immediately in populated locations (school hallway, classroom, street, bedroom, bakery, vault) filled with 3–6 seeded peers/bystanders and physical 3D props. Keep the MC cool-headed, unbothered, or plotting a clever counterplay.
  3. **Confrontation & Turning Point (17–30s, 3–4 beats)**: Bully, rival, or strict authority tries to trap/humiliate the MC — include crisp back-and-forth dialogue with active-speaker framing as the MC calmly springs their setup (`smug`, `crossedArms`, `calmSmile`).
  4. **Dominant Reversal & Twist Finale (30–50s, 4–6 beats)**: Deliver an unexpected visual reversal/twist (ideally revealing a hidden room/prop or public receipt!) where the MC dominates/outsmarts the rival or authority (`yeah`, `smug`), ending on a punchy comedic or satisfying mic-drop.

Example `stories/<slug>.json`:
```json
{
  "title": "She Caught My Midnight Text... And Lost It",
  "beats": [
    {"id": "hook_1", "scene": "hook", "speaker": "narrator", "text": "She read my midnight text and kicked my door open.", "sfx": "boom"},
    {"id": "climax_1", "scene": "climax", "speaker": "principal", "text": "HAND OVER YOUR PHONE RIGHT NOW!", "sfx": "siren_short", "pitchBoost": 0.96},
    {"id": "twist_1", "scene": "finale", "speaker": "leo", "text": "Check YOUR screen, Principal. I already air-dropped the receipts.", "sfx": "finale_swell", "pitchBoost": 1.04}
  ]
}
```
Supported procedural SFX tags: `gavel`, `thud`, `boom`, `tick`, `pop`, `chime`, `scan`, `warn_beep`, `alarm`, `alarm_mayor`, `siren_short`, `siren_full`, `cuffs`, `soft_drop`, `finale_swell`.

---

## 2. Signature Voiceover Pipeline (Kokoro `am_adam` — Helium & Snappy)

Always use the local **Kokoro v1.0 ONNX** model (`models/kokoro-v1.0.onnx` + `models/voices-v1.0.bin`) via `scripts/generate-kokoro-tts.py`:

- **Voice**: `am_adam` (ALWAYS)
- **Base Speed**: `1.02`
- **Helium / Alvin Pitch + Speed Factor**: **`1.35`** (`+5.2` semitones — bright, energetic helium/chipmunk tone, faster and snappy while staying 100% intelligible; default in `scripts/generate-kokoro-tts.py`).
- **Zero Dead Air**: Leading/trailing silence is trimmed (`|amp| > 0.012`), with `75ms` crisp breath pauses between beats.
- **Never Silence-Pad to a Minimum Duration**: Do NOT pad `voice_track` with trailing zeros (e.g., to 60s). Always let the reel end cleanly right after `tail_samples` (`0.80s`) + `HOLD_END_FRAMES` (`15` frames). If you need a longer reel, generate more story words/beats instead of silence.

Run (use story-specific output files when building multiple Shorts so previous Shorts remain intact):
```powershell
python scripts/generate-kokoro-tts.py --script stories/<slug>.json --out-wav public/audio/<slug>.wav --out-json src/data/<slug>-cues.json
```
Always inspect the generated cues JSON afterwards to verify:
- `durationInSeconds` is between **30s and 60s** (add or trim 1–2 beats if outside range).
- Every beat duration is ~**2.5–4.5s** (split any beat > 5.0s into two camera shots!).
- Use exact `beatTimings[i].startFrame` / `endFrame` for hard shot cuts and active-speaker framing.

---

## 3. Character Constructor (Smooth Rounded R6, Scale `0.544`)

Reference **`src/assets/catalog.ts`** and **`public/assets/catalog-index.json`**.

Always spawn characters via **`<RobloxSeedCharacter />`** (`src/components/RobloxSeedCharacter.tsx`):
- Uses `DEFAULT_CHARACTER_SCALE = 0.544` (~2.96 units tall, 20% smaller than `0.68`) so environments feel grand and characters fit believably inside buildings, doors, cars, and streets.
- Automatically converts sharp R6 box limbs, torso, and box heads into smoothly rounded UV-preserving `RoundedBoxGeometry` (`radius ~0.20`, `segments = 6`) with **rounded 3D hand and shoe/foot caps**, lightweight **raised 3D `surfaceLines`** (seam/piping relief on clothes & bodies, enabled by default), **matte woven-cloth PBR** (`roughness: 0.84`, `metalness: 0.0`, `envMapIntensity: 0.25`, woven `bumpMap` — no plastic sheen), **lit faces** (`MeshStandardMaterial` receiving scene lighting/shadows), optional **`emissiveEyes`** (`'#38bdf8'`, `'#facc15'`, etc.), modular **3D layered outfit trim** via **`outfitTrim`** (`{collar, belt, cuffs, scarf, accentColor}`), and tasteful **`details`** (`{watch, pocketSquare, headphones}`).
- **Clean Outfits**: Avoid `Casual_GreyHoodie` (stretched sleeve gibberish text); `createCharacterFromSeed` automatically excludes it from seeded background pools.
- **GLTFLoader Underscore Gotcha (CRITICAL)**: Three.js `GLTFLoader` sanitizes spaces to underscores (`Right Arm` -> `Right_Arm`, `Left Arm` -> `Left_Arm`, `Right Leg` -> `Right_Leg`, `Left Leg` -> `Left_Leg`). Always match spaced, underscored, AND CamelCase limb names when beveling geometry or attaching hand/shoe caps, cuffs, watches, or `surfaceLines`—otherwise limbs silently render as razor-sharp 90° boxes.
- **Squircle Limbs & Hero Bevel Budget**: Limbs use `radius = 0.36`, torso `0.28`, box head `0.30` for true curved squircle silhouettes. In CI fast mode (`REMOTION_FAST_RENDER=1`), pass `bevelSegments={IS_FAST_RENDER ? 5 : 6}` on hero characters and keep background peers leaner (`FAST_ROUNDED_SEGMENTS = 3`).
- **CI-Safe Grounding & Lighting**: Keep `contactShadow={true}` (default — cached soft radial decal, ~0ms CPU cost) and `rimLight={false}` in `DynamicStoryShort` / GitHub Actions. **Never** put per-character `<pointLight>`s in `swangle` CI scenes.
- **Distinct Non-Human & Custom Models (`archetype` & `customAnatomy` via `src/components/CustomCharacterRig.tsx`)**: Whenever a story mentions non-human or unique custom characters, ALWAYS pass `archetype="demon" | "robot" | "shadow_entity" | "beast"` (default `'human'`) and/or `customAnatomy: Partial<CustomAnatomySpec>` (`torsoSize`, `headSize`, `armSize`, `legSize`, `horns`, `claws`, `spines`, `visor`, `surfaceLines`, `heightScale`, etc.). Non-human and custom characters route directly to `<CustomCharacterRig />` with genuinely distinct proportions (e.g. tall gaunt demon with slender limbs, claws, horns, rib ridges, and glowing slit eyes) while preserving full R6 pose animation.
- Supports **`poses={[{atFrame, pose, blendFrames}]}`** for smooth ease-in-out pose transitions (`blendPose`) and **`evaluateWalkPath`** (`src/animation/poses.ts`) for natural eased walking and walk-to-idle settling without sliding or abrupt pose snaps. Always prefer a `poses` timeline with `blendFrames` (`10–14` frames) over abrupt per-beat pose swaps.
- **Strong MC Defaults**: Give the protagonist confident, composed, or clever defaults (`face="smug" | "yeah" | "calmSmile"`, `pose="crossedArms"`, optional `wearingShades={true}`) unless a brief twist demands otherwise.

```tsx
<RobloxSeedCharacter
  outfit="Street_Hoodie_Green" // 20 rigged UV-baked R6 bodies (bevelled automatically)
  hair="Black_Messy_Anime"     // 6 normalized +Z hairstyles
  face="smug"                  // 20 named emotions + 111 clean transparent PNGs
  hatPath={null}               // optional: any of 30 individual hats in public/assets/accessories/hats/
  skinColor="#F5DEC9"          // any hex or SKIN_TONES preset
  poses={[
    {atFrame: 0, pose: 'walk'},
    {atFrame: 60, pose: 'crossedArms', blendFrames: 12},
    {atFrame: 150, pose: 'talk', blendFrames: 10},
  ]}
  outfitTrim={{collar: true, belt: true, cuffs: true}}
  details={{watch: true, pocketSquare: true}}
  surfaceLines={true}
  archetype="human"      // or 'demon' | 'robot' | 'shadow_entity' | 'beast'
  customAnatomy={undefined} // optional Partial<CustomAnatomySpec> for custom 3D models
  emissiveEyes="#38bdf8" // optional glowing eyes picked up by Bloom
  position={[0, 0.2, -6]}
  rotation={[0, 0.2, 0]}
/>
```
**Mandatory Background Population**: Spawn **3–6 background characters** per major exterior/interior scene deterministically with `createCharacterFromSeed(seed, overrides)` (`src/assets/catalog.ts`), keeping `>= 2.6–3.2` unit spacing and clear sightlines.

**Mandatory R3F + Remotion Sync Rule**:
`@remotion/three` renders with `frameloop="never"`. Any custom component loading async textures/GLBs or moving the camera MUST:
1. Hold a `delayRender()` handle synchronously via `useState(() => delayRender(...))`.
2. Call `scene.userData.__renderPostProcessing()` if present (otherwise `gl.render(scene, camera)`) inside `useLayoutEffect` after state/pose/camera updates before calling `continueRender(handle)`.

---

## 4. Environments, Skyboxes & Noisy PBR Materials (CRITICAL)

**NEVER build flat, untextured single-color worlds or plain solid-color skies.**

1. **Always include `<RobloxSkybox mode={...} />`** (`src/components/RobloxSkybox.tsx`) for exterior scenes (enables `ACESFilmicToneMapping`, `PMREMGenerator` IBL reflections, and high-contrast key/rim lighting with low ambient fill):
   - `'day'` -> `public/assets/skyboxes/skybox-day.png` (painted sunlit clouds)
   - `'night'` -> `public/assets/skyboxes/skybox-night.png` (starry night + full moon + moonlit clouds)
   - `'sunset'` -> `public/assets/skyboxes/skybox-sunset.png` (golden-hour clouds)
   - `'alert'` -> night skybox + flashing red/blue police siren point lights
2. **Always use `<NoiseMaterial />`** (`src/materials/robloxMaterials.tsx`) on all environment geometry (ground, roads, walls, roofs, wood, metal, foliage, bark, concrete):
   - Generates tileable `map`, `bumpMap`, tangent-space `normalMap`, and micro-variation `roughnessMap` for realistic PBR surface depth.
   - Kinds: `'grass' | 'asphalt' | 'concrete' | 'brick' | 'stucco' | 'wood' | 'roof' | 'foliage' | 'bark' | 'metal' | 'studs'`.
   - Always set realistic `repeat={[u, v]}` proportional to mesh dimensions and `bumpScale` (`0.08`–`0.16`). Use `emissive` + `emissiveIntensity >= 1.5` (e.g. `2.0–2.6`) on streetlamp bulbs, vehicle lights, and lit windows/lamps so Bloom creates natural glow halos.
3. **Reuse or Create New Locations On Demand**:
   - Existing exterior town: **`src/scene/RobloxTown.tsx`** (pass `hideSigns={true}` or `showLawBillboard={false}` for pure clean 3D shots without cluttered signage; south houses sit at `z = +10.2 .. +16.8`, so keep north-looking street cameras at `z <= 8.2`!).
   - **If a script needs a new location** (e.g., Secret Vault, Courtroom, Classroom, Prison Cell, Bedroom, Rooftop, Laboratory, Mall), **create a new reusable module in `src/locations/<LocationName>.tsx`** using `<NoiseMaterial />` (and `<RobloxSkybox />` for exteriors), and export it for future Shorts!
- **Physical 3D Props & Rounded Geometry — Zero Sharp `<boxGeometry>`**:
   - Use `RoundedBoxGeometry` (`radius >= 0.08–0.12`, `segments = 3+`) on all buildings, furniture, and props—never sharp `<boxGeometry>`. Visualize rules, twists, and world depth through grounded **foreground and midground 3D props** in **every major exterior and interior scene** (never floating cards/badges/numbers over heads). Sparse/empty rooms or streets fail quality review.
4. **Callable Standalone Props (`src/components/StoryProps.tsx`)**:
   - **19 detailed multi-part props** usable as functions in any scene OR dynamically via `sceneProps` (30 total with `ModularSceneProps`):
     - *Rides & Street*: `bicycle`, `skateboard`, `scooter`, `traffic_cone`
     - *Action & Fantasy*: `sword`, `katana`, `shield`, `crown`, `magic_staff`
     - *Heist / Vault / Flex*: `treasure_chest`, `briefcase`, `diamond`, `trophy_cup`, `gold_key`
     - *School / Everyday / Prank*: `boombox`, `megaphone`, `camera`, `gift_box`, `basketball`
   - **Named colors & size presets**: Pass `color` as a name (`red`, `crimson`, `blue`, `navy`, `cyan`, `sky`, `green`, `emerald`, `lime`, `gold`, `yellow`, `amber`, `orange`, `purple`, `violet`, `pink`, `white`, `silver`, `gray`, `black`, `brown`) or `#RRGGBB` hex, and `size` (`tiny`, `small`, `normal`, `big`, `huge`, `giant`) or numeric `scale` (`0.35–2.5`).
   - **LangChain / Telegram -> GitHub Actions**: Mention prop + color + size in `custom_topic` (e.g., `"a big red bicycle"`, `"a huge gold sword"`). `VALID_MODULAR_PROPS` injects all 30 callable names into Gemini's prompt (2–5 props per beat, up to 6 sanitized).
   - **Prop Placement & Face-Glow Guardrails**:
     - Lay flat tablets/phones flush on tabletops (`y = tableTopY + thickness / 2`, `rotation={[-Math.PI / 2, 0, yaw]}`) — never tilt vertically through a table.
     - Anchor held phones to the character's hand cap (`+cos(rotY)*0.82 + sin(rotY)*0.32`, `y ≈ 1.18`), and keep `PhoneProp` glow `intensity <= 1.4` so faces never blow out to white.
   - **Showcase**: Render `StoryPropsShowcase` (frames `0–3`, `--scale=0.6`) to inspect upgraded props, `RooftopSunset`, and `CafeteriaInterior`.
5. **Upgraded & New Reusable Locations (`src/locations/`)**:
   - **Overhauled**: `SchoolClassroom` (slate-green chalkboard, oak wainscoting, clock, posters, plants), `SchoolHallway` (warm plaster + oak wainscoting, rounded lockers/doors), `IndoorLoungeCorner` (chalk menu, brick, oak counter, coffee cups), `MayorsVault` (rounded gold ingots, Reserve plaque, arches), `SecretSleepBunker` (plush rounded bed, puffy pillows, acoustic panels).
   - **New**: `RooftopSunset` (golden-hour terrace, string lights, skyline, skylight, bench, planters) and `CafeteriaInterior` (timber beams, pendants, oak wainscoting, lunch tables, serving counter, banner).

---

## 5. Cinematic Camera System, Post-Processing & Captions (Environment-First 9:16 Guardrails)

**Visual Hierarchy**: 1. Detailed Environment -> 2. Cinematic Lighting & Atmosphere -> 3. Smooth Rounded Characters -> 4. Natural Animation -> 5. Storytelling Composition.

Use **`src/camera/shotSystem.ts`** (`composeCharacterShot`, `composeGroupShot`, `composeTrackingShot`, `interpolateShot`, `clampCameraShot`, `smootherstep`, `CameraBounds`, `ROOM_CAMERA_BOUNDS`, `<CinematicCamera />`) for all camera work:

| Shot type | Preset | Distance / FOV | Target character frame height |
|---|---|---|---|
| Very wide establishing | `veryWideEstablishing` | `38.0` studs, `fov: 48` | **8–15%** |
| Wide environmental shot | `establishingWide` | `26.0` studs, `fov: 46` | **12–22%** |
| Full-body environmental | `fullBody` | `17.5` studs, `fov: 44` | **20–35%** |
| Medium shot | `medium` | `11.6` studs, `fov: 42` | **35–50%** |
| Medium close-up | `mediumCloseUp` | `9.8` studs, `fov: 40` | **45–55%** |
| Close-up (dramatic only) | `closeUp` | `8.6` studs, `fov: 38` | **Rarely above 60%** |

- **Camera Rules**:
  - Prioritize wider environmental compositions (`veryWideEstablishing`, `establishingWide`, `fullBody`, `medium`) so buildings, roads, trees, streetlights, and room details remain prominent.
  - Never cut off heads, hands, feet, or important props. Keep camera movement slow, deliberate, and smooth using **`interpolateShot`** with **`smootherstep`** camera motion (never jerky linear pops).
  - **Interior Wall-Occlusion Guardrail (`clampCameraShot`)**: Every interior camera shot MUST stay strictly inside the room's wall bounds using **`clampCameraShot` / `CameraBounds` / `ROOM_CAMERA_BOUNDS`** (or the `bounds` option in `src/camera/shotSystem.ts`). Be especially careful when calling `composeCharacterShot` on characters facing inward (`charRotY` near `±Math.PI`), which can push the camera outside/behind a back or side wall.
  - Use depth (foreground, midground, background) and multiple 3/4 angles (`angleOffsetRad`, `composeGroupShot`).
  - Active-speaker cuts frame the speaker in `fullBody` or `medium` (not automatic close-ups).
- **Keep Sightlines Clear**: Place street lamps, trees, props, and walls outside the camera-to-subject corridor. Keep north-looking street cameras at `z <= 8.2` in `RobloxTown`.
- **Post-Processing (`src/components/CinematicPostProcessing.tsx`)**: Mount `<CinematicPostProcessing focusTarget={cam.lookAt} enabled={!IS_FAST_RENDER} />` as the **last child** inside `<ThreeCanvas>` so local and remote-agent renders get SSAO crevice darkening, `UnrealBloomPass` glow on glowing eyes/fire/lava/emissives, auto-focused `BokehPass` Depth of Field, and subtle multiplicative Vignette. Keep CSS radial vignette softer when post-processing is enabled to avoid double-darkening.
- **Clean Captions Only (`src/components/ShortsHUD.tsx`)**: Render ONLY centered word-by-word captions at `top: '68%'`, `fontSize: 76px` (`88px` yellow highlight on ALL-CAPS shouts), `15px` black stroke, spring pop-in. **ZERO** floating cards, badges, name tags, or Unicode emojis.
- **Automated Story Generation & GitHub Actions Guardrails (`scripts/generate-daily-story.mjs`, `daily-reels.yml`)**:
  - **Duration Presets**: Supports `standard_60s`, `extended_75s`, `max_88s`, plus **`cinematic_90s`** (`90–105s`, 26–34 beats, ~2.0–2.6s pace) and **`epic_120s`** (`110–135s`, 32–44 beats, ~1.8–2.6s pace).
  - **Auto-Lock Camera to Active Speaker Slot**: After `claimSlot()` resolves collisions, always override `camKey` to match `speaker`'s *actual* claimed slot (`center` -> `centerMedium`, `left` -> `leftMedium`, `right` -> `rightMedium`, `back` -> `establishingWide`). Never trust the AI's raw `cameraPreset` for speaking beats.
  - **Anti-Repetition Window**: Keep history lookback wide (`16` start locations, `5` genres, `8` locations used) so consecutive reels stay visually and narratively fresh.
  - **Capability Gate (Monsters & VFX Allowed)**: Monsters (`cinder_worm`, `calamity_titan`, `demon`, `robot`, `shadow_entity`, `beast`), fireballs, lightning, lava, and magic VFX are fully supported. Only reject unsupported high-speed vehicle chases or underwater/skydiving stunts, or scripts where `< 80%` of beats use verified `LOCATION_PRESETS`.
  - **GitHub Actions 30-Minute Budget (`daily-reels.yml`)**: Render with `REMOTION_FAST_RENDER=1`, `--gl=swangle`, `--scale=0.5`, `--concurrency=2`, 16 parallel chunks, `FAST_ROUNDED_SEGMENTS = 3`, `FAST_PROP_SEGMENTS = 3`, and **no** multi-pass `EffectComposer` / `SSAOPass` / `BokehPass` or per-character `<pointLight>`s.

---

## 5B. Example-Video Quality Standard (Permanent — Eye Color, Haystack & Calamity)

Use these upgraded modular systems for crisp, iconic visuals matching our reference videos:

1. **Crisp Classic R6 Hero MC (`HeroOutfitTextures.tsx`, `HeroCharacterAccessories.tsx`, `RobloxSeedCharacter.tsx`)**:
   - Give the MC `bevelStyle="crisp"` (micro-bevel `radius=0.04, segments=3`) so their silhouette stands out cleanly from rounded side/background characters (`bevelStyle="rounded"` default).
   - Use procedural `1024x1024` uniforms via `heroUniform` (`'academy_navy' | 'academy_crimson' | 'shadow_trench' | 'knight_white'`), `heroAccessory` (`blindfold`, `scarf`, `cuffColor`, `emblem: 'eye' | 'star' | 'crest'`), and **`eyeColorPower="#4ade80"`** for glowing circular iris rings + additive halos (readable even in CI fast mode).
   - Distinct MC presets in `src/assets/catalog.ts`: `Hero_Blindfold_Academy`, `Hero_BlueEye_Academy`, `Hero_GoldEye_Prodigy`, `Hero_GreenEye_Ally`, `Hero_Crimson_Rival`.
2. **Literal Hero Objects (`src/components/HeroStoryObjects.tsx` & `ModularSceneProps.tsx`)**:
   - Every central concrete noun in the title/premise MUST appear physically in the scene on the beats that mention it (via `sceneProps` / `activeBeats`):
     `HeroHaystack` (`haystack_mountain`), `LavaCrackGround` (`lava_cracks`), `LoreChalkboard` (`lore_chalkboard`), `GiantSpoon` (`giant_spoon`), `GlowingNeedle` (`glowing_needle`), `PitchforkProp` (`pitchfork`), `SimplePiano` (`simple_piano`), `ShopStall` (`shop_stall`).
3. **Multi-Part Calamity Monsters & StoryVFX (`CalamityMonsters.tsx`, `StoryVFX.tsx`)**:
   - Pass per-beat `monsters` (`CinderWorm` / `cinder_worm`, `CalamityTitan` / `calamity_titan`) and `vfx` (`FireballVFX` / `fireball`, `LightningBoltVFX` / `lightning`, `RainStreaksVFX` / `rain`, `AuraRibbonVFX` / `aura_ribbon`, `MagicSigilVFX` / `magic_sigil`, `FloatingEmbersVFX` / `floating_embers`) — all deterministically driven by Remotion `useCurrentFrame()`.
4. **90–120s Pacing & Dynamic Camera Presets (`src/camera/shotSystem.ts`)**:
   - Aim for **1.8–2.6s average cuts** on `cinematic_90s`/`epic_120s` stories using active-speaker and noun-matched framing, plus `overShoulder`, `lowAngleHero`, `toweringReveal`, `reactionPunch`, and `wideCalamity`.
5. **Local / Remote-Agent Post-Processing**:
   - Keep `<CinematicPostProcessing focusTarget={activeCam.lookAt} enabled={!IS_FAST_RENDER} />` mounted inside `<ThreeCanvas>` so local/remote renders get Bloom halos on eyes/fire/lava, SSAO depth, and DoF bokeh.

---

## 6. Visual Quality Standard (Permanent — Character, Blocking & Environment)

1. **Strong MC Direction & Emotion-Direction Guide (NEVER Random Faces)**:
   - **Strong Main Character (MC)**: Default the MC to composed, confident, clever, or overpowered expressions (**`smug`**, **`yeah`**, **`calmSmile`**) who outsmarts or dominates bullies, rivals, and strict authorities. Avoid weak/panicking MC faces (`scared`, `crying`) unless brief and required by an intentional plot twist.
   - Match `FACE_EMOTIONS` (`src/assets/catalog.ts`) to exact dialogue & emotional context:
     - **Confidence / Dominance / Smugness (MC Default)**: `smug`, `yeah`, `calmSmile`
     - **Fear / Dread (Rivals / Victims / Brief Twist Only)**: `scared`, `ohMy`
     - **Sudden Realization / Shock**: `shocked`, `woah`, `ohMy`
     - **Suspicion / Confusion**: `confused`, `hmph`
     - **Sadness / Grief**: `crying`, `tired`
     - **Happiness / Excitement**: `bigSmile`, `happy`, `closedSmile`, `laugh`
     - **Anger / Confrontation (Bullies / Authorities)**: `angry`, `hmph`
     - **Normal Conversation**: `neutral`, `calmSmile`, `simple`
   - **Facial Acting**: Characters must change expressions at emotional turning points using `expressions={[{atFrame, face}]}` on `<RobloxSeedCharacter />` (e.g., `calmSmile` -> `smug` -> `yeah`). Face aspect ratios are preserved automatically; never stretch face planes.
2. **Expressive & Smooth Body Language**:
   - Use the full R6 pose library (`src/animation/poses.ts`): `idle`, `walk`, `run`, `talk`, `wave`, `shocked`, `point`, `sit`, `think`, `scared`, `laugh`, `angry`, `sad`, `nod`, `crossedArms` (default confident MC stance: `crossedArms`).
   - **Always use `poses={[{atFrame, pose, blendFrames}]}`** with `blendFrames` (`10–14` frames) and `evaluateWalkPath` for smooth ease-in-out transitions and walk-to-idle settling—never abruptly snap poses between beats.
   - Use `headRotOffset` and `bodyLean` so characters turn toward speakers/objects and react physically. Never leave speaking characters standing stiffly still.
   - Match outfits (`OUTFITS`), hair (`HAIRSTYLES`), and hats (`public/assets/accessories/hats/`) to each character's role. Use `rimLight={true}` when needed for dark/night separation.
3. **Richer Worlds — Multi-Character Staging & Blocking (3–6 Background Characters)**:
   - Every major exterior and interior scene MUST include **3–6 seeded background characters (`createCharacterFromSeed`)** staged across foreground/midground/background (students at desks/lockers, neighbors on sidewalks, patrons/guards/bystanders)—never leave scenes sparse or empty.
   - Characters in conversation must face each other, look toward the active speaker (`headRotOffset`), use varied poses/expressions across a group, and maintain `>= 2.6`–`3.2` unit spacing with zero clipping or blocked camera sightlines.
4. **Environment, Foreground/Midground Props & Lighting Quality**:
   - Exteriors (`RobloxTown.tsx`, `SchoolExterior.tsx`, `MansionNeighborhood.tsx`, and custom locations) must have road markings, curbs, sidewalks, front yards, walkways, fences, foliage, street furniture, foreground/midground 3D props, and background buildings/trees for depth.
   - Interiors (`DanielBedroom.tsx`, `SchoolClassroom.tsx`, `SchoolHallway.tsx`, `BakeryInterior.tsx`, `MansionInterior.tsx`, etc.) must have baseboards, wall decor, curtains/windows, properly scaled/grounded furniture, and **foreground/midground 3D props** (e.g. phones, laptops, books, backpacks, trays, crates, plants, lamps) with warm/cool lighting contrast.
   - Use `<NoiseMaterial />` on all surfaces (never flat single-color boxes) and controlled darkness for tense scenes so characters remain readable.

---

## 7. Mandatory Pre-Render Quality Checklist

Before running a final MP4 render, render key stills (explicitly including **~9s / beat 3–4** and **every interior shot**) and verify EVERY item below:

- **STORY, NARRATIVE CLARITY & CHARACTER CHECK**:
  - [ ] **Direct 0-second hook**: Beat 1 opens immediately in conflict/action or `< 12`-word hook for ages 13–18 (PG-13 `'naughty-lite'` Instagram-safe; NO slow `"In this town..."` setup)?
  - [ ] **No orphan pronouns & natural names**: Beat 1 NEVER opens with an unanchored `"he/she/they/it"`, and characters are called by their natural first names only (NEVER `"Kevin with the red tie"` or `"Sora in the beige cardigan"`).
  - [ ] **Consistent gender/names**: Pronouns (`he/him` vs `she/her`) match each character preset's name/gender across every beat?
  - [ ] **Literal object visibility**: Every central concrete noun in the title/premise (`haystack`, `needle`, `worm`, `lava`, `fireball`, `lightning`, `crown`, `sword`, `piano`, `spoon`, etc.) is explicitly visible in `sceneProps`/`monsters`/`vfx` on the beats that mention it?
  - [ ] **Distinct character silhouettes**: MC uses crisp micro-bevel (`bevelStyle="crisp"`, `Hero_*` preset, `heroUniform` / `eyeColorPower` / blindfold or scarf) so MC reads clearly apart from rounded side/background characters?
  - [ ] **Strong Main Character**: MC is confident, composed, clever, or overpowered (`smug`, `crossedArms`, `yeah`, `calmSmile`) outsmarting/dominating rivals/bullies/authorities (no weak/panicking MC unless brief twist)?
  - [ ] Correct characters present and appearances consistent across shots?
  - [ ] Facial expressions match dialogue emotion (not random or stretched)?
  - [ ] Smooth `poses` transitions (`blendFrames`) + `evaluateWalkPath` used; characters turning/reacting naturally with zero abrupt pose snaps?
  - [ ] Zero character-to-character or prop clipping (`>= 2.6`–`3.2` units)?
- **CAMERA & WALL-OCCLUSION CHECK**:
  - [ ] **Zero wall occlusion**: Interior shots use interior camera bounds / `clampCameraShot` (`src/camera/shotSystem.ts`), and **~9s (beat 3–4) + EVERY interior shot** still inspected with zero wall/pillar/ceiling blocking the view?
  - [ ] Camera moves use **`smootherstep`** (`interpolateShot`) smoothly without jarring snaps?
  - [ ] Characters not too close (defaulting to medium/full-body, not extreme close-up)?
  - [ ] Establishing shots wide enough to show environment & spatial context?
  - [ ] Heads, hands, feet, and important props unclipped and visible?
  - [ ] Active-speaker cuts clearly frame the speaker in 9:16 vertical space?
- **ENVIRONMENT & WORLD DENSITY CHECK**:
  - [ ] **Richer Worlds**: **3–6 seeded background characters (`createCharacterFromSeed`)** AND **foreground/midground 3D props** present in every major exterior/interior scene (no sparse/empty scenes)?
  - [ ] Environment feels complete (roads, yards/walkways, foliage, background depth)?
  - [ ] All objects grounded, properly scaled, and flush on surfaces (no floating props)?
  - [ ] Lighting & shadows balanced (warm/cool contrast, readable **lit faces** receiving scene shadows/lighting in dark scenes)?
  - [ ] **Post-processing quality (`<CinematicPostProcessing />`)**: DoF keeps foreground subject tack-sharp with natural background bokeh, Bloom glows on emissives/`emissiveEyes` without blowout, and SSAO/shadow contrast has rich darks (no washed-out grey shadows or milky corners)?
- **OVERALL QUALITY**:
  - [ ] Looks like a professionally directed Roblox animated short with clear foreground/midground/background?
  - [ ] Zero floating cards, badges, or Unicode emojis; captions crisp and readable?

If any check fails, fix it before rendering.

---

## 8. Verification & Render Runbook

1. Typecheck:
   ```powershell
   npx.cmd tsc --noEmit
   ```
2. Render key preview stills covering:
   - Hook (Beat 1, e.g. `--frame=30`)
   - **~9-second checkpoint (`--frame=270` at 30fps, around Beat 3–4 — MANDATORY)**
   - **EVERY interior shot** (render the midpoint frame of each interior beat/cut — MANDATORY)
   - Action/World Shot, Twist Location, and Finale
   ```powershell
   npx.cmd remotion still src/index.ts <CompositionId> out/still-hook.png --frame=30 --gl=angle
   npx.cmd remotion still src/index.ts <CompositionId> out/still-9s.png --frame=270 --gl=angle
   ```
   Inspect EVERY still with `read_file` to verify:
   - **Zero wall occlusion**: no wall, door frame, ceiling, tree, or prop blocking the camera at ~9s or in any interior shot.
   - **Richer world density**: 3–6 background characters + foreground/midground 3D props visible in major exterior/interior scenes.
   - **Strong MC presence**: confident/composed/clever MC framing (`smug`, `crossedArms`, `yeah`, `calmSmile`) and clear active-speaker centering.
   - Zero floating cards, badges, or Unicode emojis; zero character-to-character or camera-to-building clipping.
   - Skybox clouds & noisy PBR materials look crisp; faces unblocked by hair; captions crisp and readable.
   Fix any issue before running the full render.
3. Render final 9:16 30fps MP4:
   ```powershell
   npx.cmd remotion render src/index.ts <CompositionId> out/<short-slug>.mp4 --gl=angle --concurrency=4
   ```
4. Verify output with `ffprobe` (`1080x1920`, `30/1` fps, audio stream present, duration `30–60s`) and report clickable file links to the user.
