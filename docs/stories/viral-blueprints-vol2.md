# Viral 9:16 Roblox Short Story Blueprints — Volume 2 (New Locations Showcase)

> **Production Compliance Note**
> Volume 2 exclusively showcases the **10 brand-new reusable 3D locations** (`SchoolGymnasium`, `NeonArcade`, `GrandLibrary`, `PenthouseRooftop`, `HospitalWard`, `PoliceStation`, `ShoppingMall`, `PrisonCellBlock`, `SunsetBeachBoardwalk`, `MovieTheater`) using the exact `AGENTS.md` standards:
> - **Format**: `1080×1920 @ 30fps`, clean word-by-word `<ShortsHUD />` captions only — **zero floating cards, head badges, UI popups, or Unicode emojis**.
> - **Audio**: Kokoro TTS `am_adam` helium slightly fast (`base_speed=1.02`, `pitch_factor=1.35`).
> - **Hook & MC**: Beat 1 opens at `0.0s` in conflict/action (`< 12` words, **zero** `"In this town..."` setup, **zero** orphan Beat 1 pronouns). MC defaults to confident/clever/overpowered (`smug`, `crossedArms`, `yeah`, `calmSmile`).
> - **Fast-Cut Pacing**: **1.8–2.6s (`54–78` frames)** cuts (`cinematic_90s` style) with active-speaker framing, noun-matched literal props, and `smootherstep` camera motion.
> - **Guardrails**: `DEFAULT_CHARACTER_SCALE = 0.544`, spacing `>= 2.6` units (`>= 3.2` moving), **3–6 seeded background extras** (`createCharacterFromSeed`) in every major scene, interior cameras clamped via `ROOM_CAMERA_BOUNDS` / `clampCameraShot`, exteriors paired with `<RobloxSkybox />`.

---

## Quick Index (Volume 2)

| # | Showcase Location | Genre | Title | Runtime / Cut Target | Hero Assets & VFX |
|---|-------------------|-------|-------|----------------------|-------------------|
| 1 | `SchoolGymnasium` | `school_drama` | Captain Tyler Benched Me—Then the Scoreboard Froze | `90s` (`2.0–2.5s` cuts) | `trophy_pedestal`, `AuraRibbonVFX`, `lore_chalkboard` |
| 2 | `NeonArcade` | `teen_outsmart` | The Arcade Rigged the Claw Machine Against Us | `90s` (`1.9–2.6s` cuts) | `neon_sign`, `holo_terminal`, `LightningBoltVFX` |
| 3 | `GrandLibrary` | `mystery_thriller` | A Hidden Door Opened Behind the Restricted Shelf | `92s` (`2.0–2.6s` cuts) | `glowing_needle`, `MagicSigilVFX`, `lore_chalkboard` |
| 4 | `PenthouseRooftop` | `luxury_flex` | Derek Kicked Me Off His Rooftop—Until My Helicopter | `90s` (`1.8–2.5s` cuts) | `party_arch`, `cafe_table`, `AuraRibbonVFX` |
| 5 | `HospitalWard` | `mystery_thriller` | My Twin's Heart Monitor Spelled Out a Warning | `94s` (`2.0–2.6s` cuts) | `holo_terminal`, `glowing_needle`, `LightningBoltVFX` |
| 6 | `PoliceStation` | `teen_outsmart` | They Locked Me in Holding With the Real Thief | `90s` (`1.8–2.5s` cuts) | `security_desk`, `bulletin_board`, `lore_chalkboard` |
| 7 | `ShoppingMall` | `comedy_chaos` | One Fake VIP Flash Mob Emptied the Entire Mall | `90s` (`1.9–2.5s` cuts) | `shop_stall`, `party_arch`, `giant_spoon`, `vending_machine` |
| 8 | `PrisonCellBlock` | `action_heist` | Warden Kane Bet Nobody Could Escape Cell Nine | `96s` (`1.8–2.5s` cuts) | `laser_grid`, `glowing_portal`, `LightningBoltVFX`, `FloatingEmbersVFX` |
| 9 | `SunsetBeachBoardwalk` | `fantasy_calamity` | The Pier Carnival Awoke a Sea-Glass Titan | `98s` (`1.8–2.6s` cuts) | `shop_stall`, `CalamityTitan`, `MagicSigilVFX`, `RainStreaksVFX` |
| 10 | `MovieTheater` | `teen_outsmart` | Chloe Bought Every Seat to Embarrass My Film | `90s` (`2.0–2.6s` cuts) | `party_arch`, `trophy_pedestal`, `AuraRibbonVFX` |

---

## Blueprint 1 — `SchoolGymnasium` (`school_drama`)

