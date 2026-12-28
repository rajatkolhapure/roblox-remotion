# Scenes, Town, Catalog & Data Audit

**Scope:** Read-only audit of `src/scenes/` (24 files), `src/scene/RobloxTown.tsx`, `src/assets/catalog.ts`, `src/config/renderMode.ts`, `src/data/` (22 JSON files), plus cross-references to `public/assets/catalog-index.json`, `public/assets/*`, `src/locations/index.ts`, `src/locations/sceneVariants.ts`, and `src/camera/shotSystem.ts`.  
**Constraint check:** No files under `src/` were modified. All findings below were verified directly against source files and mathematical bounds checks.

---

## Executive Summary

| Area | Key Finding | Severity |
| --- | --- | --- |
| **Wall-Occlusion / Bounds** | **10 of 20** interior-using files in `src/scenes/` never import `ROOM_CAMERA_BOUNDS` or `clampCameraShot`. **3 Shorts mathematically exit room walls/open fronts** (`SecretWifiPrankShort`, `MidnightBunsShort`, `CheapestHouseShort`). `DynamicStoryShort` & `SerializedSagaShort` miss `MansionWestHallway` / `MansionKitchen` sub-room bounds. | **P0 Critical** |
| **Active-Speaker & Noun Framing** | Neither `DynamicStoryShort` nor `SerializedSagaShort` reads `beatTimings[i].speaker` or `beat.activeSpeaker` at runtime. In `dynamic-storyboard.json`, all 17 beats use recycled fixed distances (`8.52` / `8.54`), **zero** noun cutaways (trophy/megaphone/camera), and **5 beats are shorter than 1.8s**. Pronoun contradiction: rival `Pierre` flips `"She/her"` (`beat_1`, `beat_3`) → `"He"` (`beat_12`). | **P1 High** |
| **Spacing / Clipping** | `dynamic-storyboard.json` violates the `>= 3.2` gesturing spacing rule on **31 actor pairs** across all 17 beats (`3.16` units) AND places the `camera` prop **1.00 unit** from background peer `bg[1]`. `ExampleQualityShowcase` Beat 0 (`2.67`) and Beat 1 (`2.98`) + `ShowcaseStills` (`2.81`–`2.96`) fall under `3.2`. `DynamicStoryShort` slices BG cast to **2** under `IS_FAST_RENDER` (below the 3–6 rule). | **P1 High** |
| **Hardcoded Wiring & Production Rules** | `DynamicStoryShort` omits **7 exported locations** while leaving dead `BG_SLOTS_BY_LOCATION` entries for them; `SerializedSagaShort` supports only **10 locations** and hardcodes **15/24 poses**. `SmileLawShort` renders **14 `<SmileStatusBadge>` head badges** + **2 Unicode `✓`**. **`Casual_GreyHoodie`** (banned) is still referenced in **12 scene files**. `RobloxTown` contains **37** `radius < 0.08` meshes, **2** hardcoded `segments={3}`, and hardcoded Smile Police textures. | **P1 High** |
| **Unused / Stale Catalog Assets** | `public/assets/catalog-index.json` is stale (**8/24 poses**, **111/115 faces**, **1/~29 locations**). **117/125** `CHARACTER_PRESETS` are unused. **2 hair GLB dirs** (`Hair_Black_Girl`, `Hair_Brown_Girl`) and **4 hat GLBs** (`Smooth_Block_Model_*`) exist on disk but are missing from `catalog.ts`. `shattered-halo-p1-*.json` are exact unused duplicates of `active-saga-*.json`. | **P2 Medium** |

---

## Inventory Snapshot

### `src/scenes/` (24 files)

