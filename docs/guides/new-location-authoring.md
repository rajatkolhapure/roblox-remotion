# New 3D Location Authoring Guide

Step-by-step checklist to build, lint, register, camera-clamp, and visually verify a reusable 3D location in `roblox-remotion`.

---

## 1. File Naming & Component Contract

Create `src/locations/<LocationName>.tsx`:

- **Clear naming:** Suffix/wording matters — [`scripts/validate-location-rules.mjs`](../../scripts/validate-location-rules.mjs) classifies exterior vs interior by filename pattern (`Exterior`, `Rooftop`, `Street`, `Beach`, etc. vs `Interior`, `Ward`, `Library`, `Gymnasium`, `Arcade`, `Prison`, etc.). Exteriors trigger a required `<RobloxSkybox />` check; interiors trigger a `ROOM_CAMERA_BOUNDS` check.
- **Exports:** Match [`src/locations/index.ts`](../../src/locations/index.ts) conventions:
  - Named React component: `export const MyLocation: React.FC<MyLocationProps> = ...`
  - Props type: `export interface MyLocationProps` (or `export type MyLocationProps`)
  - *(Interiors)* Export `export const MY_LOCATION_CAMERA_BOUNDS = {minX, maxX, minY, maxY, minZ, maxZ} as const;` and include a comment block noting inner wall planes and the clear center stage coords.
- **Grounded stage:** Place the main playable floor top surface at **`y = 0`**. Keep all furniture, planters, pillars, and props seated flush on `y = 0` (no floating gaps).

---

## 2. Geometry, PBR Materials & Skybox Rules

### Rounded Geometry (Zero Sharp Boxes)
- **Never** use `<boxGeometry>` or `new THREE.BoxGeometry()`.
- Build a local `RBox` helper backed by `RoundedBoxGeometry` from `three/examples/jsm/geometries/RoundedBoxGeometry.js`:
  - Default **`radius >= 0.08`** (recommended `0.09`) and **`segments = 4`**.
  - Clamp radius to avoid invalid geometry on thin panels: `Math.min(radius, args[0] * 0.4, args[1] * 0.4, args[2] * 0.4)`.
  - Dispose memoized geometries cleanly on unmount so Remotion renders never leak GPU memory:
    ```tsx
    const RBox: React.FC<{
      args: [number, number, number];
      radius?: number;
      segments?: number;
      position?: [number, number, number];
      rotation?: [number, number, number];
      castShadow?: boolean;
      receiveShadow?: boolean;
      children?: React.ReactNode;
    }> = ({args, radius = 0.09, segments = 4, position, rotation, castShadow = true, receiveShadow = true, children}) => {
      const geo = useMemo(() => {
        const r = Math.min(radius, args[0] * 0.4, args[1] * 0.4, args[2] * 0.4);
        return new RoundedBoxGeometry(args[0], args[1], args[2], segments, r);
      }, [args[0], args[1], args[2], radius, segments]);
      useEffect(() => () => geo.dispose(), [geo]);
      return (
        <mesh geometry={geo} position={position} rotation={rotation} castShadow={castShadow} receiveShadow={receiveShadow}>
          {children}
        </mesh>
      );
    };
    ```
  - Note: Legacy locations using `segments = 3` (e.g., `SchoolClassroom.tsx`) trigger warnings in the validator; all new locations should default to `segments = 4`.

### Procedural PBR Surfaces (`<NoiseMaterial />`)
- Import `{NoiseMaterial}` from `../materials/robloxMaterials` ([`src/materials/robloxMaterials.tsx`](../../src/materials/robloxMaterials.tsx)) instead of flat untextured `<meshStandardMaterial>` on walls, floors, wood, concrete, stone, fabric, or metal.
- Available `kind` values:
  `'grass' | 'asphalt' | 'concrete' | 'brick' | 'stucco' | 'wood' | 'roof' | 'foliage' | 'bark' | 'metal' | 'studs' | 'fabric'`
- In CI fast-render mode (`REMOTION_FAST_RENDER=1`), `<NoiseMaterial />` automatically omits bump/normal/roughness maps for CPU speed while keeping the tinted procedural `map`.
- Set architectural materials matte (`roughness ~0.78–0.92`, low `metalness`) unless actually metallic or glass.

