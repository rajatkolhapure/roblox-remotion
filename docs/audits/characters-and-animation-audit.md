# Characters & Animation Audit Report

Scope: Deep static audit of:
- [`src/components/RobloxSeedCharacter.tsx`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx) (2,677 lines)
- [`src/components/HeroCharacterAccessories.tsx`](file:///d:/roblox-remotion/src/components/HeroCharacterAccessories.tsx) (619 lines)
- [`src/components/HeroOutfitTextures.tsx`](file:///d:/roblox-remotion/src/components/HeroOutfitTextures.tsx) (1,014 lines)
- [`src/components/CustomCharacterRig.tsx`](file:///d:/roblox-remotion/src/components/CustomCharacterRig.tsx) (883 lines)
- [`src/animation/poses.ts`](file:///d:/roblox-remotion/src/animation/poses.ts) (740 lines)

Cross-referenced against [`src/assets/catalog.ts`](file:///d:/roblox-remotion/src/assets/catalog.ts) (`FACE_EMOTIONS`).  
No files under `src/` were modified.

---

## Executive Summary

| Severity | Count | Headline Issues |
| --- | :---: | --- |
| **Critical** | 4 | (1) `useLayoutEffect` calls `renderFn()`/`gl.render()` per character per frame (N× full EffectComposer renders); (2) `RobloxSeedCharacter` leaks almost all procedurally generated body/trim/detail/cap geometries & materials on rebuild/unmount; (3) `CustomCharacterRig` rebuilds & disposes all 15+ geometries every frame when `customAnatomy` is passed inline; (4) `armCounter` tears down and regenerates `CanvasTexture` + 3 geometries/materials every frame when passed inline. |
| **High** | 6 | (5) `buildHeroUniformBoxGeometry` assumes non-indexed `count % 6 === 0` ordering; (6) `CustomCharacterRig` omits `legScale` in `sit` pose (floating tall archetypes); (7) Dead/unreachable non-human archetype code (~250 lines) in `RobloxSeedCharacter`; (8) `wearingShades`/`glasses` not suppressed by `heroAccessory.blindfold`; (9) `HeroCharacterAccessories` React wrapper components never dispose `useMemo`-created `THREE.Group`s; (10) `resolveActiveFace` does not sort `expressions` by `atFrame`. |
| **Medium** | 8 | Unbounded 1024×1024 `textureSetCache`, `evaluatePoseSequence` per-frame array copy/sort, duplicate `getContactShadowTexture`, `CustomCharacterRig` hardcoded bevel segments (`5`/`6`) ignoring `IS_FAST_RENDER`, `CustomCharacterRig` unshared materials, hardcoded claw spacing, `buildClippedRingGeometry` flattened rim, missing `crying`/`silly` in `NON_BLINK_FACES`. |
| **Low / Gaps** | 4 | Missing story poses (`crouch`, `kneel`, `fall`, `sleep`, `fightStance`, `holdObject`, `jump`, `salute`), missing archetypes (`ghost`, `skeleton`, `alien`, `golem`, `zombie`, `dragon`), dropped props when delegating to `CustomCharacterRig`, `surfaceLines` corner overhang on rounded limbs. |

---

## 1. Three.js Memory Leaks & Unmemoized Allocations

### 1.1 [CRITICAL] `RobloxSeedCharacter` leaks all procedural body/trim/detail/cap geometries & materials
- **Location**: [`RobloxSeedCharacter.tsx:920-2016`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L920-L2016)
- **Issue**: Inside `useEffect([bodyAssetKey])`, the component creates dozens of `RoundedBoxGeometry` instances, cloned/new `MeshStandardMaterial`s, `wearingShades` meshes, `outfitTrim` meshes, `details` meshes, `heroAccessory` groups, `handCap`/`shoeCap`/`shoeSole`/`seam` meshes, and `bevelizeBoxGeometryWithUVs` / `buildHeroUniformBoxGeometry` outputs.  
  However, the cleanup `useEffect` at [`L1990-2016`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L1990-L2016) **only** disposes `CurlyHairCrown`. Everything else is leaked on every `bodyAssetKey` change and on component unmount.
- **Note**: Be careful **not** to dispose shared cached textures (`cachedClothBumpTex`, `heroTexSet.*`, or GLTF textures cached inside `gltfPromiseCache`). Only dispose geometries and materials owned by the cloned `body` instance.
- **Patch**:
```tsx
// Replace the CurlyHairCrown-only cleanup effect in RobloxSeedCharacter.tsx (L1990-2016)
useEffect(() => {
  if (!loaded) return;
  const body = loaded.body;
  return () => {
    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    body.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        if (child.geometry && !disposedGeos.has(child.geometry)) {
          child.geometry.dispose();
          disposedGeos.add(child.geometry);
        }
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        for (const mat of mats) {
          if (mat && !disposedMats.has(mat)) {
            mat.dispose();
            disposedMats.add(mat);
          }
        }
      } else if (child instanceof THREE.Sprite) {
        if (child.material instanceof THREE.Material && !disposedMats.has(child.material)) {
          child.material.dispose();
          disposedMats.add(child.material);
        }
      }
    });
  };
}, [loaded]);
```
> **Note**: In `RobloxSeedCharacter.tsx`, verify that GLTF cached geometries are never mutated in-place (they are replaced with `RoundedBoxGeometry` or `.clone()`, so disposing `child.geometry` is safe for limbs/head; for unmodified hair/hat GLTF sub-meshes, track newly created geometries in a `WeakSet`/`ownedGeos: Set<THREE.BufferGeometry>` inside the loader `.then()` callback and dispose only `ownedGeos` + `ownedMats`).

### 1.2 [CRITICAL] `CustomCharacterRig` disposes & rebuilds all 15+ geometries every frame on inline `customAnatomy`
- **Location**: [`CustomCharacterRig.tsx:310-361`](file:///d:/roblox-remotion/src/components/CustomCharacterRig.tsx#L310-L361)
- **Issue**: `spec` depends on `[archetype, customAnatomy, emissiveEyes]`, and `geos` depends on `[spec]`. Whenever a scene passes an inline object literal `customAnatomy={{horns: true}}`, every Remotion frame produces a new `spec` reference, triggering disposal + reconstruction of all `RoundedBoxGeometry` and `TubeGeometry` meshes every single frame.
- **Patch**:
```tsx
// Serialize customAnatomy key (or memoize by primitive dimensions)
const customAnatomyKey = customAnatomy ? JSON.stringify(customAnatomy) : '';
const spec = useMemo<CustomAnatomySpec>(() => {
  const base = ARCHETYPE_ANATOMIES[archetype] ?? ARCHETYPE_ANATOMIES.demon;
  return {
    ...base,
    ...customAnatomy,
    glowColor: emissiveEyes ?? customAnatomy?.glowColor ?? base.glowColor,
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [archetype, customAnatomyKey, emissiveEyes]);

const geoKey = [
  ...spec.torsoSize,
  ...spec.headSize,
  ...spec.armSize,
  ...spec.legSize,
].join(',');

const geos = useMemo(() => {
  const [tw, th, td] = spec.torsoSize;
  const [hw, hh, hd] = spec.headSize;
  const [aw, ah, ad] = spec.armSize;
  const [lw, lh, ld] = spec.legSize;
  // ...existing RoundedBoxGeometry/TubeGeometry creation...
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [geoKey]);
```

### 1.3 [HIGH] `HeroCharacterAccessories` React wrappers leak `THREE.Group` GPU resources
- **Location**: [`HeroCharacterAccessories.tsx:167-172`](file:///d:/roblox-remotion/src/components/HeroCharacterAccessories.tsx#L167-L172), [`L403-419`](file:///d:/roblox-remotion/src/components/HeroCharacterAccessories.tsx#L403-L419), [`L467-472`](file:///d:/roblox-remotion/src/components/HeroCharacterAccessories.tsx#L467-L472), [`L514-519`](file:///d:/roblox-remotion/src/components/HeroCharacterAccessories.tsx#L514-L519), [`L587-618`](file:///d:/roblox-remotion/src/components/HeroCharacterAccessories.tsx#L587-L618)
- **Issue**: `HeroBlindfold`, `GlowingEyeIrisOverlay`, `HeroCollarEmblem`, `HeroWristCuffs`, and `HeroScarf` all create a `THREE.Group` in `useMemo` with **no `useEffect` disposal** when props change or on unmount. In addition, `GlowingEyeIrisOverlay` depends on object refs `eyeLeft` / `eyeRight` directly, rebuilding on every render if passed inline.
- **Patch**: Add a shared helper and call it in every wrapper:
```tsx
function useDisposeGroup(group: THREE.Group) {
  useEffect(() => {
    return () => {
      const geos = new Set<THREE.BufferGeometry>();
      const mats = new Set<THREE.Material>();
      group.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          if (child.geometry && !geos.has(child.geometry)) {
            child.geometry.dispose();
            geos.add(child.geometry);
          }
          const list = Array.isArray(child.material) ? child.material : [child.material];
          for (const m of list) {
            if (m && !mats.has(m)) {
              m.dispose();
              mats.add(m);
            }
          }
        } else if (child instanceof THREE.Sprite && child.material instanceof THREE.Material) {
          if (!mats.has(child.material)) {
            child.material.dispose();
            mats.add(child.material);
          }
        }
      });
    };
  }, [group]);
}
```
And in `GlowingEyeIrisOverlay`, serialize `eyeLeft` / `eyeRight` via `JSON.stringify` into the `useMemo` key.

### 1.4 [MEDIUM] Unbounded `textureSetCache` in `HeroOutfitTextures.tsx`
- **Location**: [`HeroOutfitTextures.tsx:49-50`](file:///d:/roblox-remotion/src/components/HeroOutfitTextures.tsx#L49-L50)
- **Issue**: Every unique parameter combination allocates **5 × 1024×1024 RGBA `CanvasTexture`s** (~20 MB CPU + ~20 MB GPU) with no eviction or disposal helper.
- **Patch**: Export a `clearHeroUniformTextureCache()` helper (and optionally cap cache size with FIFO eviction if dynamic palettes are ever added):
```ts
export function clearHeroUniformTextureCache(): void {
  for (const set of textureSetCache.values()) {
    set.torsoFront.dispose();
    set.torsoBack.dispose();
    set.torsoSides.dispose();
    set.arm.dispose();
    set.leg.dispose();
  }
  textureSetCache.clear();
}
```

### 1.5 [MEDIUM] Duplicate `getContactShadowTexture()` helper across two files
- **Location**: [`RobloxSeedCharacter.tsx:249-277`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L249-L277) and [`CustomCharacterRig.tsx:238-266`](file:///d:/roblox-remotion/src/components/CustomCharacterRig.tsx#L238-L266)
- **Issue**: Two separate module-level `CanvasTexture` caches produce identical 64×64 radial gradients. Extract into a shared helper (e.g. `src/components/characterSharedTextures.ts`).

### 1.6 [MEDIUM] Unshared inline `<meshStandardMaterial>` instances in `CustomCharacterRig.tsx`
- **Location**: [`CustomCharacterRig.tsx:419-866`](file:///d:/roblox-remotion/src/components/CustomCharacterRig.tsx#L419-L866)
- **Issue**: `spec.skinColor`, `spec.accentColor`, and `spec.glowColor` materials are instantiated repeatedly per limb/rib/seam/claw/tentacle/eye mesh instead of being shared via `useMemo`. Sharing cuts material allocations and WebGL state switches dramatically when multiple non-human characters appear on screen.

---

## 2. React Re-render & Performance Bottlenecks in Remotion Frame Loops

### 2.1 [CRITICAL] Redundant `renderFn()` / `gl.render(scene, camera)` inside EVERY character's `useLayoutEffect`
- **Location**:
  - [`RobloxSeedCharacter.tsx:2589-2595`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L2589-L2595)
  - [`CustomCharacterRig.tsx:397-403`](file:///d:/roblox-remotion/src/components/CustomCharacterRig.tsx#L397-L403)
- **Issue**: In a standard scene with 1 MC + 5 background characters (= 6 characters), **every single frame triggers 6 full `EffectComposer` renders** (SSAO + DoF + Bloom + Vignette) or 6 raw `gl.render()` passes before R3F even finishes its own frame!
- **Impact**: Up to **6× slower** per-frame rendering in both preview and final headless MP4 renders.
- **Patch**: Remove per-character `renderFn()` / `gl.render()` calls and rely on a single scene-level post-frame render trigger (or `useThree().invalidate()` / the existing `EffectComposer` frame coordinator) after all character `useLayoutEffect` pose updates have completed:
```tsx
// In RobloxSeedCharacter.tsx & CustomCharacterRig.tsx:
// Replace:
//   const renderFn = scene.userData.__renderPostProcessing as (() => void) | undefined;
//   if (renderFn) renderFn();
//   else gl.render(scene, camera);
// With:
//   scene.userData.__needsRender = true; // flushed once per frame by scene/composer hook
```
*(Or keep a single `delayRender` flush hook inside the camera/post-processing wrapper so `renderFn()` runs exactly once per frame after all character poses mutate.)*

### 2.2 [CRITICAL] `armCounter` `useLayoutEffect` rebuilds canvas + GPU texture every frame when prop is inline
- **Location**: [`RobloxSeedCharacter.tsx:2399-2502`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L2399-L2502)
- **Issue**: The dependency array at [`L2502`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L2502) includes the raw `armCounter` object reference (`[loaded, armCounter, armCounterText, ...]`). Any inline `armCounter={{ value: ..., color: ... }}` causes full teardown, `RoundedBoxGeometry` recreation, `Canvas` repaint, and `CanvasTexture` upload **every single frame** even when `armCounterText` is unchanged.
- **Patch**:
```tsx
const hasArmCounter = Boolean(armCounter);
// Use `hasArmCounter` instead of `armCounter` in the dependency array:
}, [loaded, hasArmCounter, armCounterText, armCounterSide, armCounterColor, armCounterLabel, hasLeftWatch]);
```

### 2.3 [MEDIUM] `evaluatePoseSequence` allocates & sorts `[...keyframes]` on every frame per character
- **Location**: [`poses.ts:259`](file:///d:/roblox-remotion/src/animation/poses.ts#L259)
- **Patch**: Fast-path already-sorted arrays (the 99% case):
```ts
let isSorted = true;
for (let i = 1; i < keyframes.length; i++) {
  if (keyframes[i].atFrame < keyframes[i - 1].atFrame) {
    isSorted = false;
    break;
  }
}
const sorted = isSorted ? keyframes : [...keyframes].sort((a, b) => a.atFrame - b.atFrame);
```

### 2.4 [MEDIUM] Per-frame `traverse()` for blinking emissive eyes & iris overlays
- **Location**: [`RobloxSeedCharacter.tsx:2565-2587`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L2565-L2587)
- **Issue**: When `blink === 0` (roughly 96% of all frames), the code still executes `.traverse(...)` on both `AttachedEmissiveEyes` and `GlowingEyeIrisOverlay` every frame.
- **Patch**: Track last blink value in a `ref` and skip traversing when `blink === prevBlinkRef.current`.

### 2.5 [MEDIUM] `CustomCharacterRig` hardcodes high bevel segments even in fast render mode
- **Location**: [`CustomCharacterRig.tsx:318-340`](file:///d:/roblox-remotion/src/components/CustomCharacterRig.tsx#L318-L340)
- **Issue**: Uses `segments = 5` / `6` unconditionally instead of importing `FAST_ROUNDED_SEGMENTS` from `../config/renderMode`.
- **Patch**: Replace literal `5`/`6` segment args with `FAST_ROUNDED_SEGMENTS` (capped at `5` for hero detail).

---

## 3. R6 Limb / Head / Accessory Seam, Clipping, & UV Issues

### 3.1 [HIGH] `buildHeroUniformBoxGeometry` material-group slicing is brittle
- **Location**: [`RobloxSeedCharacter.tsx:220-247`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L220-L247)
- **Issue**: Calls `const vertsPerFace = Math.floor(posAttr.count / 6)` and assigns `rounded.addGroup(side * vertsPerFace, vertsPerFace, side)` without verifying `rounded.index === null` or `posAttr.count % 6 === 0`. If `RoundedBoxGeometry` ever returns indexed geometry or a count not divisible by 6, faces disappear or map to the wrong material slot.
- **Patch**:
```tsx
const index = rounded.getIndex();
const totalCount = index ? index.count : (posAttr?.count ?? 0);
if (totalCount >= 6 && totalCount % 6 === 0) {
  const countPerFace = totalCount / 6;
  rounded.clearGroups();
  for (let side = 0; side < 6; side++) {
    rounded.addGroup(side * countPerFace, countPerFace, side);
  }
}
```

### 3.2 [HIGH] `wearingShades` and `details.glasses` clip through `heroAccessory.blindfold`
- **Location**: [`RobloxSeedCharacter.tsx:1110-1128`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L1110-L1128) and [`L1477`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L1477)
- **Issue**: `eyeColorPower` and `emissiveEyes` properly check `isBlindfolded` ([`L2228`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L2228)), but `wearingShades` and `details.glasses` do not — they render straight through the blindfold geometry.
- **Patch**: Guard both blocks with `&& !heroAccessory?.blindfold`.

### 3.3 [MEDIUM] `buildClippedRingGeometry` flattens top vertices into degenerate/overlapping rim
- **Location**: [`HeroCharacterAccessories.tsx:218-244`](file:///d:/roblox-remotion/src/components/HeroCharacterAccessories.tsx#L218-L244)
- **Issue**: Clamping `vy = Math.min(yMaxOuter, pos.getY(i) * aspectY)` collapses all upper vertices of the `RingGeometry` onto one horizontal line, creating zero-height/overlapping triangles along the top lid edge on `angry`/`smug`/`tired` faces.
- **Patch**: Clip both the outer and inner arcs cleanly using `Shape`/`Path` or discard upper triangles instead of clamping vertices in place.

### 3.4 [MEDIUM] `surfaceLines` overhang rounded limb corners
- **Location**: [`RobloxSeedCharacter.tsx:1945-1968`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L1945-L1968)
- **Issue**: Straight seam rods of height `0.66–0.84 * size.y` placed at `±(size.x * 0.5 + 0.012)` protrude slightly off the curved shoulders/hips when `bevelStyle="rounded"` (`limbRadius = 0.36`, `torsoRadius = 0.28`).
- **Patch**: Shorten seam height on rounded limbs (`aSize.y * 0.48`, `lSize.y * 0.52`, `tSize.y * 0.62`) or recess X offset by `-0.008` when `!isCrispBevel`.

### 3.5 [MEDIUM] Potential overlap/Z-fighting on Left Arm accessories
- **Location**: [`RobloxSeedCharacter.tsx:1300-1340`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L1300-L1340), [`L1390-1415`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L1390-L1415), [`L1820-1850`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L1820-L1850), [`L2455-2462`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L2455-L2462)
- **Issue**: On the left arm, `outfitTrim.cuffs` (`-0.24`), `details.watch` (`-0.30`), and `heroAccessory.cuffColor` (`-0.34`) sit very close with nearly identical outer radii (`+0.07`, `+0.06`, `+0.075`). Suppress `outfitTrim.cuffs` when `heroAccessory.cuffColor` is provided.

### 3.6 [MEDIUM] `CustomCharacterRig` claw X spacing hardcoded regardless of `armSize[0]`
- **Location**: [`CustomCharacterRig.tsx:798-825`](file:///d:/roblox-remotion/src/components/CustomCharacterRig.tsx#L798-L825)
- **Issue**: Uses fixed `[-0.14, 0, 0.14]` for all archetypes (`beast` width `0.92` vs `scp_anomaly` width `0.42`).
- **Patch**: Use `[-aw * 0.26, 0, aw * 0.26]`.

### 3.7 [LOW] `bevelizeBoxGeometryWithUVs` affine UV fit drops bilinear twist term
- **Location**: [`RobloxSeedCharacter.tsx:167-178`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L167-L178)
- **Issue**: Averages opposing edges into linear `u01`/`v01`, which can slightly skew bevel corners on non-axis-aligned/trapezoidal GLB UV islands. Acceptable for standard R6 outfits, but worth replacing with true bilinear corner interpolation `u(s,t) = (1-s)(1-t)u00 + s(1-t)u10 + (1-s)t u01 + st u11`.

---

## 4. Pose Blending, Walk Path Bugs, & Missing Expressions/Poses

### 4.1 [HIGH] `CustomCharacterRig` omits `legScale` when evaluating `sit` pose
- **Location**: [`CustomCharacterRig.tsx:392-396`](file:///d:/roblox-remotion/src/components/CustomCharacterRig.tsx#L392-L396)
- **Issue**: `evaluatePose('sit', ...)` offsets `torsoPosOffset.y` by `-1.25 * legScale` ([`poses.ts:703`](file:///d:/roblox-remotion/src/animation/poses.ts#L703)). Because `CustomCharacterRig` does not pass `{legScale: spec.legSize[1] / 2.0}`, taller archetypes (`scp_anomaly`: `legSize[1] = 3.15`, `demon`: `2.85`, `shadow_entity`: `2.75`) float noticeably above seats/floors when sitting.
- **Patch**:
```tsx
const legScale = spec.legSize[1] / 2.0;
const p =
  poses && poses.length > 0
    ? evaluatePoseSequence(poses, frame, fps, phaseOffset, pose, {legScale})
    : evaluatePose(pose, frame, fps, phaseOffset, {legScale});
```

### 4.2 [HIGH] `resolveActiveFace` does not sort `expressions` keyframes
- **Location**: [`RobloxSeedCharacter.tsx:798-808`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L798-L808)
- **Issue**: Unlike `evaluatePoseSequence`, `resolveActiveFace` iterates `expressions` in caller order. Unsorted keyframes cause the wrong facial expression to persist.
- **Patch**:
```tsx
function resolveActiveFace(
  baseFace: FaceId | null,
  expressions: FaceKeyframe[] | undefined,
  frame: number,
): FaceId | null {
  if (!expressions || expressions.length === 0) return baseFace;
  let active = baseFace;
  let bestFrame = -Infinity;
  for (const kf of expressions) {
    if (kf.atFrame <= frame && kf.atFrame >= bestFrame) {
      bestFrame = kf.atFrame;
      active = kf.face;
    }
  }
  return active;
}
```

### 4.3 [MEDIUM] `NON_BLINK_FACES` misses `crying` and `silly`
- **Location**: [`RobloxSeedCharacter.tsx:483`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L483)
- **Issue**: All 20 `FaceId` entries in [`catalog.ts:75-96`](file:///d:/roblox-remotion/src/assets/catalog.ts#L75-L96) have matching `FACE_EYE_LAYOUT` entries (good!), but `NON_BLINK_FACES` only lists `['closedSmile', 'calmSmile', 'laugh']`. Blink slats over `crying` tears or asymmetric `silly` eyes can look glitchy.
- **Patch**: Add `'crying'` (and optionally `'silly'`) to `NON_BLINK_FACES`.

### 4.4 [LOW] Missing high-value storytelling poses in `src/animation/poses.ts`
- Currently 24 poses in `POSE_IDS` ([`poses.ts:1-26`](file:///d:/roblox-remotion/src/animation/poses.ts#L1-L26)).
- High-value additions for ages 13–18 Shorts: `crouch`/`sneak`, `kneel`, `fall`/`knockedBack`, `sleep`/`lying`, `fightStance`/`punch`, `holdObject` (two-hand carry), `jump`, `salute`, `bow`, `sitDesk`.

### 4.5 [LOW] `HeroOutfitTextures.tsx` SSR fallback texture uses fake canvas object
- **Location**: [`HeroOutfitTextures.tsx:249-256`](file:///d:/roblox-remotion/src/components/HeroOutfitTextures.tsx#L249-L256)
- **Issue**: When `typeof document === 'undefined'`, `makeSolidFallbackTexture` constructs `Object.assign({width: 1, height: 1}) as HTMLCanvasElement`, which is invalid if ever uploaded to WebGL. Use `THREE.DataTexture(new Uint8Array([r,g,b,255]), 1, 1)` instead.

---

## 5. Non-Human Archetype Coverage Gaps

### 5.1 [HIGH] ~250 lines of dead/unreachable archetype code in `RobloxSeedCharacter.tsx`
- **Location**: [`RobloxSeedCharacter.tsx:66-75`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L66-L75), [`L868-869`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L868-L869), [`L1028-1060`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L1028-L1060), [`L1525-1778`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L1525-L1778)
- **Issue**: `CUSTOM_RIG_ARCHETYPES` contains all 8 non-human archetypes (`demon`, `robot`, `shadow_entity`, `beast`, `angel`, `superhero`, `scp_anomaly`, `cyborg`), so `useCustomRig` is **always `true`** for every archetype except `'human'`. All inline archetype geometry/material branches in `RobloxSeedCharacter.tsx` are dead code and can be deleted to shrink the file by ~300 lines and reduce maintenance confusion.

### 5.2 [LOW] Dropped props when delegating to `CustomCharacterRig`
- **Location**: [`RobloxSeedCharacter.tsx:2619-2637`](file:///d:/roblox-remotion/src/components/RobloxSeedCharacter.tsx#L2619-L2637)
- **Issue**: `heightScale`, `contactShadow`, `bevelSegments`, `armCounter`, `hatPath`, `wearingShades`, `outfitTrim`, and `details` are silently ignored when `useCustomRig` is `true`.

### 5.3 [LOW] Missing archetypes & procedural flags in `CustomCharacterRig.tsx`
- **Location**: [`CustomCharacterRig.tsx:41-194`](file:///d:/roblox-remotion/src/components/CustomCharacterRig.tsx#L41-L194)
- **Gaps**:
  - No `ghost`/`spirit` (translucent floating silhouette), `skeleton`/`undead`, `alien`, `golem`/`titan`, `dragon`, or `zombie` presets.
  - `chestCore` (`L439-456`) and `floatingShards` (`L596-620`) are gated by hardcoded `archetype === '...'` checks instead of `spec` booleans (`chestCore?: boolean; floatingShards?: boolean;`), blocking custom anatomies from toggling them.
  - No emotive eye-brow tilt / blink animation on non-human rigs.
  - Wings/capes/tails do not react dynamically to `pose` velocity (e.g. billowing during `run` or flaring during `angry`/`celebrate`).

---

## Prioritized Action Plan

1. **Immediate (Biggest FPS & Stability Wins)**:
   - Patch **§2.1** (remove per-character `renderFn()`/`gl.render()` calls).
   - Patch **§1.2** (stabilize `customAnatomy` / `geoKey` in `CustomCharacterRig`).
   - Patch **§2.2** (fix `armCounter` dependency array).
   - Patch **§1.1** (dispose all owned procedural geometries & materials in `RobloxSeedCharacter`).
2. **High-Impact Correctness**:
   - Patch **§4.1** (`legScale` in `CustomCharacterRig` `sit` pose).
   - Patch **§4.2** (order-independent `resolveActiveFace`).
   - Patch **§3.1** (`buildHeroUniformBoxGeometry` index/mod-6 guard).
   - Patch **§3.2** (hide `wearingShades`/`glasses` under `blindfold`).
   - Patch **§1.3** (`useDisposeGroup` in `HeroCharacterAccessories`).
3. **Cleanup & Polish**:
   - Remove dead non-human branches (**§5.1**), share `getContactShadowTexture()` (**§1.5**), add `FAST_ROUNDED_SEGMENTS` to `CustomCharacterRig` (**§2.5**), fix claw spacing (**§3.6**), add `clearHeroUniformTextureCache()` (**§1.4**), and add `isSorted` fast path to `evaluatePoseSequence` (**§2.3**).
