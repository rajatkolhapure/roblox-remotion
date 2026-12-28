# Viral 9:16 Roblox Short Story Blueprints (Ages 13–18)

> **Production Compliance Note**
> Every blueprint in this library strictly follows `AGENTS.md`:
> - **Format**: `1080×1920 @ 30fps`, clean word-by-word `<ShortsHUD />` captions only — **zero floating cards, head badges, UI popups, or Unicode emojis**.
> - **Audio**: Kokoro TTS `am_adam` helium slightly fast (`base_speed=1.02`, `pitch_factor=1.35`).
> - **Hook & MC**: Beat 1 opens at `0.0s` in conflict/action (`< 12` words, **zero** `"In this town..."` setup, **zero** orphan Beat 1 pronouns). MC defaults to confident/clever/overpowered (`smug`, `crossedArms`, `yeah`, `calmSmile`).
> - **Framing & Spacing**: Environment-first framing (`veryWideEstablishing` / `establishingWide` / `fullBody` / `medium`, rare `closeUp`), `DEFAULT_CHARACTER_SCALE = 0.544`, character spacing `>= 2.6` units (`>= 3.2` moving), interior cameras clamped via `clampCameraShot` / `ROOM_CAMERA_BOUNDS`.
> - **Density**: 3–6 seeded background characters (`createCharacterFromSeed`) + foreground/midground props in every major scene.
> - **Assets**: Real location IDs (`src/locations/index.ts`), real `Hero_*` presets (`src/assets/catalog.ts`), real literal hero objects (`src/components/HeroStoryObjects.tsx` / `ModularSceneProps.tsx`), real monsters (`src/components/CalamityMonsters.tsx`), and real VFX (`src/components/StoryVFX.tsx`).

---

## Quick Index

| # | Genre | Title | Pacing Mode | Primary Locations | Hero Assets |
|---|-------|-------|-------------|-------------------|-------------|
| 1 | `school_drama` | Principal Vance Banned My Blindfold—Big Mistake | Classic (`48s`, 3.0–4.0s cuts) | `SchoolClassroom`, `PrincipalsOffice` | `lore_chalkboard`, `AuraRibbonVFX` |
| 2 | `teen_outsmart` | Chloe Rigged the Exam With My Name on It | Classic (`45s`, 3.0–4.5s cuts) | `SchoolHallway`, `PrincipalsOffice` | `lore_chalkboard`, `locker_bank`, `trophy_pedestal` |
| 3 | `mystery_thriller` | Someone Left a Glowing Needle in Locker 13 | Fast-Cut (`90s`, 2.0–2.6s cuts) | `SchoolHallway`, `SchoolBasement` | `glowing_needle`, `MagicSigilVFX`, `RainStreaksVFX` |
| 4 | `luxury_flex` | The VIP Bouncer Said My Gold Card Was Fake | Classic (`42s`, 3.0–4.0s cuts) | `VIPLounge`, `MayorsVault` | `golden_altar`, `trophy_pedestal`, `AuraRibbonVFX` |
| 5 | `comedy_chaos` | I Brought a Giant Spoon to Bake-Off Finals | Classic (`39s`, 3.0–3.5s cuts) | `BakeryInterior`, `CafeteriaInterior` | `giant_spoon`, `shop_stall`, `party_arch` |
| 6 | `action_heist` | Ninety Seconds to Steal Back the Vault Ledger | Fast-Cut (`92s`, 1.8–2.5s cuts) | `RooftopSunset`, `MayorsVault` | `laser_grid`, `holo_terminal`, `LightningBoltVFX` |
| 7 | `workplace_drama` | Chef Bruno Fired Me Five Minutes Before the Critic | Classic (`48s`, 3.0–4.0s cuts) | `RetroDiner` | `shop_stall`, `giant_spoon`, `cafe_table` |
| 8 | `fantasy_calamity` | The Academy Laughed Until the Ground Cracked Open | Fast-Cut (`96s`, 1.8–2.6s cuts) | `SchoolExterior`, `SinTowerStreet` | `lava_cracks`, `lore_chalkboard`, `CinderWorm`, `FireballVFX`, `FloatingEmbersVFX` |
| 9 | `school_drama` | Victor Mocked My Piano Audition Until I Blindfolded | Classic (`51s`, 3.0–4.2s cuts) | `MansionInterior`, `SchoolClassroom` | `simple_piano`, `AuraRibbonVFX`, `MagicSigilVFX` |
| 10 | `mystery_thriller` | Never Board the Midnight Subway Car Alone | Fast-Cut (`90s`, 2.0–2.6s cuts) | `SubwayTrainCar`, `ShadowForest` | `glowing_needle`, `glowing_portal`, `LightningBoltVFX`, `RainStreaksVFX` |
| 11 | `teen_outsmart` | The Rich Kid Sued Me—I Brought the Tape | Classic (`46s`, 3.0–4.0s cuts) | `CourtroomInterior`, `MansionNeighborhood` | `trophy_pedestal`, `lore_chalkboard`, `security_desk` |
| 12 | `fantasy_calamity` | One Stolen Needle Woke the Haystack Titan | Fast-Cut (`102s`, 1.9–2.6s cuts) | `RobloxTown`, `CelestialSanctuary` | `haystack_mountain`, `glowing_needle`, `pitchfork`, `shop_stall`, `CalamityTitan`, `MagicSigilVFX`, `FloatingEmbersVFX` |

---

## Blueprint 1 — `school_drama`

