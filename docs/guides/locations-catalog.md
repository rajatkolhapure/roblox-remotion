# Master Locations Catalog

> This catalog covers **40** reusable 3D locations in `roblox-remotion`.
> - **29 locations exported** from `src/locations/index.ts`, including `RobloxTown` from `src/scene/RobloxTown.tsx`
> - **1 unexported interior** (`CursedAuctionHall.tsx` — on disk, pending registration)
> - **10 expansion locations** (4 in Wave 1 and 6 in Wave 2), all on disk and awaiting registration
>
> `src/locations/sceneVariants.ts` generates **207 mood variants** by combining **23** base locations (including `CyberNeonArena`) with **9** mood packs (`Morning`, `Day`, `GoldenHour`, `Sunset`, `EveningRush`, `Night`, `RainyStorm`, `CampusEvent`, `WeekendHangout`).
> `resolveSceneVariant()` handles the following **legacy remaps** — `CelestialSanctuary → MansionInterior`, `CrystalAbyss → ShadowForest`, `SCPContainmentLab → SchoolBasement`, `SecretAuraFarm → ShadowForest`, `SinTowerStreet → RobloxTown`, `InvertedAbyssBasement → SecretSleepBunker`.

---

## 1. Existing Realistic & Core Locations (22)

| Location ID | File | Type | Skybox / Lighting Mood | Key Props & Features | `ROOM_CAMERA_BOUNDS` | Best Viral Story Genres |
|---|---|---|---|---|---|---|
| `RobloxTown` | `src/scene/RobloxTown.tsx` | Exterior | `<RobloxSkybox />` (`day`/`sunset`/`night`) | Suburban cul-de-sac, gabled houses, pitched roofs, trees, rounded cars, streetlights, curbs, skyline | N/A (Exterior) | Neighborhood drama, bully revenge, hidden identity, flex/reveal, "poor vs rich" |
| `SchoolExterior` | `src/locations/SchoolExterior.tsx` | Exterior | `<RobloxSkybox />` | Oakwood High facade, entrance stairs, courtyard trees, flagpole, windows, front walkway | N/A (Exterior) | First day of school, viral arrival, bully confrontation, expulsion twist |
| `SchoolHallway` | `src/locations/SchoolHallway.tsx` | Interior | `<RobloxSkybox />` (far glass doors) | Locker banks, wainscoting, far glass doors, chalkboard/bulletin notes, long corridor (`z: -25.6..+20`) | `SchoolHallway` (`x: ±4.5, y: 0.8..6.6, z: -24.8..19.0`) | Locker rumors, hallway standoffs, secret crush, principal ambush |
| `SchoolClassroom` | `src/locations/SchoolClassroom.tsx` | Interior | `<RobloxSkybox />` (windows) | Student desks, teacher desk, chalkboard, ceiling LED panels, sticky notes, front aisle | `SchoolClassroom` (`x: ±8.6, y: 0.8..6.7, z: -10.1..10.1`) | Smartest kid flex, teacher underestimation, exam twist, class roast |
| `SchoolBasement` | `src/locations/SchoolBasement.tsx` | Interior | `<RobloxSkybox />` (clamped interior) | Industrial pipes, conduits, steel ceiling beams, crates, boiler room props | `SchoolBasement` (`x: ±9.5, y: 0.8..7.0, z: -10.5..10.5`) | Forbidden room mystery, secret base, urban legend, creepy discovery |
| `DanielBedroom` | `src/locations/DanielBedroom.tsx` | Interior | `<RobloxSkybox />` (window) | Bed, gaming/study desk, monitor, posters, rug, closet, `PhoneProp` export | `DanielBedroom` (`x: ±6.2, y: 0.8..8.1, z: -7.2..8.2`) | Morning hook, viral DM/text reveal, late-night gaming flex, grounded twist |
| `MansionNeighborhood` | `src/locations/MansionNeighborhood.tsx` | Exterior | `<RobloxSkybox />` | Luxury cul-de-sac, mansion facades, manicured hedges, driveways, rounded luxury cars | N/A (Exterior) | Billionaire reveal, kicked out → buys the block, rich rival showdown |
| `MansionInterior` | `src/locations/MansionInterior.tsx` | Interior | Interior bg (`lightsOn` toggle) | Grand entrance foyer + West Hallway + Kitchen & Dining sub-rooms, chandelier, staircase, marble trim | `MansionInterior`, `MansionWestHallway`, `MansionKitchen` | Family betrayal, secret heir, dinner confrontation, estate takeover |
| `MayorsVault` | `src/locations/MayorsVault.tsx` | Interior | Interior bg (`#141824`) | Steel arches, bank vault door, gold bars, `SpinningGoldCoin` prop, pedestals | `MayorsVault` (`x: ±10.0, y: 0.8..9.2, z: -10.2..11.4`) | Heist/betrayal, corruption expose, secret fortune, billionaire bluff |
| `VIPLounge` | `src/locations/VIPLounge.tsx` | Interior | Interior bg (`#090714`) | Velvet couches, bar counter, glowing `VIPScannerPodium`, wall screen (`VIPLoungeScreenMode`) | `VIPLounge` (`x: ±9.1, y: 0.85..7.4, z: -9.5..9.5`) | Bouncer rejects MC → VIP twist, status flex, influencer party drama |
| `BakeryInterior` | `src/locations/BakeryInterior.tsx` | Interior | `<RobloxSkybox />` (back doorway) | Brick wall, timber beams, display counter, ovens, `CinnamonBunTrayProp` | `BakeryInterior` (`x: ±7.3, y: 0.8..8.3, z: -7.9..16.5`) | Karen/entitled customer karma, secret recipe, undercover owner |
| `SecretSleepBunker` | `src/locations/SecretSleepBunker.tsx` | Interior | Interior bg (`#181a33`) | Reinforced concrete walls, acoustic foam, ceiling beams, bunker beds/consoles | `SecretSleepBunker` (`x: ±10.4, y: 0.8..9.2, z: -10.0..11.4`) | Secret room, sleepover challenge, billionaire bunker reveal, apocalypse drill |
| `IndoorLoungeCorner` | `src/locations/IndoorLoungeCorner.tsx` | Interior | Interior bg (`#1c1824`, `alertLights`) | Corner lounge/café rug, menu board, couch, red/blue alert light toggle | `IndoorLoungeCorner` (`x: ±8.3, y: 0.8..8.8, z: -8.2..9.2`) | Plot-twist police alert, roommate confrontation, cozy confession |
| `ShadowForest` | `src/locations/ShadowForest.tsx` | Exterior | `<RobloxSkybox />` (night/mystic) | Stepping-stone path, rune-glow stone gate arch, hanging lanterns, trees, fireflies | N/A (Exterior) | Supernatural power awakening, forbidden forest, shadow entity encounter |
| `RooftopSunset` | `src/locations/RooftopSunset.tsx` | Exterior | `<RobloxSkybox />` (`sunset`/`night`/`day`) | Rooftop deck, parapets, hanging string lights, surrounding city skyline silhouettes | N/A (Exterior) | Dramatic confession, rival standoff, calm-before-storm monologue, golden-hour ending |
| `CafeteriaInterior` | `src/locations/CafeteriaInterior.tsx` | Interior | `<RobloxSkybox />` (`dimmed` option) | Serving counter, lunch tables with benches, central aisle runner, banner, ceiling beams | `CafeteriaInterior` (`x: ±10.8, y: 0.8..7.4, z: -10.6..10.6`) | Lunchroom roast, food-fight tension, popular-table rejection → karma |
| `SubwayTrainCar` | `src/locations/SubwayTrainCar.tsx` | Interior | Interior bg (`#070a10`) | Long narrow car, side benches, handrails, sliding doors, bulkheads, overhead handles | `SubwayTrainCar` (`x: ±3.6, y: 0.9..6.1, z: -12.4..12.4`) | Midnight stranger, secret agent encounter, commuter karma, mystery box |
| `PrincipalsOffice` | `src/locations/PrincipalsOffice.tsx` | Interior | `<RobloxSkybox />` (windows) | Executive desk, bookshelves, trophies, rugs, framed art, wood paneling | `PrincipalsOffice` (`x: ±9.0, y: 0.9..7.4, z: -8.6..9.6`) | Framed student proves innocence, expulsion reversal, authority outsmarted |
| `CourtroomInterior` | `src/locations/CourtroomInterior.tsx` | Interior | Interior bg (`#1f1712`) | Judge's bench, columns, jury/witness boxes, gallery benches, wood wainscoting | `CourtroomInterior` (`x: ±10.0, y: 0.9..9.0, z: -10.8..11.4`) | Mic-drop evidence reveal, wrongful accusation, dramatic verdict twist |
| `RetroDiner` | `src/locations/RetroDiner.tsx` | Interior | `<RobloxSkybox />` (windows) | Checkered diner booths, chrome stools, long counter, retro lighting & signage | `RetroDiner` (`x: ±10.2, y: 0.9..7.4, z: -9.4..10.4`) | Late-night meetup, undercover billionaire diner owner, rude customer karma |
| `ArcadeHall` | `src/locations/ArcadeHall.tsx` | Interior | `<RobloxSkybox />` with warm lighting | Arcade cabinets, wall signs, open center for a claw machine | `ArcadeHall` (`x: ±10.6, y: 0.9..8.2, z: -9.8..11.4`) | Claw machine challenge, arcade rivalry |
| `GrandMuseumHall` | `src/locations/GrandMuseumHall.tsx` | Interior | `<RobloxSkybox />` with six museum moods | Arched windows, framed paintings, brass pendant lamps, central pedestal pad | `GrandMuseumHall` (`x: ±11.8, y: 0.9..10.0, z: -12.6..10.9`) | Missing exhibit, art forgery reveal |