- **(a) Title**: `Captain Tyler Benched Me—Then the Scoreboard Froze`
- **(b) 0-Second Hook (`10` words)**: `"Captain Tyler kicked Noah's basketball straight into the bleachers."`
- **(c) MC Profile — Noah**:
  - Preset: `Hero_BlueEye_Academy`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"academy_navy"`
  - `eyeColorPower`: `"#38bdf8"` (court-vision cyan iris glow)
  - `heroAccessory`: `{ emblem: "star", cuffColor: "#f8fafc" }`
  - Demeanor: Ice-cold clutch player (`calmSmile`, `smug`, `yeah`).
- **(d) Cast List & Extras**:
  - **Noah** (MC, he/him) — Crisp navy blazer (warm-up look), cyan glowing eyes, messy black hair.
  - **Captain Tyler** (Antagonist, he/him) — `Hero_Crimson_Rival`, red blazer/jersey energy, scowling (`angry` → `shocked`).
  - **Coach Miller** (Authority, he/him) — `Teacher_Suspenders`, whistle/clipboard energy (`neutral` → `woah`).
  - **Zoe** (Ally, she/her) — `Hero_GreenEye_Ally`, green eyes, cheering from front bleacher (`happy`).
  - **Background Extras**: 6 seeded spectators/players (`createCharacterFromSeed`) spread across tiered bleachers and baseline bench, spaced `>= 2.6` units apart.
- **(e) Location & Time of Day**:
  - `SchoolGymnasium` — `day` (interior, hardwood court, hoops, tiered bleachers, glowing wall scoreboard, ceiling rafters — camera clamped via `ROOM_CAMERA_BOUNDS`).
- **(f) Literal Hero Objects / VFX Mapped to Beats**:
  - `trophy_pedestal` (sideline championship cup) — Beats 2, 18, 36.
  - `lore_chalkboard` (`title: "PLAYBOOK"`, `lines: ["BLUE: COURT SIGHT", "0.8s: BUZZER", "NO FOULS: WIN"]`) — Beats 11, 25.
  - `AuraRibbonVFX` (`color: "#38bdf8"`) — Beats 29–34 (half-court buzzer-beater release).
- **(g) Fast-Cut Beat Sheet (`90s`, `39` beats @ `2.3s` / `69` frames)**:
  - **Act I — Benched (`0.0–24.0s`, Beats 1–10)**: `establishingWide` hardwood court & rafters → `medium` Tyler shoves Noah's ball off-court (`angry`) → `fullBody` 6 extras gasp on bleachers → `medium` Coach Miller checks the scoreboard (`neutral`) → Noah leans against the bench grinning (`calmSmile`).
  - **Act II — The Challenge (`24.0–58.0s`, Beats 11–25)**: `fullBody` Noah draws a line on `lore_chalkboard` → active-speaker cuts (`2.0–2.4s`) between Tyler (`laugh`) and Zoe (`yeah`) → Tyler bets the captain band that Noah can't make three straight against him → first two swish cleanly while Noah doesn't even break a sweat (`smug`).
  - **Act III — Buzzer Beater (`58.0–90.0s`, Beats 26–39)**: Scoreboard ticks down `0.8` → `fullBody` Tyler doubles back to block (`angry`) → `AuraRibbonVFX` cyan flare wraps Noah's spin move → high-angle `establishingWide` ball arcs under the glowing steel rafters → net snaps, scoreboard flashes win → Coach Miller hands Noah the `trophy_pedestal` cup while Tyler stares speechless (`shocked`).
- **(h) Twist / Karma Payoff**: Tyler thought he rigged the tryout by benching Noah with ten seconds left—only to lose his captain band in front of the entire school on a half-court swish.

---

## Blueprint 2 — `NeonArcade` (`teen_outsmart`)

- **(a) Title**: `The Arcade Rigged the Claw Machine Against Us`
- **(b) 0-Second Hook (`10` words)**: `"Three tokens dropped and the neon claw opened on purpose."`
- **(c) MC Profile — Kai**:
  - Preset: `Hero_GoldEye_Prodigy`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"shadow_trench"`
  - `eyeColorPower`: `"#facc15"`
  - `heroAccessory`: `{ emblem: "eye", cuffColor: "#facc15" }`
  - Demeanor: Cool tech-savvy hustler (`smug`, `yeah`, `calmSmile`).
- **(d) Cast List & Extras**:
  - **Kai** (MC, he/him) — `shadow_trench` coat, glowing gold eyes, brown floof hair.
  - **Rico** (Shady Manager, he/him) — `Waiter_Vest`, slick smirk (`laugh` → `scared`).
  - **Ruby** (Partner, she/her) — `Hero_GreenEye_Ally`, green eyes, headphones (`details: 'headphones'`), excited (`bigSmile`).
  - **Background Extras**: 5 seeded gamers (`createCharacterFromSeed`) at arcade cabinet rows, vending machine, and prize counter, spaced `>= 2.6` units.
- **(e) Location & Time of Day**:
  - `NeonArcade` — `night` (interior, neon strip dark floor, retro arcade cabinets, glass claw machine, prize counter — camera clamped via `ROOM_CAMERA_BOUNDS`).
- **(f) Literal Hero Objects / VFX Mapped to Beats**:
  - `neon_sign` (mounted over prize counter) — Beats 1, 14, 33.
  - `holo_terminal` (diagnostic pad beside claw machine) — Beats 17–24.
  - `LightningBoltVFX` (`color: "#38bdf8"`) — Beat 23 (short-circuit reveal inside the payout dial).