- **(a) Title**: `Principal Vance Banned My Blindfold—Big Mistake`
- **(b) 0-Second Hook (`9` words)**: `"Principal Vance ripped off Kairo's blindfold before first period."`
- **(c) MC Profile — Kairo**:
  - Preset: `Hero_Blindfold_Academy`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"academy_navy"`
  - `eyeColorPower`: `"#facc15"` (hidden gold iris flare revealed when the blindfold drops)
  - `heroAccessory`: `{ blindfold: true, blindfoldColor: "#f1f5f9", emblem: "eye", cuffColor: "#f8fafc" }`
  - Demeanor: Calm, amused, unbothered (`smug`, `crossedArms`, `calmSmile`).
- **(d) Cast List & Extras**:
  - **Kairo** (MC, he/him) — Crisp navy academy blazer, white cloth blindfold, messy black anime hair.
  - **Principal Vance** (Antagonist, he/him) — Sharp dark suit, red tie, silver hair, scowling face (`angry`).
  - **Mia** (Ally, she/her) — `Hero_GreenEye_Ally`, green glowing eyes, school cardigan, cute dark hair.
  - **Victor** (Rival, he/him) — `Hero_Crimson_Rival`, crimson academy blazer, red eyes, smirking (`smug`).
  - **Background Extras**: 5 seeded students (`createCharacterFromSeed`) seated/standing around `SchoolClassroom` desks, spaced `>= 2.6` units apart.
- **(e) Locations & Time of Day**:
  - `SchoolClassroom` — `morning` (interior camera clamped via `ROOM_CAMERA_BOUNDS`).
  - `PrincipalsOffice` — `day` (interior camera clamped via `ROOM_CAMERA_BOUNDS`).
- **(f) Literal Hero Objects / Monsters / VFX Mapped to Beats**:
  - `lore_chalkboard` (`title: "EYE POWERS"`, `lines: ["GOLD: COMMAND", "GREEN: SIGHT", "RED: FLAME"]`) — Beats 2, 4, 8.
  - `AuraRibbonVFX` (`color: "#facc15"`) — Beats 9–11 (golden eye reveal).
  - `MagicSigilVFX` (`color: "#facc15"`, `verticalBeam: false`) — Beat 11 (command freeze).
- **(g) Fast-Cut Beat Sheet (`48s` classic, `12` beats × `4.0s` / `120` frames)**:
  1. `[0.0–4.0s]` `medium` (`SchoolClassroom`, active speaker: Principal Vance) — Hook: Vance snatches Kairo's blindfold; Kairo keeps eyes shut (`calmSmile`).
  2. `[4.0–8.0s]` `fullBody` (pan past `lore_chalkboard`) — Mia whispers the tier rule painted on the chalkboard behind Vance (`scared`).
  3. `[8.0–12.0s]` `medium` (active speaker: Principal Vance) — Vance lectures Kairo about dress code while Victor snickers (`angry` / `laugh`).
  4. `[12.0–16.0s]` `establishingWide` (clamped interior wide) — All 5 background students freeze as Kairo stands slowly (`crossedArms`).
  5. `[16.0–20.0s]` `medium` (active speaker: Kairo) — Kairo warns Vance twice that the blindfold protects the room (`smug`).
  6. `[20.0–24.0s]` `fullBody` (active speaker: Victor) — Victor steps up flexing crimson embers, daring Kairo to open up (`yeah`).
  7. `[24.0–28.0s]` `medium` (active speaker: Mia) — Mia warns everyone to back up two rows (`ohMy`).
  8. `[28.0–32.0s]` `fullBody` (noun-matched `lore_chalkboard` behind Kairo) — Chalkboard gold tier pulses as Kairo taps the desk once.
  9. `[32.0–36.0s]` `closeUp` (rare climax shot, Kairo eyes) — Kairo opens glowing `#facc15` gold eyes; `AuraRibbonVFX` swirls up.
  10. `[36.0–40.0s]` `fullBody` (active speaker: Principal Vance) — Vance drops the blindfold and steps back shocked (`shocked`).
  11. `[40.0–44.0s]` `establishingWide` (`PrincipalsOffice` jump cut) — `MagicSigilVFX` fades under the desk; Vance hands Kairo an official exemption pass (`scared`).
  12. `[44.0–48.0s]` `medium` (active speaker: Kairo) — Kairo reties the blindfold and tosses a mint on Vance's desk (`smug`).
- **(h) Twist / Karma Payoff**: Principal Vance begs Kairo to wear the blindfold permanently after learning **gold-tier command eyes** don't break school rules—they rewrite who listens to whom. Victor gets detention for challenging Kairo first.

---

## Blueprint 2 — `teen_outsmart`

- **(a) Title**: `Chloe Rigged the Exam With My Name on It`
- **(b) 0-Second Hook (`10` words)**: `"Chloe planted a stolen answer key inside Leo's locker."`
- **(c) MC Profile — Leo**:
  - Preset: `Hero_BlueEye_Academy`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"academy_navy"`
  - `eyeColorPower`: `"#38bdf8"` (icy cyan analyst eyes)
  - `heroAccessory`: `{ emblem: "eye", cuffColor: "#f8fafc" }`
  - Demeanor: Cool strategist (`calmSmile`, `smug`, `crossedArms`).
- **(d) Cast List & Extras**:
  - **Leo** (MC, he/him) — Crisp navy academy blazer, cyan glowing eyes, messy black hair.
  - **Chloe** (Antagonist, she/her) — Blonde bob, crimson blazer (`Hero_Crimson_Rival` silhouette), grinning (`laugh`).
  - **Officer Reed** (Authority, he/him) — `Security_Guard` outfit, cap, stern expression (`neutral`).
  - **Principal Vance** (Authority, he/him) — Dark suit, glasses, stern (`hmph`).
  - **Background Extras**: 6 seeded students (`createCharacterFromSeed`) in `SchoolHallway` spaced `>= 2.6` units apart near lockers.
- **(e) Locations & Time of Day**:
  - `SchoolHallway` — `morning` (interior camera clamped via `ROOM_CAMERA_BOUNDS`).
  - `PrincipalsOffice` — `day` (interior camera clamped via `ROOM_CAMERA_BOUNDS`).
- **(f) Literal Hero Objects / Monsters / VFX Mapped to Beats**:
  - `locker_bank` (`SchoolHallway`) — Beats 1, 2, 5.
  - `lore_chalkboard` (`title: "EXAM PROTOCOL"`, `lines: ["BLUE: VERIFY", "WATERMARK: LIVE", "DATE: STAMPED"]`) — Beats 7, 9.
  - `trophy_pedestal` (`PrincipalsOffice`) — Beats 8, 11.
- **(g) Fast-Cut Beat Sheet (`45s` classic, `10` beats × `4.5s` / `135` frames)**:
  1. `[0.0–4.5s]` `fullBody` (`SchoolHallway`, active speaker: Chloe) — Hook: Chloe slips the folder into the `locker_bank` slot and calls Officer Reed over (`smug`).
  2. `[4.5–9.0s]` `medium` (active speaker: Officer Reed) — Reed pops the locker open and holds up the crisp answer sheet (`confused`).
  3. `[9.0–13.5s]` `establishingWide` (clamped hallway wide) — Six background students gossip while Leo leans coolly against the opposite wall (`calmSmile`).
  4. `[13.5–18.0s]` `medium` (active speaker: Chloe) — Chloe plays innocent, demanding Leo's scholarship be revoked (`crying` fake-out → `smug`).
  5. `[18.0–22.5s]` `fullBody` (active speaker: Leo) — Leo asks Reed to check the ink date on the corner stamp (`crossedArms`).
  6. `[22.5–27.0s]` `medium` (`PrincipalsOffice` cut, active speaker: Principal Vance) — Vance examines the sheet beside the gleaming `trophy_pedestal` (`woah`).
  7. `[27.0–31.5s]` `fullBody` (noun-matched `lore_chalkboard`) — Leo points to the live watermark rule written on the office board (`yeah`).
  8. `[31.5–36.0s]` `medium` (active speaker: Leo) — Leo reveals he swapped Chloe's printer tray with cyan UV-dated paper last night (`smug`).
  9. `[36.0–40.5s]` `medium` (active speaker: Chloe) — Chloe's fake tears vanish into pure panic (`shocked`).
  10. `[40.5–45.0s]` `fullBody` (active speaker: Principal Vance) — Vance suspends Chloe on the spot and slides Leo the top-scholar medal (`bigSmile` Leo, `angry` Vance).
- **(h) Twist / Karma Payoff**: Chloe printed the planted answer key on Leo's *own* watermarked cyan paper—proving not only that Leo didn't steal it, but that Chloe broke into the faculty printer room herself.

---

## Blueprint 3 — `mystery_thriller`

- **(a) Title**: `Someone Left a Glowing Needle in Locker 13`
- **(b) 0-Second Hook (`11` words)**: `"Locker thirteen leaked yellow light across the empty midnight hallway."`
- **(c) MC Profile — Zane**:
  - Preset: `Hero_GoldEye_Prodigy`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"shadow_trench"`
  - `eyeColorPower`: `"#facc15"`
  - `heroAccessory`: `{ scarf: true, scarfColor: "#1e293b", emblem: "star", cuffColor: "#f8fafc" }`
  - Demeanor: Sharp, fearless detective (`neutral`, `smug`, `calmSmile`).