---

## 2. Stylized / Fantasy / Legacy Locations (7 exported + 1 unexported)

| Location ID | File | Type | Skybox / Lighting Mood | Key Props & Features | `ROOM_CAMERA_BOUNDS` | Best Viral Story Genres |
|---|---|---|---|---|---|---|
| `CelestialSanctuary` | `src/locations/CelestialSanctuary.tsx` | Exterior | `<RobloxSkybox />` | Floating golden temple, metallic gold pillars/rings, celestial lighting | N/A (Exterior) | Eye-color power awakening, god-tier trial, anime ascension |
| `CrystalAbyss` | `src/locations/CrystalAbyss.tsx` | Interior | `<RobloxSkybox />` (abyss) | Obsidian cavern walls, glowing crystal clusters, pillars, stalactites | `CrystalAbyss` (`x: ±10.8, y: 0.9..10.4, z: -12.2..12.2`) | Underground trial, glowing relic reveal, boss arena |
| `CyberNeonArena` | `src/locations/CyberNeonArena.tsx` | Exterior | `<RobloxSkybox />` | Neon cyber arena platforms, glowing trims, sci-fi pylons | N/A (Exterior) | 1v1 tournament, overpowered skill reveal, ranked comeback |
| `SCPContainmentLab` | `src/locations/SCPContainmentLab.tsx` | Interior | `<RobloxSkybox />` (contained) | Blast walls, structural ribs, containment tubes, lab consoles | `SCPContainmentLab` (`x: ±9.6, y: 0.9..9.0, z: -8.2..10.5`) | Anomaly breach, secret experiment, overpowered test subject |
| `SecretAuraFarm` | `src/locations/SecretAuraFarm.tsx` | Interior | Interior bg (`#0b1120`) | Industrial trusses, glowing aura cylinders, racks, tech consoles | `SecretAuraFarm` (`x: ±10.4, y: 0.8..9.2, z: -10.2..11.4`) | Aura economy satire, secret farm twist, power-level flex |
| `SinTowerStreet` | `src/locations/SinTowerStreet.tsx` | Exterior | `<RobloxSkybox />` (`night`/day, `shaking`) | Road & sidewalk, two hero buildings, distant tower silhouette, camera-shake prop | N/A (Exterior) | Calamity street hook, monster arrival, tower rule premise |
| `InvertedAbyssBasement` | `src/locations/InvertedAbyssBasement.tsx` | Interior | `<RobloxSkybox />` (fog `#05070d`) | Flickering red/blue lights, concrete shell, floating staircase, basement door | `InvertedAbyssBasement` (`x: ±8.3, y: 0.9..8.4, z: -8.8..9.5`) | Glitch/dimension-shift twist, creepy basement loop, horror hook |
| `CursedAuctionHall` | `src/locations/CursedAuctionHall.tsx` | Interior | Interior bg (`#120d21` / `#160a1c` dramatic) | Obsidian marble checkered floor, stained-glass rose window, mahogany arches, balconies, brass sconces | **MISSING** (add to `shotSystem.ts` & `index.ts`) | Cursed item bidding war, secret billionaire outbids rival, supernatural auction |