| File | Lines | `clampCameraShot` | `ROOM_CAMERA_BOUNDS` | `interpolateShot` | `compose*Shot` | `CinematicPostProcessing` | `<boxGeometry>` lines | `Casual_GreyHoodie` lines |
| --- | ---: | :---: | :---: | :---: | :---: | :---: | --- | --- |
| `AuraLawShort.tsx` | 793 | **NO** | **NO** | **NO** | 0 | **NO** | 78, 92, 96 | 467, 694, 717, 762 |
| `BasementDemonShort.tsx` | 849 | Yes | Yes | Yes | 0 | NO | 227 | 85, 111 |
| `CheapestHouseShort.tsx` | 500 | **NO** | **NO** | **NO** | 4 | NO | 0 | — |
| `CheatRobotShort.tsx` | 1284 | Yes (33) | Yes | Yes | 0 | Yes | 0 | — |
| `CrushClosetTrapShort.tsx` | 674 | Yes | Yes | Yes | 0 | Yes | 0 | *(comment L56 only)* |
| `DynamicStoryShort.tsx` | 857 | Yes | Yes | Yes | 0 | Yes | 0 | — |
| `ExampleQualityShowcase.tsx` | 369 | NO (ext) | NO (ext) | Yes | 0 | Yes | 98, 102, 171, 176, 235, 294 | — |
| `Floor151Short.tsx` | 446 | Yes | Yes | Yes | 0 | NO | 362 | — |
| `MidnightBedroomTrapShort.tsx` | 827 | Yes | Yes | Yes | 0 | NO | 0 | 104 |
| `MidnightBunsShort.tsx` | 594 | **NO** | **NO** | Yes | 18 | NO | 0 | — |
| `OneDollarLawShort.tsx` | 539 | **NO** | **NO** | **NO** | 0 | NO | 52, 62, 110 | — |
| `PartyLawShort.tsx` | 601 | **NO** | **NO** | **NO** | 0 | NO | 73, 88, 93, 133, 137 | 334, 446, 472, 512, 558 |
| `RobloxShowcase.tsx` | 126 | NO (ext) | NO (ext) | NO | 0 | NO | 29, 33, 37, 41, 45, 49 | — |
| `SamePictureShort.tsx` | 910 | **NO** | **NO** | Yes | 6 | NO | 0 | 30 |
| `SecretWifiPrankShort.tsx` | 487 | **NO** | **NO** | Yes | 8 | NO | 0 | — |
| `SerializedSagaShort.tsx` | 489 | Yes | Yes | Yes | 0 | NO | 0 | — |
| `ShadowDealShort.tsx` | 1324 | Yes (26) | Yes | Yes | 0 | Yes | 0 | *(comment L65 only)* |
| `ShowcaseStills.tsx` | 186 | NO (ext) | NO (ext) | NO | 0 | NO | 59, 63, 120, 124 | 41, 147, 179 |
| `SmartboardReceiptsShort.tsx` | 873 | Yes | Yes | Yes | 0 | NO | 0 | 103, 109 |
| `SmileLawShort.tsx` | 486 | NO (ext) | NO (ext) | NO | 0 | NO | 0 | 283, 323, 390, 456 |
| `StoryPropsShowcase.tsx` | 102 | **NO** | **NO** | NO | 0 | NO | 0 | — |
| `ThreeThirtyThreeShort.tsx` | 641 | **NO** | **NO** | Yes | 12 | NO | 0 | 30 |
| `VipDoorTrapShort.tsx` | 819 | Yes | Yes | Yes | 0 | NO | 0 | 89 |
| `VisualQualityTest.tsx` | 212 | **NO** | **NO** | Yes | 5 | Yes | 0 | — |

---

## 1. Active-Speaker & Noun-Matched Camera Framing Bugs

### 1.1 Runtime routers ignore speaker metadata completely
- **`src/scenes/DynamicStoryShort.tsx:519-550`**: Reads `TIMINGS[safeBeatIdx]` only for `startFrame`/`endFrame`, never `timing.speaker` (present on all `17/17` entries in `src/data/dynamic-cues.json`). Camera framing blindly uses `beat.camera.start`/`end` with zero fallback validation against the speaking actor or a referenced noun prop.
- **`src/scenes/SerializedSagaShort.tsx:365-384`**: Never reads `beat.activeSpeaker` (present on all `26/26` beats in `src/data/active-saga-storyboard.json`) or `TIMINGS[i].speaker`.
- **Legacy Shorts ignoring speaker metadata**: `CheatRobotShort.tsx`, `ShadowDealShort.tsx`, and `Floor151Short.tsx` never reference `speaker`/`activeSpeaker` even though their cue files (`cheat-robot-cues.json`: 37/37, `shadow-deal-cues.json`: 38/38, `floor-151-cues.json`: 15/15) include speaker tags.

### 1.2 `dynamic-storyboard.json` — Monotonous framing, zero noun cutaways, pronoun flip & cut-duration bugs
- **Zero literal noun framing**: Across all 17 beats of `The Cafeteria Blush Bet`, camera `lookAt` always locks `d = 0.00` on the speaking actor — never cutting to or framing `trophy_cup`, `megaphone`, or `camera`, even when dialogue explicitly names them:
  - `src/data/dynamic-cues.json:15` (`beat_1`): `"She bet me this trophy I could not make her blush."`
  - `beat_4` (`src/data/dynamic-storyboard.json:391`): `"Zoe, grab the camera..."`
  - `beat_6` (`src/data/dynamic-storyboard.json:585`): `"I am lifting the megaphone..."`
  - `beat_9` (`src/data/dynamic-storyboard.json:876`): `"I have the photo right here, guys!"`
- **Recycled single-template camera distance**: `camD` is identically `8.52` on every `mc` beat and `8.54` on every `rival`/`ally` beat (17/17 beats) — zero wide establishing shot (`establishingWide`), zero `overShoulder` / `lowAngleHero` / `reactionPunch` / `wideCalamity` dynamic presets (note: **zero** files in `src/scenes/` call any of the 5 `compose*Dynamic` helpers from `src/camera/shotSystem.ts`!).
- **Strict pronoun/name contradiction (violates Anti-Clunk Narrative checklist)**:
  - `src/data/dynamic-cues.json:15` (`beat_1`): `"She bet me this trophy I could not make her blush."` (`rival` is `Pierre`, `Fancy_Waiter_Pierre`)
  - `src/data/dynamic-cues.json:35` (`beat_3`): `"She is totally going to lose this one. She has no plan."`
  - `src/data/dynamic-cues.json:75` (`beat_7`): `"Everyone listen up! Pierre has a crush on the cafeteria lady!"`
  - `src/data/dynamic-cues.json:125` (`beat_12`): `"He is totally bright red! Elena, you actually did it!"`