- **(d) Cast List & Extras**:
  - **Zane** (MC, he/him) — Dark `shadow_trench` coat, slate scarf, gold glowing eyes, brown floof hair.
  - **Maya** (Partner, she/her) — `Hero_GreenEye_Ally`, green eyes, cardigan, sharp smile (`happy`).
  - **Caretaker Grit** (Suspect, he/him) — `Worker_HiVis` vest, cap, tired expression (`tired`).
  - **Mystery Shadow** (Entity, it/they) — `archetype="shadow_entity"`, tall elongated silhouette with glowing violet eyes.
  - **Background Extras**: 4 seeded night-club/detention students (`createCharacterFromSeed`) in `SchoolHallway` early flashback beats, spaced `>= 3.0` units.
- **(e) Locations & Time of Day**:
  - `SchoolHallway` — `night` (interior clamped via `ROOM_CAMERA_BOUNDS`).
  - `SchoolBasement` — `stormy` (interior clamped via `ROOM_CAMERA_BOUNDS`).
- **(f) Literal Hero Objects / Monsters / VFX Mapped to Beats**:
  - `glowing_needle` (`color: "#fef08a"`) — Beats 1, 2, 5, 14, 18, 28, 33.
  - `MagicSigilVFX` (`color: "#a855f7"`, `verticalBeam: true`) — Beats 19–29 (`SchoolBasement` floor reveal).
  - `RainStreaksVFX` (visible through hallway/basement grates) — Beats 1, 10, 12.
  - `FloatingEmbersVFX` (`color: "#facc15"`) — Beats 30–35 (needle seals the sigil).
- **(g) Fast-Cut Beat Sheet (`90s` `cinematic_90s`, `36` beats @ `2.5s` / `75` frames average — grouped for clarity)**:
  - **Act I — Discovery (`0.0–25.0s`, Beats 1–10)**: `establishingWide` midnight hallway + `RainStreaksVFX` → `medium` Zane opens Locker 13 → `closeUp` `glowing_needle` hovering → `fullBody` Maya checks the lock (no scratches) → `medium` Caretaker Grit walks past with heavy keys (`hmph`) → flashbacks of 4 extras whispering about Locker 13.
  - **Act II — Descent (`25.0–57.5s`, Beats 11–23)**: `fullBody` Zane tracks golden dust down to `SchoolBasement` → `medium` Maya spots a chalk arrow → `establishingWide` clamped basement boiler room → `MagicSigilVFX` ignites across concrete → `shadow_entity` rises behind the furnace → fast active-speaker cuts (`2.0–2.4s`) between Zane (`calmSmile`), Maya (`scared`), and Grit (`shocked`).
  - **Act III — Confrontation & Seal (`57.5–90.0s`, Beats 24–36)**: `medium` Zane realizes Grit wasn't summoning the entity—Grit was locking it down (`woah`) → `fullBody` Zane steps into the sigil center holding `glowing_needle` → `FloatingEmbersVFX` bursts upward → `medium` needle pins the shadow core (`smug`) → `establishingWide` basement lights snap back on warm → final `medium` Zane locks the needle inside a glass case while Grit hands over the master key (`calmSmile`).
- **(h) Twist / Karma Payoff**: The creepy caretaker everyone blamed was secretly guarding the school's sealed basement gate for ten years—and Zane turns the creepy `glowing_needle` into the permanent key that ends the hauntings for good.

---

## Blueprint 4 — `luxury_flex`

- **(a) Title**: `The VIP Bouncer Said My Gold Card Was Fake`
- **(b) 0-Second Hook (`10` words)**: `"Marcus snapped Julian's black vault card clean in half."`
- **(c) MC Profile — Julian**:
  - Preset: `Hero_GoldEye_Prodigy`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"knight_white"` (custom crisp white-and-gold formal drip)
  - `eyeColorPower`: `"#facc15"`
  - `heroAccessory`: `{ emblem: "crest", cuffColor: "#facc15" }`
  - Demeanor: Ice-cold rich prodigy (`calmSmile`, `smug`, `yeah`).
- **(d) Cast List & Extras**:
  - **Julian** (MC, he/him) — White-and-gold formal tunic/suit, gold eyes, brown floof hair.
  - **Marcus** (Antagonist Bouncer, he/him) — `Security_Guard`, sunglasses, arrogant smirk (`laugh`).
  - **Tessa** (Snobby Guest, she/her) — Blonde hair, `School_Blazer_Girl` dress blazer, mocking (`disgusted`).
  - **Director Hale** (Owner, he/him) — `Mayor_Tuxedo`, polished watch, panicked respect (`ohMy`).
  - **Background Extras**: 6 seeded VIP guests (`createCharacterFromSeed`) in `VIPLounge` spaced `>= 2.6` units apart.
- **(e) Locations & Time of Day**:
  - `VIPLounge` — `night` (interior clamped via `ROOM_CAMERA_BOUNDS`).
  - `MayorsVault` — `golden_hour` (interior clamped via `ROOM_CAMERA_BOUNDS`).
- **(f) Literal Hero Objects / Monsters / VFX Mapped to Beats**:
  - `golden_altar` (center display pedestal in `MayorsVault`) — Beats 7–11.
  - `trophy_pedestal` (`VIPLounge` podium accent) — Beats 1–5.
  - `AuraRibbonVFX` (`color: "#facc15"`) — Beat 9 (vault unlock glow).
- **(g) Fast-Cut Beat Sheet (`42s` classic, `12` beats × `3.5s` / `105` frames)**:
  1. `[0.0–3.5s]` `medium` (`VIPLounge`, active speaker: Marcus) — Hook: Marcus rejects Julian's card beside the scanner podium (`laugh`).
  2. `[3.5–7.0s]` `fullBody` (active speaker: Tessa) — Tessa films on the side and laughs at Julian's white jacket (`disgusted`).
  3. `[7.0–10.5s]` `establishingWide` (clamped lounge wide) — 6 VIP extras whisper behind velvet ropes; Julian barely blinks (`calmSmile`).
  4. `[10.5–14.0s]` `medium` (active speaker: Julian) — Julian asks Marcus who signs the building lease (`smug`).
  5. `[14.0–17.5s]` `fullBody` (active speaker: Marcus) — Marcus threatens to escort Julian outside (`angry`).
  6. `[17.5–21.0s]` `medium` (active speaker: Julian) — Julian dials one number and puts it on speaker (`yeah`).
  7. `[21.0–24.5s]` `establishingWide` (`MayorsVault` jump cut) — Heavy vault door rolls open around `golden_altar`.
  8. `[24.5–28.0s]` `fullBody` (active speaker: Director Hale) — Hale runs in bowing toward Julian (`ohMy`).
  9. `[28.0–31.5s]` `medium` (noun-matched `golden_altar` + `AuraRibbonVFX`) — Julian's iris scan flashes gold, authorizing the *entire* vault floor.
  10. `[31.5–35.0s]` `medium` (active speaker: Marcus) — Marcus freezes pale realizing the card was a dummy test key (`shocked`).
  11. `[35.0–38.5s]` `fullBody` (active speaker: Tessa) — Tessa lowers her hands pretending she never laughed (`scared`).
  12. `[38.5–42.0s]` `medium` (active speaker: Julian) — Julian tells Hale to promote the valet guy and cancel Marcus's shift (`smug`).
- **(h) Twist / Karma Payoff**: Marcus didn't just insult a guest—he snapped the test card of the lounge's new majority owner. Julian keeps the velvet rope open for everyone *except* Marcus and Tessa.

---

## Blueprint 5 — `comedy_chaos`

- **(a) Title**: `I Brought a Giant Spoon to Bake-Off Finals`
- **(b) 0-Second Hook (`10` words)**: `"Devon brought a six-foot metal spoon to bake-off finals."`
- **(c) MC Profile — Devon**:
  - Preset: `Hero_BlueEye_Academy`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"academy_navy"`
  - `eyeColorPower`: `"#38bdf8"`
  - `heroAccessory`: `{ emblem: "star", cuffColor: "#f8fafc" }`
  - Demeanor: Deadpan confident chaos genius (`smug`, `bigSmile`, `yeah`).
