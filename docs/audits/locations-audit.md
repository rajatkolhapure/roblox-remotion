# Locations Audit Report (`src/locations/*.tsx`)

> **Scope**: All **27** `.tsx` location files in `src/locations/` (26 exported in `src/locations/index.ts` + 1 unexported `CursedAuctionHall.tsx`), cross-checked against `src/camera/shotSystem.ts` (`ROOM_CAMERA_BOUNDS`), `src/config/renderMode.ts`, and repository visual standards in `AGENTS.md`.
>
> **No files under `src/` were modified.**

---

## Executive Summary

| Check | Status | Summary |
|---|---|---|
| **(1a) Raw `<boxGeometry>`** | **PASS (0 / 27)** | Zero raw `<boxGeometry>` tags across all 27 location files. Every box uses a local `RBox` or `RoundedMesh` wrapper around `RoundedBoxGeometry`. |
| **(1b) `RoundedBoxGeometry` `segments >= 4`** | **WARN (13 / 27)** | 12 files hardcode default `segments = 3` in `RBox`/`RoundedMesh`; `DanielBedroom.tsx` has 4 inline `segments={3}` overrides; `CursedAuctionHall.tsx` uses `FAST_PROP_SEGMENTS` (`3` in fast mode, `4` otherwise). |
| **(1c) `RoundedBoxGeometry` `radius >= 0.08` on large geometry (`minDim >= 0.4`)** | **WARN (15 / 27)** | 47 `RBox`/`RoundedMesh` instances with `minDim >= 0.4` pass `radius < 0.08` (`0.03–0.07`). Thin trims/molding (`minDim < 0.4`) are intentionally clamped by `Math.min(radius, dim * 0.28..0.4)` and excluded from high-priority action. |
| **(2) `NoiseMaterial` / procedural PBR** | **WARN (10 / 27)** | All 27 files use `<NoiseMaterial>` heavily on primary architecture. However, 10 files still contain flat matte `<meshStandardMaterial>` (no `NoiseMaterial`, no `map`/`bumpMap`, no `emissive`/`transparent`, low `metalness`) on visible surfaces like road markings, curbs, chalkboards, walls, concrete, or props. |
| **(3) `ROOM_CAMERA_BOUNDS` coverage** | **FAIL (1 / 20 interiors)** | All 19 exported interiors have entries in `ROOM_CAMERA_BOUNDS` (21 keys total, including 3 sub-rooms for `MansionInterior`). **`CursedAuctionHall.tsx`** is **missing from both `ROOM_CAMERA_BOUNDS` (`src/camera/shotSystem.ts`) and `src/locations/index.ts`**. |
| **(4) Exterior `<RobloxSkybox />`** | **PASS (7 / 7 exteriors)** | All 7 exteriors (`CelestialSanctuary`, `CyberNeonArena`, `MansionNeighborhood`, `RooftopSunset`, `SchoolExterior`, `ShadowForest`, `SinTowerStreet`) mount `<RobloxSkybox />`. The 10 files with `<color attach="background" />` instead of `<RobloxSkybox />` are all enclosed interiors. |
| **(5) Prop/furniture density & clipping** | **WARN (6 sparse)** | 6 locations are noticeably sparse (`InvertedAbyssBasement`, `ShadowForest`, `IndoorLoungeCorner`, `CafeteriaInterior`, `RooftopSunset`, `SinTowerStreet`) and rely on few repeating modules or large open spans. Several files also lack `geo.dispose()` cleanup in `RBox`/`RoundedMesh` (`useEffect`). |

---

## Prioritized Findings

### P0 — Missing Interior Camera Bounds & Export