- **(g) Fast-Cut Beat Sheet (`90s`, `38` beats @ `2.37s` / `71` frames)**:
  - **Act I — The Scam (`0.0–25.0s`, Beats 1–10)**: `establishingWide` neon arcade aisle → `medium` Ruby loses her last token at the glass claw machine (`crying` comic beat → `angry`) → `fullBody` Rico laughs behind the lit prize counter (`laugh`) → 5 extras complain the payout feels impossible.
  - **Act II — The Tell (`25.0–59.0s`, Beats 11–25)**: `medium` Kai watches the claw drop timer (`calmSmile`) → spots a repeating 12-drop tension cycle → pulls out `holo_terminal` → rapid cuts (`1.9–2.3s`) exposing the hidden voltage limiter wired right behind the machine → `LightningBoltVFX` flickers the glass trim as Rico freezes (`ohMy`).
  - **Act III — Clean Sweep (`59.0–90.0s`, Beats 26–38)**: `fullBody` Kai hits the exact legal 12th-cycle drop on every cabinet row → wins the top-shelf prize bundle straight out of the claw → Rico begs Kai to keep quiet before the inspector arrives (`scared`) → Kai hands the giant plush to Ruby and forces Rico to flip every machine back to fair odds (`smug`).
- **(h) Twist / Karma Payoff**: Rico set the claw machine to grab strong only on every 12th play so teens would keep feeding coins. Kai timed the payout cycle down to the millisecond and wiped out the entire top shelf legally.

---

## Blueprint 3 — `GrandLibrary` (`mystery_thriller`)

- **(a) Title**: `A Hidden Door Opened Behind the Restricted Shelf`
- **(b) 0-Second Hook (`11` words)**: `"Librarian Graves locked the golden globe right before closing bell."`
- **(c) MC Profile — Clara**:
  - Preset: `Hero_BlueEye_Academy`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"academy_navy"`
  - `eyeColorPower`: `"#38bdf8"`
  - `heroAccessory`: `{ emblem: "eye", cuffColor: "#f8fafc" }`
  - Demeanor: Fearless scholar-detective (`calmSmile`, `smug`, `neutral`).
- **(d) Cast List & Extras**:
  - **Clara** (MC, she/her) — Crisp navy blazer, cyan eyes, sharp calm smile.
  - **Librarian Graves** (Antagonist, he/him) — `Teacher_Suspenders`, stern scowl (`hmph` → `shocked`).
  - **Leo** (Ally, he/him) — `Street_Hoodie_Green`, curious (`woah` → `yeah`).
  - **Background Extras**: 4 seeded students (`createCharacterFromSeed`) seated at banker-lamp reading tables on main floor and mezzanine balcony, spaced `>= 2.8` units.
- **(e) Location & Time of Day**:
  - `GrandLibrary` — `sunset` (interior, arched bookshelves, mezzanine balcony, gothic glowing window, reading tables, banker lamps, rolling ladder, globe stand — camera clamped via `ROOM_CAMERA_BOUNDS`).
- **(f) Literal Hero Objects / VFX Mapped to Beats**:
  - `glowing_needle` (`color: "#facc15"`) — Beats 6, 18, 29 (bookmark key tucked inside the globe stand).
  - `lore_chalkboard` (`title: "ARCHIVE MAP"`, `lines: ["SHELF 7: SEALED", "GLOBE: KEYHOLE", "MEZZANINE: EXIT"]`) — Beats 11, 21.
  - `MagicSigilVFX` (`color: "#facc15"`, `verticalBeam: true`) — Beats 26–34 (hidden alcove opening behind Shelf 7).
- **(g) Fast-Cut Beat Sheet (`92s`, `40` beats @ `2.3s` / `69` frames)**:
  - **Act I — After Hours (`0.0–26.0s`, Beats 1–11)**: `establishingWide` shafts of golden light pouring through the gothic window onto the woven rug → `medium` Graves clicks the globe stand shut (`hmph`) → 4 extras pack up and exit → Clara stays tucked beside the mezzanine balustrade (`calmSmile`).
  - **Act II — The Rolling Ladder Clue (`26.0–60.0s`, Beats 12–26)**: `fullBody` Clara slides the rolling ladder to the restricted shelf → spots the `lore_chalkboard` cipher note tucked behind an old atlas → Leo finds `glowing_needle` resting under the green banker lamp (`woah`) → fast active-speaker cuts (`1.9–2.3s`) as footsteps echo down the mezzanine stairs.
  - **Act III — The Vaulted Truth (`60.0–92.0s`, Beats 27–40)**: `medium` Clara turns `glowing_needle` inside the shelf lock → `MagicSigilVFX` ignites across the parquet floor → hidden archive slides open revealing Graves had been hiding the school's *original* student scholarship charter → Graves bursts in (`angry`) then goes pale seeing Leo already filming the charter (`shocked`) → final wide shot beneath the glowing arched window (`bigSmile`).
- **(h) Twist / Karma Payoff**: The "restricted section" wasn't protecting forbidden magic—Graves was hiding the missing scholarship endowment that proved half the library's funding belonged to students.

---

## Blueprint 4 — `PenthouseRooftop` (`luxury_flex`)

- **(a) Title**: `Derek Kicked Me Off His Rooftop—Until My Helicopter`
- **(b) 0-Second Hook (`10` words)**: `"Derek tossed Max's party invite straight into the infinity pool."`
- **(c) MC Profile — Max**:
  - Preset: `Hero_GoldEye_Prodigy`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"knight_white"`
  - `eyeColorPower`: `"#facc15"`
  - `heroAccessory`: `{ emblem: "crest", cuffColor: "#facc15" }`
  - Demeanor: Untouchable billionaire heir (`smug`, `calmSmile`, `yeah`).