---

## 3. Expansion Locations (4 in Wave 1, 6 in Wave 2)

All ten components are on disk. The bounds below come from the location files and still need registration in `shotSystem.ts` for interiors.

| Location ID | File | Status | Type | Skybox / Lighting Mood | Key Props & Features | `ROOM_CAMERA_BOUNDS` | Best Viral Story Genres |
|---|---|---|---|---|---|---|---|
| `SchoolGymnasium` | `src/locations/SchoolGymnasium.tsx` | **On disk** (needs export/bounds wire-up) | Interior | `<RobloxSkybox />` (`day`/`night` via `dimmed`) | Full court (`±16×±22`), side bleachers (`±11.0`), hanging gym lights, steel roof trusses | **Exported locally** as `SCHOOL_GYMNASIUM_CAMERA_BOUNDS` (`x: ±10.5`) — add to `shotSystem.ts` | Dodgeball/basketball clutch, tryout revenge, school assembly reveal |
| `NeonArcade` | `src/locations/NeonArcade.tsx` | **On disk** (needs export/bounds wire-up) | Interior | Interior (`hypeMode` toggle) | Arcade cabinet rows, curved ceiling light fixtures (`y: 7.65`), neon signage | Comment block (`x: ±10.8, y: 0.8..7.3, z: ±10.8`) — add to `shotSystem.ts` | High-score record break, rigged claw machine expose, pro gamer incognito |
| `GrandLibrary` | `src/locations/GrandLibrary.tsx` | **On disk** (needs export/bounds wire-up) | Interior | Interior (`mood`: `'warm' \| 'moonlight' \| 'dramatic'`) | Tall gothic arched window with light beams, tiered bookshelves, chandeliers | **Exported locally** as `GRAND_LIBRARY_CAMERA_BOUNDS` (`x: ±9.4, y: 0.8..10.6, z: -9.4..10.8`) — add to `shotSystem.ts` | Forbidden book twist, genius-student flex, secret archive door |
| `PenthouseRooftop` | `src/locations/PenthouseRooftop.tsx` | **On disk** (needs export/bounds wire-up) | Exterior | `<RobloxSkybox />` (`sunset`/`night`/`day`) | Luxury rooftop terrace, mood lighting, skyline framing | Comment block `PENTHOUSE_ROOFTOP_BOUNDS` (`x: ±10.5`) | Billionaire flex, rooftop party betrayal, secret identity reveal |
| `HospitalWard` | `src/locations/HospitalWard.tsx` | **On disk** (Wave 2) | Interior | Warm-cool hospital rim lighting | Tiled floor, curved privacy curtains, 2 rounded beds, IV drips, heart-rate monitors, visitor chairs, double doors | `HOSPITAL_WARD_CAMERA_BOUNDS` (`x: ±8.9, y: 0.8..7.0, z: -8.3..7.5`) | Emotional twist, faked-injury expose, billionaire secretly funds surgery |
| `PoliceStation` | `src/locations/PoliceStation.tsx` | **On disk** (Wave 2) | Interior | Cool-vs-warm precinct contrast | Reception/booking desk, barred holding cell, interrogation table + pendant, corkboard evidence wall, lockers | `POLICE_STATION_CAMERA_BOUNDS` (`x: ±11.1, y: 0.8..8.3, z: ±10.1`) | Framed MC clears name, interrogation mind-game, detective twist |
| `ShoppingMall` | `src/locations/ShoppingMall.tsx` | **On disk** (Wave 2) | Interior | Daylight skylight atrium + warm boutiques | Two-level atrium, glass balcony, escalators, 4 boutique storefronts, centerpiece fountain/planter, benches, kiosk | `SHOPPING_MALL_CAMERA_BOUNDS.atriumVoid` (`x: ±9.0, y: 0.9..11.2, z: -9.6..9.4`) and `groundFloorWide` (`x: ±12.0, y: 0.9..4.9, z: -10.2..14.4`) | "Banned from store → owns the mall", gold-digger test, viral flex |
| `PrisonCellBlock` | `src/locations/PrisonCellBlock.tsx` | **On disk** (Wave 2) | Interior | High barred clerestory shafts + caged lights | Two-tier barred cells, bunk beds, upper steel catwalk & stairs, bulkhead door, safety floor stripe | `PRISON_CELL_BLOCK_CAMERA_BOUNDS` (`x: ±3.7, y: 0.9..8.1, z: -12.6..11.4`) | Wrongfully framed breakout, undercover warden, smart inmate outplays boss |
| `SunsetBeachBoardwalk` | `src/locations/SunsetBeachBoardwalk.tsx` | **On disk** (Wave 2) | Exterior | `<RobloxSkybox />` golden-hour sunset | Sculpted sand, layered ocean + foam, wooden boardwalk pier, string lights, lifeguard tower, palm trees, umbrellas | `SUNSET_BEACH_BOARDWALK_CAMERA_BOUNDS` (`x: ±14.5, y: 0.7..16.0, z: -31.0..15.5`, exterior) | Summer bet/karma, surfboard flex, sunset confession, vacation twist |
| `MovieTheater` | `src/locations/MovieTheater.tsx` | **On disk** (Wave 2) | Interior | Cinema screen glow + Art-Deco sconces | Stepped tiered risers, crimson velvet seats, aisle step lights, giant screen, curtains, projection booth beam, popcorn | `MOVIE_THEATER_CAMERA_BOUNDS` (`x: ±10.4, y: 1.0..9.2, z: -10.2..11.4`) | Ruined-premiere karma, secret director reveal, date-night twist |

---

## 4. Integration Checklist for Newly Landed Locations

Follow these steps to register `CursedAuctionHall` and the ten expansion locations for storyboard rotation.

1. Export each component and its `*Props` type from `src/locations/index.ts`.
2. Add each interior key to `RoomCameraId` and `ROOM_CAMERA_BOUNDS` in `src/camera/shotSystem.ts` (use the exact inset coordinates documented above and in the corresponding location file).
3. Add realistic locations to `BaseLocationId` + `REALISTIC_BASE_LOCATIONS` in `src/locations/sceneVariants.ts` to auto-generate all 9 mood variants per location.
4. Run `node scripts/validate-location-rules.mjs` and `npx.cmd tsc --noEmit`.