1. **`src/locations/CursedAuctionHall.tsx`** — Not registered in `ROOM_CAMERA_BOUNDS` or `src/locations/index.ts`
   - **Severity**: **P0 (Wall-Occlusion / Integration Bug)**
   - **Evidence**:
     - Not exported in `src/locations/index.ts` (lines 1–43).
     - No key in `RoomCameraId` or `ROOM_CAMERA_BOUNDS` in `src/camera/shotSystem.ts` (lines 38–252).
     - Actual interior geometry in `src/locations/CursedAuctionHall.tsx`:
       - Floor top: `y = 0` (`args={[26.8, 0.6, 27.8]}`, `position={[0, -0.3, 0.5]}`)
       - Back Gothic stone wall: `z = -12.9` (depth `0.9`, inner face `z ≈ -12.45`)
       - Side walls: `x = ±12.8` (width `0.9`, inner face `x ≈ ±12.35`; balcony inner rail at `±10.9`, wainscoting inner face `±12.1`)
       - Coffered ceiling: `y = 12.55` (depth `0.7`, bottom face `y = 12.2`; beams at `y = 11.95`, bottom `11.67`)
   - **Fix Recipe**:
     1. Add `'CursedAuctionHall'` to `RoomCameraId` in `src/camera/shotSystem.ts` and add:
        ```ts
        // CursedAuctionHall: walls at x=+-12.8 (wainscoting +-12.1, balconies +-10.9), back wall z=-12.9, front open z~+13.8, ceiling y=12.2 (beams 11.67)
        CursedAuctionHall: {
          minX: -10.4,
          maxX: 10.4,
          minY: 0.9,
          maxY: 11.0,
          minZ: -11.6,
          maxZ: 12.6,
        },
        ```
     2. Export `{CursedAuctionHall, type CursedAuctionHallProps}` from `src/locations/index.ts`.

---

### P1 — `RoundedBoxGeometry` `segments < 4` Defaults

Every file below defaults `RBox`/`RoundedMesh` to `segments = 3` instead of the `segments >= 4` standard (noticeable faceting on rounded pillars, counters, and hero props):

| File | Exact Line | Current | Fix Recipe |
|---|---|---|---|
| `src/locations/BakeryInterior.tsx` | L20 | `segments = 3` | Change default to `segments = 4` (or `FAST_PROP_SEGMENTS`). |
| `src/locations/CafeteriaInterior.tsx` | L19 | `segments = 3` | Change default to `segments = 4`. |
| `src/locations/IndoorLoungeCorner.tsx` | L19 | `segments = 3` | Change default to `segments = 4`. |
| `src/locations/MansionInterior.tsx` | L19 (`RoundedMesh`) | `segments = 3` | Change default to `segments = 4`. |
| `src/locations/MansionNeighborhood.tsx` | L19 (`RoundedMesh`) | `segments = 3` | Change default to `segments = 4`. |
| `src/locations/MayorsVault.tsx` | L19 | `segments = 3` | Change default to `segments = 4`. |
| `src/locations/RooftopSunset.tsx` | L18 | `segments = 3` | Change default to `segments = 4`. |
| `src/locations/SchoolBasement.tsx` | L19 | `segments = 3` | Change default to `segments = 4`. |
| `src/locations/SchoolClassroom.tsx` | L19 | `segments = 3` | Change default to `segments = 4`. |
| `src/locations/SchoolExterior.tsx` | L19 | `segments = 3` | Change default to `segments = 4`. |
| `src/locations/SchoolHallway.tsx` | L18 | `segments = 3` | Change default to `segments = 4`. |
| `src/locations/SecretSleepBunker.tsx` | L18 | `segments = 3` | Change default to `segments = 4`. |
| `src/locations/VIPLounge.tsx` | L22 | `segments = 3` | Change default to `segments = 4`. |
| `src/locations/DanielBedroom.tsx` | 4 inline overrides | `segments={3}` | Remove overrides or raise to `segments={4}` (default is already `4`). |
| `src/locations/CursedAuctionHall.tsx` | L20 | `segments = FAST_PROP_SEGMENTS` | Acceptable for CI (`REMOTION_FAST_RENDER=1` -> `3`, normal -> `4`). |