- **(d) Cast List & Extras**:
  - **Max** (MC, he/him) — Crisp white-and-gold jacket, gold glowing eyes, calm grin.
  - **Derek** (Antagonist, he/him) — `Hero_Crimson_Rival`, crimson blazer, arrogant laugh (`laugh` → `shocked`).
  - **Sienna** (Influencer Guest, she/her) — Blonde hair, `School_Blazer_Girl` (`disgusted` → `ohMy`).
  - **Background Extras**: 6 seeded rooftop party guests (`createCharacterFromSeed`) around sectional sofas, fire-pit, and bar counter, spaced `>= 2.6` units.
- **(e) Location & Time of Day**:
  - `PenthouseRooftop` — `sunset` (exterior with `<RobloxSkybox />`, infinity pool strip, sectional sofas, glowing fire-pit, pergola string lights, bar counter, distant skyline).
- **(f) Literal Hero Objects / VFX Mapped to Beats**:
  - `party_arch` (rooftop VIP entry framing) — Beats 1, 12, 31.
  - `cafe_table` (VIP fire-pit lounge table) — Beats 5, 19.
  - `AuraRibbonVFX` (`color: "#facc15"`) — Beat 27 (skylight/beacon sweep lighting up the deck).
- **(g) Fast-Cut Beat Sheet (`90s`, `39` beats @ `2.3s` / `69` frames)**:
  - **Act I — The Splash (`0.0–25.0s`, Beats 1–10)**: `veryWideEstablishing` golden city skyline behind `PenthouseRooftop` → `medium` Derek flicks Max's invite into the infinity pool (`laugh`) → Sienna smirks by the bar counter (`disgusted`) → 6 guests stare silently → Max dries one cuff and smiles (`calmSmile`).
  - **Act II — The Lease (`25.0–59.0s`, Beats 11–25)**: Active-speaker cuts (`1.8–2.4s`) by the glowing fire-pit → Derek brags his dad *rents* the whole rooftop for the weekend (`smug`) → Max asks quietly if Derek read who owns the building above the bar → Max makes one calm call while guests lean in (`confused`).
  - **Act III — Host Change (`59.0–90.0s`, Beats 26–39)**: String lights dim then blaze warm gold (`AuraRibbonVFX` beacon sweep) → rooftop manager marches out announcing the owner just canceled Derek's sublease → Derek panics (`shocked`) → Max re-opens the party for the 6 guests, keeps the bar running, and tells Derek the elevator takes two minutes (`smug`).
- **(h) Twist / Karma Payoff**: Derek rented the penthouse for clout—without realizing he was flexing inside the rooftop Max's family actually owned.

---

## Blueprint 5 — `HospitalWard` (`mystery_thriller`)

