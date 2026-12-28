# Roblox Asset Catalog (`roblox-remotion`)

Organized character, outfit, hair, face, and accessory assets exported for use in Remotion + Three.js (`@react-three/fiber`). Third-party scripts were stripped during export so assets are safe and clean for offline rendering.

## Directory Layout

```text
assets/
├── catalog-index.json            # Machine-readable catalog used by src/assets/catalog.ts
├── manifest.json                 # Asset index with Roblox Asset IDs and file paths
├── characters/
│   ├── r6/                       # 9 R6 characters (base rigs, citizens, mayor, police)
│   └── r15/                      # 4 R15 characters (civilians, teacher, police)
├── hairstyles/                   # Normalized +Z hairstyle models (.glb / .rbxm)
├── faces/
│   ├── packs/                    # Original face expression packs (.rbxm + previews)
│   └── emotions/                 # Transparent PNG facial expressions
│       ├── animation_faces/
│       ├── deyis_pack/
│       ├── expressions/
│       └── painters_pack/
├── accessories/                  # Hat & accessory packs (.glb / .rbxm)
│   ├── hats/
│   ├── Hat_Pack_Bundle/
│   └── Kintozi_Hat_Pack/
├── skyboxes/                     # 360° cloud skyboxes (day / night / sunset)
└── outfits/                      # 20 UV-baked R6 outfits (faceless, hairless, ready for seeding)
    ├── Outfit_Mayor_Tuxedo/
    ├── Outfit_Businessman_Suit/
    ├── Outfit_Dark_Suit_Jacket/
    ├── Outfit_Office_RedTie/
    ├── Outfit_Police_Blue/
    ├── Outfit_Police_Dark/
    ├── Outfit_Security_Guard/
    ├── Outfit_Doctor_LabCoat/
    ├── Outfit_Hospital_Patient/
    ├── Outfit_Teacher_Suspenders/
    ├── Outfit_School_Blazer_Girl/
    ├── Outfit_School_Cardigan/
    ├── Outfit_Street_Hoodie_Green/
    ├── Outfit_Casual_GreyHoodie/
    ├── Outfit_Casual_Bacon_Jacket/
    ├── Outfit_Waiter_Vest/
    ├── Outfit_Chef_Checkered/
    ├── Outfit_Worker_HiVis/
    ├── Outfit_Mechanic_Coveralls/
    └── Outfit_Pilot_Captain/
```

## Seedable R6 Outfits (`assets/outfits/`)

Every `.glb` inside `assets/outfits/<OutfitName>/` is ready for procedural character assembly in Three.js / Remotion:

- Facing **`+Z`**, feet grounded at `y = 0`.
- Clothing (`Shirt` + `Pants`) baked directly onto the UVs of all 6 faces of the torso, arms, and legs.
- Blank head with pre-aligned joints and attachment mounts:
  - Animation joints: `NeckPivot`, `LeftShoulder`, `RightShoulder`, `LeftHip`, `RightHip`
  - Mount nodes inside `NeckPivot`: `FaceMount` (front `+Z` for transparent PNG faces) and `HairMount` (top of head for `.glb` hairstyles)

## Per-Asset Files

- `*.rbxm` — Original Roblox Studio binary model.
- `*.glb` — glTF 2.0 model with embedded textures and named rig nodes for Three.js.
- `preview.png` — Preview thumbnail.
- `textures/` — Extracted PNG textures.
- `metadata.json` — Roblox Asset ID, rig type (`R6`/`R15`), texture list, and mesh metadata.

> **Note:** For a few legacy assets (`Mayor_Suit_NPC`, `Hair_Brown_Girl`, `Hair_Black_Girl`), some upstream Roblox `.mesh` files returned `401` during export, so their full original geometry is kept in `.rbxm` while `.glb` uses a fallback primitive for those parts.
