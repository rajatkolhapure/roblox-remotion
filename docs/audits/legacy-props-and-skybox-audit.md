# Legacy Props & Skybox Audit Report

Scope: Static audit of 9 components under `src/components/`:
- [`RobloxSkybox.tsx`](file:///d:/roblox-remotion/src/components/RobloxSkybox.tsx) (278 lines)
- [`AuraProps.tsx`](file:///d:/roblox-remotion/src/components/AuraProps.tsx) (356 lines)
- [`BasementDemonProps.tsx`](file:///d:/roblox-remotion/src/components/BasementDemonProps.tsx) (1,236 lines)
- [`SmartboardProps.tsx`](file:///d:/roblox-remotion/src/components/SmartboardProps.tsx) (379 lines)
- [`StoryProps.tsx`](file:///d:/roblox-remotion/src/components/StoryProps.tsx) (930 lines)
- [`PartyProps.tsx`](file:///d:/roblox-remotion/src/components/PartyProps.tsx) (174 lines)
- [`RuleProps.tsx`](file:///d:/roblox-remotion/src/components/RuleProps.tsx) (170 lines)
- [`SchoolPhoneProp.tsx`](file:///d:/roblox-remotion/src/components/SchoolPhoneProp.tsx) (213 lines)
- [`FloatingHeadNumber.tsx`](file:///d:/roblox-remotion/src/components/FloatingHeadNumber.tsx) (72 lines)

No files under `src/` were modified.

---

## Executive Summary

| File | Sharp `<boxGeometry>` | GPU Disposal Leaks | AGENTS.md Policy Violations | Determinism |
| --- | :---: | :---: | --- | :---: |
| `RobloxSkybox.tsx` | 0 | Low (`skyTexCache` unbounded) | Perf: calls `renderFn()`/`gl.render()` on **every frame** | Clean (`frame / 30`) |
| `AuraProps.tsx` | 8 | High (`dialTex` never disposed) | Sharp boxes on AuraMeter, BottleFlipTable, DroppedShades, Seal shades | Clean |
| `BasementDemonProps.tsx` | 1 | High (4 `CanvasTexture`s + 9 `BufferGeometry`s never disposed) | Hardcoded `useCurrentFrame()` animations OK; 1 sharp bezel box | Clean |
| `SmartboardProps.tsx` | 2 | High (3 `CanvasTexture`s + 6 `RoundedBoxGeometry`s never disposed) | 2 sharp boxes; minor | Clean |
| `StoryProps.tsx` | 2 | High (`useRBox` creates `RoundedBoxGeometry` with **zero disposal**) | 2 sharp boxes (TreasureChest seam, Boombox EQ strip) | Clean |
| `PartyProps.tsx` | 5 | None (inline R3F JSX) | 5 sharp boxes (arch pillars, beam, speaker tower, generator cabinet/trim/core) | Clean |
| `RuleProps.tsx` | 4 | High (`SmileStatusBadge` & `CardboardSmileSign` `CanvasTexture`s never disposed) | **CRITICAL**: `SmileStatusBadge` is a floating head badge (banned by AGENTS.md) | Clean |
| `SchoolPhoneProp.tsx` | 0 | High (`bodyGeo` & `tex` never disposed) | Clean geometry; **emoji-free** | Clean |
| `FloatingHeadNumber.tsx` | 0 | **CRITICAL** (regenerates & leaks a new `CanvasTexture` on every frame during animated counters!) | **CRITICAL**: floating head badge directly conflicts with AGENTS.md rule ("NO floating cards, head badges, UI popups, or Unicode emojis") | Clean |

> **Good news on determinism**: Zero `Math.random()`, `Date.now()`, or `useFrame` clock leaks exist in any of the 9 files. All animations are driven deterministically by `useCurrentFrame()`.

---

## 1. AGENTS.md Policy Violations (Floating Badges / Cards)

### 1.1 [CRITICAL] `FloatingHeadNumber.tsx` — Floating head badge + per-frame `CanvasTexture` leak
- **Location**: [`FloatingHeadNumber.tsx:48-70`](file:///d:/roblox-remotion/src/components/FloatingHeadNumber.tsx#L48-L70)
- **Rule conflict**: `AGENTS.md` explicitly forbids *"floating cards, head badges, UI popups, or Unicode emojis — render ONLY clean word-by-word captions (`<ShortsHUD />`)"*. Prefer diegetic `<ArmCounter>` wristband props on the character forearm instead of `<FloatingHeadNumber>`.
- **GPU leak**: When `startValue`/`endValue` animate across frames, `text` changes on every frame, so `useMemo(..., [text, color, label, backgroundColor])` creates a **brand-new `CanvasTexture` every frame** and **never calls `.dispose()`** on the previous texture!
- **Patch (if kept for legacy Shorts)**:
```tsx
useEffect(() => {
  return () => {
    texture.dispose();
  };
}, [texture]);
```

### 1.2 [CRITICAL] `RuleProps.tsx` — `SmileStatusBadge` floating head badge + Unicode symbols
- **Location**: [`RuleProps.tsx:13-66`](file:///d:/roblox-remotion/src/components/RuleProps.tsx#L13-L66)
- **Rule conflict**: `SmileStatusBadge` renders a floating billboard plane above a character's head (and embeds `'✓'` / `'★'` symbols in labels).
- **Recommendation**: Deprecate/remove from new Shorts; keep only behind explicit legacy story imports. Add `useEffect(() => () => tex.dispose(), [tex])` for both `SmileStatusBadge` (`L47`) and `CardboardSmileSign` (`L71`).

---

## 2. Three.js GPU Memory Leaks & Frame-Loop Bottlenecks

### 2.1 [HIGH] `RobloxSkybox.tsx` calls `renderFn()` / `gl.render(scene, camera)` every frame
- **Location**: [`RobloxSkybox.tsx:99-118`](file:///d:/roblox-remotion/src/components/RobloxSkybox.tsx#L99-L118)
- **Issue**: `useLayoutEffect` includes `frame` in its dependency array and invokes `renderFn()`/`gl.render()` on every single frame — duplicating the work already done by R3F's render loop and stacking on top of per-character `gl.render()` calls (see `docs/audits/characters-and-animation-audit.md` §2.1).
- **Secondary bug**: `rotY = (frame / 30) * driftSpeed` ([`L120`](file:///d:/roblox-remotion/src/components/RobloxSkybox.tsx#L120)) hardcodes `30` fps instead of using `useVideoConfig().fps`.
- **Secondary bug**: `alertFlash` ([`L121`](file:///d:/roblox-remotion/src/components/RobloxSkybox.tsx#L121)) also hardcodes frame divisor `4` (varies with fps).
- **Patch**:
```tsx
const {fps} = useVideoConfig();
const safeFps = Math.max(1, fps);
const rotY = (frame / safeFps) * driftSpeed;

// Split toneMapping/environmentIntensity setup from initial delayRender flush:
useLayoutEffect(() => {
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = mode === 'night' ? 1.05 : mode === 'sunset' ? 1.06 : 1.02;
  scene.environmentIntensity =
    mode === 'night' ? 0.25 : mode === 'sunset' ? 0.5 : mode === 'alert' ? 0.3 : 0.45;
}, [mode, gl, scene]);

useLayoutEffect(() => {
  if (skyTex && skyTex.url === url && pendingRef.current !== null) {
    const h = pendingRef.current;
    pendingRef.current = null;
    continueRender(h);
  }
}, [skyTex, url]);
```

### 2.2 [HIGH] `StoryProps.tsx` — `useRBox` leaks every `RoundedBoxGeometry`
- **Location**: [`StoryProps.tsx:69-73`](file:///d:/roblox-remotion/src/components/StoryProps.tsx#L69-L73)
- **Issue**: `useRBox` wraps `new RoundedBoxGeometry(...)` in `useMemo` with **no cleanup `useEffect`**. Across all 19 props in `STORY_PROP_REGISTRY`, dozens of geometries leak whenever props unmount or dimensions change.
- **Patch**:
```tsx
const useRBox = (w: number, h: number, d: number, radius = 0.06, segments = 3) => {
  const geo = useMemo(
    () => new RoundedBoxGeometry(w, h, d, segments, Math.min(radius, w * 0.42, h * 0.42, d * 0.42)),
    [w, h, d, radius, segments],
  );
  useEffect(() => () => geo.dispose(), [geo]);
  return geo;
};
```

### 2.3 [HIGH] Undisposed `CanvasTexture`s & `RoundedBoxGeometry`s in legacy prop modules
Every manual `useMemo(() => new THREE.CanvasTexture(...))` and `useMemo(() => new RoundedBoxGeometry(...))` below lacks a corresponding `useEffect(() => () => resource.dispose(), [resource])`:

| File | Resource | Line(s) |
| --- | --- | --- |
| `AuraProps.tsx` | `dialTex` (`CanvasTexture`) | [L65](file:///d:/roblox-remotion/src/components/AuraProps.tsx#L65) |
| `BasementDemonProps.tsx` | `chalkTex` (`1024×1024` `CanvasTexture`) | [L168](file:///d:/roblox-remotion/src/components/BasementDemonProps.tsx#L168) |
| `BasementDemonProps.tsx` | `leftHornGeo`, `rightHornGeo`, `collarGeo` | [L387-389](file:///d:/roblox-remotion/src/components/BasementDemonProps.tsx#L387-L389) |
| `BasementDemonProps.tsx` | `boxGeo`, `doorGeo`, `lampHousingGeo`, `labelOffTex`, `labelOnTex` | [L598-608](file:///d:/roblox-remotion/src/components/BasementDemonProps.tsx#L598-L608) |
| `BasementDemonProps.tsx` | `leftTex`, `rightTex`, `coverGeo`, `pageBlockGeo`, `spineGeo` | [L946-961](file:///d:/roblox-remotion/src/components/BasementDemonProps.tsx#L946-L961) |
| `BasementDemonProps.tsx` | `tessaTex`, `exposedTex`, `bodyGeo`, `bumpGeo` | [L1185-1197](file:///d:/roblox-remotion/src/components/BasementDemonProps.tsx#L1185-L1197) |
| `SmartboardProps.tsx` | `leakedTex`, `exposedTex`, `bezelGeo` | [L154-158](file:///d:/roblox-remotion/src/components/SmartboardProps.tsx#L154-L158) |
| `SmartboardProps.tsx` | `tex`, `bodyGeo` (`TabletDeviceProp`) | [L239-240](file:///d:/roblox-remotion/src/components/SmartboardProps.tsx#L239-L240) |
| `SmartboardProps.tsx` | `mainGeo`, `pocketGeo` (`BackpackProp`) | [L267-268](file:///d:/roblox-remotion/src/components/SmartboardProps.tsx#L267-L268) |
| `SmartboardProps.tsx` | `bodyGeo`, `routerGeo` (`AudioVisualCartProp`) | [L316-317](file:///d:/roblox-remotion/src/components/SmartboardProps.tsx#L316-L317) |
| `SchoolPhoneProp.tsx` | `bodyGeo`, `tex` | [L185-186](file:///d:/roblox-remotion/src/components/SchoolPhoneProp.tsx#L185-L186) |
| `RuleProps.tsx` | `tex` (`SmileStatusBadge` & `CardboardSmileSign`) | [L47](file:///d:/roblox-remotion/src/components/RuleProps.tsx#L47), [L71](file:///d:/roblox-remotion/src/components/RuleProps.tsx#L71) |

- **Recommended shared helper**: Add `src/components/useDispose.ts`:
```ts
import {useEffect} from 'react';

export function useDispose(resource: {dispose: () => void} | null | undefined): void {
  useEffect(() => {
    return () => {
      resource?.dispose();
    };
  }, [resource]);
}
```
And for `BasementDemonProps.tsx` (`BreakerBoxAndFloodlightsProp` & `LivestreamPhoneProp`), avoid eagerly generating **both** textures on mount (`labelOffTex` + `labelOnTex`, `tessaTex` + `exposedTex`) when only one mode is active, or cache them at module scope with a shared key.

### 2.4 [LOW] `SmartboardProps.tsx` — `BackpackProp` & `AudioVisualCartProp` SSR safety
- `makeAuraDialTexture`, `makeChalkCircleTexture`, `makeBreakerLabelTexture`, `makeSpellbookPageTexture`, `makeLivestreamPhoneTexture`, `makeSmartboardTexture`, `makeDeviceScreenTexture`, `makeBadgeTexture`, and `makePhonePhotoTexture` all call `document.createElement('canvas')` without checking `typeof document === 'undefined'`. Fine in Remotion Chromium rendering, but would throw in pure Node/SSR unit tests.

---

## 3. Sharp `<boxGeometry>` Violations (AGENTS.md Visual Standard)

Summary of all **22** sharp `<boxGeometry>` occurrences across the 9 files:

| File | Line | Element | Suggested `RoundedBoxGeometry` Args |
| --- | :---: | --- | --- |
| `AuraProps.tsx` | [L77](file:///d:/roblox-remotion/src/components/AuraProps.tsx#L77) | `TownHallAuraMeter` backing frame `[4.4, 4.4, 0.45]` | `(4.4, 4.4, 0.45, 3, 0.10)` |
| `AuraProps.tsx` | [L92](file:///d:/roblox-remotion/src/components/AuraProps.tsx#L92) | `TownHallAuraMeter` dial needle `[0.14, 1.45, 0.06]` | `(0.14, 1.45, 0.06, 2, 0.02)` |
| `AuraProps.tsx` | [L227](file:///d:/roblox-remotion/src/components/AuraProps.tsx#L227) | `ActualSealProp` shades left lens `[0.34, 0.2, 0.08]` | `(0.34, 0.2, 0.08, 2, 0.03)` |
| `AuraProps.tsx` | [L231](file:///d:/roblox-remotion/src/components/AuraProps.tsx#L231) | `ActualSealProp` shades right lens `[0.34, 0.2, 0.08]` | `(0.34, 0.2, 0.08, 2, 0.03)` |
| `AuraProps.tsx` | [L235](file:///d:/roblox-remotion/src/components/AuraProps.tsx#L235) | `ActualSealProp` shades bridge `[0.22, 0.06, 0.06]` | `(0.22, 0.06, 0.06, 2, 0.02)` |
| `AuraProps.tsx` | [L294](file:///d:/roblox-remotion/src/components/AuraProps.tsx#L294) | `BottleFlipTableProp` tabletop `[2.0, 0.2, 1.4]` | `(2.0, 0.2, 1.4, 3, 0.06)` |
| `AuraProps.tsx` | [L304](file:///d:/roblox-remotion/src/components/AuraProps.tsx#L304) | `BottleFlipTableProp` table leg `[0.16, 1.24, 0.16]` | `(0.16, 1.24, 0.16, 2, 0.03)` |
| `AuraProps.tsx` | [L343-353](file:///d:/roblox-remotion/src/components/AuraProps.tsx#L343-L353) | `DroppedShadesProp` (3 meshes) | `(0.32, 0.16, 0.07, 2, 0.025)` / `(0.22, 0.05, 0.05, 2, 0.015)` |
| `BasementDemonProps.tsx` | [L779](file:///d:/roblox-remotion/src/components/BasementDemonProps.tsx#L779) | Floodlight reflector bezel `[1.36, 0.68, 0.06]` | `(1.36, 0.68, 0.06, 2, 0.02)` |
| `SmartboardProps.tsx` | [L279](file:///d:/roblox-remotion/src/components/SmartboardProps.tsx#L279) | `BackpackProp` top handle `[0.26, 0.12, 0.08]` | `(0.26, 0.12, 0.08, 2, 0.025)` |
| `SmartboardProps.tsx` | [L337](file:///d:/roblox-remotion/src/components/SmartboardProps.tsx#L337) | `AudioVisualCartProp` LED bar `[0.58, 0.07, 0.03]` | `(0.58, 0.07, 0.03, 2, 0.012)` |
| `StoryProps.tsx` | [L548](file:///d:/roblox-remotion/src/components/StoryProps.tsx#L548) | `TreasureChestProp` gold trim seam `[1.56, 0.05, 1.0]` | `useRBox(1.56, 0.05, 1.0, 0.018, 2)` |
| `StoryProps.tsx` | [L737](file:///d:/roblox-remotion/src/components/StoryProps.tsx#L737) | `BoomboxProp` EQ strip `[0.32, 0.045, 0.02]` | `useRBox(0.32, 0.045, 0.02, 0.008, 2)` |
| `PartyProps.tsx` | [L25](file:///d:/roblox-remotion/src/components/PartyProps.tsx#L25) | `DiscoStreetRig` pillar `[0.38, 10.4, 0.38]` | `(0.38, 10.4, 0.38, 2, 0.06)` |
| `PartyProps.tsx` | [L30](file:///d:/roblox-remotion/src/components/PartyProps.tsx#L30) | `DiscoStreetRig` crossbar `[12.0, 0.42, 0.42]` | `(12.0, 0.42, 0.42, 2, 0.08)` |
| `PartyProps.tsx` | [L96](file:///d:/roblox-remotion/src/components/PartyProps.tsx#L96) | `PartySpeakerTower` cabinet `[1.65, 3.0, 1.35]` | `(1.65, 3.0, 1.35, 3, 0.10)` |
| `PartyProps.tsx` | [L133](file:///d:/roblox-remotion/src/components/PartyProps.tsx#L133) | `PartyPowerGenerator` cabinet `[2.3, 2.9, 1.5]` | `(2.3, 2.9, 1.5, 3, 0.10)` |
| `PartyProps.tsx` | [L138, L143](file:///d:/roblox-remotion/src/components/PartyProps.tsx#L138-L143) | `PartyPowerGenerator` trim & core | `(2.46, 0.5, 1.66, 3, 0.08)` / `(0.8, 0.9, 0.12, 2, 0.04)` |
| `RuleProps.tsx` | [L101](file:///d:/roblox-remotion/src/components/RuleProps.tsx#L101) | `CardboardSmileSign` `[1.38, 1.28, 0.08]` | `(1.38, 1.28, 0.08, 2, 0.02)` |
| `RuleProps.tsx` | [L114-122](file:///d:/roblox-remotion/src/components/RuleProps.tsx#L114-L122) | `SteelBeamProp` I-beam (3 meshes) | `(4.6, 0.45, 0.45, 2, 0.05)` / `(4.6, 0.1, 0.7, 2, 0.025)` |

> **Note**: In `BasementDemonProps.tsx` (`DemonHornsAndAuraProp`), the custom curved horn `BufferGeometry` uses `computeVertexNormals()` cleanly with capped tips — visually great, just needs `useEffect` disposal on `leftHornGeo`, `rightHornGeo`, and `collarGeo`.

---

## Prioritized Action Plan

1. **Immediate (FPS & Leaks)**:
   - Remove per-frame `renderFn()`/`gl.render()` from `RobloxSkybox.tsx:99-118` and fix hardcoded `/ 30` fps.
   - Add `useDispose` cleanup to `StoryProps.tsx` (`useRBox`) and all `CanvasTexture` / `RoundedBoxGeometry` memos in `FloatingHeadNumber.tsx`, `AuraProps.tsx`, `BasementDemonProps.tsx`, `SmartboardProps.tsx`, `SchoolPhoneProp.tsx`, and `RuleProps.tsx`.
2. **Policy Compliance**:
   - Mark `FloatingHeadNumber.tsx` and `RuleProps.tsx` (`SmileStatusBadge`) as `@deprecated` (legacy only) so new Shorts never violate the AGENTS.md "NO floating cards/head badges" rule.
3. **Visual Polish**:
   - Replace the 22 sharp `<boxGeometry>` occurrences above with memoized+disposed `RoundedBoxGeometry` (starting with the largest hero silhouettes in `PartyProps.tsx` and `AuraProps.tsx`).