- **(d) Cast List & Extras**:
  - **Devon** (MC, he/him) — Crisp navy blazer, glowing cyan eyes, calm grin, carrying `giant_spoon`.
  - **Chef Pierre** (Judge, he/him) — `Chef_Checkered` outfit, stern moustache energy (`disgusted` → `woah`).
  - **Brianna** (Rival, she/her) — `School_Blazer_Girl`, cute hair, smug perfectionist (`smug` → `shocked`).
  - **Sam** (Best Friend, he/him) — `Street_Hoodie_Green`, headphones, hyped hype-man (`laugh`).
  - **Background Extras**: 5 seeded students/judges (`createCharacterFromSeed`) in `BakeryInterior` / `CafeteriaInterior`, spaced `>= 2.8` units apart.
- **(e) Locations & Time of Day**:
  - `BakeryInterior` — `morning` (interior clamped via `ROOM_CAMERA_BOUNDS`).
  - `CafeteriaInterior` — `day` (interior clamped via `ROOM_CAMERA_BOUNDS`).
- **(f) Literal Hero Objects / Monsters / VFX Mapped to Beats**:
  - `giant_spoon` (`color: "#cbd5e1"`) — Beats 1, 3, 5, 7, 10, 12.
  - `shop_stall` (`title: "MEGA BUNS"`, `accentColor: "#f59e0b"`) — Beats 2, 6, 11.
  - `party_arch` (`CafeteriaInterior` finals stage) — Beats 8–13.
- **(g) Fast-Cut Beat Sheet (`39s` classic, `13` beats × `3.0s` / `90` frames)**:
  1. `[0.0–3.0s]` `fullBody` (`BakeryInterior`, active speaker: Devon) — Hook: Devon plants `giant_spoon` vertically on the floor like a royal staff (`smug`).
  2. `[3.0–6.0s]` `medium` (active speaker: Brianna) — Brianna smirks beside `shop_stall`, mocking Devon's oversized hardware (`laugh`).
  3. `[6.0–9.0s]` `medium` (active speaker: Chef Pierre) — Pierre checks the rulebook with squinted disgust (`disgusted`).
  4. `[9.0–12.0s]` `establishingWide` (clamped bakery wide) — Sam cheers while 5 extras stare in total disbelief (`bigSmile`).
  5. `[12.0–15.0s]` `fullBody` (active speaker: Devon) — Devon explains the rule says *"one mixing utensil, no size limit"* (`yeah`).
  6. `[15.0–18.0s]` `medium` (active speaker: Brianna) — Brianna's tiny mixer overheats trying to beat the timer (`scared`).
  7. `[18.0–21.0s]` `fullBody` (`giant_spoon` action tilt) — Devon stirs the giant bowl in one effortless spin (`calmSmile`).
  8. `[21.0–24.0s]` `establishingWide` (`CafeteriaInterior` jump cut, `party_arch`) — Crowded finals table under warm banners.
  9. `[24.0–27.0s]` `medium` (active speaker: Chef Pierre) — Pierre reluctantly tastes Brianna's flat bun (`neutral`).
  10. `[27.0–30.0s]` `fullBody` (active speaker: Devon) — Devon serves a towering golden bun balanced right on the `giant_spoon` bowl (`smug`).
  11. `[30.0–33.0s]` `medium` (active speaker: Chef Pierre) — Pierre takes one bite and freezes in pure culinary bliss (`woah`).
  12. `[33.0–36.0s]` `fullBody` (active speaker: Sam) — Sam raises the trophy while Brianna glares (`laugh` / `hmph`).
  13. `[36.0–39.0s]` `medium` (active speaker: Devon) — Devon offers Brianna a taste off the giant spoon (`bigSmile`).
- **(h) Twist / Karma Payoff**: The rulebook loophole (`"one utensil, no size limit"`) lets Devon fold three times more air into the dough in half the time—winning Best Texture by a landslide.

---

## Blueprint 6 — `action_heist`

