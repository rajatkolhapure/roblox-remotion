# Roblox Remotion Studio

A modular **9:16 (`1080×1920 @ 30fps`) 3D Roblox Storytelling Shorts Factory** built with **Remotion**, **Three.js (`@react-three/fiber` / `@remotion/three`)**, React 19, TypeScript, and local **Kokoro TTS (`am_adam` helium voice)** — complete with automated **GitHub Actions** cloud rendering, preview-still QA gates, and YouTube / Instagram publishing pipelines.

Built and maintained by **[Rajat Kolhapure](https://github.com/rajatkolhapure)**.

---

## Highlights

- **39+ Reusable 3D Locations (`src/locations/` + `src/scene/RobloxTown.tsx`)**
  - Realistic school, home, neighborhood, and city interiors (`SchoolExterior`, `SchoolHallway`, `SchoolClassroom`, `SchoolBasement`, `CafeteriaInterior`, `PrincipalsOffice`, `DanielBedroom`, `MansionNeighborhood`, `MansionInterior`, `RetroDiner`, `SubwayTrainCar`, `CourtroomInterior`, `MayorsVault`, `VIPLounge`, `BakeryInterior`, `RooftopSunset`, `ArcadeHall`, `GrandMuseumHall`, `RobloxTown`).
  - Newly added Expansion Wave locations (`SchoolGymnasium`, `NeonArcade`, `GrandLibrary`, `PenthouseRooftop`, `CursedAuctionHall`, `HospitalWard`, `PoliceStation`, `ShoppingMall`, `PrisonCellBlock`, `SunsetBeachBoardwalk`, `MovieTheater`).
  - Stylized / fantasy locations (`CelestialSanctuary`, `CrystalAbyss`, `CyberNeonArena`, `SCPContainmentLab`, `SecretAuraFarm`, `ShadowForest`, `SinTowerStreet`, `InvertedAbyssBasement`).
  - **207 scene variants** (`23` base locations × `9` mood packs in [`src/locations/sceneVariants.ts`](src/locations/sceneVariants.ts)).
- **Rigged R6 Seed Characters & Custom Non-Human Rigs**
  - [`RobloxSeedCharacter.tsx`](src/components/RobloxSeedCharacter.tsx): UV-baked R6 outfits, 6+ normalized hairstyles, 111+ transparent facial emotion PNGs, 30 hats, rounded `RoundedBoxGeometry` silhouettes, matte woven-cloth PBR materials, raised 3D seam lines, layered outfit trim, and smooth pose/expression blending.
  - [`HeroOutfitTextures.tsx`](src/components/HeroOutfitTextures.tsx) & [`HeroCharacterAccessories.tsx`](src/components/HeroCharacterAccessories.tsx): Crisp hero MC uniforms, glowing iris rings, blindfolds, scarves, cuffs, and emblems.
  - [`CustomCharacterRig.tsx`](src/components/CustomCharacterRig.tsx): Distinct procedural rigs for `angel`, `demon`, `robot`, `cyborg`, `shadow_entity`, `beast`, `scp_anomaly`, and `superhero` archetypes.
- **Environment-First Camera System & Wall-Occlusion Guardrails**
  - [`src/camera/shotSystem.ts`](src/camera/shotSystem.ts) provides `smootherstep` camera motion, active-speaker framing, tracking shots, and `ROOM_CAMERA_BOUNDS` / `clampCameraShot` so interior cameras never clip behind walls.
- **Cinematic Lighting, PBR Materials & Post-Processing**
  - [`RobloxSkybox.tsx`](src/components/RobloxSkybox.tsx) with 360° painted cloud skyboxes (`day` / `sunset` / `night`), `ACESFilmicToneMapping`, and `PMREMGenerator` IBL reflections.
  - [`CinematicPostProcessing.tsx`](src/components/CinematicPostProcessing.tsx) with SSAO crevice darkening, auto-focused Depth of Field, emissive Bloom, and subtle Vignette.
  - Deterministic frame-driven VFX ([`StoryVFX.tsx`](src/components/StoryVFX.tsx)) and multi-part creatures ([`CalamityMonsters.tsx`](src/components/CalamityMonsters.tsx)).
- **35+ Modular Props & Story Setpieces (`src/components/`)**
  - Procedural story props, giant claw machines, museum crown setpieces, auction setpieces, vaults, laser cages, smartboards, sports car evidence props, and hero objects.
- **Kokoro TTS Audio Pipeline (`scripts/generate-kokoro-tts.py`)**
  - Local `kokoro-v1.0.onnx` synthesis with `am_adam` helium voice (`base_speed=1.02`, `pitch_factor=1.35`), word-level subtitle cues (`kokoro-cues.json`), background music mixing, and SFX triggers.
- **Cloud Automation & Multi-Platform Publishing**
  - [`daily-reels.yml`](.github/workflows/daily-reels.yml): Manual/automated cloud generation, chunked parallel MP4 rendering, and publishing.
  - [`generate-assets.yml`](.github/workflows/generate-assets.yml): Offloads Kokoro TTS, TypeScript checks, and preview still rendering to GitHub Actions.
  - [`upload-youtube-artifact.yml`](.github/workflows/upload-youtube-artifact.yml): Publishes rendered artifacts to YouTube.
  - Story generator & location validation scripts (`scripts/generate-daily-story.mjs`, `scripts/location-presets.mjs`, `scripts/validate-location-rules.mjs`).

---

## Quick Start

```powershell
# 1. Install dependencies
npm.cmd install

# 2. Generate voiceover (am_adam helium), SFX, and word-level cues
python scripts/generate-kokoro-tts.py --script stories/smile-law.json

# 3. Open interactive Remotion Studio preview
npm.cmd run dev

# 4. Run TypeScript typecheck
npm.cmd run typecheck

# 5. Render a preview still PNG
npx.cmd remotion still src/index.ts SmileLawShort out/preview.png --frame=90 --gl=angle

# 6. Render a final 9:16 @ 30fps MP4
npx.cmd remotion render src/index.ts SmileLawShort out/in-this-town-smile-law.mp4 --gl=angle --concurrency=4
```

### Validate Location Rules

```powershell
node scripts/validate-location-rules.mjs
```

---

## Kokoro TTS Configuration

| Flag | Default | Description |
| :--- | :--- | :--- |
| `voice` | `am_adam` | Local ONNX model (`models/kokoro-v1.0.onnx`) |
| `--base-speed` | `1.02` | Base speech rate before pitch resampling |
| `--pitch-factor` | `1.35` | Helium pitch shift (+5.2 semitones) while keeping clarity |

```powershell
python scripts/generate-kokoro-tts.py --script stories/smile-law.json --pitch-factor 1.35 --base-speed 1.02
```

---

## Repository Structure

```text
roblox-remotion/
├── .github/workflows/
│   ├── daily-reels.yml                  # Cloud story gen, parallel MP4 render & upload
│   ├── generate-assets.yml              # Offloaded Kokoro TTS, typecheck & preview stills
│   └── upload-youtube-artifact.yml      # YouTube upload workflow
├── docs/
│   ├── guides/                          # Locations catalog, authoring guide, render guide
│   ├── audits/                          # Technical audits & fix plans
│   └── stories/                         # Viral blueprints & hook bank
├── scripts/
│   ├── generate-daily-story.mjs         # Automated story/storyboard generator
│   ├── generate-kokoro-tts.py           # Local Kokoro TTS + BGM/SFX + word cues
│   ├── location-presets.mjs             # Camera & actor slot presets
│   ├── validate-location-rules.mjs      # Location geometry/bounds validator
│   ├── upload-youtube.mjs               # YouTube Shorts uploader
│   ├── upload-instagram.mjs             # Instagram Reels uploader
│   ├── colab_gpu_bench.py               # Colab GPU benchmark helper
│   └── colab_remote_render.py           # Colab remote render helper
├── stories/                             # Story JSON scripts & anti-repeat history
├── public/
│   ├── soundtrack.wav / kokoro-cues.json
│   └── assets/
│       ├── catalog-index.json           # Machine-readable asset catalog
│       ├── outfits/                     # 20 UV-baked rigged R6 outfits
│       ├── hairstyles/                  # Normalized +Z hairstyles (.glb)
│       ├── faces/emotions/              # Transparent PNG facial expressions
│       ├── accessories/hats/            # Separate hat meshes (.glb)
│       ├── skyboxes/                    # 360° day / night / sunset cloud skyboxes
│       └── characters/                  # Reference R6/R15 models (.glb + .rbxm)
└── src/
    ├── Root.tsx                         # Registered Remotion compositions (24 scenes)
    ├── assets/catalog.ts                # Typed asset catalog + createCharacterFromSeed()
    ├── animation/poses.ts               # Procedural poses, walk paths & blendPose()
    ├── camera/shotSystem.ts             # Smootherstep camera moves & interior bounds
    ├── materials/robloxMaterials.tsx    # Procedural noise PBR textures & bump maps
    ├── components/                      # 35+ modular characters, VFX, props & HUD
    ├── scene/RobloxTown.tsx             # Full suburban 3D town exterior
    ├── locations/                       # 39 reusable 3D interior & exterior locations
    └── scenes/                          # 24 story Shorts, DynamicStoryShort & showcases
```

---

## Documentation

- [Locations Catalog](docs/guides/locations-catalog.md) — Complete directory of 3D locations, mood variants, and camera bounds.
- [New Location Authoring Guide](docs/guides/new-location-authoring.md) — Standards for building new rounded, skybox-lit locations.
- [Cloud Render Guide](docs/guides/github-student-render-guide.md) — Remote/cloud rendering workflow notes.
- [Asset Catalog README](public/assets/README.md) — Details on rigged outfits, hairstyles, faces, and hats.

---

## License

Code in this repository is licensed under the [MIT License](LICENSE). Third-party assets exported from Roblox Studio remain subject to their respective creators' and platform terms.