### Skybox & Lighting (Exteriors Mandatory)
- Every exterior location **must** render `<RobloxSkybox mode={...} />` (`'day' | 'night' | 'sunset' | 'alert'`).
- It configures the 360° panoramic cloud dome, `ACESFilmicToneMapping`, `PMREMGenerator` `RoomEnvironment` IBL (skipped when `IS_FAST_RENDER`), fog, key/fill/rim directional lights, and `delayRender` synchronization.
- Interiors should use layered practical fixtures (ceiling panels, sconces, banker lamps, glowing signs) plus balanced key/fill/rim light contrast—no flat ambient wash.

### Scale, Clear Stage & World Density
- Characters render at **`DEFAULT_CHARACTER_SCALE = 0.544` (`~2.96` units tall)** (defined in [`src/components/RobloxSeedCharacter.tsx`](../../src/components/RobloxSeedCharacter.tsx)).
- Proportion architecture realistically against `2.96`-unit characters: doors **`~4.1`** high, residential stories **`~9.5–12`**, trees **`~9–11`**.
- Leave a clear center stage with main actor slots spaced **`>= 2.6` units apart** (`>= 3.2` when moving/gesturing; `location-presets.mjs` standard is **`>= 2.8`**).
- Populate **3–6 background extra positions** (`bgSlots`) plus **foreground and midground 3D props** (baseboards, window sills/frames, railings, plants, benches, lighting fixtures) so shots never look sparse.
- **Zero** floating cards, head badges, UI popups, emojis, or gibberish canvas text.

---

## 3. Lint & Typecheck

Run the zero-dependency rule validator ([`scripts/validate-location-rules.mjs`](../../scripts/validate-location-rules.mjs)) and TypeScript compiler (use `npm.cmd` / `npx.cmd` on Windows PowerShell):

```powershell
# Summary table (checks Box, RBox, R<.08, Seg<4, Noise, Sky, Exp, Idx, Bnd)
node scripts/validate-location-rules.mjs

# Strict mode (exits 1 on any WARN, including missing index.ts or ROOM_CAMERA_BOUNDS)
node scripts/validate-location-rules.mjs --strict

# Machine-readable JSON (for CI)
node scripts/validate-location-rules.mjs --json

# TypeScript check
npm.cmd run typecheck
```

Fix every `ERROR` (sharp `<boxGeometry>`, missing `RoundedBoxGeometry`, missing `<NoiseMaterial />`, exterior missing `<RobloxSkybox />`, missing exports) before registering.

---

## 4. Camera Clamping (`src/camera/shotSystem.ts`)

For every interior location (or semi-enclosed rooftop/courtyard with tight walls):

1. Add `'MyLocation'` to the `RoomCameraId` union in [`src/camera/shotSystem.ts`](../../src/camera/shotSystem.ts).
2. Add an entry to `ROOM_CAMERA_BOUNDS` inset **~0.5–0.9 units inward** from inner wall faces, shelving, wainscoting, pillars, and ceiling fixtures:
   ```ts
   MyLocation: {
     minX: -9.4,
     maxX: 9.4,
     minY: 0.8,
     maxY: 10.6,
     minZ: -9.4,
     maxZ: 10.8,
   },
   ```
   *(Note: [`DynamicStoryShort.tsx`](../../src/scenes/DynamicStoryShort.tsx) additionally passes `margin: 0.45` when calling `clampCameraShot(cam, {...ROOM_CAMERA_BOUNDS[boundsKey], margin: 0.45})`, so leave enough interior room for cameras to sit comfortably at `distance ~8.4–17.5` without hitting walls.)*
3. Pass `bounds` into shot helpers (`composeCharacterShot`, `composeGroupShot`, `composeTrackingShot`, `interpolateShot` — which defaults to `smootherstep` easing). When `lookAt` is inside bounds, `clampCameraShot` ray-pulls `pos` inward along the `lookAt → camera` vector to preserve the framing angle (falling back to axis clamping if `rayDist < min(2.0, origDist * 0.45)` or if `lookAt` is outside bounds).

---

## 5. Registration Checklist (4 Files)

Wire the new location into all four places so dynamic story generation, mood variants, and bounds clamping work end-to-end:

### A. [`src/locations/index.ts`](../../src/locations/index.ts)
Re-export the component and props type:
```ts
export {MyLocation, type MyLocationProps} from './MyLocation';
```