- **(a) Title**: `Ninety Seconds to Steal Back the Vault Ledger`
- **(b) 0-Second Hook (`11` words)**: `"Red lasers locked across the mayor's vault before midnight hit."`
- **(c) MC Profile — Kai**:
  - Preset: `Hero_BlueEye_Academy`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"shadow_trench"`
  - `eyeColorPower`: `"#06b6d4"` (electric cyan visor-less tactical eyes)
  - `heroAccessory`: `{ scarf: true, scarfColor: "#0f172a", emblem: "eye", cuffColor: "#06b6d4" }`
  - Demeanor: Cool heist mastermind (`smug`, `calmSmile`, `yeah`).
- **(d) Cast List & Extras**:
  - **Kai** (MC, he/him) — `shadow_trench` coat, cyan eyes, messy black anime hair.
  - **Nova** (Hacker, she/her) — `Hero_GreenEye_Ally`, green eyes, headphones (`details: 'headphones'`), smirk (`yeah`).
  - **Mayor Vance** (Target, he/him) — `Mayor_Tuxedo`, top hat, smug grin (`laugh` → `shocked`).
  - **Guard Captain** (Antagonist, he/him) — `Police_Dark`, angry face (`angry`).
  - **Background Extras**: 4 seeded guards (`createCharacterFromSeed`) patrolling `MayorsVault` perimeter, spaced `>= 3.2` units.
- **(e) Locations & Time of Day**:
  - `RooftopSunset` — `sunset` (exterior with `<RobloxSkybox />`).
  - `MayorsVault` — `night` (interior clamped via `ROOM_CAMERA_BOUNDS`).
- **(f) Literal Hero Objects / Monsters / VFX Mapped to Beats**:
  - `laser_grid` (`MayorsVault`) — Beats 1, 14–22.
  - `holo_terminal` (`MayorsVault` & `RooftopSunset` relay) — Beats 6, 17, 27.
  - `LightningBoltVFX` (`color: "#38bdf8"`) — Beats 24, 32 (EMP breaker bypass).
  - `AuraRibbonVFX` (`color: "#06b6d4"`) — Beat 28 (zero-trace escape pulse).
- **(g) Fast-Cut Beat Sheet (`92s` `cinematic_90s`, `40` beats @ `2.3s` / `69` frames average)**:
  - **Act I — Rooftop Briefing (`0.0–23.0s`, Beats 1–10)**: `establishingWide` `RooftopSunset` skyline → `medium` Kai holds stopwatch (`calmSmile`) → `fullBody` Nova syncs `holo_terminal` → rapid cuts (`2.0s`) laying out the 90-second swap to rescue stolen scholarship funds.
  - **Act II — Vault Infiltration (`23.0–60.0s`, Beats 11–26)**: `establishingWide` `MayorsVault` clamped interior → `laser_grid` sweeps gold floor → 4 patrolling guards pass spaced `>= 3.2` units → active-speaker comms cuts between Nova (`happy`) and Kai (`smug`) → `LightningBoltVFX` arcs across the breaker box to blink lasers dark for 4 seconds.
  - **Act III — The Switch & Reveal (`60.0–92.0s`, Beats 27–40)**: `medium` Kai swaps the real ledger for a blank decoy on `holo_terminal` (`yeah`) → `AuraRibbonVFX` flares as power returns → Guard Captain bursts in (`angry`) → Mayor Vance laughs holding the decoy (`laugh`) → Kai reveals via rooftop speaker he already emailed the real ledger to the city press → Vance's face drops (`shocked`) → wide golden silhouette on `RooftopSunset`.
- **(h) Twist / Karma Payoff**: The crew didn't steal money—they stole back the *proof* Mayor Vance rigged the city scholarship fund, leaving him smiling on camera holding a decoy receipt.

---

## Blueprint 7 — `workplace_drama`

- **(a) Title**: `Chef Bruno Fired Me Five Minutes Before the Critic`
- **(b) 0-Second Hook (`11` words)**: `"Chef Bruno threw Tessa's apron straight onto the diner counter."`
- **(c) MC Profile — Tessa**:
  - Preset: `Hero_GoldEye_Prodigy`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"knight_white"` (crisp white chef-inspired clean jacket look)
  - `eyeColorPower`: `"#facc15"`
  - `heroAccessory`: `{ emblem: "star", cuffColor: "#f8fafc" }`
  - Demeanor: Composed, lethal culinary genius (`calmSmile`, `smug`, `crossedArms`).
- **(d) Cast List & Extras**:
  - **Tessa** (MC, she/her) — Crisp white jacket, gold eyes, brown floof hair, steady smile.
  - **Chef Bruno** (Bad Boss, he/him) — `Chef_Checkered` outfit, angry face (`angry`).
  - **Critic Elena** (VIP Guest, she/her) — `Dark_Suit_Jacket`, glasses, refined expression (`neutral` → `woah`).
  - **Milo** (Coworker, he/him) — `Waiter_Vest`, sympathetic expression (`scared` → `bigSmile`).
  - **Background Extras**: 5 seeded diner patrons (`createCharacterFromSeed`) seated in `RetroDiner` booths, spaced `>= 2.6` units.
- **(e) Locations & Time of Day**:
  - `RetroDiner` — `golden_hour` (interior clamped via `ROOM_CAMERA_BOUNDS`).
- **(f) Literal Hero Objects / Monsters / VFX Mapped to Beats**:
  - `shop_stall` (pop-up dessert/tasting counter outside booth row, `title: "GOLD MENU"`, `accentColor: "#e11d48"`) — Beats 6–12.
  - `giant_spoon` (comical signature stirring spoon Tessa takes when leaving) — Beats 2, 8.
  - `cafe_table` (VIP critic booth) — Beats 4, 9, 11.
- **(g) Fast-Cut Beat Sheet (`48s` classic, `12` beats × `4.0s` / `120` frames)**:
  1. `[0.0–4.0s]` `medium` (`RetroDiner`, active speaker: Chef Bruno) — Hook: Bruno yells Tessa is *"too slow"* and fires her before rush hour (`angry`).
  2. `[4.0–8.0s]` `fullBody` (active speaker: Tessa) — Tessa calmly hangs her apron, grabs her signature `giant_spoon`, and thanks him (`calmSmile`).
  3. `[8.0–12.0s]` `establishingWide` (clamped diner wide) — 5 seated patrons watch; Milo looks nervous (`scared`).
  4. `[12.0–16.0s]` `medium` (active speaker: Critic Elena) — Elena walks right to `cafe_table` asking specifically for *"Tessa's signature glaze"* (`neutral`).
  5. `[16.0–20.0s]` `medium` (active speaker: Chef Bruno) — Bruno panics trying to bluff that *he* invented it (`ohMy`).
  6. `[20.0–24.0s]` `fullBody` (active speaker: Tessa) — Tessa casually stops at `shop_stall` counter near the front door (`smug`).
  7. `[24.0–28.0s]` `medium` (active speaker: Critic Elena) — Elena takes one bite of Bruno's burnt plate and drops her fork (`disgusted`).
  8. `[28.0–32.0s]` `fullBody` (active speaker: Tessa) — Tessa whips up her real glaze in sixty seconds using `giant_spoon` (`yeah`).
  9. `[32.0–36.0s]` `medium` (active speaker: Critic Elena) — Elena lights up with shock and applause (`woah`).
  10. `[36.0–40.0s]` `medium` (active speaker: Milo) — Milo hands Tessa the critic's business card grinning (`bigSmile`).
  11. `[40.0–44.0s]` `fullBody` (active speaker: Chef Bruno) — Bruno begs Tessa to come back for double pay (`crying`).
  12. `[44.0–48.0s]` `medium` (active speaker: Tessa) — Tessa smiles and says Elena just hired her to open the diner *across the street* (`smug`).
- **(h) Twist / Karma Payoff**: Bruno fired the only chef who knew the secret glaze minutes before the city's toughest food critic walked in—handing Tessa a five-star launch of her own.

---

## Blueprint 8 — `fantasy_calamity`