- **MC hero-preset drift**: `src/data/dynamic-storyboard.json:47` sets MC `Elena` to `presetId: "Tech_Founder_Elena"` (not a `Hero_*` preset, no `bevelStyle: "crisp"`, no `heroUniform`, no `eyeColorPower`), and overrides the preset's `Dark_Suit_Jacket` outfit with `"Street_Hoodie_Green"` (`DynamicStoryShort.tsx:752-756` gives `char.outfit` priority over `preset.outfit`).
- **Beat cuts shorter than the 1.8s minimum** (in `src/data/dynamic-cues.json`, 30 fps):
  - `beat_17`: `38f` (**1.27s**) — `dynamic-storyboard.json:1652`
  - `beat_14`: `39f` (**1.30s**) — `dynamic-storyboard.json:1361`
  - `beat_9`: `45f` (**1.50s**) — `dynamic-storyboard.json:876`
  - `beat_16`: `48f` (**1.60s**)
  - `beat_8`: `49f` (**1.63s**)
- **Sub-1.8s cuts also exist in older cue files**: `cheapest-house-cues.json` (`min=0.57s`), `three-thirty-three-cues.json` (`min=0.57s`), `secret-wifi-prank-cues.json` (`min=0.67s`), `same-picture-cues.json` (`min=0.77s`), `midnight-buns-cues.json` (`min=0.83s`), `crush-closet-trap-cues.json` (`min=1.47s`), `shadow-deal-cues.json` (`min=1.57s`), `floor-151-cues.json` (`min=1.67s`), `cheat-robot-cues.json` (`min=1.70s`), `one-dollar-law-cues.json` (`min=1.70s`).

### 1.3 `active-saga-storyboard.json` — Close camera distance on `cliff_2`
- **`src/data/active-saga-storyboard.json:401` (`cliff_2`)**: `camera.start` distance to `kael` is `4.02` units — tighter than the calibrated `closeUp` (`8.6`) / `reactionPunch` (`6.8`) presets, risking character height >60% in 9:16 framing. Several other `kael` medium beats are `4.52`–`5.13` (`hook_3`, `esc_4`, `act_3`, `abyss_2`, `confront_3`). All `activeSpeaker` entries match `cue.speaker` and `lookAt` nearest actor (`0.00`).

---

## 2. Spacing / Clipping Risks & Background Population Bugs

Production rules require **`>= 2.6` units** between all characters (`>= 3.2` when moving/gesturing) and **3–6 background characters** in every major exterior and interior scene.

| File / Location | Line(s) | Pair / Issue | Distance | Severity |
| --- | --- | --- | ---: | --- |
| `src/data/dynamic-storyboard.json` (all 17 beats) | `beat_1` (`L100`)–`beat_17` (`L1652`) | `mc [0,0.04,-1]` ↔ `rival [3,0.04,-2]` and `mc` ↔ `ally [-3,0.04,-2]` (31 pairs across 17 beats while gesturing: `laugh`, `talk`, `point`, etc.) | **3.16** (`< 3.2`) | **P1** |
| `src/data/dynamic-storyboard.json` × `DynamicStoryShort.tsx` | `DSB:131` (repeated all 17 beats) × `DSS:389-394` | `camera` prop at `[3.2, 0, -6.8]` vs Cafeteria BG slot `bg[1]` at `[4.2, 0, -6.8]` | **1.00** (prop clips BG!) | **P1** |
| `src/scenes/ExampleQualityShowcase.tsx` | Beat 0 (`L121, 134, 146`) | `mcBlindfold [0,0,0.25]` ↔ `allyGreen [-2.6,0,-0.35]` & `rivalCrimson [2.6,0,-0.35]` (`point` gesturing) | **2.67** (`< 3.2`) | **P2** |
| `src/scenes/ExampleQualityShowcase.tsx` | Beat 1 (`L202, 213`) | `mcBlue [-0.35,0,1.8]` ↔ `allyGreen [2.55,0,1.1]` (`shocked` gesturing) | **2.98** (`< 3.2`) | **P2** |
| `src/scenes/ShowcaseStills.tsx` | `frame === 1` (`L146-148`) & `frame === 3` (`L178-180`) | `[-3.2,-5.6]` ↔ `[-0.3,-5.4]` (`walk`), `[-0.3,-5.4]` ↔ `[2.6,-6.0]`; `frame 3`: `[-3.2,-5.2]` ↔ `[-0.4,-5.0]` | **2.81–2.96** (`< 3.2`) | **P2** |
| `src/scenes/DynamicStoryShort.tsx` | `L552` | `const bgSlots = IS_FAST_RENDER ? rawBgSlots.slice(0, 2) : rawBgSlots;` — drops BG count to **2** in fast/CI renders, violating the 3–6 minimum. | N/A | **P1** |
| `src/scenes/DynamicStoryShort.tsx` | `SubwayTrainCar` BG slots (`L412-417`) | `bg[0] [-2.0,-8.8]` ↔ `bg[2] [-1.9,-11.8]` and `bg[1] [2.0,-8.8]` ↔ `bg[3] [1.9,-11.8]` (if gesturing). | **3.00** (`< 3.2`) | **P2** |
| `src/scenes/MidnightBunsShort.tsx`, `AuraLawShort.tsx`, `OneDollarLawShort.tsx`, `PartyLawShort.tsx`, `SmileLawShort.tsx`, `ExampleQualityShowcase.tsx`, `ShowcaseStills.tsx` | File-wide (`createCharacterFromSeed` = `0`) | Zero seeded background characters (`createCharacterFromSeed`); several beats only render 1–3 cast members total. | N/A | **P2** |