- **(a) Title**: `My Twin's Heart Monitor Spelled Out a Warning`
- **(b) 0-Second Hook (`11` words)**: `"Dr. Hale pulled the curtain shut when the monitor blinked red."`
- **(c) MC Profile — Mina**:
  - Preset: `Hero_GreenEye_Ally`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"academy_navy"`
  - `eyeColorPower`: `"#4ade80"` (medical-grade perception glow)
  - `heroAccessory`: `{ emblem: "eye", cuffColor: "#f8fafc" }`
  - Demeanor: Sharp, fearless protective twin (`neutral`, `calmSmile`, `smug`).
- **(d) Cast List & Extras**:
  - **Mina** (MC, she/her) — Crisp navy blazer, green glowing eyes, calm focus.
  - **Dr. Hale** (Suspect, he/him) — `Doctor_LabCoat`, icy smile (`smug` → `shocked`).
  - **Liam** (Twin Brother, he/him) — `Hospital_Patient` outfit, groggy then sharp (`tired` → `yeah`).
  - **Nurse Tara** (Ally, she/her) — `Doctor_LabCoat`, concerned (`scared` → `happy`).
  - **Background Extras**: 4 seeded patients/staff (`createCharacterFromSeed`) along the glass nurse station and corridor doors, spaced `>= 2.8` units.
- **(e) Location & Time of Day**:
  - `HospitalWard` — `night` (interior, hospital beds, vital monitors, privacy curtains, glass nurse station, hallway doors — camera clamped via `ROOM_CAMERA_BOUNDS`).
- **(f) Literal Hero Objects / VFX Mapped to Beats**:
  - `holo_terminal` (vital diagnostic station beside Liam's bed) — Beats 2, 13, 28.
  - `glowing_needle` (`color: "#4ade80"`) — Beats 16, 24 (suspicious glowing vial/injector clue left on the tray).
  - `LightningBoltVFX` (`color: "#38bdf8"`) — Beat 29 (backup generator surge resetting the corrupted monitor log).
- **(g) Fast-Cut Beat Sheet (`94s`, `41` beats @ `2.29s` / `68` frames)**:
  - **Act I — Red Blink (`0.0–26.0s`, Beats 1–11)**: `establishingWide` quiet night ward glowing past the glass nurse station → `medium` Dr. Hale draws the privacy curtain (`smug`) → `closeUp` vital line spikes into a Morse-style pulse on `holo_terminal` → Mina spots it instantly (`woah`).
  - **Act II — The Twin Code (`26.0–60.0s`, Beats 12–26)**: Fast active-speaker cuts (`1.9–2.4s`) → Mina remembers the tap code she and Liam invented as kids → Nurse Tara sneaks over checking the chart (`scared`) → Mina catches `glowing_needle` tucked behind the rolling tray—Dr. Hale swapped Liam's recovery formula with a knockout serum to delay his competition return.
  - **Act III — Logged & Caught (`60.0–94.0s`, Beats 27–41)**: `LightningBoltVFX` surge kicks backup lights bright → `holo_terminal` prints the tamper log straight to the glass nurse station where 4 staff witness it → Dr. Hale reaches for the tray (`angry`) then freezes under security glare (`shocked`) → Liam sits up grinning (`yeah`) and high-fives Mina (`bigSmile`).
- **(h) Twist / Karma Payoff**: Liam wasn't asleep at all—he stayed calm and tapped his childhood pulse code into the monitor sensor so Mina would catch Dr. Hale's tampered formula red-handed.

---

## Blueprint 6 — `PoliceStation` (`teen_outsmart`)

- **(a) Title**: `They Locked Me in Holding With the Real Thief`
- **(b) 0-Second Hook (`10` words)**: `"Sergeant Cole slammed the steel holding gate behind Devon's backpack."`
- **(c) MC Profile — Devon**:
  - Preset: `Hero_BlueEye_Academy`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"shadow_trench"`
  - `eyeColorPower`: `"#38bdf8"`
  - `heroAccessory`: `{ emblem: "eye", cuffColor: "#f8fafc" }`
  - Demeanor: Coolest person in the precinct (`smug`, `crossedArms`, `calmSmile`).
- **(d) Cast List & Extras**:
  - **Devon** (MC, he/him) — `shadow_trench` coat, cyan eyes, messy black hair.
  - **Sergeant Cole** (Authority, he/him) — `Police_Blue` + `Police_Hat_14`, stern (`angry` → `woah`).
  - **Jax** (Real Thief, he/him) — `Casual_Bacon_Jacket`, nervous smirk (`laugh` → `shocked`).
  - **Background Extras**: 5 seeded officers/clerks (`createCharacterFromSeed`) around the booking bullpen and evidence lockers, spaced `>= 2.8` units.
- **(e) Location & Time of Day**:
  - `PoliceStation` — `night` (interior, booking desk, holding cells, evidence lockers, overhead lights, corkboard — camera clamped via `ROOM_CAMERA_BOUNDS`).
- **(f) Literal Hero Objects / VFX Mapped to Beats**:
  - `security_desk` (front booking desk) — Beats 1, 16, 33.
  - `bulletin_board` (precinct suspect corkboard) — Beats 9, 25.
  - `lore_chalkboard` (`title: "EVIDENCE LOG"`, `lines: ["SERIAL: MATCHED", "JACKET: PAINT", "ALIBI: 9:12 PM"]`) — Beats 21, 30.
- **(g) Fast-Cut Beat Sheet (`90s`, `39` beats @ `2.3s` / `69` frames)**:
  - **Act I — Wrong Arrest (`0.0–25.0s`, Beats 1–10)**: `establishingWide` glowing bullpen behind holding bars → `medium` Sergeant Cole blames Devon for the mall trophy theft (`angry`) → Jax leans smugly in the neighboring cell (`laugh`) → 5 officers file papers past the evidence lockers.
  - **Act II — The Tell (`25.0–58.0s`, Beats 11–25)**: `fullBody` Devon spots wet gold paint flaking off Jax's sleeve (`smug`) → rapid cuts (`1.8–2.3s`) as Devon politely asks Jax where he parked his bike → Jax accidentally names the *exact* back alley camera blind spot only the real thief knew → Cole stops typing and glances at `bulletin_board` (`confused`).
  - **Act III — Role Reversal (`58.0–90.0s`, Beats 26–39)**: `medium` Devon points to `lore_chalkboard` serial match → Cole opens the evidence locker and confirms Jax's sleeve matches the display paint → Cole unlocks Devon's cell and apologizes (`woah`) → Devon thanks Jax for the confession on the precinct mic before walking out free (`smug`).
- **(h) Twist / Karma Payoff**: Locking Devon next to the real thief backfired in ninety seconds—Devon baited Jax into bragging about the exact alley camera right in front of the booking desk mic.

---

## Blueprint 7 — `ShoppingMall` (`comedy_chaos`)

