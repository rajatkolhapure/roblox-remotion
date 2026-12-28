# Camera, Post-Processing, VFX, Monsters, Props & HUD Audit

> **Scope**: Deep static audit of:
> - [`src/camera/shotSystem.ts`](file:///d:/roblox-remotion/src/camera/shotSystem.ts)
> - [`src/components/CinematicPostProcessing.tsx`](file:///d:/roblox-remotion/src/components/CinematicPostProcessing.tsx)
> - [`src/components/StoryVFX.tsx`](file:///d:/roblox-remotion/src/components/StoryVFX.tsx)
> - [`src/components/CalamityMonsters.tsx`](file:///d:/roblox-remotion/src/components/CalamityMonsters.tsx)
> - [`src/components/HeroStoryObjects.tsx`](file:///d:/roblox-remotion/src/components/HeroStoryObjects.tsx)
> - [`src/components/ModularSceneProps.tsx`](file:///d:/roblox-remotion/src/components/ModularSceneProps.tsx)
> - [`src/components/ShortsHUD.tsx`](file:///d:/roblox-remotion/src/components/ShortsHUD.tsx)
> - Cross-checked delegate & callers: [`src/components/StoryProps.tsx`](file:///d:/roblox-remotion/src/components/StoryProps.tsx), [`src/scenes/DynamicStoryShort.tsx`](file:///d:/roblox-remotion/src/scenes/DynamicStoryShort.tsx), [`src/components/RobloxSeedCharacter.tsx`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx), [`src/components/RobloxSkybox.tsx`](file:///d:/roblox-remotion/src/components/RobloxSkybox.tsx), and Three.js `0.170.0` pass internals under `node_modules/three/examples/jsm/`.
>
> **No files under `src/` were modified.**

---

## Executive Summary & Prioritized Issue Matrix

The audited subsystems are **100% clean of `Math.random`, `Date.now`, `performance.now`, `useFrame`, and `requestAnimationFrame`**. However, there are **4 P0 critical rendering/visual/leak bugs** that materially darken every post-processed frame, multiply per-frame render cost by **2×–10×+**, and leak GPU memory across mounts.

| Priority | ID | File(s) | Issue | Impact |
| --- | --- | --- | --- | --- |
| **P0** | PP-1 | `CinematicPostProcessing.tsx:212–214` | `SSAOPass` `copyMaterial.uniforms.opacity = 0.65` with `DstColorFactor`/`ZeroFactor` + `CopyShader` multiplies **every pixel's RGB by `0.65`**, globally darkening bright skies and sunlit highlights by 35%. | Every post-processed frame is ~35% darker than intended. |
| **P0** | PP-2 | `CinematicPostProcessing.tsx:259–267` | `composer.dispose()` in Three.js `0.170.0` does **not** dispose `this.passes`; `SSAOPass`, `UnrealBloomPass`, `BokehPass`, `ShaderPass`, and `OutputPass` render targets, shaders, depth textures, and `noiseTexture` leak on unmount. | Tens of MB leaked VRAM per composition remount. |
| **P0** | PP-3 | `CinematicPostProcessing.tsx:256–273` + `DynamicStoryShort.tsx:599,837` + 7 locations | **Double `EffectComposer` mount** when `DynamicStoryShort` renders `ShadowForest` (plus 7 locations embed `<CinematicPostProcessing />`, 5 without `focusTarget`). Also double radial vignette (`DynamicStoryShort.tsx:842`). | 2× VRAM + 2× post-processing time; focus locked to `12.0` on 5 locations; corner crushing. |
| **P0** | CAM-1 / PP-4 | `shotSystem.ts:896` + `CinematicPostProcessing.tsx:136–251` + `RobloxSeedCharacter.tsx:2391` + `RobloxSkybox.tsx:111` | `scene.userData.__renderPostProcessing()` is invoked from `CinematicCamera`, `RobloxSkybox`, `CustomCharacterRig`, **every** `RobloxSeedCharacter` (`6–10×`), and `CinematicPostProcessing` in a single frame commit. | **6×–12× redundant full `EffectComposer` renders per frame**, early passes capture stale `N-1` character poses. |
| **P1** | PP-5 | `CinematicPostProcessing.tsx:149–153,204–205` | Calls `setPixelRatio(dpr)` AND `setSize(w, h)` unconditionally on every render call (`setPixelRatio` internally calls `setSize`, so **2× full RT resizes per render call**). Constructor also risks `dpr * dpr` initial allocation. | Heavy GPU/SwiftShader thrash every frame. |
| **P1** | PP-6 | `CinematicPostProcessing.tsx:222–228` | `BokehPass` uses Euclidean distance (`Math.hypot`) instead of camera-forward view-Z depth (`focus + viewZ`), uses `samples: 4` on both ping-pong RTs, and runs 41-tap full-res gather blur + full extra depth scene pass. | Off-center subjects slightly defocused; massive CPU/SwiftShader cost; sky halo bleed. |
| **P1** | VFX-1 | `StoryVFX.tsx:549,841` + `CalamityMonsters.tsx:356` | `useEffect` (not `useLayoutEffect`) updates `InstancedMesh` matrices for rain, floating embers, and `CinderWorm` embers — **1-frame stale matrices** when `CinematicPostProcessing` renders during `useLayoutEffect`. Also missing `frustumCulled={false}` causes sudden volume pop-out. | Stale particles + sudden disappearance near frame edges. |
| **P1** | MEM-1 | `ModularSceneProps.tsx:113–148` | `SingleModularProp` allocates **all 28 `RoundedBoxGeometry` instances** on every prop mount regardless of `spec.type`, with **zero `.dispose()` calls**. | 27 wasted geometries per prop + GPU/RAM leak on beat switches. |
| **P1** | MEM-2 | `HeroStoryObjects.tsx` & `StoryProps.tsx` | **Zero `.dispose()` calls** across both files; `HeroStoryObjects.tsx` regenerates uncached 512×512–1024×576 canvas textures (including 1,600-stroke straw texture) on every mount and lacks SSR `typeof document` guards. | Memory leaks + slow mounts + SSR crash risk. |
| **P1** | PERF-1 | `CalamityMonsters.tsx:317–346,389–640,740–1080` + `StoryVFX.tsx:370–411` | `CinderWorm` rebuilds `TubeGeometry` + recomputes normals **every frame**; `LightningBoltVFX` rebuilds 3–5 `TubeGeometry` meshes every 2 frames; both monsters instantiate dozens of duplicate inline `<meshStandardMaterial>` objects. | High frame-to-frame GC churn, shader/draw-call overhead. |
| **P1** | CAM-2 | `shotSystem.ts:403–406,428–509,571–579` | `interpolateShot` double-eases `smootherstep` with exponential settle (breaks C2 symmetry & front-loads takeoff); `dampCameraShot` ignores `fps`/`dt`; `clampCameraShot` lacks `Number.isFinite` NaN guards, `pos === lookAt` guard, and snaps `pos` straight onto wall/face via `axisClamped` fallback. | Jerky/front-loaded glides, accidental ECU wall clipping, NaN poisoning. |
| **P1** | CAM-3 | `shotSystem.ts:41–278` | Missing `ROOM_CAMERA_BOUNDS` entries for unregistered/new locations (`CursedAuctionHall.tsx:140` falsely claims it is registered; `SchoolGymnasium`, `NeonArcade`, `GrandLibrary`, and new in-progress interior locations missing). | Unclamped interiors risk wall-occluded cameras. |
| **P2** | BOX-1 | `CalamityMonsters.tsx`, `HeroStoryObjects.tsx`, `ModularSceneProps.tsx`, `StoryProps.tsx` | **19 sharp `<boxGeometry>` / `THREE.BoxGeometry` occurrences** (2 + 10 + 5 + 2) violating repo `RoundedBoxGeometry` standard, plus `segments < 4` in several props. | Sharp boxy silhouettes under close framing/rim lighting. |
| **P2** | DET-1 | `StoryVFX.tsx:364`, `HeroStoryObjects.tsx:456,736,786`, `ModularSceneProps.tsx:106`, `StoryProps.tsx:519,616` | Raw `frame`-based animation speeds (no `/ fps` normalization) — double-speed at 60fps. | Frame-rate-coupled animation pacing. |
| **P2** | HUD-1 | `ShortsHUD.tsx:20,49,64,86,110` | Inclusive `<= endFrame` overlap precedence bug on touching cues; unbundled font stack (`Inter`/`Segoe UI`/`Arial Black`) risks Linux CI metric shifts; 2-line wrap at `top: '75%'` can dip into bottom UI chrome. | 1-frame stuck caption on boundary; CI typography mismatch. |
| **P3** | VFX-2 | `StoryVFX.tsx:16,49,88` + `CalamityMonsters.tsx:17,46,124` | Unbounded module-level texture `Map` caches (1024×1024 sigils = ~4 MB+ each) + duplicated `hash01` and `getGlowTexture` implementations. | Slow unbounded growth over long batch renders. |

---

## 1. Camera Interpolation, Interior Bounds & Wall-Clipping (`src/camera/shotSystem.ts`)

### 1.1 `interpolateShot` Double-Easing & `dampCameraShot` FPS Coupling
- **Lines 571–579**: When `!opts.previousShot && damping > 0`, the function applies `(1 - Math.exp(-k * t)) / (1 - Math.exp(-k))` *after* `smootherstep(p)`.
  - At `damping = 0.35` (`k = 1.75`), `t = 0.5` maps to `0.706` instead of `0.5`, breaking the symmetric C2 quintic ease (`velocity = 0, accel = 0` at both endpoints).
  - Worse, the initial slope is amplified by `k / (1 - e^-k)` (up to `~4.94×` at `damping = 0.98`), causing **snappy takeoff** followed by heavy dragging arrival — the opposite of gentle inertia.
- **Lines 517–540**: `dampCameraShot` uses `follow = 1 - d` with **no `dt` or `fps` parameter**. A 60fps render damps twice as fast per second as a 30fps render.
- **Lines 403–406**: `lerpNum(a, b, t)` clamps `t`, not `a`/`b`; `NaN` in `a` or `b` propagates unchecked.

### 1.2 `clampCameraShot` Wall-Clipping, Angle-Flip & NaN Edge Cases
- **Lines 428–509**:
  1. **NaN/Infinity propagation**: `posInside` evaluates `false` when `shot.pos[i]` is `NaN`; then `clampRange(NaN, min, max)` returns `NaN` (`Math.max`/`Math.min` propagate `NaN`). That poisons `CinematicCamera` and `BokehPass`.
  2. **Accidental ECU / 90° angle-flip fallback (`lines 468–499`)**: When `lookAtInside` is true and a character stands close to a wall (e.g., `charPos = [0, 0, -9.5]` in `SchoolClassroom` where `minZ = -10.1`), `rayDist < minAcceptableDist` (`min(2.0, origDist * 0.45)`) triggers fallback to `axisClamped`. That pins the camera onto `[x, y, -10.1]` — potentially **0.6 units from the character's head** (clipping into hair/face) and swinging the camera angle dramatically off the intended shot axis.
  3. **Zero-distance degeneracy**: Never guards `pos == lookAt`, which yields undefined `camera.lookAt` orientation and `focus = 0` (clamped to `0.5` in `BokehPass`).
  4. **No near-plane / frustum-corner clearance**: Clamping a camera point `0.45–0.9` units from a wall with `fov = 48°–52°` and oblique yaw lets the near-plane corners and wide horizontal FOV reveal wall trim interiors, moldings, or wall-mounted props directly in front of the lens.
  5. **Convex-AABB-only limitation**: `interpolateShot` clamps `from`, `to`, and output, which stays inside a *single* convex room AABB. Cross-room transitions (e.g., `MansionInterior` ↔ `MansionWestHallway` ↔ `MansionKitchen`) slice straight through dividing walls, and pillars/bleachers/furniture inside AABBs (`CrystalAbyss`, `CourtroomInterior`, `SchoolClassroom`) are unchecked.
- **Lines 648–685 (`composeGroupShot`)**: Empty `positions = []` silently uses centroid `[0, 0, 0]` (`n = Math.max(1, positions.length)`). `maxSpread * 1.4` pushes distance far past narrow-room half-widths (`SubwayTrainCar` `±3.6`, `SchoolHallway` `±4.5`).
- **Lines 608–882**: `bounds` is optional across every `compose*Shot` helper; `fov` is never clamped to safe limits (e.g. `[18, 90]`). `composeTrackingShot` (`line 695`) breaks API parity by taking positional args instead of `options`.

### 1.3 `ROOM_CAMERA_BOUNDS` Coverage & Margin Double-Inset
`RoomCameraId` (`lines 41–62`) registers **21** bounded rooms:
`DanielBedroom`, `SchoolClassroom`, `SchoolHallway`, `CafeteriaInterior`, `BakeryInterior`, `MansionInterior`, `MansionWestHallway`, `MansionKitchen`, `MayorsVault`, `SecretAuraFarm`, `SecretSleepBunker`, `IndoorLoungeCorner`, `SchoolBasement`, `VIPLounge`, `CrystalAbyss`, `SCPContainmentLab`, `InvertedAbyssBasement`, `SubwayTrainCar`, `PrincipalsOffice`, `CourtroomInterior`, `RetroDiner`.

Unregistered location files observed in `src/locations/` (directory scan):
| Location File | Status | Action Needed |
| --- | --- | --- |
| `src/locations/CursedAuctionHall.tsx` | **Stale comment at line 140** claims `"Verified bounds in ROOM_CAMERA_BOUNDS.CursedAuctionHall"` — **missing from `shotSystem.ts`!** | Measure wall/pillar geometry & register immediately. |
| `src/locations/SchoolGymnasium.tsx` | Exports local `SCHOOL_GYMNASIUM_CAMERA_BOUNDS` (line 27) — **not registered** in `ROOM_CAMERA_BOUNDS`. | Re-use / register in `RoomCameraId` + `ROOM_CAMERA_BOUNDS`. |
| `src/locations/NeonArcade.tsx` | Comment block only (line 8) — **not registered**. | Register after verifier passes. |
| `src/locations/GrandLibrary.tsx` | Comment block only (line 7) — **not registered**. | Register after verifier passes. |
| `src/locations/PenthouseRooftop.tsx` | Comment block at line 142 (rooftop terrace — optional perimeter clamp). | Register if terrace cameras need railing protection. |
| `HospitalWard.tsx`, `PoliceStation.tsx`, `ShoppingMall.tsx` | Newly created interior files in `src/locations/` (verify against `src/locations/index.ts`). | Register once finalized & verified. |

**Double-margin note**: `DynamicStoryShort.tsx:548`, `Floor151Short.tsx:221`, and `SerializedSagaShort.tsx:382` pass `{...ROOM_CAMERA_BOUNDS[key], margin: 0.45}` even though `ROOM_CAMERA_BOUNDS` is already inset `0.5–0.9` units (`line 66`). In `SubwayTrainCar` (`width = 7.2`) and `MansionWestHallway` (`depth = 5.4`), effective room shrinks to `6.3` and `4.5` units — helpful against benches, but exacerbates `SHOT_PRESETS.medium.distance = 11.6` side-angle wall clamping.

### 1.4 `SHOT_PRESETS` Vertical Frame-Height Verification (`height = 2.96`)
Formula: `frameHeight = 2 * distance * tan(fov / 2)`, `charRatio = 2.96 / frameHeight`:

| Preset | Distance | FOV | Visible Height | Char Height % | AGENTS.md Target |
| --- | --- | --- | --- | --- | --- |
| `veryWideEstablishing` | 38.0 | 48° | 33.84 u | **8.7%** | 8–15% ✅ |
| `establishingWide` | 26.0 | 46° | 22.07 u | **13.4%** | 12–22% ✅ |
| `fullBody` | 17.5 | 44° | 14.14 u | **20.9%** | 20–35% ✅ |
| `medium` | 11.6 | 42° | 8.91 u | **33.2%** | 35–50% (slightly wide) |
| `mediumCloseUp` | 9.8 | 40° | 7.13 u | **41.5%** | — |
| `closeUp` | 8.6 | 38° | 5.92 u | **50.0%** | ≤60% ✅ |
| `reactionPunch` | 6.8 | 36° | 4.42 u | **67.0%** | Punch-in (intentionally >60%) |

### 1.5 `CinematicCamera` Duplicate Render Trigger (`lines 887–904`)
Because `CinematicCamera` is mounted before `RobloxSkybox` and characters, its `useLayoutEffect` fires **first** on every frame update and invokes `scene.userData.__renderPostProcessing()` — running the **entire post-processing pipeline while characters are still at frame `N-1` pose**, before `RobloxSkybox`, `CustomCharacterRig`, every `RobloxSeedCharacter`, and finally `CinematicPostProcessing` each call it again! (See §2.4.)

---

## 2. Post-Processing DoF / SSAO / Bloom Cost & `focusTarget` Bugs (`src/components/CinematicPostProcessing.tsx`)

### 2.1 [P0] `SSAOPass` `opacity = 0.65` Darkens the Entire Scene by 35%
Verified in `node_modules/three/examples/jsm/postprocessing/SSAOPass.js:135–149` and `shaders/CopyShader.js`:
- `SSAOPass.copyMaterial` renders with `blendSrc: DstColorFactor, blendDst: ZeroFactor, blendEquation: AddEquation` (pure multiply).
- `CopyShader` outputs `gl_FragColor = opacity * texel;`.
- `CinematicPostProcessing.tsx:212–214` sets `copyUniforms.opacity.value = Math.max(0, Math.min(1, cur.ssaoIntensity))` (default **`0.65`**).
- Result on **every pixel** (including open sky, bright highlights, and unoccluded faces where `ao = 1.0`):
  $$\text{outRGB} = \text{sceneRGB} \times (0.65 \times \text{ao})$$
  instead of:
  $$\text{outRGB} = \text{sceneRGB} \times \operatorname{mix}(1.0, \text{ao}, 0.65)$$
- **Every post-processed video loses 35% global brightness**, forcing lights/exposure to compensate artificially.

### 2.2 [P0] Complete Pass GPU Memory Leak on Unmount (`lines 259–267`)
`EffectComposer.dispose()` in Three.js `0.170.0` (`EffectComposer.js:220–227`) **only disposes `renderTarget1`, `renderTarget2`, and `copyPass`**. It does **not** loop over `this.passes`. On every unmount, **all** of the following leak:
- **`SSAOPass`**: `normalRenderTarget` (+ its `DepthStencilFormat` `DepthTexture`), `ssaoRenderTarget`, `blurRenderTarget`, **`noiseTexture`** (note: even `SSAOPass.dispose()` forgets `this.noiseTexture`!), 4 materials, `fsQuad`.
- **`UnrealBloomPass`**: `renderTargetBright`, 5 `renderTargetsHorizontal`, 5 `renderTargetsVertical`, 5 `separableBlurMaterials`, `compositeMaterial`, `blendMaterial`, `basic`, `materialHighPassFilter`, `fsQuad`.
- **`BokehPass`**: `renderTargetDepth`, `materialDepth`, `materialBokeh`, `fsQuad`.
- **`ShaderPass` (vignette)** & **`OutputPass`**: shader materials + `fsQuad`.

### 2.3 [P0] Double `EffectComposer` Mounts & Duplicate Vignettes
Seven locations embed `<CinematicPostProcessing />` internally:
- `src/locations/CelestialSanctuary.tsx:557` (passes `focusTarget`)
- `src/locations/CrystalAbyss.tsx:452` (passes `focusTarget`)
- `src/locations/CyberNeonArena.tsx:276` (**no `focusTarget` → hardcoded `12.0`**)
- `src/locations/InvertedAbyssBasement.tsx:160` (**no `focusTarget` → hardcoded `12.0`**)
- `src/locations/SCPContainmentLab.tsx:288` (**no `focusTarget` → hardcoded `12.0`**)
- `src/locations/ShadowForest.tsx:257` (**no `focusTarget` → hardcoded `12.0`**)
- `src/locations/SinTowerStreet.tsx:219` (**no `focusTarget` → hardcoded `12.0`**)

Confirmed collision: [`DynamicStoryShort.tsx`](file:///d:/roblox-remotion/src/scenes/DynamicStoryShort.tsx) mounts `<ShadowForest />` at **line 599** AND its own `<CinematicPostProcessing focusTarget={cam.lookAt} />` at **line 837**. Both composers allocate full HalfFloat MSAA targets, fight over `scene.userData.__renderPostProcessing`, and both execute in `useLayoutEffect`. Additionally, `DynamicStoryShort.tsx:842` draws a CSS radial vignette (`rgba(0,0,0,0.28)`) *on top of* `MultiplicativeVignetteShader`, double-darkening corners.

### 2.4 [P0] N+1 Full Post-Processing Renders Per Frame
Every call site checking `scene.userData.__renderPostProcessing` triggers a synchronous `composer.render()` inside its own `useLayoutEffect`:
1. `src/camera/shotSystem.ts:896` (`CinematicCamera`)
2. `src/components/RobloxSkybox.tsx:111`
3. `src/components/CustomCharacterRig.tsx:415`
4. `src/components/RobloxSeedCharacter.tsx:2391` (**once per character × 6–10 characters!**)
5. `src/components/CinematicPostProcessing.tsx:276`

On a single frame with 1 MC + 1 rival + 5 background extras + skybox + camera, `composer.render()` can execute **9 times** (and **18 times** with `ShadowForest` double-composer!), wasting massive CPU/GPU time in Remotion stills, local renders, and SwiftShader CI.

### 2.5 [P1] Redundant Double `setSize()` Every Render Call & Constructor `dpr²` Bug (`lines 149–153, 204–205`)
- `EffectComposer.setPixelRatio(dpr)` (`EffectComposer.js:212–217`) **internally calls `this.setSize(this._width, this._height)`**. Calling both `setPixelRatio(dpr)` and `setSize(w, h)` on lines 204–205 resizes `renderTarget1`, `renderTarget2`, 3 SSAO RTs, 11 Bloom mip RTs, and the Bokeh depth RT **twice per render call** (up to **18+ full pipeline resizes per frame**!).
- **Constructor `dpr²` bug**: Lines 149–153 pass a `WebGLRenderTarget` sized to `w * dpr × h * dpr`. `EffectComposer` stores `this._width = renderTarget.width`, and `addPass` multiplies by `this._pixelRatio` again — allocating `w * dpr² × h * dpr²` on HiDPI displays until the first `setSize(w, h)`.
- **Important coupling**: `SSAOPass.setSize()` (`SSAOPass.js:317–318`) copies `camera.projectionMatrix` and `camera.projectionMatrixInverse` into `ssaoMaterial.uniforms`. Once you stop calling `setSize` every frame, you **must explicitly sync those two matrices (plus `cameraNear`/`cameraFar`)** on every render so FOV changes between shots stay aligned with SSAO!

### 2.6 [P1] `BokehPass` `focusTarget` Math Bug, Cost Breakdown & MSAA Ping-Pong Overhead
- **Euclidean vs View-Z focus bug (`lines 222–228`)**: `BokehShader.js:76–78` computes `factor = focus + viewZ` (where `viewZ <= 0` is depth along the **camera forward axis**). `CinematicPostProcessing` computes Euclidean distance `Math.hypot(cam.pos - focusTarget)`. For wide FOV (`48°–52°`) or off-center subjects, Euclidean distance overestimates `-viewZ`, slightly defocusing the subject. Fix: `(focusTarget - cam.pos) · camForward`.
- **MSAA ping-pong clone (`lines 149–153`, `EffectComposer.js:35`)**: `renderTarget2 = renderTarget.clone()` duplicates `samples: 4` onto the second HalfFloat buffer. Every full-screen shader pass incurs MSAA overhead/resolve on SwiftShader/WebGL2 where post-process MSAA gives zero benefit.
- **Full-pass cost at `1080×1920`, `HalfFloatType` (~8 bytes/px base)**:

| Pass | Scene Renders | Offscreen RTs | Per-Pixel Work | Est. RT VRAM (`dpr=1`) |
| --- | --- | --- | --- | --- |
| `EffectComposer` RT1/RT2 (`samples: 4`) | — | 2 × `1080×1920` RGBA16F 4× MSAA | Resolve on swap | ~132 MB |
| `RenderPass` | **1× full PBR** | writes RT1 | Full shading + shadows | — |
| `SSAOPass` (`kernelSize=32`) | **1× normal/depth override** | 3 × `1080×1920` (normals+D24S8, ssao, blur) | 32-tap hemisphere + blur + multiply | ~58 MB |
| `UnrealBloomPass` (5 mips) | 0 | 11 mip RTs (half-res down) | High-pass + 10 separable blurs + blend | ~16 MB |
| `BokehPass` (`RGBADepthPacking`) | **1× depth override** | 1 × `1080×1920` RGBA16F | **41-tap** full-res gather blur | ~16 MB |
| `Vignette` + `OutputPass` | 0 | 0 (screen) | ACES Filmic + sRGB | — |
| **Total per `composer.render()`** | **3× full scene renders** | **17 RTs** | **73+ texture taps/px + MSAA** | **~222 MB** |

*(Note: `BokehShader.js` confirmed **41** `texture2D` taps per pixel at lines 88–137; `BokehPass` runs after Bloom with unweighted CoC gather, which can bleed dark silhouettes/sky halos onto sharp foreground edges.)*

- **Minor (`lines 256–257, 259–267`)**: Mutating `scene.userData` directly during React render body is impure under StrictMode/React 19; toggling `enabled` from `true → false → true` retains the stale `rigRef` composer instead of disposing on disable.

---

## 3. Determinism & Frame-Rate Coupling Audit

**Result for prohibited non-deterministic APIs**: **PASS (0 violations)** across all 7 audited files + `StoryProps.tsx`:
- `Math.random`: **0**
- `Date.now` / `performance.now`: **0**
- `useFrame` / `requestAnimationFrame`: **0**

**Subtle frame-rate / ordering determinism hazards found**:
1. **`StoryVFX.tsx:364,415–416` (`LightningBoltVFX`)**: Uses raw `frame` (`Math.floor(frame / 2)`, `frame % 8`) instead of `t = frame / fps`. Flicker/shockwave runs 2× faster if rendered at 60fps.
2. **`HeroStoryObjects.tsx:456,488,496` (`GlowingNeedle`), `736–737` (`HeroHaystack`), `786,882–883` (`LavaCrackGround`)**: Uses raw `frame` without `/ fps`.
3. **`ModularSceneProps.tsx:106–107` (`SingleModularProp`)**: `hover = Math.sin(frame * 0.06 + idx)` and `spin = frame * 0.025 + idx` ignore `fps`.
4. **`StoryProps.tsx:519` (`MagicStaffProp`) & `616–617` (`DiamondProp`)**: Uses raw `frame` without `/ fps`.
5. **1-frame stale `InstancedMesh` commit ordering (`StoryVFX.tsx:549,841`, `CalamityMonsters.tsx:356`)**: Updating `mesh.setMatrixAt` + `needsUpdate = true` inside **`useEffect`** instead of **`useLayoutEffect`** happens *after* `CinematicPostProcessing`'s `useLayoutEffect` synchronously draws the frame. (`HeroHaystack` at `HeroStoryObjects.tsx:645` correctly uses `useLayoutEffect`.)
6. **`ShortsHUD.tsx:86`**: `frame >= c.startFrame && frame <= c.endFrame` is inclusive on both ends; adjacent cues where `prev.endFrame === next.startFrame` hold `prev` for an extra frame.

---

## 4. Sharp `<boxGeometry>` & Low-Segment `RoundedBoxGeometry` Audit

**19 sharp box geometry occurrences** found across the audited prop/monster files (`StoryVFX.tsx`, `CinematicPostProcessing.tsx`, `ShortsHUD.tsx`, and `shotSystem.ts` have **0**):

| File | Line | Component / Part | Current Geometry | Recommended Fix |
| --- | --- | --- | --- | --- |
| `CalamityMonsters.tsx` | 609 | `CinderWorm` mandible inner ridge | `<boxGeometry args={[0.08, 0.12, 1.1]} />` | Memoized `makeRoundedBox(0.08, 0.12, 1.1, 0.028, 3)` |
| `CalamityMonsters.tsx` | 975 | `CalamityTitan` gauntlet energy strip | `<boxGeometry args={[0.1, 1.45, 0.24]} />` | Memoized `makeRoundedBox(0.1, 1.45, 0.24, 0.035, 3)` |
| `HeroStoryObjects.tsx` | 581 | `HeroHaystack` instanced straw blade | `new THREE.BoxGeometry(0.09, 0.85, 0.035)` | `RoundedBoxGeometry(0.09, 0.85, 0.035, 2, 0.012)` (or tapered 4-side prism/cone for silhouettes & perf) |
| `HeroStoryObjects.tsx` | 743 | `HeroHaystack` drifting straw | `<boxGeometry args={[0.06, s.len, 0.03]} />` | Convert to single `<instancedMesh>` with shared rounded/tapered straw geometry |
| `HeroStoryObjects.tsx` | 853 | `LavaCrackGround` fissure vein | `<boxGeometry args={[f.length, 0.04, f.width]} />` | `RoundedBoxGeometry` or flush beveled ribbon (`radius: 0.016`) |
| `HeroStoryObjects.tsx` | 953 | `LoreChalkboard` slate backing | `<boxGeometry args={[width, height, 0.12]} />` | Memoized `RoundedBoxGeometry(width, height, 0.12, FAST_PROP_SEGMENTS, 0.04)` |
| `HeroStoryObjects.tsx` | 992 | `LoreChalkboard` eraser | `<boxGeometry args={[0.52, 0.14, 0.22]} />` | Memoized `RoundedBoxGeometry(0.52, 0.14, 0.22, FAST_PROP_SEGMENTS, 0.04)` |
| `HeroStoryObjects.tsx` | 1167 | `SimplePiano` foot pedals | `<boxGeometry args={[0.14, 0.07, 0.28]} />` | Memoized `RoundedBoxGeometry(0.14, 0.07, 0.28, 3, 0.02)` |
| `HeroStoryObjects.tsx` | 1174 | `SimplePiano` white keys (×14) | `<boxGeometry args={[0.21, 0.08, 0.62]} />` | Single shared memoized `RoundedBoxGeometry(0.21, 0.08, 0.62, 2, 0.015)` |
| `HeroStoryObjects.tsx` | 1181 | `SimplePiano` black keys (×10) | `<boxGeometry args={[0.13, 0.09, 0.38]} />` | Single shared memoized `RoundedBoxGeometry(0.13, 0.09, 0.38, 2, 0.015)` |
| `HeroStoryObjects.tsx` | 1187 | `SimplePiano` sheet music stand | `<boxGeometry args={[1.35, 0.52, 0.05]} />` | Memoized `RoundedBoxGeometry(1.35, 0.52, 0.05, 3, 0.015)` |
| `HeroStoryObjects.tsx` | 1270 | `ShopStall` sloped awning roof | `<boxGeometry args={[5.35, 0.18, 2.95]} />` | Memoized `RoundedBoxGeometry(5.35, 0.18, 2.95, FAST_PROP_SEGMENTS, 0.06)` |
| `ModularSceneProps.tsx` | 394 | `vending_machine` shelves (×3) | `<boxGeometry args={[0.92, 0.08, 0.04]} />` | Cached `RoundedBoxGeometry(0.92, 0.08, 0.04, 2, 0.015)` |
| `ModularSceneProps.tsx` | 402 | `vending_machine` keypad panel | `<boxGeometry args={[0.16, 0.42, 0.04]} />` | Cached `RoundedBoxGeometry(0.16, 0.42, 0.04, 2, 0.015)` |
| `ModularSceneProps.tsx` | 523 | `bulletin_board` cork panel | `<boxGeometry args={[2.05, 1.2, 0.06]} />` | Cached `RoundedBoxGeometry(2.05, 1.2, 0.06, 3, 0.02)` |
| `ModularSceneProps.tsx` | 528 | `bulletin_board` pinned notes (×3) | `<boxGeometry args={[0.42, 0.52, 0.02]} />` | `<planeGeometry>` or rounded sheet (`0.008`) |
| `ModularSceneProps.tsx` | 548 | `locker_bank` handles (×3) | `<boxGeometry args={[0.04, 0.38, 0.03]} />` | Cached `RoundedBoxGeometry(0.04, 0.38, 0.03, 2, 0.01)` |
| `StoryProps.tsx` | 569 | `TreasureChestProp` gold trim seam | `<boxGeometry args={[1.56, 0.05, 1.0]} />` | `useRBox(1.56, 0.05, 1.0, 0.02, 2)` |
| `StoryProps.tsx` | 747 | `BoomboxProp` EQ LED strip | `<boxGeometry args={[0.32, 0.045, 0.02]} />` | `useRBox(0.32, 0.045, 0.02, 0.008, 2)` |

**Safety note**: `HeroStoryObjects.tsx` (`lines 937–1246`) and `ModularSceneProps.tsx` (`lines 113–148`) pass literal radii directly to `new RoundedBoxGeometry` without clamping `r <= Math.min(w, h, d) * 0.42` (unlike `CalamityMonsters.tsx:209` and `StoryProps.tsx:72`). Add safe radius clamping to prevent inverted/degenerate bevels if props become parameterized.

---

## 5. Three.js Resource Disposal & Performance Bottlenecks

| File | Leak / Bottleneck | Severity | Details |
| --- | --- | --- | --- |
| `ModularSceneProps.tsx` | **28 wasted `RoundedBoxGeometry` allocs per prop + 0 `.dispose()`** | **P1** | `lines 113–148`: Every `SingleModularProp` eagerly builds all 28 geometries even if rendering just a `trash_bin`. No `useEffect` cleanup exists; switching `activeBeats` leaks all 28. |
| `StoryProps.tsx` | **34 `useRBox()` calls + 0 `.dispose()`** | **P1** | `lines 70–74`: Each prop instance allocates fresh geometries with no disposal or shared cache. |
| `HeroStoryObjects.tsx` | **0 `.dispose()`, 0 texture caches, 0 SSR guards** | **P1** | Regenerates 512×512 straw (1,600 strokes), 512×512 basalt+emissive, 1024×576 chalkboard, 256×256 awning, and 512×160 sign `CanvasTexture`s per mount; leaks `moundGeo`, `bladeGeo`, all `RoundedBoxGeometry` instances, and all textures. `HeroHaystack` creates 14–28 individual drifting straw meshes; `SimplePiano` creates 24 separate key meshes/materials. |
| `CalamityMonsters.tsx` | **Per-frame `TubeGeometry` rebuild + ~200 unshared materials** | **P1** | `CinderWorm` (`lines 317–346`) allocates, deforms, recomputes normals, and disposes `innerCoreGeo` **every single frame**. Segments (`lines 396–478`) and `CalamityTitan` (`lines 740–1080`) create ~4–6 inline `<meshStandardMaterial>` objects per part instead of sharing 4–6 memoized materials. `emberRef` (`line 356`) uses `useEffect` (stale matrix) + lacks `frustumCulled={false}` (`line 644`). Note: `geos` and `innerCoreGeo` **are** disposed cleanly (`lines 280, 350, 713`). |
| `StoryVFX.tsx` | **Every-2-frame `TubeGeometry` churn + non-instanced sparks + unbounded caches** | **P1** | `LightningBoltVFX` (`lines 370–411`) rebuilds 3–5 `CatmullRomCurve3`/`TubeGeometry` meshes every 2 frames (properly disposed). `FireballVFX` (`lines 291–308`) renders 10–18 individual `<mesh>` sparks. `RainStreaksVFX` (`line 549`) & `FloatingEmbersVFX` (`line 841`) use `useEffect` + omit `frustumCulled={false}`. `glowTexCache`, `moltenTexCache`, `sigilTexCache` (`lines 16, 49, 88`) grow without bound. |
| `ShortsHUD.tsx` | **Font fallback drift & cue boundary precedence** | **P2** | `lines 20, 49, 64` rely on `Inter`/`Segoe UI`/`Arial Black` (not bundled via `@remotion/google-fonts` in this file), risking layout drift on Linux CI. `line 86` uses `<= endFrame` inclusive boundary and `O(N)` linear scan. `top: '75%'` (`line 110`) has no `maxWidth` / safe-bottom margin protection for 2-line wraps. |

---

## 6. Concrete Copy-Pasteable Fix Patches

### Patch 1 — `src/camera/shotSystem.ts` (NaN safety, non-distorting easing, wall-safe fallback, fps-normalized damping)

```ts
// Replace lerpNum (around line 403):
export function lerpNum(a: number, b: number, t: number): number {
  const safeA = Number.isFinite(a) ? a : 0;
  const safeB = Number.isFinite(b) ? b : safeA;
  const c = Math.max(0, Math.min(1, Number.isFinite(t) ? t : 0));
  return safeA + (safeB - safeA) * c;
}

function sanitizeVec3(v: [number, number, number]): [number, number, number] {
  return [
    Number.isFinite(v[0]) ? v[0] : 0,
    Number.isFinite(v[1]) ? v[1] : 0,
    Number.isFinite(v[2]) ? v[2] : 0,
  ];
}

function sanitizeFov(fov: number): number {
  return Number.isFinite(fov) ? clampRange(fov, 18, 90) : 44;
}

// In clampCameraShot (replace top + fallback blocks, lines 428-509):
export function clampCameraShot(
  shot: CameraShot,
  bounds?: CameraBounds,
  minSubjectDist = 1.6,
): CameraShot {
  const safePos = sanitizeVec3(shot.pos);
  const safeLook = sanitizeVec3(shot.lookAt);
  const safeFov = sanitizeFov(shot.fov);
  if (!bounds) {
    return {pos: safePos, lookAt: safeLook, fov: safeFov};
  }

  const b = resolveEffectiveBounds(bounds);
  const axisClamped: [number, number, number] = [
    clampRange(safePos[0], b.minX, b.maxX),
    clampRange(safePos[1], b.minY, b.maxY),
    clampRange(safePos[2], b.minZ, b.maxZ),
  ];

  // If lookAt is inside, pull camera inward along the viewing ray (preserving angle).
  // Never collapse closer than minSubjectDist without nudging laterally inside the room.
  const lookAtInside =
    safeLook[0] >= b.minX && safeLook[0] <= b.maxX &&
    safeLook[1] >= b.minY && safeLook[1] <= b.maxY &&
    safeLook[2] >= b.minZ && safeLook[2] <= b.maxZ;

  let finalPos = axisClamped;
  if (lookAtInside) {
    const dx = safePos[0] - safeLook[0];
    const dy = safePos[1] - safeLook[1];
    const dz = safePos[2] - safeLook[2];
    let s = 1;
    if (safePos[0] > b.maxX && dx > 1e-6) s = Math.min(s, (b.maxX - safeLook[0]) / dx);
    else if (safePos[0] < b.minX && dx < -1e-6) s = Math.min(s, (b.minX - safeLook[0]) / dx);
    if (safePos[1] > b.maxY && dy > 1e-6) s = Math.min(s, (b.maxY - safeLook[1]) / dy);
    else if (safePos[1] < b.minY && dy < -1e-6) s = Math.min(s, (b.minY - safeLook[1]) / dy);
    if (safePos[2] > b.maxZ && dz > 1e-6) s = Math.min(s, (b.maxZ - safeLook[2]) / dz);
    else if (safePos[2] < b.minZ && dz < -1e-6) s = Math.min(s, (b.minZ - safeLook[2]) / dz);
    s = clampRange(s, 0, 1);

    const rayPos: [number, number, number] = [
      clampRange(safeLook[0] + dx * s, b.minX, b.maxX),
      clampRange(safeLook[1] + dy * s, b.minY, b.maxY),
      clampRange(safeLook[2] + dz * s, b.minZ, b.maxZ),
    ];
    const rayDist = Math.hypot(
      rayPos[0] - safeLook[0],
      rayPos[1] - safeLook[1],
      rayPos[2] - safeLook[2],
    );
    if (rayDist >= Math.min(minSubjectDist, Math.hypot(dx, dy, dz))) {
      finalPos = rayPos;
    } else {
      // Fallback: push sideways into room along whichever horizontal axis has more clearance
      const spacePosX = b.maxX - safeLook[0];
      const spaceNegX = safeLook[0] - b.minX;
      const spacePosZ = b.maxZ - safeLook[2];
      const spaceNegZ = safeLook[2] - b.minZ;
      const best = Math.max(spacePosX, spaceNegX, spacePosZ, spaceNegZ);
      if (best > 0.2) {
        const pull = Math.min(best, Math.max(minSubjectDist, 2.8));
        finalPos =
          best === spacePosX ? [safeLook[0] + pull, axisClamped[1], safeLook[2]] :
          best === spaceNegX ? [safeLook[0] - pull, axisClamped[1], safeLook[2]] :
          best === spacePosZ ? [safeLook[0], axisClamped[1], safeLook[2] + pull] :
                               [safeLook[0], axisClamped[1], safeLook[2] - pull];
        finalPos = [
          clampRange(finalPos[0], b.minX, b.maxX),
          clampRange(finalPos[1], b.minY, b.maxY),
          clampRange(finalPos[2], b.minZ, b.maxZ),
        ];
      }
    }
  }

  // Prevent pos === lookAt singularity
  if (Math.hypot(finalPos[0] - safeLook[0], finalPos[1] - safeLook[1], finalPos[2] - safeLook[2]) < 0.05) {
    finalPos = [
      clampRange(safeLook[0], b.minX, b.maxX),
      clampRange(safeLook[1], b.minY, b.maxY),
      clampRange(safeLook[2] + 0.5 <= b.maxZ ? safeLook[2] + 0.5 : safeLook[2] - 0.5, b.minZ, b.maxZ),
    ];
  }

  return {pos: finalPos, lookAt: safeLook, fov: safeFov};
}

// In dampCameraShot (fps-normalized, reference 30fps):
export function dampCameraShot(
  previous: CameraShot,
  target: CameraShot,
  damping = 0.35,
  bounds?: CameraBounds,
  fps = 30,
): CameraShot {
  const safePrev = clampCameraShot(previous, bounds);
  const safeTarget = clampCameraShot(target, bounds);
  const d = clampRange(Number.isFinite(damping) ? damping : 0, 0, 0.98);
  const safeFps = Number.isFinite(fps) && fps > 0 ? fps : 30;
  // Convert per-30fps damping coefficient into frame-rate independent follow factor
  const follow = 1 - Math.pow(d, 30 / safeFps);
  const shot: CameraShot = {
    pos: [
      lerpNum(safePrev.pos[0], safeTarget.pos[0], follow),
      lerpNum(safePrev.pos[1], safeTarget.pos[1], follow),
      lerpNum(safePrev.pos[2], safeTarget.pos[2], follow),
    ],
    lookAt: [
      lerpNum(safePrev.lookAt[0], safeTarget.lookAt[0], follow),
      lerpNum(safePrev.lookAt[1], safeTarget.lookAt[1], follow),
      lerpNum(safePrev.lookAt[2], safeTarget.lookAt[2], follow),
    ],
    fov: lerpNum(safePrev.fov, safeTarget.fov, follow),
  };
  return bounds ? clampCameraShot(shot, bounds) : shot;
}

// In interpolateShot: remove exponential skew when !opts.previousShot;
// keep pure symmetric smootherstep/smoothstep/linear so C2 zero-velocity holds at t=0 and t=1.
// (Optional: add `settle?: 'easeOut'` as an explicit opt-in instead of overloading `damping`.)
```

```ts
// Also update CinematicCamera (line 887) to NOT trigger premature post-processing renders:
export const CinematicCamera: React.FC<CameraShot> = ({pos, lookAt, fov}) => {
  const {camera, gl, scene} = useThree();
  useLayoutEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    if ('fov' in camera && typeof camera.fov === 'number') {
      (camera as {fov: number}).fov = sanitizeFov(fov);
    }
    camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    // Only render directly when CinematicPostProcessing is NOT managing the frame
    if (!scene.userData.__postProcessingActive) {
      gl.render(scene, camera);
    }
  }, [camera, gl, scene, pos[0], pos[1], pos[2], lookAt[0], lookAt[1], lookAt[2], fov]);
  return null;
};
```
*(Apply the same `if (!scene.userData.__postProcessingActive)` or deferred single-render trigger inside `RobloxSeedCharacter`, `CustomCharacterRig`, and `RobloxSkybox` — keeping `renderFn()` only for async texture/asset load completions AFTER initial mount, via a `requestPostRender()` dirty flag consumed once in `CinematicPostProcessing`'s `useLayoutEffect`.)*

---

### Patch 2 — `src/components/CinematicPostProcessing.tsx` (Fix 35% SSAO darkening, pass leaks, double `setSize`, view-Z focus, `dpr²` bug)

```ts
// 1. Add helper to dispose every pass + SSAO noiseTexture cleanly:
function disposeComposerRig(rig: ComposerRig) {
  rig.ssaoPass.noiseTexture?.dispose();
  rig.ssaoPass.dispose();
  rig.bloomPass.dispose();
  rig.bokehPass.dispose();
  rig.vignettePass.material.dispose();
  rig.vignettePass.fsQuad.dispose();
  rig.outputPass.dispose();
  rig.composer.dispose();
}

// 2. Patch SSAOPass copyMaterial so ssaoIntensity mixes white (1.0) <-> ao instead of darkening all pixels:
const SSAOBlendFragmentShader = /* glsl */ `
  uniform float opacity;
  uniform sampler2D tDiffuse;
  varying vec2 vUv;
  void main() {
    vec4 texel = texture2D(tDiffuse, vUv);
    // DstColor * mix(1.0, ao, opacity): bright open sky stays 1.0, crevices darken by opacity
    gl_FragColor = vec4(mix(vec3(1.0), texel.rgb, clamp(opacity, 0.0, 1.0)), 1.0);
  }
`;
// Right after `const ssaoPass = new SSAOPass(...)`:
ssaoPass.copyMaterial.fragmentShader = SSAOBlendFragmentShader;
ssaoPass.copyMaterial.needsUpdate = true;

// 3. Fix constructor sizing (avoid dpr^2 double multiplication) & disable MSAA on cloned ping-pong RT:
const renderTarget = new THREE.WebGLRenderTarget(w, h, {
  type: THREE.HalfFloatType,
  samples: 0, // Use 0 on SwiftShader/CPU or resolve into a non-MSAA composer buffer
});
const composer = new EffectComposer(cur.gl, renderTarget);
composer.setPixelRatio(dpr);
composer.setSize(w, h);
const lastSizeRef = useRef({w: 0, h: 0, dpr: 0});
lastSizeRef.current = {w, h, dpr};

// 4. Inside renderWithPostRef.current: ONLY resize when w/h/dpr actually changed!
if (
  lastSizeRef.current.w !== w ||
  lastSizeRef.current.h !== h ||
  lastSizeRef.current.dpr !== dpr
) {
  if (lastSizeRef.current.dpr !== dpr) {
    rig.composer.setPixelRatio(dpr); // internally calls setSize
  } else {
    rig.composer.setSize(w, h);
  }
  lastSizeRef.current = {w, h, dpr};
}

// CRITICAL: Because setSize is no longer called every frame, explicitly sync SSAO camera matrices:
const ssaoUniforms = rig.ssaoPass.ssaoMaterial.uniforms as Record<string, THREE.IUniform>;
if (ssaoUniforms.cameraProjectionMatrix) {
  ssaoUniforms.cameraProjectionMatrix.value.copy(cur.camera.projectionMatrix);
}
if (ssaoUniforms.cameraInverseProjectionMatrix) {
  ssaoUniforms.cameraInverseProjectionMatrix.value.copy(cur.camera.projectionMatrixInverse);
}
if ('near' in cur.camera && typeof cur.camera.near === 'number' && ssaoUniforms.cameraNear) {
  ssaoUniforms.cameraNear.value = cur.camera.near;
}
if ('far' in cur.camera && typeof cur.camera.far === 'number' && ssaoUniforms.cameraFar) {
  ssaoUniforms.cameraFar.value = cur.camera.far;
}

// 5. Fix BokehPass focus distance to project onto camera forward axis (-viewZ):
const camForward = new THREE.Vector3();
const toTarget = new THREE.Vector3();
// ...
if (cur.focusTarget) {
  cur.camera.getWorldDirection(camForward);
  toTarget.set(
    cur.focusTarget[0] - cur.camera.position.x,
    cur.focusTarget[1] - cur.camera.position.y,
    cur.focusTarget[2] - cur.camera.position.z,
  );
  resolvedFocus = Math.max(0.5, toTarget.dot(camForward));
}

// 6. Dispose cleanly on unmount AND when enabled flips false:
useEffect(() => {
  if (!enabled && rigRef.current) {
    disposeComposerRig(rigRef.current);
    rigRef.current = null;
  }
}, [enabled]);

useEffect(() => {
  return () => {
    scene.userData.__postProcessingActive = false;
    delete scene.userData.__renderPostProcessing;
    if (rigRef.current) {
      disposeComposerRig(rigRef.current);
      rigRef.current = null;
    }
  };
}, [scene]);
```

*(Also remove `<CinematicPostProcessing />` from the 7 embedded location files — or pass an opt-in `withPostProcessing?: boolean` defaulting to `false` — so only the root scene owns one composer! And remove the duplicate CSS vignette when `CinematicPostProcessing` is enabled in `DynamicStoryShort.tsx:842`.)*

---

### Patch 3 — `src/components/StoryVFX.tsx` (`useLayoutEffect`, `frustumCulled={false}`, fps-normalized lightning, bounded caches)

```tsx
// 1. In LightningBoltVFX (lines 363-365, 415-416):
const {fps} = useVideoConfig();
const safeFps = Number.isFinite(fps) && fps > 0 ? fps : 30;
const t = frame / safeFps;
const seed = Math.floor(t * 15) * 97 + 13; // ~15Hz bolt morph regardless of fps
const flicker = 0.72 + hash01(Math.floor(t * 30) * 19 + 7) * 0.35;
const ringPhase = (t * 3.75) % 1;
const ringExpand = 1.2 + ringPhase * 3.2;
const ringOpacity = Math.max(0.1, 0.9 - ringPhase * 0.8);

// 2. In RainStreaksVFX (line 549) & FloatingEmbersVFX (line 841):
// Switch `useEffect` -> `useLayoutEffect` (import from 'react') so matrices update BEFORE composer renders!
useLayoutEffect(() => {
  const mesh = meshRef.current;
  if (!mesh) return;
  // ... existing matrix loop ...
  mesh.instanceMatrix.needsUpdate = true;
}, [/* deps */]);

// And add `frustumCulled={false}` on both <instancedMesh> elements:
<instancedMesh ref={meshRef} args={[streakGeo, undefined, safeCount]} frustumCulled={false}>

// 3. Export bounded cache cleanup helper for long batch renders:
export function disposeStoryVFXCaches(): void {
  glowTexCache.forEach((t) => t.dispose());
  glowTexCache.clear();
  moltenTexCache.forEach((t) => t.dispose());
  moltenTexCache.clear();
  sigilTexCache.forEach((t) => t.dispose());
  sigilTexCache.clear();
}
```

*(For `FireballVFX` sparks, replace the `Array.from(...).map(<mesh>)` block with a single `<instancedMesh frustumCulled={false}>` sharing one `OctahedronGeometry(0.1, 0)` and one `MeshBasicMaterial`, updated in `useLayoutEffect`.)*

---

### Patch 4 — `src/components/CalamityMonsters.tsx` (Shared materials, `useLayoutEffect` embers, rounded strips)

```tsx
// 1. Replace sharp boxGeometry lines 609 and 975:
// CinderWorm geos:
mandibleRidge: makeRoundedBox(0.08, 0.12, 1.1, 0.028, 3),
// CalamityTitan geos:
gauntletStrip: makeRoundedBox(0.1, 1.45, 0.24, 0.035, 3),

// 2. CinderWorm emberRef (line 356): switch useEffect -> useLayoutEffect + frustumCulled={false} (line 644):
useLayoutEffect(() => {
  const mesh = emberRef.current;
  if (!mesh) return;
  // ... existing loop ...
  mesh.instanceMatrix.needsUpdate = true;
}, [emberCount, spineData, t, dummy]);

// 3. Share memoized materials (dispose on unmount) instead of 40-150 inline JSX materials:
const mats = useMemo(() => ({
  armor: new THREE.MeshStandardMaterial({color: armorColor, roughness: 0.3, metalness: 0.74}),
  trim: new THREE.MeshStandardMaterial({color: '#64748b', roughness: 0.26, metalness: 0.82}),
  dark: new THREE.MeshStandardMaterial({color: '#0f172a', roughness: 0.44, metalness: 0.58}),
  core: new THREE.MeshStandardMaterial({
    color: coreColor,
    emissive: coreColor,
    emissiveIntensity: 2.6,
    toneMapped: false,
  }),
}), [armorColor, coreColor]);

useEffect(() => () => {
  Object.values(mats).forEach((m) => m.dispose());
}, [mats]);
// Update only `mats.core.emissiveIntensity = corePulse` in render/useLayoutEffect!
```

---

### Patch 5 — `src/components/ModularSceneProps.tsx` & `src/components/StoryProps.tsx` (Shared geometry cache — eliminates 27 wasted geometries per prop + leaks)

```ts
// Shared module-level RoundedBoxGeometry cache (drop into src/utils/geometryCache.ts or both files):
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const rboxCache = new Map<string, RoundedBoxGeometry>();

export function getCachedRoundedBox(
  w: number,
  h: number,
  d: number,
  radius = 0.06,
  segments = 4,
): RoundedBoxGeometry {
  const safeR = Math.min(radius, w * 0.42, h * 0.42, d * 0.42);
  const key = `${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}_${safeR.toFixed(3)}_${segments}`;
  const hit = rboxCache.get(key);
  if (hit) return hit;
  const geo = new RoundedBoxGeometry(w, h, d, segments, safeR);
  rboxCache.set(key, geo);
  return geo;
}

// In ModularSceneProps.tsx: replace the 28 eager `useMemo(() => new RoundedBoxGeometry(...))` calls
// with lazy per-branch `getCachedRoundedBox(...)` lookups (zero wasted allocations, zero leaks).
// Replace the 5 sharp <boxGeometry> lines (394, 402, 523, 528, 548) with:
//   394: geometry={getCachedRoundedBox(0.92, 0.08, 0.04, 0.015, 2)}
//   402: geometry={getCachedRoundedBox(0.16, 0.42, 0.04, 0.015, 2)}
//   523: geometry={getCachedRoundedBox(2.05, 1.2, 0.06, 0.02, 3)}
//   528: <planeGeometry args={[0.42, 0.52]} />
//   548: geometry={getCachedRoundedBox(0.04, 0.38, 0.03, 0.01, 2)}
//
// In StoryProps.tsx: replace `useRBox` body with:
//   const useRBox = (w: number, h: number, d: number, radius = 0.06, segments = 3) =>
//     useMemo(() => getCachedRoundedBox(w, h, d, radius, segments), [w, h, d, radius, segments]);
// Replace sharp <boxGeometry> lines 569 & 747 with `useRBox(...)`.
```

---

### Patch 6 — `src/components/HeroStoryObjects.tsx` (Disposal, SSR guards, `fps` normalization, cached textures)

```ts
// 1. Guard all 5 canvas texture builders against SSR:
if (typeof document === 'undefined') return null;

// 2. Dispose dynamic textures/geometries whenever props change or component unmounts:
// Example for LoreChalkboard:
useEffect(() => {
  return () => {
    tex?.dispose();
  };
}, [tex]);
useEffect(() => {
  return () => {
    frameHGeo.dispose();
    frameVGeo.dispose();
    trayGeo.dispose();
  };
}, [frameHGeo, frameVGeo, trayGeo]);

// (Apply the same pattern to HeroHaystack `moundGeo`/`bladeGeo`/`strawTex`,
//  LavaCrackGround `lavaTex`, ShopStall `awningTex`/`signTex` + RBox geos,
//  GiantSpoon/PitchforkProp/SimplePiano RBox geos — or route static RBox geos
//  through `getCachedRoundedBox(...)` from Patch 5.)

// 3. Normalize raw `frame` animations with `useVideoConfig().fps`:
const {fps} = useVideoConfig();
const t = frame / (Number.isFinite(fps) && fps > 0 ? fps : 30);
// Replace `frame * 0.14` -> `t * 4.2`, `frame * 0.1` -> `t * 3.0`, etc.

// 4. Replace sharp box geometries (lines 581, 743, 853, 953, 992, 1167, 1174, 1181, 1187, 1270)
// using the table in Section 4 (use `getCachedRoundedBox` with safe clamping!).
```

---

### Patch 7 — `src/components/ShortsHUD.tsx` (Half-open cue window, safe-zone wrap, deterministic font check)

```tsx
// Half-open [startFrame, endFrame) prevents 1-frame stuck captions when cues touch;
// fallback to `<= endFrame` only if it's the final cue so the last caption still hits endFrame.
const activeIndex = captions.findIndex((c, i) => {
  const isLast = i === captions.length - 1;
  return frame >= c.startFrame && (isLast ? frame <= c.endFrame : frame < c.endFrame);
});
const active = activeIndex >= 0 ? captions[activeIndex] : undefined;

// Container style hardening (lines 108-120):
style={{
  position: 'absolute',
  bottom: '18%', // Keeps 2-line captions cleanly above Reels/Shorts bottom UI chrome
  left: 0,
  right: 0,
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '0 64px',
  transform: `scale(${pop})`,
  transformOrigin: 'center center',
}}
// Span wrapping guard:
<span style={{...textStyle, maxWidth: '100%', overflowWrap: 'break-word'}}>
  {active.text}
</span>
```
*(For consistent metrics across Windows local & Linux CI/Colab renders, load `Inter` or `Montserrat` via `@remotion/google-fonts` once in the root composition and pass that family name into `getCaptionTypography`.)*

---

### Recommended Verification Checklist After Applying Patches
1. Render the same beat before & after **Patch 2 (`SSAOBlendFragmentShader`)** and confirm sky/highlight luminance jumps back up by ~35% while crevices remain darkened.
2. Log a counter inside `composer.render()` for 1 frame of `DynamicStoryShort` with `ShadowForest` — confirm count drops from **~9–18 renders/frame** down to **1 render/frame**.
3. Run `npx.cmd tsc --noEmit` after wiring `ROOM_CAMERA_BOUNDS` entries for `CursedAuctionHall`, `SchoolGymnasium`, `NeonArcade`, `GrandLibrary`, and newly added interiors.
4. Confirm zero remaining `<boxGeometry` or `new THREE.BoxGeometry` matches in `CalamityMonsters.tsx`, `HeroStoryObjects.tsx`, `ModularSceneProps.tsx`, and `StoryProps.tsx`.
5. Run a 2-second Remotion still burst at `~frame 270` and every interior shot; inspect for wall-occlusion and Bokeh focus crispness on off-center speakers.