*Verified non-issues (eliminated false positives):* `BasementDemonShort.tsx:276/288` (`kaiPos` vs `tessaPos`, `d=2.31`) are in separate rooms (`SchoolBasement` vs `SchoolHallway`); `AuraLawShort.tsx:421/449`, `PartyLawShort.tsx:311/321`, and `SmileLawShort.tsx:369/402` are either mutually exclusive frame branches or `>= 3.4` apart; `active-saga-storyboard.json` actors clear both `CelestialSanctuary` and `CrystalAbyss` internal BG casts by `>= 3.2`.

---

## 3. Hardcoded vs Dynamic Location Wiring, Rule Violations & Unused Assets

### 3.1 Location wiring drift across routers
- **`src/scenes/DynamicStoryShort.tsx:587-606`** uses a hardcoded 20-branch JSX conditional matching `BASE_LOCATION_LIST` in `src/locations/sceneVariants.ts`.
  - **7 exported locations in `src/locations/index.ts` are NOT mounted**: `CelestialSanctuary`, `CrystalAbyss`, `SCPContainmentLab`, `CyberNeonArena`, `SecretAuraFarm`, `SinTowerStreet`, `InvertedAbyssBasement` (`sceneVariants.ts` silently remaps them via `LEGACY_TO_REALISTIC`!).
  - Yet **`BG_SLOTS_BY_LOCATION` (`DynamicStoryShort.tsx:284-436`) keeps dead unreachable entries** for all 7 of those locations (`L334, L340, L345, L350, L375, L402, L407`).
  - **Mood / lighting override bug (`DynamicStoryShort.tsx:553-556`)**: `storyboardTimeOfDay !== 'auto'` overrides both `beat.mood` AND `variant.mood`. In `src/data/dynamic-storyboard.json:6`, `timeOfDay: "day"` + `beat.mood: "day"` force sunny daylight onto `CafeteriaInterior_RainyStorm` (whose variant mood is `'stormy'`) on all 17 beats!
  - **Hardcoded prop overrides in `DynamicStoryShort.tsx:588-606`**:
    - `L588`: `SchoolExterior` collapses `night`/`alert` to `'day'`.
    - `L591`: `DanielBedroom` hardcodes `clockTime="12:04" phoneLit`.
    - `L592`: `MansionInterior` hardcodes `showNoteOnTable` regardless of story.
    - `L596`: `BakeryInterior` passes no mood props.
    - `L601`: `RooftopSunset` collapses `alert` to `'sunset'`.
    - `L603`: `SubwayTrainCar` couples `moving={mood !== 'morning'}`.
  - **Story-level `sceneProps` silently dropped (`DynamicStoryShort.tsx:562`)**: `...(beat.props ?? beat.sceneProps ?? STORYBOARD?.sceneProps ?? [])`. In `dynamic-storyboard.json`, `STORYBOARD.sceneProps` (`L11`, placed at `y=2.16, z=-9.2`) is never rendered because every beat defines `beat.sceneProps` (`L131` etc.).
  - **Inconsistent `bevelSegments` vs `src/config/renderMode.ts`**: `renderMode.ts` defines `FAST_ROUNDED_SEGMENTS = IS_FAST_RENDER ? 3 : 6`, yet `DynamicStoryShort.tsx:735,807` hardcodes `IS_FAST_RENDER ? 2 : 5` (BG) and `IS_FAST_RENDER ? 5 : 6` (main cast).
  - **Floating head number risk (`DynamicStoryShort.tsx:56,815`)**: Renders `<FloatingHeadNumber>` whenever `actor.headNumber` or `headNumberStart/End` is present — ensure strict policy gating so non-counter stories never emit floating head UI.