- **(a) Title**: `The Academy Laughed Until the Ground Cracked Open`
- **(b) 0-Second Hook (`10` words)**: `"Everyone laughed at Ash's cracked grey eyes during placement testing."`
- **(c) MC Profile — Ash**:
  - Preset: `Hero_Blindfold_Academy`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"academy_navy"`
  - `eyeColorPower`: `"#ef4444"` (hidden crimson-gold calamity core revealed in Act III)
  - `heroAccessory`: `{ blindfold: true, blindfoldColor: "#18181b", emblem: "eye", cuffColor: "#f8fafc" }`
  - Demeanor: Quietly terrifying prodigy (`calmSmile`, `smug`, `crossedArms`).
- **(d) Cast List & Extras**:
  - **Ash** (MC, he/him) — Crisp navy blazer, black blindfold, messy black hair.
  - **Victor** (Crimson Rival, he/him) — `Hero_Crimson_Rival`, red eyes, arrogant (`laugh`).
  - **Instructor Cole** (Examiner, he/him) — `Teacher_Suspenders`, glasses, nervous (`confused` → `shocked`).
  - **CinderWorm** (Monster) — Articulated obsidian magma worm (`segments: 22`, `magmaColor: "#ff5a1f"`).
  - **Background Extras**: 6 seeded academy students (`createCharacterFromSeed`) in `SchoolExterior` courtyard, spaced `>= 3.0` units.
- **(e) Locations & Time of Day**:
  - `SchoolExterior` — `golden_hour` (exterior with `<RobloxSkybox />`).
  - `SinTowerStreet` — `stormy` (exterior calamity reveal).
- **(f) Literal Hero Objects / Monsters / VFX Mapped to Beats**:
  - `lore_chalkboard` (`title: "SIGIL RANK"`, `lines: ["GOLD: SOVEREIGN", "RED: CALAMITY", "NONE: EXPELLED"]`) — Beats 2, 7.
  - `lava_cracks` (`radius: 16`, `crackCount: 18`, `lavaColor: "#ff5500"`) — Beats 16–38.
  - `CinderWorm` — Beats 19–35.
  - `FireballVFX` (`color: "#ff6a00"`) — Beats 21, 25, 29.
  - `FloatingEmbersVFX` (`count: 90`, `color: "#ff7a18"`) — Beats 18–38.
- **(g) Fast-Cut Beat Sheet (`96s` `cinematic_90s`, `42` beats @ `2.28s` / `68` frames average)**:
  - **Act I — The Mockery (`0.0–25.0s`, Beats 1–11)**: `establishingWide` `SchoolExterior` courtyard → `medium` Victor points at Ash's blindfold (`laugh`) → `fullBody` `lore_chalkboard` displays rank chart → 6 background students laugh → Ash folds his arms (`calmSmile`).
  - **Act II — The Rift (`25.0–62.0s`, Beats 12–27)**: Sky snaps to `stormy` `SinTowerStreet` mood → `lava_cracks` splits the courtyard asphalt → `FloatingEmbersVFX` erupts upward → `CinderWorm` bursts out towering over the school gate → `FireballVFX` blasts beside Victor (`scared`) → fast active-speaker cuts (`1.8–2.2s`) as Instructor Cole yells to evacuate (`shocked`).
  - **Act III — The Seal (`62.0–96.0s`, Beats 28–42)**: `medium` Ash slowly reaches for his black blindfold (`smug`) → blindfold drops revealing glowing crimson-gold eyes → `veryWideEstablishing` Ash stares straight down `CinderWorm`'s jaws → worm freezes, coils back into the fissure → `lava_cracks` cools to dark stone → `medium` Victor drops to one knee speechless (`ohMy`) → Ash reties his blindfold and asks if he passed placement (`calmSmile`).
- **(h) Twist / Karma Payoff**: Ash wasn't "powerless"—his eyes were *sealed* so he wouldn't wake a calamity-class `CinderWorm`. After he saves the entire courtyard in three seconds, Victor's red-tier flex looks like a sparkler.

---

## Blueprint 9 — `school_drama`

- **(a) Title**: `Victor Mocked My Piano Audition Until I Blindfolded`
- **(b) 0-Second Hook (`10` words)**: `"Victor slammed the piano lid shut on Maya's shaking hands."`
- **(c) MC Profile — Maya**:
  - Preset: `Hero_Blindfold_Academy`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"academy_navy"`
  - `eyeColorPower`: `"#4ade80"` (emerald sight aura beneath her blindfold)
  - `heroAccessory`: `{ blindfold: true, blindfoldColor: "#f8fafc", emblem: "eye", cuffColor: "#f8fafc" }`
  - Demeanor: Graceful, untouchable prodigy (`calmSmile`, `smug`, `happy`).
- **(d) Cast List & Extras**:
  - **Maya** (MC, she/her) — Crisp navy blazer, white blindfold, green eye glow when activated.
  - **Victor** (Rival, he/him) — `Hero_Crimson_Rival`, crimson blazer, smug scowl (`laugh` → `shocked`).
  - **Maestro Lin** (Judge, he/him) — `Mayor_Tuxedo`, silver hair, stern (`neutral` → `bigSmile`).
  - **Chloe** (Sidekick, she/her) — Blonde hair, `School_Blazer_Girl` (`smug` → `ohMy`).
  - **Background Extras**: 5 seeded conservatory guests (`createCharacterFromSeed`) in `MansionInterior` spaced `>= 2.8` units.
- **(e) Locations & Time of Day**:
  - `MansionInterior` — `golden_hour` (interior clamped via `ROOM_CAMERA_BOUNDS`).
  - `SchoolClassroom` — `morning` (brief rehearsal flashback, clamped via `ROOM_CAMERA_BOUNDS`).
- **(f) Literal Hero Objects / Monsters / VFX Mapped to Beats**:
  - `simple_piano` (`color: "#18181b"`) — Beats 1–12.
  - `AuraRibbonVFX` (`color: "#4ade80"`) — Beats 8–10 (emerald soundwave swirl).
  - `MagicSigilVFX` (`color: "#4ade80"`, `verticalBeam: false`) — Beat 9 (floor resonance ring under the piano bench).
- **(g) Fast-Cut Beat Sheet (`51s` classic, `12` beats × `4.25s` / `128` frames)**:
  1. `[0.0–4.25s]` `medium` (`MansionInterior`, active speaker: Victor) — Hook: Victor slams `simple_piano`'s lid down mid-warm-up (`angry`).
  2. `[4.25–8.5s]` `fullBody` (active speaker: Chloe) — Chloe mocks Maya's sheet-music binder (`laugh`).
  3. `[8.5–12.75s]` `establishingWide` (clamped grand foyer wide) — 5 guests sit watching around `simple_piano`.
  4. `[12.75–17.0s]` `medium` (active speaker: Maya) — Maya smiles, wraps her white blindfold on, and doesn't need the pages (`calmSmile`).
  5. `[17.0–21.25s]` `fullBody` (active speaker: Victor) — Victor dares her to play the banned finale blind (`smug`).
  6. `[21.25–25.5s]` `medium` (`SchoolClassroom` brief flashback) — Maya practicing quietly before dawn on the upright `simple_piano`.
  7. `[25.5–29.75s]` `fullBody` (`MansionInterior` return, active speaker: Maestro Lin) — Lin signals the clock (`neutral`).
  8. `[29.75–34.0s]` `establishingWide` (clamped wide) — `AuraRibbonVFX` emerald ribbons spiral gently up from the piano strings.
  9. `[34.0–38.25s]` `fullBody` (noun-matched `simple_piano` + `MagicSigilVFX`) — Floor sigil pulses in tempo while Maya hits every chord cleanly (`happy`).
  10. `[38.25–42.5s]` `medium` (active speaker: Victor) — Victor's smirk collapses in utter disbelief (`shocked`).
  11. `[42.5–46.75s]` `medium` (active speaker: Maestro Lin) — Lin stands clapping, naming Maya solo chair (`bigSmile`).
  12. `[46.75–51.0s]` `medium` (active speaker: Maya) — Maya pulls off her blindfold and hands Victor his own sheet music back (`smug`).