### B. [`src/locations/sceneVariants.ts`](../../src/locations/sceneVariants.ts)
1. Add `'MyLocation'` to the `BaseLocationId` union.
2. Add its entry to `REALISTIC_BASE_LOCATIONS`:
   ```ts
   MyLocation: {title: 'Display Title', isExterior: false, primaryColor: '#2563eb'},
   ```
   All 9 `MOOD_PACKS` (`Morning`, `Day`, `GoldenHour`, `Sunset`, `EveningRush`, `Night`, `RainyStorm`, `CampusEvent`, `WeekendHangout`) auto-generate into `SCENE_VARIANTS['MyLocation_<Suffix>']`.

### C. [`scripts/location-presets.mjs`](../../scripts/location-presets.mjs)
1. Add a preset entry to `BASE_LOCATION_PRESETS`:
   - `id`, `label`, `isInterior`
   - `boundsKey` *(interiors only — must match `RoomCameraId`)*
   - `slots`: `{center, left, right, back}` with `{pos: [x, y, z], rotY}` spaced **`>= 2.8` units** apart
   - `bgSlots`: 3–6 `{pos, rotY, pose, face}` background extras
   - `cameras`: `establishingWide`, `centerMedium`, `leftMedium`, `rightMedium` — each with `start` and `end` `{pos, lookAt, fov}` pre-verified inside `ROOM_CAMERA_BOUNDS`
2. Append `'MyLocation'` to `BASE_LOCATION_IDS` so `REALISTIC_MOOD_PACKS` auto-expands all 9 variants into `LOCATION_PRESETS` and `LOCATION_IDS` (used directly by `scripts/generate-daily-story.mjs`).
3. *(Optional)* Add `'MyLocation'` to `preferredLocations` inside relevant genres in `scripts/generate-daily-story.mjs`.

### D. [`src/scenes/DynamicStoryShort.tsx`](../../src/scenes/DynamicStoryShort.tsx)
1. Import `MyLocation` from `'../locations'`.
2. *(Interiors)* Add `MyLocation: 'MyLocation'` to `INTERIOR_BOUNDS_KEYS` so automatic wall-occlusion clamping runs on every beat.
3. Add the render branch inside the scene JSX:
   ```tsx
   {location === 'MyLocation' && <MyLocation /* mood/dimmed props if supported */ />}
   ```

Keep `REALISTIC_BASE_LOCATIONS` (`sceneVariants.ts`), `BASE_LOCATION_IDS` (`location-presets.mjs`), `INTERIOR_BOUNDS_KEYS` (`DynamicStoryShort.tsx`), and `ROOM_CAMERA_BOUNDS` (`shotSystem.ts`) strictly in sync.

---

## 6. Mandatory Preview Still Inspection (Before Full Render)

Never start a full MP4 render until preview stills are visually inspected via `read_file`:

```powershell
# 1. Required ~9-second check (beat 3-4, frame 270 @ 30fps)
npx.cmd remotion still src/index.ts DynamicStoryShort out/check-beat3.png --frame=270 --gl=angle

# 2. Required check for EVERY interior shot (swap <N> for each interior beat midpoint)
npx.cmd remotion still src/index.ts DynamicStoryShort out/check-interior-1.png --frame=<N> --gl=angle
```

### Visual QA Checklist
- [ ] **No wall/ceiling occlusion:** Camera never sits behind a wall, pillar, doorframe, or prop in any interior shot.
- [ ] **Environment-first framing:** `veryWideEstablishing` (8–15% char height), `establishingWide` (12–22%), `fullBody` (20–35%), `medium` (35–50%), `closeUp` (rarely >60%).
- [ ] **Character grounding & spacing:** Feet touch `y = 0` cleanly; actors spaced `>= 2.6` units (`>= 3.2` when moving) with zero arm/body clipping.
- [ ] **Rounded PBR craft:** Visible rounded bevels (`radius >= 0.08`, `segments = 4`), textured matte `NoiseMaterial` surfaces, layered architectural trim, rich foreground/midground props, and 3–6 background extras.
- [ ] **Lighting & atmosphere:** Strong key/rim contrast; exteriors show `<RobloxSkybox />` cloud dome and matching fog.
- [ ] **Clean frame:** Zero floating cards, head badges, UI popups, emojis, or gibberish canvas text.
- [ ] **Final gates:** `node scripts/validate-location-rules.mjs --strict` reports `PASS` and `npm.cmd run typecheck` exits `0`.