- **`src/scenes/SerializedSagaShort.tsx:58-87`**:
  - `SUPPORTED_LOCATIONS` (`L58`) mounts only **10** locations (missing `SchoolBasement`, `BakeryInterior`, `MansionNeighborhood`, `SecretAuraFarm`, `SecretSleepBunker`, `IndoorLoungeCorner`, `ShadowForest`, `RooftopSunset`, `CafeteriaInterior`, `SubwayTrainCar`, `PrincipalsOffice`, `CourtroomInterior`, `RetroDiner`, `SCPContainmentLab`, `CyberNeonArena`, `SinTowerStreet`, `InvertedAbyssBasement`).
  - `VALID_POSES` (`L71`) hardcodes **15** poses instead of importing `POSE_IDS` (`src/animation/poses.ts`), silently coercing **9 newer poses** (`handsOnHips`, `handsBehindBack`, `slowClap`, `shrug`, `facepalm`, `celebrate`, `stopHand`, `leanIn`, `holdPhone`) to `'idle'`.
  - Omits `expressions`, `hatPath`, `heightScale`, `customAnatomy`, `bevelStyle`, `heroUniform`, `eyeColorPower`, `heroAccessory`, `armCounter`, `ModularSceneProps`, monsters/VFX, and `<CinematicPostProcessing />`.
  - Hardcodes `clockTime="12:04"` (`DanielBedroom`) and `rimLight` (`L451,479`) without `IS_FAST_RENDER` scaling.
- **Note on new locations added in parallel**: Keep a single canonical location registry in `src/locations/` (with `component`, `isInterior`, `boundsKey`, `bgSlots`, `moodAdapter`) so `DynamicStoryShort` & `SerializedSagaShort` automatically support every new location without parallel switch statements.

### 3.2 `src/scene/RobloxTown.tsx` findings
- **Hardcoded Smile-Law branding (`L64, L734, L764, L771-772, L917, L960, L1014, L1042`)**: Default textures hardcode `'LAW #1: SMILE!'`, `'ENFORCED BY THE SMILE POLICE'`, `'FROWN ALERT!'`, `'SMILE POLICE DEPLOYED'`, `'TOWN HOSPITAL'`, `'SMILE POLICE'`, `'SCHOOL'`, `'BAKERY'`. Only suppressed when callers pass `hideSigns`.
- **Sub-spec rounding radii (`37` instances `< 0.08`)**: Examples at `L295` (`0.025`), `L308` (`0.025`), `L319/322` (`0.03`), `L344` (`0.04`), `L383/386` (`0.05`), `L410/417` (`0.03`), `L442/446` (`0.04`), `L507` (`0.06`). (Zero sharp `<boxGeometry>`.)
- **Hardcoded `segments={3}`** on `ParkedCar` chassis & cabin (`L371, L375`) instead of `FAST_PROP_SEGMENTS` (`4` in full renders).
- **Undisposed GPU resources**: `RoundedMesh` (`L166`) creates `new RoundedBoxGeometry(...)` in `useMemo` with no `useEffect` cleanup/dispose; `makeBillboardTexture` (`L11`), `makeClockTexture` (`L75`), and `makeSignTexture` (`L124`) allocate `THREE.CanvasTexture` without disposal on unmount.

### 3.3 Hard Production Rule Violations in `src/scenes/`
- **Floating head badges & Unicode emojis in `src/scenes/SmileLawShort.tsx`**: **14 `<SmileStatusBadge>`** instances (`L212, 223, 235, 252, 264, 280, 292, 336, 381, 399, 427, 453, 464, 476`) plus **2 Unicode checkmarks `✓`** (`L295, L399`). Also imports cues from `../../public/kokoro-cues.json` (`L12`) instead of `src/data/`.
- **Banned `Casual_GreyHoodie` outfit** (gibberish sleeve text per `AGENTS.md`) still actively used in **10 scene files** (excluding comments in `CrushClosetTrapShort.tsx:56` and `ShadowDealShort.tsx:65`): `AuraLawShort.tsx` (`L467,694,717,762`), `BasementDemonShort.tsx` (`L85,111`), `MidnightBedroomTrapShort.tsx` (`L104`), `PartyLawShort.tsx` (`L334,446,472,512,558`), `SamePictureShort.tsx` (`L30`), `ShowcaseStills.tsx` (`L41,147,179`), `SmartboardReceiptsShort.tsx` (`L103,109`), `SmileLawShort.tsx` (`L283,323,390,456`), `ThreeThirtyThreeShort.tsx` (`L30`), `VipDoorTrapShort.tsx` (`L89`).
- **Sharp `<boxGeometry>`** in 7 scenes: `AuraLawShort.tsx` (`L78,92,96`), `BasementDemonShort.tsx` (`L227`), `ExampleQualityShowcase.tsx` (`L98,102,171,176,235,294`), `Floor151Short.tsx` (`L362`), `OneDollarLawShort.tsx` (`L52,62,110`), `PartyLawShort.tsx` (`L73,88,93,133,137`), `RobloxShowcase.tsx` (`L29,33,37,41,45,49`), `ShowcaseStills.tsx` (`L59,63,120,124`).