---

### P1 — `RoundedBoxGeometry` `radius < 0.08` on Large Geometry (`minDim >= 0.4`)

Only structural/furniture meshes with smallest dimension `>= 0.4` are flagged here (thin molding/trims where `minDim < 0.4` are intentionally clamped by the wrapper).

| File | Count | Exact Lines (`radius`, `minDim`) | Fix Recipe |
|---|---|---|---|
| `src/locations/MansionNeighborhood.tsx` | 10 | L174 (`r=0.06, min=0.5`), L362 (`r=0.05, min=0.75`), L373 (`r=0.04, min=0.4`), L424 (`r=0.06, min=0.42`), L480 (`r=0.05, min=0.55`), L506 (`r=0.05, min=1.6`), L517 (`r=0.06, min=1.5`), L548 (`r=0.06, min=0.85`), L568 (`r=0.06, min=0.45`), L581 (`r=0.06, min=0.48`) | Raise `radius` to `0.08`–`0.12` (omit prop to inherit default `0.1`). |
| `src/locations/SchoolBasement.tsx` | 9 | L161 (`r=0.04`), L206 (`r=0.03, min=0.72`), L209 (`r=0.04, min=0.64`), L212 (`r=0.03, min=0.58`), L215 (`r=0.03, min=0.45`), L218 (`r=0.03, min=0.62`), L604 (`r=0.04, min=0.42`), L607 (`r=0.04, min=0.42`), L610 (`r=0.04, min=0.44`) | Raise `radius` to `0.08`–`0.10` on boxes/crates/props. |
| `src/locations/BakeryInterior.tsx` | 4 | L207 (`r=0.05, min=0.5`), L214 (`r=0.07, min=0.7`), L218 (`r=0.07, min=0.7`), L222 (`r=0.07, min=0.7`) | Raise timber beams and back brick walls to `radius={0.08}`–`0.10`. |
| `src/locations/SchoolExterior.tsx` | 4 | L252 (`r=0.06, min=0.7`), L262 (`r=0.05, min=0.45`), L265 (`r=0.06, min=0.65`), L339 (`r=0.06, min=0.7`) | Raise to `radius={0.08}`–`0.10`. |
| `src/locations/MansionInterior.tsx` | 3 | L517 (`r=0.05, min=1.4`), L525 (`r=0.05, min=0.85`), L528 (`r=0.05, min=0.85`) | Raise furniture/arch pieces to `radius={0.09}`–`0.12`. |
| `src/locations/SchoolHallway.tsx` | 3 | L217 (`r=0.04, min=0.4`), L220 (`r=0.04, min=0.4`), L223 (`r=0.04, min=0.4`) | Raise to `radius={0.08}`. |
| `src/locations/SecretAuraFarm.tsx` | 3 | L109 (`r=0.07, min=1.05`), L218 (`r=0.07, min=0.55`), L306 (`r=0.07, min=0.9`) | Raise to `radius={0.08}`–`0.10`. |
| `src/locations/VIPLounge.tsx` | 3 | L236 (`r=0.06, min=0.48`), L303 (`r=0.05, min=0.68`), L608 (`r=0.06, min=1.35`) | Raise scanner/bar counter bodies to `radius={0.08}`–`0.10`. |
| `src/locations/CyberNeonArena.tsx` | 2 | L185 (`r=0.07, min=0.95`), L188 (`r=0.07, min=0.75`) | Raise to `radius={0.09}`. |
| `src/locations/CafeteriaInterior.tsx` | 1 | L125 (`r=0.06, min=0.72`) | Raise back wainscoting wall to `radius={0.08}`. |
| `src/locations/DanielBedroom.tsx` | 1 | L313 (`r=0.07, min=1.6`) | Raise to `radius={0.1}`. |
| `src/locations/PrincipalsOffice.tsx` | 1 | L162 (`r=0.06, min=0.56`) | Raise to `radius={0.08}`. |
| `src/locations/SCPContainmentLab.tsx` | 1 | L161 (`r=0.07, min=0.65`) | Raise to `radius={0.08}`. |
| `src/locations/ShadowForest.tsx` | 1 | L142 (`r=0.06, min=0.42`) | Raise gate lantern frame to `radius={0.08}` (or keep subtle bevel if intended). |
| `src/locations/SinTowerStreet.tsx` | 1 | L127 (`r=0.06, min=0.4`) | Raise to `radius={0.08}`. |