- **(h) Twist / Karma Payoff**: Victor hid Maya's sheet music before the audition to sabotage her—not realizing Maya had already memorized the *harder* full concerto and only used the blindfold to prove it.

---

## Blueprint 10 — `mystery_thriller`

- **(a) Title**: `Never Board the Midnight Subway Car Alone`
- **(b) 0-Second Hook (`11` words)**: `"Every passenger vanished when the midnight subway lights blinked violet."`
- **(c) MC Profile — Eli**:
  - Preset: `Hero_BlueEye_Academy`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"shadow_trench"`
  - `eyeColorPower`: `"#38bdf8"`
  - `heroAccessory`: `{ scarf: true, scarfColor: "#38bdf8", emblem: "eye", cuffColor: "#f8fafc" }`
  - Demeanor: Alert, razor-sharp survivor (`calmSmile`, `neutral`, `smug`).
- **(d) Cast List & Extras**:
  - **Eli** (MC, he/him) — `shadow_trench` coat, cyan scarf & eyes, messy black hair.
  - **Conductor Nix** (Antagonist/Entity, he/him) — `archetype="demon"`, tall dark silhouette with glowing red visor/eyes.
  - **Jules** (Co-Passenger, she/her) — `Hero_GreenEye_Ally`, green eyes, worried (`scared` → `happy`).
  - **Background Extras**: 5 seeded commuters (`createCharacterFromSeed`) in `SubwayTrainCar` opening beats (before vanishing), spaced `>= 2.6` units.
- **(e) Locations & Time of Day**:
  - `SubwayTrainCar` — `night` (interior clamped via `ROOM_CAMERA_BOUNDS`).
  - `ShadowForest` — `stormy` (exterior reveal beyond the last door).
- **(f) Literal Hero Objects / Monsters / VFX Mapped to Beats**:
  - `glowing_needle` (`color: "#38bdf8"`) — Beats 8, 22, 31 (compass needle pointing to the real exit).
  - `glowing_portal` (`ShadowForest` clearing) — Beats 24–33.
  - `LightningBoltVFX` (`color: "#a855f7"`) — Beats 16, 26.
  - `RainStreaksVFX` (`ShadowForest` storm) — Beats 23–34.
- **(g) Fast-Cut Beat Sheet (`90s` `cinematic_90s`, `38` beats @ `2.37s` / `71` frames average)**:
  - **Act I — Last Express (`0.0–24.0s`, Beats 1–10)**: `establishingWide` `SubwayTrainCar` with 5 commuters → violet flicker → commuters gone, only Eli and Jules remain → `medium` Jules panics (`scared`) → `glowing_needle` drops out of Eli's pocket pointing down the aisle (`woah`).
  - **Act II — The Conductor (`24.0–58.0s`, Beats 11–24)**: `fullBody` Conductor Nix (`demon`) steps through the rear bulkhead → fast active-speaker cuts (`1.9–2.3s`) as Nix demands *"one ticket per soul"* → `LightningBoltVFX` flashes outside windows → Eli notices the train never stops at Station 4 → pulls emergency latch when `glowing_needle` turns white-hot.
  - **Act III — The Clearing (`58.0–90.0s`, Beats 25–38)**: Door slides open directly onto `ShadowForest` in `RainStreaksVFX` → `glowing_portal` hums between pine trees → `medium` Eli tosses a torn *old* expired stub at Nix (`smug`) → real silver return ticket unlocks the portal → Eli & Jules step through safely onto morning pavement while Nix roars behind closed steel doors.
- **(h) Twist / Karma Payoff**: The demon conductor demanded a ticket—so Eli gave him the expired stub that kept the train looping forever, using the compass `glowing_needle` to break the loop for both himself and Jules.

---

## Blueprint 11 — `teen_outsmart`

- **(a) Title**: `The Rich Kid Sued Me—I Brought the Tape`
- **(b) 0-Second Hook (`10` words)**: `"Brandon's lawyer sued Sam for destroying a fifty-grand trophy."`
- **(c) MC Profile — Sam**:
  - Preset: `Hero_BlueEye_Academy`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"academy_navy"`
  - `eyeColorPower`: `"#38bdf8"`
  - `heroAccessory`: `{ emblem: "crest", cuffColor: "#f8fafc" }`
  - Demeanor: Cool courtroom shark (`calmSmile`, `smug`, `yeah`).