### 3.4 Unused & Stale Catalog Assets (`src/assets/catalog.ts`, `public/assets/`)
- **`public/assets/catalog-index.json` is severely stale**:
  - `poses`: lists **8** (`idle..sit`), whereas `src/animation/poses.ts` `POSE_IDS` defines **24**.
  - `facesCount`: lists **111**, whereas disk has **115** PNGs in `public/assets/faces/`, and `catalog.ts` `FACE_EMOTIONS` (`L68`) only exposes **20**.
  - `locations`: lists only **1** (`RobloxTown`), missing ~28+ locations in `src/locations/`.
  - `hats`: lists **30** (matches disk), whereas `catalog.ts` `HATS` (`L37`) exposes **26** — omitting `Smooth_Block_Model_01`, `Smooth_Block_Model_07`, `Smooth_Block_Model_09`, and `Smooth_Block_Model_16`.
- **Unregistered disk assets missing from BOTH `catalog.ts` and `catalog-index.json`**:
  - **2 hair GLB directories**: `public/assets/hairstyles/Hair_Black_Girl`, `Hair_Brown_Girl` (not in `HAIRSTYLES`, `catalog.ts:26`).
- **Unused `CHARACTER_PRESETS` (`src/assets/catalog.ts:205,210`)**:
  - Doc comment claims `120 distinct`, actual count is **125** (`120` + `5` `Hero_*` presets).
  - **117 of 125 presets (93.6%) are unused** across `src/`, `src/data/`, and `scripts/`! Only 8 appear anywhere (`Drama_Star_Zoe`, `Tech_Founder_Elena`, `Fancy_Waiter_Pierre`, and the 5 `Hero_*` presets).
- **Verified healthy**: All `20/20` `OUTFITS`, `6/6` `HAIRSTYLES`, `26/26` `HATS`, `20/20` `FACE_EMOTIONS`, `3/3` skyboxes (`skybox-day/night/sunset.png`), and `52/52` `.glb` paths in `catalog.ts` exist on disk and are referenced at least once (mostly inside `CHARACTER_PRESETS` itself).
- **Unused `src/data/` files**: `shattered-halo-p1-storyboard.json` (20,396 B) and `shattered-halo-p1-cues.json` (32,697 B) are byte-for-byte duplicates of `active-saga-storyboard.json` and `active-saga-cues.json` and are not imported by any file in `src/`.

---

## 4. Wall-Occlusion & Missing `ROOM_CAMERA_BOUNDS` Forwarding

### 4.1 Confirmed mathematical wall-occlusion / void escapes (unclamped `compose*Shot`)

| Scene | Line | Interior Room & Bound | Computed Camera `pos` | Escape Delta |
| --- | ---: | --- | --- | --- |
| `src/scenes/SecretWifiPrankShort.tsx` | `201` (`case 3`) | `SchoolHallway` (`x ∈ [-4.5, 4.5]`) | `[4.85, 2.75, 5.84]` | **`+0.35u`** past right bound (`x=4.5`) |
| `src/scenes/SecretWifiPrankShort.tsx` | `213` (`case 4` start) | `SchoolHallway` (`x ∈ [-4.5, 4.5]`) | `[-9.55, 2.70, 10.42]` | **`-5.05u`** past left bound (**4.15u behind wall at `-5.4`**) |
| `src/scenes/SecretWifiPrankShort.tsx` | `321` (`case 10`) | `SchoolHallway` (`x ∈ [-4.5, 4.5]`) | `[-8.11, 2.75, -7.95]` | **`-3.61u`** past left bound (**2.71u behind wall**) |
| `src/scenes/SecretWifiPrankShort.tsx` | `338` (`case 11` start) | `SchoolHallway` (`x ∈ [-4.5, 4.5]`) | `[-6.66, 2.70, -17.03]` | **`-2.16u`** past left bound (**1.26u behind wall**) |
| `src/scenes/MidnightBunsShort.tsx` | `348` (`case 9` start) | `BakeryInterior` (`z ∈ [-7.9, 16.5]`) | `[2.46, 2.70, 19.23]` | **`+2.73u`** past open front edge |
| `src/scenes/MidnightBunsShort.tsx` | `349` (`case 9` end) | `BakeryInterior` (`z ∈ [-7.9, 16.5]`) | `[0.61, 2.70, 17.62]` | **`+1.12u`** past open front edge |
| `src/scenes/CheapestHouseShort.tsx` | `290` (`case 10`) | `MansionKitchen` (`x ∈ [9.8, 24.1], z ∈ [-6.1, 5.6]`) | `[21.62, 2.75, 8.83]` | **`+3.23u`** past front bound |
| `src/scenes/CheapestHouseShort.tsx` | `345` (`case 14`) | `MansionKitchen` (`x ∈ [9.8, 24.1], z ∈ [-6.1, 5.6]`) | `[-3.53, 2.70, 8.26]` | **`-13.33u` X** (back through wall into Foyer!) & **`+2.66u` Z** |