---

### P2 — Matte `<meshStandardMaterial>` Missing `<NoiseMaterial />`

> **Note**: Intentional metallic gold/steel/glass materials (`metalness >= 0.45` or `emissive`/`transparent`) — such as all 11 gold accents in `CelestialSanctuary.tsx` (L101–L522) and the metallic steel/grate materials in `InvertedAbyssBasement.tsx` (L107–L157) — are **excluded** from matte violations. The table below flags flat matte surfaces that benefit from procedural `<NoiseMaterial />`.

| File | Exact Lines | Current Flat Material | Fix Recipe |
|---|---|---|---|
| `src/locations/SchoolHallway.tsx` | L59, L106, L109, L112, L277 | `#1e293b` (`r=0.5`), `#fef08a`/`#f8fafc`/`#bae6fd` (`r=0.75`), `#f8fafc` (`r=0.3`) | Replace L59 with `<NoiseMaterial kind="metal" />` or `"concrete"`/`"wood"`; replace paper notes (L106/109/112) with `<NoiseMaterial kind="plaster" />` or subtle canvas textures. |
| `src/locations/SinTowerStreet.tsx` | L83, L128, L132, L154 | `#facc15` road lane (`r=0.6`), `#090d16` matte dark (`r=0.95`), `#cbd5e1` (`r=0.5, m=0.3`), `#0f172a` (`r=0.85`) | Replace road lines with `<NoiseMaterial kind="asphalt" color="#facc15" />`, dark concrete/walls with `<NoiseMaterial kind="concrete" />`. |
| `src/locations/DanielBedroom.tsx` | L407, L502, L518, L521 | `#020308` (`r=1`), `#090d16` (`r=0.9`), `#ef4444` (`r=0.4`), `#94a3b8` (`r=0.4`) | Use `<NoiseMaterial kind="wood" />` / `"fabric"` / `"plastic"` on visible matte props (L407 recessed dark shadow cavity can stay flat). |
| `src/locations/SchoolClassroom.tsx` | L317, L523, L527 | `#facc15` (`r=0.5`), `#f8fafc` (`r=0.9`), `#fde047` (`r=0.9`) | Use `<NoiseMaterial kind="plaster" />` or `"fabric"` for sticky notes/papers and matte yellow props. |
| `src/locations/MansionInterior.tsx` | L174, L387, L458, L477 | `#2b160c` (`r=0.15`), `#030407` (`r=0.95`), `#05060a`, `#050508` (`r=0.95`) | Convert visible dark wood (L174) to `<NoiseMaterial kind="wood" />` (low roughness if varnished); dark backing planes (L387/458/477) can stay dark matte. |
| `src/locations/SchoolExterior.tsx` | L231, L286 | `#f8fafc` (`r=0.7`), `#f8fafc` (`r=0.3`) | Replace with `<NoiseMaterial kind="plaster" />` or `"concrete"`. |
| `src/locations/MansionNeighborhood.tsx` | L308, L510 | `#cbd5e1` (`r=0.6`), `#0f172a` (`r=0.2`) | Replace L308 concrete/trim with `<NoiseMaterial kind="concrete" />`. |
| `src/locations/CursedAuctionHall.tsx` | L196, L404 | `col` (`r=0.35, m=0.25`), `#fef3c7` (`r=0.75`) | Replace parchment/card surface at L404 with `<NoiseMaterial kind="plaster" color="#fef3c7" />`. |
| `src/locations/MayorsVault.tsx` | L141 | `#f8f9fa` (`r=0.6`) | Replace with `<NoiseMaterial kind="concrete" />` or `"plaster"`. |
| `src/locations/BakeryInterior.tsx` | L127 | Plain `<meshStandardMaterial>` | Replace with `<NoiseMaterial />` matching surrounding prop material. |
| `src/locations/IndoorLoungeCorner.tsx` | L159 | Plain `<meshStandardMaterial>` | Replace with `<NoiseMaterial />` matching prop surface. |
| `src/locations/SchoolBasement.tsx` | L235 | Plain `<meshStandardMaterial>` | Replace with `<NoiseMaterial />` matching basement concrete/wood/metal. |
| `src/locations/SecretAuraFarm.tsx` | L116 | Plain `<meshStandardMaterial>` | Replace with `<NoiseMaterial />`. |
| `src/locations/SecretSleepBunker.tsx` | L87 | Plain `<meshStandardMaterial>` | Replace with `<NoiseMaterial />`. |
| `src/locations/SubwayTrainCar.tsx` | L371, L510 | Plain `<meshStandardMaterial>` | Replace with `<NoiseMaterial />`. |
| `src/locations/VIPLounge.tsx` | L416, L420 | Plain `<meshStandardMaterial>` | Replace with `<NoiseMaterial />`. |