- **(a) Title**: `One Fake VIP Flash Mob Emptied the Entire Mall`
- **(b) 0-Second Hook (`11` words)**: `"Brandon cut the whole mall food-court line using fake security."`
- **(c) MC Profile — Toby**:
  - Preset: `Hero_GoldEye_Prodigy`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"academy_navy"`
  - `eyeColorPower`: `"#facc15"`
  - `heroAccessory`: `{ emblem: "star", cuffColor: "#f8fafc" }`
  - Demeanor: Mischievous comedy mastermind (`bigSmile`, `smug`, `yeah`).
- **(d) Cast List & Extras**:
  - **Toby** (MC, he/him) — Crisp navy blazer, gold eyes, brown floof hair.
  - **Brandon** (Line-Cutter, he/him) — `Hero_Crimson_Rival`, crimson blazer, cocky grin (`laugh` → `crying`).
  - **Luna** (Co-Conspirator, she/her) — `Hero_GreenEye_Ally`, green eyes, headphones (`laugh`).
  - **Mall Guard Ray** (Security, he/him) — `Security_Guard`, stern (`confused` → `bigSmile`).
  - **Background Extras**: 6 seeded shoppers (`createCharacterFromSeed`) across the atrium fountain, kiosks, and benches, spaced `>= 2.6` units.
- **(e) Location & Time of Day**:
  - `ShoppingMall` — `day` (interior, multi-level atrium, storefronts, kiosks, escalators, planters, benches — camera clamped via `ROOM_CAMERA_BOUNDS`).
- **(f) Literal Hero Objects / VFX Mapped to Beats**:
  - `shop_stall` (`title: "MEGA PRETZEL"`, `accentColor: "#f59e0b"`) — Beats 1, 14, 34.
  - `party_arch` (fake "CELEBRITY VIP" roped queue prop) — Beats 17–28.
  - `giant_spoon` (ridiculous prop trophy Toby hands Brandon at the end) — Beat 36.
  - `vending_machine` (background midground mall prop) — Beats 5, 22.
- **(g) Fast-Cut Beat Sheet (`90s`, `39` beats @ `2.3s` / `69` frames)**:
  - **Act I — The Line Cut (`0.0–25.0s`, Beats 1–10)**: `establishingWide` bustling mall atrium & escalators → `medium` Brandon shoves past 6 shoppers at `shop_stall` pretending his dad owns the kiosk (`laugh`) → Toby exchanges one smirk with Luna (`smug`).
  - **Act II — Fake Celebrity (`25.0–58.0s`, Beats 11–25)**: `fullBody` Toby sets up a velvet `party_arch` right by the empty `vending_machine` → Luna announces loudly that *"Mystery Streamer Z"* is signing free merch inside → fast cuts (`1.9–2.3s`) as Brandon sprints out of the food-court line to flex at the *fake* VIP booth (`yeah`).
  - **Act III — Mall Applause (`58.0–90.0s`, Beats 26–39)**: `medium` Mall Guard Ray walks over confused (`confused`) → Toby hands Brandon a `giant_spoon` saying *"Congrats on being our #1 line-cutter"* → the entire atrium bursts out laughing (`bigSmile`) → Brandon runs up the escalator blushing (`crying`) while Toby buys pretzels for everyone behind him (`smug`).
- **(h) Twist / Karma Payoff**: Brandon loved cutting lines so much that Toby baited him straight out of the real line into a fake VIP booth for a crowd-wide roast—no violence, 100% pure teen comedy karma.

---

## Blueprint 8 — `PrisonCellBlock` (`action_heist`)

- **(a) Title**: `Warden Kane Bet Nobody Could Escape Cell Nine`
- **(b) 0-Second Hook (`11` words)**: `"Warden Kane locked the steel catwalk and tossed the key."`
- **(c) MC Profile — Zane**:
  - Preset: `Hero_Blindfold_Academy`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"shadow_trench"`
  - `eyeColorPower`: `"#38bdf8"`
  - `heroAccessory`: `{ blindfold: true, blindfoldColor: "#1e293b", emblem: "eye", cuffColor: "#38bdf8" }`
  - Demeanor: Cool escape-room legend (`calmSmile`, `smug`, `crossedArms`).
- **(d) Cast List & Extras**:
  - **Zane** (MC, he/him) — `shadow_trench` coat, dark blindfold hiding cyan eyes, calm grin.
  - **Warden Kane** (Antagonist, he/him) — `Police_Dark` + `Police_Hat_14`, arrogant (`laugh` → `shocked`).
  - **Rhea** (Timer/Host, she/her) — `Hero_GreenEye_Ally`, green eyes, stopwatch (`happy` → `woah`).
  - **Background Extras**: 5 seeded guards/challengers (`createCharacterFromSeed`) along the catwalk balcony and central tables, spaced `>= 3.0` units.
- **(e) Location & Time of Day**:
  - `PrisonCellBlock` — `night` (interior, barred cell rows, catwalk balcony, steel stairs, watchtower booth, central tables — camera clamped via `ROOM_CAMERA_BOUNDS`).