### 4.2 Unclamped interior scenes (latent regression risk)
Zero `clampCameraShot` / `ROOM_CAMERA_BOUNDS` imports in:
- `AuraLawShort.tsx` (`SecretAuraFarm`, `IndoorLoungeCorner`)
- `CheapestHouseShort.tsx` (`MansionInterior` / `MansionKitchen` — confirmed OOB above)
- `MidnightBunsShort.tsx` (`DanielBedroom`, `BakeryInterior` — confirmed OOB above)
- `OneDollarLawShort.tsx` (`MayorsVault`)
- `PartyLawShort.tsx` (`SecretSleepBunker`)
- `SamePictureShort.tsx` (`SchoolHallway`, `SchoolClassroom` — currently barely inside bounds: `z=11.91` at `L298`)
- `SecretWifiPrankShort.tsx` (`SchoolHallway`, `SchoolClassroom` — confirmed OOB above)
- `StoryPropsShowcase.tsx` (`CafeteriaInterior`)
- `ThreeThirtyThreeShort.tsx` (`DanielBedroom`)
- `VisualQualityTest.tsx` (`DanielBedroom`)

### 4.3 Dynamic router bounds gaps
- **`MansionInterior` multi-room gap**: `ROOM_CAMERA_BOUNDS` defines `MansionInterior`, `MansionWestHallway`, and `MansionKitchen`, but `DynamicStoryShort.tsx:450` and `SerializedSagaShort.tsx:282` map `MansionInterior` solely to the foyer bounds — clamping any beat that stages actors in the West Hallway (`x < -9.5`) or Kitchen (`x > 9.8`) back through the archway walls. (Note: `MidnightBedroomTrapShort.tsx` already handles `MansionWestHallway` properly.)
- **`interpolateShot` bounds forwarding**: `DynamicStoryShort.tsx:534` and `SerializedSagaShort.tsx:380` interpolate endpoints unclamped and only clamp the final `cam` post-hoc (`DSS:548`, `SSS:382`) — passing `{bounds: {...ROOM_CAMERA_BOUNDS[boundsKey], margin: 0.45}}` directly into `interpolateShot` prevents curved mid-path drift near corners (and keeps `margin: 0.45` from over-shrinking narrow rooms like `SubwayTrainCar` where `x ∈ [-3.6, 3.6]` becomes `[-3.15, 3.15]`; consider `margin: 0.25` for `SubwayTrainCar`/`SchoolHallway`).
- **LookAt clamping absent**: `clampCameraShot` clamps `pos`, not `lookAt`, so wall-facing shots can still stare outside wall bounds if a storyboard supplies bad `lookAt` coordinates.

---

## 5. Prioritized Fix Roadmap

### P0 — Critical (Prevents Wall Occlusion & Runtime Crashes/Broken Shots)
1. **Clamp all 3 confirmed OOB Shorts**:
   - `src/scenes/SecretWifiPrankShort.tsx:201,213,321,338` — pass `{bounds: ROOM_CAMERA_BOUNDS.SchoolHallway}` to every `composeCharacterShot` call and lower `distanceScale` to `0.45–0.65` (or use `overShoulder`/`medium` clamped angles).
   - `src/scenes/MidnightBunsShort.tsx:318,348-349,373,403` — pass `ROOM_CAMERA_BOUNDS.BakeryInterior` (and `DanielBedroom` on bedroom beats) into every `compose*Shot` call.
   - `src/scenes/CheapestHouseShort.tsx:171,190,290,345` — pass `ROOM_CAMERA_BOUNDS.MansionKitchen` (`L290,345`) and `MansionInterior` (`L171,190`).
2. **Add `clampCameraShot` + `ROOM_CAMERA_BOUNDS` to the remaining 7 unclamped interior scenes**: `SamePictureShort.tsx`, `ThreeThirtyThreeShort.tsx`, `AuraLawShort.tsx`, `OneDollarLawShort.tsx`, `PartyLawShort.tsx`, `VisualQualityTest.tsx`, `StoryPropsShowcase.tsx`.
3. **Pass `bounds` into `interpolateShot` and support `MansionInterior` sub-rooms** in `src/scenes/DynamicStoryShort.tsx:450,534,548` and `src/scenes/SerializedSagaShort.tsx:282,380,382` (select `MansionWestHallway` / `MansionKitchen` dynamically based on centroid `x` of beat actors; drop `margin` to `0.2`–`0.25` for `SubwayTrainCar` and `SchoolHallway`).

### P1 — High (Story Quality, Production Rules & Dynamic Routing Parity)
4. **Fix `DynamicStoryShort.tsx` runtime correctness & rule parity**:
   - `L552`: Stop slicing `bgSlots` to 2 in `IS_FAST_RENDER` — keep minimum **3** BG peers to satisfy the 3–6 rule.
   - `L553-556`: Let `beat.mood` / `variant.mood` win over `timeOfDay` when `beat.location` encodes an explicit mood suffix (or fix storyboard generator to emit `timeOfDay: "auto"`).
   - `L562`: Merge `STORYBOARD.sceneProps` + `(beat.props ?? beat.sceneProps ?? [])` instead of shadowing story-level props.
   - `L735,807`: Replace hardcoded `bevelSegments` ternaries with `FAST_ROUNDED_SEGMENTS` from `src/config/renderMode.ts`.
   - `L519-550`: Add active-speaker sanity fallback: if `TIMINGS[safeBeatIdx].speaker` maps to an actor and `cam.lookAt` is `> 2.5u` from both the speaker and any prop referenced in `beat.focusProp`, re-aim/log a dev warning; also expose `beat.shotType` routing through `SHOT_PRESETS` / `compose*Shot` dynamic helpers.
   - `L587-606` & `L284-436`: Replace the 20-branch JSX switch + dead 7-location `BG_SLOTS_BY_LOCATION` entries with a single `LOCATION_REGISTRY` driven by `src/locations/index.ts`, removing hardcoded `clockTime="12:04"` (`L591`) and `showNoteOnTable` (`L592`).