---

### P2 — Sparse Props / Furniture Density & Layout Risks

Per `AGENTS.md`, major exterior and interior scenes should feel rich and grounded with foreground and midground 3D props (and room for 3–6 spaced background characters at `>= 2.6–3.2` units apart).

| File | Size / Primitives | Severity | Finding & Fix Recipe |
|---|---|---|---|
| `src/locations/InvertedAbyssBasement.tsx` | 163 lines / 9 `RBox` / 3 groups | **P2 (Sparse)** | Mostly empty concrete box with a staircase (`[-5.4, 0, -5.8]`) and door. Add grounded foreground/midground props: cracked crates, rusted pipes along `x = ±9.2`, fallen chain segments, oil drums, flickering wall conduit boxes, and floor debris away from the central `x ∈ [-3.5, 3.5]` walking lane. |
| `src/locations/ShadowForest.tsx` | 260 lines / 9 `RBox` / 4 groups | **P2 (Sparse)** | Relies heavily on repeated tree spots + stepping stones + gate arch. Add mossy boulders, fallen hollow logs, low shrub clusters, broken stone pillar stumps, and gnarled roots flanking the path (`|x| >= 4.0`). |
| `src/locations/IndoorLoungeCorner.tsx` | 199 lines / 11 `RBox` / 6 groups | **P2 (Sparse)** | Small corner café setup inside a `22×22` floor (`ROOM_CAMERA_BOUNDS` `x ∈ [-8.3, 8.3]`). Add framed wall art, potted floor plants, baseboard trim, pendant lamps, café chair/side-table props, and a coat rack along the outer walls to avoid bare wall stretches in wide shots. |
| `src/locations/CafeteriaInterior.tsx` | 184 lines / 13 `RBox` / 5 groups | **P2 (Sparse)** | Large `24×24` hall with simple `LunchTable` blocks and a serving counter. Add tray stacks, trash/recycling bins against side walls, framed school pennants/bulletin boards, wall clock, overhead pendant/fluorescent fixtures, and stacked chairs to fill vertical space. |
| `src/locations/RooftopSunset.tsx` | 175 lines / 13 `RBox` / 7 groups | **P2 (Sparse)** | Open parapet rooftop with string lights and distant buildings. Add foreground/midground HVAC units, water tower or rooftop access hatch door, vent pipes, wooden crates/milk crates, potted rooftop planters, and chain-link safety railing accents behind the rear parapet (`z = -12.6`). |
| `src/locations/SinTowerStreet.tsx` | 222 lines / 18 `RBox` / 6 groups | **P2 (Sparse)** | Long `64`-unit road with two hero buildings (`x = -1.8`, `x = 9.2`). Add street props along the sidewalk (`z = -5.8`): rounded streetlights, fire hydrant, trash can, newspaper box, parked rounded cars, bus stop sign, and curb storm drains. |