- **(d) Cast List & Extras**:
  - **Sam** (MC, he/him) — Crisp navy blazer, cyan eyes, calm smile, zero lawyer needed.
  - **Brandon** (Antagonist, he/him) — `Hero_Crimson_Rival`, red blazer, arrogant grin (`laugh` → `crying`).
  - **Judge Carter** (Judge, he/him) — `Mayor_Tuxedo`, stern bench presence (`neutral` → `woah`).
  - **Attorney Pike** (Brandon's Lawyer, he/him) — `Businessman_Suit`, smug glasses (`smug` → `shocked`).
  - **Background Extras**: 6 seeded courtroom spectators (`createCharacterFromSeed`) seated in `CourtroomInterior` gallery, spaced `>= 2.6` units.
- **(e) Locations & Time of Day**:
  - `CourtroomInterior` — `day` (interior clamped via `ROOM_CAMERA_BOUNDS`).
  - `MansionNeighborhood` — `sunset` (flashback exterior clip, `<RobloxSkybox />`).
- **(f) Literal Hero Objects / Monsters / VFX Mapped to Beats**:
  - `trophy_pedestal` (displayed as Exhibit A in `CourtroomInterior`) — Beats 1, 3, 7, 10.
  - `lore_chalkboard` (`title: "EXHIBIT TIMELINE"`, `lines: ["7:02 PM: CRACK", "7:05 PM: SAM ARRIVES", "CAM: FRONT PORCH"]`) — Beats 6, 9.
  - `security_desk` (evidence desk in front of gallery) — Beats 5, 8.
- **(g) Fast-Cut Beat Sheet (`46s` classic, `12` beats × `3.8s` / `114` frames)**:
  1. `[0.0–3.8s]` `fullBody` (`CourtroomInterior`, active speaker: Attorney Pike) — Hook: Pike points dramatically at the cracked `trophy_pedestal` Exhibit A (`angry`).
  2. `[3.8–7.6s]` `medium` (active speaker: Brandon) — Brandon puts on fake sadness claiming Sam pushed it off the porch (`crying`).
  3. `[7.6–11.4s]` `establishingWide` (clamped courtroom wide) — 6 spectators murmur while Sam adjusts his cuff coolly (`calmSmile`).
  4. `[11.4–15.2s]` `medium` (active speaker: Judge Carter) — Judge Carter asks Sam where his lawyer is (`confused`).
  5. `[15.2–19.0s]` `fullBody` (active speaker: Sam) — Sam leans on `security_desk` and says *"I just brought Brandon's neighbor's porch cam"* (`smug`).
  6. `[19.0–22.8s]` `fullBody` (`MansionNeighborhood` sunset flashback) — Brandon himself accidentally kicks the trophy while posing for a selfie.
  7. `[22.8–26.6s]` `medium` (noun-matched `lore_chalkboard`) — Timeline proves the crack happened three minutes *before* Sam even walked up the driveway (`yeah`).
  8. `[26.6–30.4s]` `medium` (active speaker: Attorney Pike) — Pike drops his clipboard staring at the board (`shocked`).
  9. `[30.4–34.2s]` `medium` (active speaker: Brandon) — Brandon stammers blaming his shoes (`scared`).
  10. `[34.2–38.0s]` `fullBody` (active speaker: Judge Carter) — Judge bangs gavel, dismissing the suit and fining Brandon for perjury (`angry`).
  11. `[38.0–42.0s]` `medium` (active speaker: Sam) — Sam thanks Brandon's own lawyer for displaying the Exhibit A timestamp (`smug`).
  12. `[42.0–46.0s]` `establishingWide` — Gallery erupts while Sam walks smoothly down the center aisle (`bigSmile`).
- **(h) Twist / Karma Payoff**: Brandon staged the cracked trophy to sue Sam for a new sports car—only for Sam to play Brandon's *own neighbor's* sunset doorbell footage showing Brandon kicking it over himself.

---

## Blueprint 12 — `fantasy_calamity`

- **(a) Title**: `One Stolen Needle Woke the Haystack Titan`
- **(b) 0-Second Hook (`11` words)**: `"A greedy merchant stole the glowing needle from the haystack."`
- **(c) MC Profile — Ren**:
  - Preset: `Hero_GoldEye_Prodigy`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"knight_white"`
  - `eyeColorPower`: `"#facc15"`
  - `heroAccessory`: `{ scarf: true, scarfColor: "#f59e0b", emblem: "star", cuffColor: "#f8fafc" }`
  - Demeanor: Fearless mythic hero (`calmSmile`, `smug`, `yeah`).
- **(d) Cast List & Extras**:
  - **Ren** (MC, he/him) — White-and-gold `knight_white` tunic, amber scarf, gold eyes.
  - **Merchant Gild** (Antagonist, he/him) — `Waiter_Vest` + `Sombrero_08` / merchant flair, greedy (`laugh` → `scared`).
  - **Lina** (Town Ally, she/her) — `Hero_GreenEye_Ally`, green eyes, holding `pitchfork` (`happy` → `woah`).
  - **CalamityTitan** (Monster) — Colossal armored giant (`coreColor: "#38bdf8"`, `crown: true`).
  - **Background Extras**: 6 seeded townsfolk (`createCharacterFromSeed`) in `RobloxTown` square, spaced `>= 3.2` units.
- **(e) Locations & Time of Day**:
  - `RobloxTown` — `golden_hour` transitioning to `stormy` (`<RobloxSkybox />`).
  - `CelestialSanctuary` — `golden_hour` (ascended sky climax).
- **(f) Literal Hero Objects / Monsters / VFX Mapped to Beats**:
  - `haystack_mountain` (`strawCount: 1100`, `showNeedle: true` then `false`) — Beats 1–12, 34–40.
  - `glowing_needle` (`color: "#fef08a"`) — Beats 2, 5, 18, 30, 39.
  - `pitchfork` — Beats 7, 14, 24.
  - `shop_stall` (`title: "HAY SHOP"`, `accentColor: "#f59e0b"`) — Beats 3, 9.
  - `CalamityTitan` — Beats 15–36.
  - `MagicSigilVFX` (`color: "#facc15"`, `verticalBeam: true`) — Beats 31–38.
  - `FloatingEmbersVFX` (`color: "#38bdf8"`) — Beats 16–33.
- **(g) Fast-Cut Beat Sheet (`102s` `epic_120s`-style pacing, `42` beats @ `2.4s` / `72` frames average)**:
  - **Act I — The Theft (`0.0–28.0s`, Beats 1–12)**: `veryWideEstablishing` `RobloxTown` dominated by `haystack_mountain` → `medium` Merchant Gild pulls `glowing_needle` out near `shop_stall` (`laugh`) → Lina raises `pitchfork` warning him (`angry`) → 6 townsfolk freeze as the sky bruises `stormy`.
  - **Act II — Titan Rising (`28.0–68.0s`, Beats 13–28)**: Ground shudders → `CalamityTitan` steps into the plaza towering over the rooftops (`veryWideEstablishing`) → `FloatingEmbersVFX` sweeps horizontally → Gild drops the needle and flees behind his stall (`scared`) → rapid active-speaker cuts (`1.9–2.3s`) as Ren calmly picks up `glowing_needle` (`calmSmile`) and strides forward while Lina holds the line with `pitchfork`.
  - **Act III — Sky Sanctuary (`68.0–102.0s`, Beats 29–42)**: `MagicSigilVFX` vertical golden beam lifts Ren & `CalamityTitan` to `CelestialSanctuary` → Ren doesn't fight—he returns `glowing_needle` to the Titan's crown lock (`smug`) → Titan bows, shrinks into harmless blue stardust → return cut to sunny `RobloxTown` `haystack_mountain` → Gild is stuck sweeping stray straw with a tiny broom while townsfolk cheer Ren (`bigSmile`).
- **(h) Twist / Karma Payoff**: The `CalamityTitan` wasn't trying to destroy the town—it was hunting the merchant who stole the `glowing_needle` crown pin holding the sky sanctuary shut. Ren returns it in peace and becomes the town's legend, while Gild cleans up every loose blade of hay.

---

## Pre-Production Checklist (Apply Before Rendering Any Blueprint)

1. **Hook Audit**: Confirm Beat 1 is `< 12` words, starts at `0.0s` in conflict, uses **no** `"In this town..."` / `"In this world..."`, and contains **zero** orphan pronouns.
2. **Pronoun Consistency**: Verify every recurring character keeps consistent name, visible trait on first appearance, and strict gender pronouns across all beats.
3. **Literal Noun Check**: Confirm every concrete noun in the title/premise (`blindfold`, `needle`, `spoon`, `piano`, `haystack`, `lava`, `chalkboard`, `stall`, `trophy`) is visibly rendered on the exact beats mentioning it.
4. **Camera Clamping**: Pass `ROOM_CAMERA_BOUNDS` / `clampCameraShot` for every interior location (`SchoolClassroom`, `SchoolHallway`, `SchoolBasement`, `PrincipalsOffice`, `VIPLounge`, `MayorsVault`, `BakeryInterior`, `CafeteriaInterior`, `RetroDiner`, `MansionInterior`, `SubwayTrainCar`, `CourtroomInterior`).
5. **Pre-Render Still Inspection**: Inspect preview stills at **~9s (`~frame 270`, Beat 3–4)** and **every interior shot** before running the full MP4 render.