5. **Bring `SerializedSagaShort.tsx` to parity with `DynamicStoryShort.tsx`**:
   - `L71`: Replace hardcoded 15-pose `VALID_POSES` with `POSE_IDS` from `src/animation/poses.ts`.
   - `L58`: Share `LOCATION_REGISTRY` instead of the 10-location subset; add `<CinematicPostProcessing enabled={!fastMode} />`, `expressions`, `bevelStyle`, `heroUniform`, `eyeColorPower`, `heroAccessory`, and `ModularSceneProps`.
6. **Fix `src/data/dynamic-storyboard.json` & `dynamic-cues.json` defects** (and enforce checks in generator):
   - Resolve `Pierre` pronoun flip (`beat_1`, `beat_3` `"she/her"` vs `beat_12` `"he"`).
   - Spread `mc`/`rival`/`ally` to `>= 3.4` units on all 17 beats (currently `3.16`), and relocate `camera` prop off `[3.2, 0, -6.8]` (currently `1.0u` from `bg[1]`).
   - Switch MC `Elena` to a `Hero_*` preset with `bevelStyle: "crisp"` (or stop overriding `Tech_Founder_Elena`'s outfit).
   - Diversify `beat.camera` using `establishingWide` on beat 1, literal noun cutaways on `trophy`/`camera`/`megaphone` beats, and `overShoulder`/`lowAngleHero`/`reactionPunch` presets; merge/pad sub-1.8s beats (`beat_8,9,14,16,17`).
   - Align `timeOfDay` / `beat.mood` with `CafeteriaInterior_RainyStorm` (or pick `CafeteriaInterior_Day`).
7. **Remove hard rule violations in legacy scenes**:
   - `src/scenes/SmileLawShort.tsx:212,223,235,252,264,280,292,336,381,399,427,453,464,476` — remove all 14 `<SmileStatusBadge>` popups and `✓` characters (`L295,399`); move `kokoro-cues.json` to `src/data/`.
   - Replace all active `Casual_GreyHoodie` usages across the 10 scene files listed in §3.3 (e.g. swap to `Casual_Bacon_Jacket` or `Street_Hoodie_Green`).

### P2 — Medium (Catalog Hygiene, Visual Polish & GPU Hygiene)
8. **Regenerate `public/assets/catalog-index.json` and sync `src/assets/catalog.ts`**:
   - Register `Hair_Black_Girl`, `Hair_Brown_Girl` in `HAIRSTYLES` (`catalog.ts:26`).
   - Register `Smooth_Block_Model_{01,07,09,16}` in `HATS` (`catalog.ts:37`) — or remove them from `public/assets/accessories/hats/` if intentionally excluded.
   - Update `catalog-index.json` to reflect all **24** `POSE_IDS`, **115** face PNGs, and all exported `src/locations/` entries; fix the `120` → `125` comment at `catalog.ts:205`.
   - Wire unused `CHARACTER_PRESETS` (117/125 unused) into background-peer or generator rotation pools so casts diversify visually.
   - Remove duplicate unused `src/data/shattered-halo-p1-{storyboard,cues}.json` (or make `active-saga` a script-generated copy with a README note).
9. **Polish `src/scene/RobloxTown.tsx` & showcase scenes**:
   - Bump `radius < 0.08` meshes (`37` instances) where geometry thickness allows (`>= 0.16` wide) and replace `segments={3}` (`L371,375`) with `FAST_PROP_SEGMENTS`.
   - Default `hideSigns = true` (or parameterize hospital/police/school/bakery sign labels) so non-Smile-Law Shorts never risk Smile Police branding leaking in.
   - Add `useEffect(() => () => geo.dispose(), [geo])` in `RoundedMesh` (`L166`) and dispose `CanvasTexture` instances (`L11,75,124`) on unmount.
   - Replace sharp `<boxGeometry>` floors/props in `ExampleQualityShowcase.tsx`, `AuraLawShort.tsx`, `BasementDemonShort.tsx`, `Floor151Short.tsx`, `OneDollarLawShort.tsx`, `PartyLawShort.tsx`, `RobloxShowcase.tsx`, and `ShowcaseStills.tsx`, and widen `ExampleQualityShowcase.tsx` Beat 0 (`2.67` → `>= 3.2`) and Beat 1 (`2.98` → `>= 3.2`).