**Clipping / Camera-Path Notes**:
- **General guardrail**: In `SchoolHallway.tsx` (`minX: -4.5, maxX: 4.5`), keep prop footprints tightly against walls (`|x| >= 3.8`) so characters moving at `>= 2.6–3.2` unit spacing don't clip lockers or camera sightlines.
- **General guardrail**: In `SubwayTrainCar.tsx` (`minX: -3.6, maxX: 3.6`), center aisle is narrow; keep any added hero props low or outside `x ∈ [-2.2, 2.2]`.
- **VRAM Hygiene**: Only `CursedAuctionHall.tsx` was confirmed to call `useEffect(() => () => geo.dispose(), [geo])` inside `RBox`. Older wrappers (`DanielBedroom`, `MansionInterior`, `MansionNeighborhood`, `BakeryInterior`, etc.) should add `useEffect(() => () => geo.dispose(), [geo])` when touched.

---

## Complete Per-File Audit Matrix (27 / 27 Files)

| File | Type | Lines | `<boxGeometry>` | `RBox`/`RoundedMesh` | Default `seg` | `minDim>=0.4` & `r<0.08` | `NM` | `std` (plain) | `<RobloxSkybox>` | `ROOM_CAMERA_BOUNDS` |
|---|---|---|---|---|---|---|---|---|---|---|
| `BakeryInterior.tsx` | Interior | 354 | 0 | 29 | **3** | 4 | 37 | 4 (1) | Yes | `BakeryInterior` |
| `CafeteriaInterior.tsx` | Interior | 184 | 0 | 13 | **3** | 1 | 16 | 3 (0) | Yes | `CafeteriaInterior` |
| `CelestialSanctuary.tsx` | Exterior | 565 | 0 | 8 | 4 | 0 | 19 | 21 (11 gold) | Yes | N/A (Exterior) |
| `CourtroomInterior.tsx` | Interior | 781 | 0 | 66 | 4 | 0 | 90 | 8 (0) | No (bg) | `CourtroomInterior` |
| `CrystalAbyss.tsx` | Interior | 460 | 0 | 16 | 4 | 0 | 18 | 12 (0) | Yes | `CrystalAbyss` |
| `CursedAuctionHall.tsx` | Interior | — | 0 | 23 | `FAST_PROP_SEGMENTS` | 0 | 32 | 6 (2) | No (bg) | **MISSING** |
| `CyberNeonArena.tsx` | Exterior | 279 | 0 | 25 | 4 | 2 | 20 | 10 (0) | Yes | N/A (Exterior) |
| `DanielBedroom.tsx` | Interior | 558 | 0 | 61 | 4 (4 inline `3`) | 1 | 63 | 10 (5) | Yes | `DanielBedroom` |
| `IndoorLoungeCorner.tsx` | Interior | 199 | 0 | 11 | **3** | 0 | 16 | 4 (1) | No (bg) | `IndoorLoungeCorner` |
| `InvertedAbyssBasement.tsx` | Interior | 163 | 0 | 9 | 4 | 0 | 7 | 6 (5 metal) | Yes | `InvertedAbyssBasement` |
| `MansionInterior.tsx` | Interior | 616 | 0 | 40 | **3** | 3 | 56 | 11 (4) | No (bg) | `MansionInterior` (+2 sub) |
| `MansionNeighborhood.tsx` | Exterior | 624 | 0 | 56 | **3** | 10 | 71 | 9 (3) | Yes | N/A (Exterior) |
| `MayorsVault.tsx` | Interior | 337 | 0 | 12 | **3** | 0 | 19 | 6 (3) | No (bg) | `MayorsVault` |
| `PrincipalsOffice.tsx` | Interior | 612 | 0 | 56 | 4 | 1 | 75 | 7 (0) | Yes | `PrincipalsOffice` |
| `RetroDiner.tsx` | Interior | 722 | 0 | 42 | 4 | 0 | 67 | 14 (0) | Yes | `RetroDiner` |
| `RooftopSunset.tsx` | Exterior | 175 | 0 | 13 | **3** | 0 | 16 | 3 (0) | Yes | N/A (Exterior) |
| `SchoolBasement.tsx` | Interior | 787 | 0 | 48 | **3** | 9 | 76 | 9 (1) | Yes | `SchoolBasement` |
| `SchoolClassroom.tsx` | Interior | 599 | 0 | 33 | **3** | 0 | 48 | 9 (3) | Yes | `SchoolClassroom` |
| `SchoolExterior.tsx` | Exterior | 381 | 0 | 28 | **3** | 4 | 39 | 8 (4) | Yes | N/A (Exterior) |
| `SchoolHallway.tsx` | Interior | 281 | 0 | 26 | **3** | 3 | 25 | 8 (6) | Yes | `SchoolHallway` |
| `SCPContainmentLab.tsx` | Interior | 291 | 0 | 18 | 4 | 1 | 26 | 6 (0) | Yes | `SCPContainmentLab` |
| `SecretAuraFarm.tsx` | Interior | 315 | 0 | 23 | 4 | 3 | 29 | 9 (1) | No (bg) | `SecretAuraFarm` |
| `SecretSleepBunker.tsx` | Interior | 283 | 0 | 19 | **3** | 0 | 32 | 2 (1) | No (bg) | `SecretSleepBunker` |
| `ShadowForest.tsx` | Exterior | 260 | 0 | 9 | 4 | 1 | 17 | 3 (0) | Yes | N/A (Exterior) |
| `SinTowerStreet.tsx` | Exterior | 222 | 0 | 18 | 4 | 1 | 11 | 11 (8) | Yes | N/A (Exterior) |
| `SubwayTrainCar.tsx` | Interior | 590 | 0 | 41 | 4 | 0 | 47 | 9 (2) | No (bg) | `SubwayTrainCar` |
| `VIPLounge.tsx` | Interior | 640 | 0 | 33 | **3** | 3 | 45 | 16 (2) | No (bg) | `VIPLounge` |