- **(f) Literal Hero Objects / VFX Mapped to Beats**:
  - `laser_grid` (blocking the steel catwalk stairs) — Beats 6, 17–24.
  - `glowing_portal` (final finish-gate exit hatch under the watchtower) — Beats 30–39.
  - `LightningBoltVFX` (`color: "#38bdf8"`) — Beat 25 (EMP click shutting down Cell Nine's magnetic latch).
  - `FloatingEmbersVFX` (`color: "#38bdf8"`) — Beat 35 (victory exit sweep).
- **(g) Fast-Cut Beat Sheet (`96s`, `41` beats @ `2.34s` / `70` frames)**:
  - **Act I — The Bet (`0.0–26.0s`, Beats 1–11)**: `establishingWide` towering barred cell block & catwalk → `medium` Warden Kane bets ten grand no escape-artist clears Cell Nine in under two minutes (`laugh`) → Rhea clicks the challenge timer (`happy`) → Zane sits blindfolded inside (`calmSmile`).
  - **Act II — The Run (`26.0–62.0s`, Beats 12–26)**: Rapid cuts (`1.8–2.4s`) → Zane counts echoes off the steel walls → `LightningBoltVFX` clicks the magnetic lock open with zero brute force → `fullBody` Zane climbs the steel stairs pausing millimeter-close to `laser_grid` → drops neatly over the railing onto the central table.
  - **Act III — Check the Booth (`62.0–96.0s`, Beats 27–41)**: `medium` Warden Kane yells to lock the outer hatch (`angry`) → `glowing_portal` finish beacon flashes green → Zane pulls off his blindfold right *behind* Kane inside the watchtower booth (`smug`) → Kane drops the keys (`shocked`) → `FloatingEmbersVFX` cheers as Rhea hands Zane the ten-grand win (`bigSmile`).
- **(h) Twist / Karma Payoff**: Kane kept staring at the front gate expecting a brawl—while Zane bypassed the catwalk using the watchtower's maintenance echo and stood right behind the warden with twenty seconds to spare.

---

## Blueprint 9 — `SunsetBeachBoardwalk` (`fantasy_calamity`)

- **(a) Title**: `The Pier Carnival Awoke a Sea-Glass Titan`
- **(b) 0-Second Hook (`11` words)**: `"Drake smashed the pier's glowing shell right before sunset hit."`
- **(c) MC Profile — Sora**:
  - Preset: `Hero_GoldEye_Prodigy`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"knight_white"`
  - `eyeColorPower`: `"#facc15"`
  - `heroAccessory`: `{ scarf: true, scarfColor: "#38bdf8", emblem: "star", cuffColor: "#f8fafc" }`
  - Demeanor: Fearless coastal guardian (`calmSmile`, `smug`, `yeah`).
- **(d) Cast List & Extras**:
  - **Sora** (MC, he/him) — `knight_white` crisp tunic, cyan scarf, glowing gold eyes.
  - **Drake** (Antagonist, he/him) — `Hero_Crimson_Rival`, crimson blazer, reckless (`laugh` → `scared`).
  - **Coral** (Ally, she/her) — `Hero_GreenEye_Ally`, green eyes, warning crowd (`ohMy` → `happy`).
  - **CalamityTitan** (Monster) — Towering sea-glass armored giant (`coreColor: "#38bdf8"`, `crown: true`).
  - **Background Extras**: 6 seeded beachgoers (`createCharacterFromSeed`) along the wooden boardwalk railing and carnival stalls, spaced `>= 3.0` units.
- **(e) Location & Time of Day**:
  - `SunsetBeachBoardwalk` — `sunset` transitioning to `stormy` (exterior with `<RobloxSkybox />`, wooden pier boardwalk, ocean horizon, carnival/snack stalls, lamp posts, palms).
- **(f) Literal Hero Objects / Monsters / VFX Mapped to Beats**:
  - `shop_stall` (`title: "PIER SHELLS"`, `accentColor: "#0ea5e9"`) — Beats 1, 7, 36.
  - `CalamityTitan` — Beats 16–35 (rising off the ocean edge of the pier).
  - `RainStreaksVFX` (sudden sunset squall) — Beats 14–32.
  - `MagicSigilVFX` (`color: "#38bdf8"`, `verticalBeam: true`) — Beats 30–38 (calming seal over the boardwalk planks).
- **(g) Fast-Cut Beat Sheet (`98s`, `42` beats @ `2.33s` / `70` frames)**:
  - **Act I — Broken Seal (`0.0–28.0s`, Beats 1–12)**: `veryWideEstablishing` glowing sunset ocean & boardwalk lamps → `medium` Drake grabs the pearl shell off `shop_stall` and slams it on the planks (`laugh`) → Coral yells for the 6 extras to back away (`ohMy`) → sky darkens `stormy`.
  - **Act II — Titan at the Pier (`28.0–66.0s`, Beats 13–28)**: `RainStreaksVFX` lashes the wooden deck → `CalamityTitan` towers over the carnival booths (`veryWideEstablishing`) → fast active-speaker cuts (`1.8–2.4s`) → Drake panics hiding behind the snack stall (`scared`) → Sora steps calmly out to the railing holding his scarf flat in the wind (`calmSmile`).
  - **Act III — Calm Horizon (`66.0–98.0s`, Beats 29–42)**: `MagicSigilVFX` blooms cyan across the pier planks → Sora places the unbroken core shard back into the sky beam (`smug`) → Titan bows gently and dissolves into sunset sparkles → skies snap back warm amber → crowd cheers Sora while Drake has to pay double to rebuild `shop_stall` (`bigSmile`).
- **(h) Twist / Karma Payoff**: The `CalamityTitan` didn't hate the pier—it was answering Drake breaking the harbor's guardian shell. Sora restores peace with zero fighting and makes Drake pay the full repair bill.

---

## Blueprint 10 — `MovieTheater` (`teen_outsmart`)

- **(a) Title**: `Chloe Bought Every Seat to Embarrass My Film`
- **(b) 0-Second Hook (`10` words)**: `"Chloe bought all forty seats so Noah's premiere looked empty."`
- **(c) MC Profile — Noah**:
  - Preset: `Hero_BlueEye_Academy`
  - `bevelStyle`: `"crisp"`
  - `heroUniform`: `"academy_navy"`
  - `eyeColorPower`: `"#38bdf8"`
  - `heroAccessory`: `{ emblem: "crest", cuffColor: "#f8fafc" }`
  - Demeanor: Cool indie director who's three steps ahead (`calmSmile`, `smug`, `bigSmile`).
- **(d) Cast List & Extras**:
  - **Noah** (MC, he/him) — Crisp navy blazer, cyan glowing eyes, poised smile.
  - **Chloe** (Antagonist, she/her) — Blonde bob, crimson blazer (`Hero_Crimson_Rival`), smug (`laugh` → `shocked`).
  - **Director Vance** (Festival Judge, he/him) — `Mayor_Tuxedo`, polished watch (`neutral` → `bigSmile`).
  - **Background Extras**: 6 seeded festival guests (`createCharacterFromSeed`) flooding in at the climax across the tiered velvet seats, spaced `>= 2.6` units.
- **(e) Location & Time of Day**:
  - `MovieTheater` — `night` (interior, tiered velvet seats, glowing big screen, aisle lights, projector booth window — camera clamped via `ROOM_CAMERA_BOUNDS`).
- **(f) Literal Hero Objects / VFX Mapped to Beats**:
  - `party_arch` (premiere aisle entrance) — Beats 1, 21, 35.
  - `trophy_pedestal` (festival Best Short cup beside the screen stage) — Beats 13, 33.
  - `AuraRibbonVFX` (`color: "#38bdf8"`) — Beat 29 (screen lights up with the surprise livestream counter).
- **(g) Fast-Cut Beat Sheet (`90s`, `39` beats @ `2.3s` / `69` frames)**:
  - **Act I — Empty Rows (`0.0–25.0s`, Beats 1–10)**: `establishingWide` tiered velvet seats glowing dimly under aisle lights → `medium` Chloe sits alone waving a stack of bought tickets (`laugh`) → mocks Noah for *"premiering to air"* → Noah simply glances up at the projector booth window smiling (`calmSmile`).
  - **Act II — The Real Audience (`25.0–58.0s`, Beats 11–25)**: Rapid cuts (`1.9–2.4s`) → Director Vance checks his watch beside `trophy_pedestal` (`neutral`) → Noah taps his cuff and cues the booth → instead of keeping it local, Noah used Chloe's *sold-out box office receipt* to unlock the festival's **national simulcast**.
  - **Act III — Standing Ovation (`58.0–90.0s`, Beats 26–39)**: `AuraRibbonVFX` gleams across the stage as the big screen announces a *sold-out premiere* → the doors swing open past `party_arch` and 6 VIP extras rush in from the overflow lobby (`bigSmile`) → Chloe drops her ticket stack stunned (`shocked`) → Vance hands Noah Best Short while thanking Chloe for *"sponsoring the entire opening night"* (`smug`).
- **(h) Twist / Karma Payoff**: Chloe bought every ticket in the theater trying to humiliate Noah—accidentally funding a "100% Sold Out" badge that put Noah's short film straight onto the festival's main headline screen.

---

## Quick Verification Checklist (Volume 2)

- [x] **10/10 new locations** covered: `SchoolGymnasium`, `NeonArcade`, `GrandLibrary`, `PenthouseRooftop`, `HospitalWard`, `PoliceStation`, `ShoppingMall`, `PrisonCellBlock`, `SunsetBeachBoardwalk`, `MovieTheater`.
- [x] **0 orphan pronouns** in any Beat 1 hook; every hook is `< 12` words with zero `"In this town..."` setup.
- [x] **All `Hero_*` presets** match `src/assets/catalog.ts` (`Hero_Blindfold_Academy`, `Hero_BlueEye_Academy`, `Hero_GoldEye_Prodigy`, `Hero_GreenEye_Ally`, `Hero_Crimson_Rival`) with `bevelStyle: "crisp"`.
- [x] **All literal objects, monsters, and VFX** match `src/components/HeroStoryObjects.tsx`, `src/components/ModularSceneProps.tsx`, `src/components/CalamityMonsters.tsx`, and `src/components/StoryVFX.tsx`.
- [x] **Fast-cut pacing** (`1.8–2.6s` cuts, `90–98s` runtimes) with active-speaker framing, `ROOM_CAMERA_BOUNDS` interior clamping notes, and `3–6` background extras per major scene.