---

## Recommended Fix Order

1. **Batch 1 (P0)**: Add `CursedAuctionHall` to `ROOM_CAMERA_BOUNDS` in `src/camera/shotSystem.ts` and export it in `src/locations/index.ts`.
2. **Batch 2 (P1 — Quick Win)**: Bump default `segments = 3` -> `segments = 4` in the 13 `RBox`/`RoundedMesh` helpers + remove the 4 inline `segments={3}` overrides in `DanielBedroom.tsx`.
3. **Batch 3 (P1)**: Raise `radius` to `>= 0.08` on the 47 large (`minDim >= 0.4`) `RBox`/`RoundedMesh` meshes (starting with `MansionNeighborhood.tsx` and `SchoolBasement.tsx`).
4. **Batch 4 (P2)**: Swap the remaining flat matte `<meshStandardMaterial>` calls (starting with `SchoolHallway.tsx`, `SinTowerStreet.tsx`, `DanielBedroom.tsx`, `SchoolClassroom.tsx`) to `<NoiseMaterial />`.
5. **Batch 5 (P2)**: Enrich foreground/midground props in the 6 sparse locations (`InvertedAbyssBasement`, `ShadowForest`, `IndoorLoungeCorner`, `CafeteriaInterior`, `RooftopSunset`, `SinTowerStreet`).
