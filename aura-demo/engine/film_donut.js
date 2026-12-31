// "The Baker's Last Donut" (30.0 s, 10 shots, 9:16 1080x1920 Nox-style Aura Reel)
// Audio sync locked to sound.donut.json & board #6 timestamps:
//   0.05-2.30  Narrator: "In this town, you never touch the baker's last donut."
//   5.80-7.24  Knight:   "MY DONUT."
//   8.30-9.74  RivalA:   "MINE FIRST!"
//   9.85-10.99 RivalB:   "NO, MINE!"
//   11.55-12.58 Knight:  "STEP BACK!"  -> HIT #1 stomp at 12.60 s
//   15.10-16.34 Hero:    "Excuse me."
//   17.20-19.58 Slow-mo fork poke -> HIT #2 at 19.65 s (3 B&W ink frames + sky launch!)
//   27.10-28.34 Hero:    "Nice try."
//   28.80-29.56 Narrator:"And that's why..."
import { library } from "./library.js";
import { mood, THREE, V3, mix, cl, ss, eo, io, key, pulse, bl, tk, exp, sin, cos, max, PI } from "./setup.js";
import { make, w, g, it, hr } from "./captions.js";
import { heroFork, dragonKnight, rival } from "./donut_cast.js";
import { glowingDonut, groundCracks, cloudBurst, createInkOverlay } from "./donut_props.js";

const HIT1 = 12.60;
const HIT2 = 19.65;

// Shared stage coordinates (side = "b" looking +Z toward painted sky & mountains)
// Note: looking +Z from negative Z, +X is screen-LEFT and -X is screen-RIGHT
const DONUT_POS = [4.0, 0, 10.6];
const STALL_POS = [-9.6, 0, 16.2];
const STALL_RY = PI - 0.34;
const KNIGHT_POS = [2.4, 0, 6.2];

function fanCrowd(X, ts, count = 6, optsFn) {
  X.crowd(ts, optsFn ?? ((i) => ({
    hy: 0.22 * sin(ts * 1.1 + i * 1.9),
    hx: 0.05 * cos(ts * 0.9 + i * 2.4),
  })), count);
  // Fan the 6 townspeople into a readable curved bakery queue behind the hero
  const spots = [
    [-4.8, 10.4, PI + 0.18],
    [-2.4, 13.6, PI + 0.08],
    [0.6, 15.2, PI - 0.06],
    [3.8, 17.0, PI - 0.18],
    [-3.6, 20.4, PI + 0.14],
    [1.8, 22.8, PI - 0.10],
  ];
  for (let i = 0; i < count && i < spots.length; i++) {
    const f = X.fk[i];
    if (!f) continue;
    const [x, z, ry] = spots[i];
    f.root.position.set(x, 0, z);
    f.root.rotation.set(0, ry, 0);
  }
  X.far.visible = false;
}

function showBakeryStall(X, glow = 1.8) {
  X.stall.visible = true;
  X.stall.position.set(...STALL_POS);
  X.stall.rotation.set(0, STALL_RY, 0);
  X.stall.lamp.forEach((l) => (l.U.kB.value = glow));
  X.lamp(1.05, [STALL_POS[0] + 1.5, 13.5, STALL_POS[2] - 2.0]);
}

function hideDonutProps(donutObj, cracksObj, cloudsObj) {
  donutObj.root.visible = false;
  cracksObj.root.visible = false;
  cloudsObj.root.visible = false;
}

export async function build(F) {
  const X = await library(F);
  const { E, add, camAt, flare, rg, GB, GF, KB, CB } = X;

  // Custom actors & hero props registered via X.own
  const H = X.own("hero", heroFork());
  const DK = X.own("dknight", dragonKnight());
  const RA = X.own("rivalA", rival("crimson"));
  const RB = X.own("rivalB", rival("teal"));
  const donutObj = X.own("donut", glowingDonut());
  const cracksObj = X.own("cracks", groundCracks(14));
  const cloudsObj = X.own("clouds", cloudBurst());
  // Ensure X.base resets wrapper roots cleanly too
  for (const obj of [donutObj, cracksObj, cloudsObj]) {
    obj.root.visible = false;
  }

  // Color-scripted moods
  const DUSK = mood(GB, {
    sun: [-0.62, 0.34, 0.48],
    sc: [2.85, 1.92, 1.18],
    hor: [0.90, 0.56, 0.32],
    zen: [0.16, 0.19, 0.36],
    gnd: [0.28, 0.19, 0.14],
    bnc: [0.22, 0.14, 0.10],
    fog: [0.46, 0.30, 0.24],
    fd: 0.0017,
    look: { vig: 0.58, sat: 1.14, con: 0.54, bloom: 0.52, exp: 1.08 },
  });
  const AMBER = mood(GB, {
    sun: [-0.45, 0.46, 0.62],
    sc: [3.2, 2.05, 1.05],
    hor: [0.96, 0.62, 0.26],
    zen: [0.22, 0.17, 0.28],
    gnd: [0.30, 0.19, 0.11],
    bnc: [0.28, 0.18, 0.09],
    fog: [0.54, 0.34, 0.18],
    fd: 0.0015,
    look: { vig: 0.56, sat: 1.22, con: 0.56, bloom: 0.62, exp: 1.10 },
  });
  const STORM = mood(KB, {
    sun: [-0.48, 0.48, 0.64],
    sc: [3.25, 1.25, 0.90],
    hor: [0.72, 0.24, 0.22],
    zen: [0.10, 0.07, 0.18],
    gnd: [0.22, 0.09, 0.10],
    fog: [0.34, 0.13, 0.14],
    fd: 0.0021,
    rim: [2.1, 0.62, 0.32],
    rimD: [0.6, 0.3, -0.7],
    look: { vig: 0.68, sat: 1.18, con: 0.60, bloom: 0.58, exp: 1.06 },
  });
  const DUSK_ORANGE = mood(GB, {
    sun: [-0.72, 0.28, 0.50],
    sc: [3.15, 1.68, 0.92],
    hor: [0.95, 0.48, 0.24],
    zen: [0.18, 0.14, 0.30],
    gnd: [0.28, 0.16, 0.12],
    fog: [0.50, 0.26, 0.18],
    fd: 0.0019,
    look: { vig: 0.60, sat: 1.20, con: 0.56, bloom: 0.54, exp: 1.08 },
  });
  const DEEP_RED = mood(KB, {
    sun: [-0.38, 0.40, 0.72],
    sc: [3.5, 0.95, 0.72],
    hor: [0.66, 0.16, 0.16],
    zen: [0.09, 0.05, 0.14],
    gnd: [0.20, 0.07, 0.08],
    fog: [0.32, 0.10, 0.12],
    fd: 0.0023,
    rim: [2.4, 0.55, 0.28],
    rimD: [0.4, 0.4, -0.8],
    look: { vig: 0.72, sat: 1.22, con: 0.64, bloom: 0.62, exp: 1.04 },
  });
  const SLATE = mood(CB, {
    sun: [0.32, 0.58, -0.68],
    sc: [1.55, 1.92, 2.55],
    hor: [0.32, 0.46, 0.64],
    zen: [0.09, 0.16, 0.32],
    gnd: [0.15, 0.21, 0.29],
    fog: [0.20, 0.29, 0.44],
    fd: 0.0019,
    look: { vig: 0.56, sat: 1.08, con: 0.54, bloom: 0.50, exp: 1.12 },
  });
  const PAYOFF_GOLD = mood(GF, {
    sun: [-0.55, 0.56, 0.55],
    sc: [3.6, 2.65, 1.45],
    hor: [0.98, 0.76, 0.42],
    zen: [0.22, 0.36, 0.62],
    gnd: [0.34, 0.24, 0.15],
    fog: [0.56, 0.42, 0.28],
    fd: 0.0014,
    look: { vig: 0.50, sat: 1.18, con: 0.56, bloom: 0.64, exp: 1.14 },
  });
  const SKY_BLUE = mood(CB, {
    sun: [0.42, 0.74, -0.45],
    sc: [2.3, 2.55, 2.95],
    hor: [0.54, 0.76, 0.96],
    zen: [0.14, 0.34, 0.74],
    gnd: [0.22, 0.30, 0.42],
    fog: [0.34, 0.52, 0.74],
    fd: 0.0012,
    look: { vig: 0.46, sat: 1.14, con: 0.52, bloom: 0.54, exp: 1.12 },
  });

  // Reset helper for every shot so nothing leaks across cuts
  const resetBase = (m, ...items) => {
    X.base(m, "b", ...items);
    hideDonutProps(donutObj, cracksObj, cloudsObj);
    X.ring.forEach((r) => (r.visible = false));
    X.fl.forEach((f) => (f.visible = false));
    X.stall.visible = false;
    DK.root.scale.setScalar(1.85);
    DK.pose();
    DK.expr();
    H.spoon.visible = false;
    H.bowl.visible = false;
    H.fork.visible = true;
  };

  // ---------------------------------------------------------------------------
  // 1. HOOK (0.0 – 3.2 s): Golden Dusk wide low push-in
  // Calm hero holding tiny plastic fork in front of bakery stall,
  // 6 townspeople queued visibly behind him + glowing donut in midground.
  // ---------------------------------------------------------------------------
  add(0.0, 3.2, {
    cast: [H],
    N: 28,
    R: 20,
    skyR: 20,
    mood: DUSK,
    pose: (s, ts, q) => {
      resetBase(DUSK, H, donutObj);
      showBakeryStall(X, 1.9);
      fanCrowd(X, ts, 6);

      donutObj.root.visible = true;
      donutObj.root.position.set(...DONUT_POS);
      donutObj.update(ts, 1.05);

      H.root.position.set(-0.4, 0, 0.2);
      H.root.rotation.y = PI;
      H.idle(ts, { hx: 0.06 + 0.02 * sin(ts * 0.9), forkPos: [1.55, 2.05, 2.45], forkDir: [0.08, 0.88, 0.45] });
      H.noBlink();

      X.leaf(ts, [0, 13, 8], [38, 26, 32], { n: 95 });
      const c = camAt(
        [0.4, 8.8, 1.8],
        [mix(0.50, 0.505, eo(q)), mix(0.55, 0.53, eo(q))],
        mix(32.5, 26.5, eo(q)),
        mix(-0.10, -0.02, q),
        mix(-0.05, -0.01, q),
        38,
        0.18
      );
      return { ...c, focus: V3(-0.2, 7.8, 0.6) };
    },
  });

  // ---------------------------------------------------------------------------
  // 2. THE GLOWING DONUT (3.2 – 5.5 s): Warm Amber orbit around glowingDonut
  // ---------------------------------------------------------------------------
  add(3.2, 5.5, {
    cast: [],
    N: 24,
    R: 16,
    skyR: 18,
    mood: AMBER,
    look: { bloom: 0.56, sat: 1.22 },
    pose: (s, ts, q) => {
      resetBase(AMBER, donutObj);
      showBakeryStall(X, 1.7);
      // Keep background townspeople away from directly behind the donut pedestal
      fanCrowd(X, ts, 3);
      X.fk[0].root.position.set(-7.2, 0, 14.0);
      X.fk[1].root.position.set(-4.6, 0, 16.5);
      X.fk[2].root.position.set(-2.0, 0, 19.0);

      donutObj.root.visible = true;
      donutObj.root.position.set(...DONUT_POS);
      donutObj.update(ts, 0.72);

      // Subtle floating golden flour/sparkle dust & warm leaves around pedestal (kept outside tight icing lens path)
      X.leaf(ts, [DONUT_POS[0], 7.4, DONUT_POS[2] + 3.0], [18, 12, 14], { n: 45, Sz: 0.5 });
      E.sp.set({
        Kind: 2, T: ts, S: 3.1, E: 5.6, C: [DONUT_POS[0], 5.6, DONUT_POS[2] + 2.2],
        Box: [6.4, 3.2, 2.2], V: [0, 1.0, 0], Vr: [1.3, 0.7, 1.0],
        Life: 1.9, Sz: 0.055, Drag: 0.35, Turb: 0.4, G: [0, 0.12, 0],
        Col: [2.4, 1.85, 0.8], Col2: [1.7, 1.05, 0.3], Tw: 1, I: 1,
      });

      const yaw = mix(-0.75, 0.95, io(q));
      const dist = mix(17.5, 14.2, eo(q));
      const c = camAt([DONUT_POS[0], 4.65, DONUT_POS[2]], [0.5, 0.50], dist, yaw, mix(0.08, 0.16, q), 38, 0.12);
      return { ...c, focus: V3(DONUT_POS[0], 5.2, DONUT_POS[2]) };
    },
  });

  // ---------------------------------------------------------------------------
  // 3. THE DRAGON-KNIGHT (5.5 – 7.8 s): Stormy Crimson low-angle tilt-up
  // Knight roars "MY" (5.80-6.42) / "DONUT." (6.48-7.24)
  // ---------------------------------------------------------------------------
  add(5.5, 7.8, {
    cast: [DK],
    N: 28,
    R: 18,
    skyR: 20,
    mood: STORM,
    wind: [-7, 2, -26],
    pose: (s, ts, q) => {
      resetBase(STORM, DK, donutObj);
      showBakeryStall(X, 1.1);
      // Place one foreground townsfolk silhouette on lower-left edge for towering scale
      fanCrowd(X, ts, 3);
      X.fk[0].root.position.set(-2.9, 0, -1.2);
      X.fk[0].root.rotation.y = 0.55;

      donutObj.root.visible = true;
      donutObj.root.position.set(...DONUT_POS);
      donutObj.update(ts, 0.95);

      const m = tk(ts, ts, [[5.80, 6.42], [6.48, 7.24]], 1, 7);
      DK.root.position.set(...KNIGHT_POS);
      DK.root.rotation.y = PI + 0.18;
      DK.pose({
        hp: [0, -0.22 + 0.1 * sin(ts * 2.2), 0],
        tr: [0.16 + 0.10 * m, 0.05 * sin(ts * 2.5), 0],
        h: [0.06 - 0.18 * m, 0.04 * sin(ts * 19) * m, 0],
        arms: [
          { T: [4.6, 2.2 + 1.4 * m, 1.8 + 0.8 * m], h: "fist" },
          { T: [4.6, 1.8 + 1.2 * m, 1.5 + 0.6 * m], h: "fist" },
        ],
      });
      DK.expr({ angry: 0.9, roar: m });

      X.leaf(ts * 1.6, [KNIGHT_POS[0], 14, KNIGHT_POS[2]], [20, 18, 20], { n: 65, Sz: 0.78 });
      const targetY = mix(10.5, 13.8, eo(q));
      const c = camAt([KNIGHT_POS[0], targetY, KNIGHT_POS[2]], [0.50, mix(0.54, 0.48, q)], mix(42.0, 35.0, eo(q)), mix(-0.28, -0.10, q), mix(-0.14, 0.06, q), 38, 0.12);
      X.kick(c, ts, 0.12 * m, 15);
      return { ...c, focus: V3(KNIGHT_POS[0], 13.5, KNIGHT_POS[2]) };
    },
  });

  // ---------------------------------------------------------------------------
  // 4. ROWDY RIVALS CHARGE (7.8 – 11.5 s): Dusk-Orange dynamic tracking shot
  // RivalA "MINE FIRST!" (8.30-9.74), RivalB "NO, MINE!" (9.85-10.99)
  // ---------------------------------------------------------------------------
  add(7.8, 11.5, {
    cast: [RA, RB],
    N: 26,
    R: 20,
    skyR: 20,
    mood: DUSK_ORANGE,
    wind: [5, 0, -18],
    pose: (s, ts, q) => {
      resetBase(DUSK_ORANGE, RA, RB, donutObj);
      // Keep bakery stall & crowd clear of the front-facing tracking camera (yaw ~ PI)
      X.stall.visible = false;
      X.folk.visible = false;

      donutObj.root.visible = true;
      donutObj.root.position.set(...DONUT_POS);
      donutObj.update(ts, 1.15);

      const mA = tk(ts, ts, [[8.30, 9.04], [9.10, 9.74]], 1, 9);
      const mB = tk(ts, ts, [[9.85, 10.99]], 1, 10);

      // Both rivals sprint & lunge from foreground-left/right toward the glowing donut, spaced cleanly apart
      const pA = eo(cl(s / 3.2));
      const pB = eo(cl((s - 0.15) / 3.1));
      const ax = mix(-7.8, -1.8, pA);
      const az = mix(-5.0, DONUT_POS[2] - 4.2, pA);
      const bx = mix(8.8, 6.8, pB);
      const bz = mix(-4.5, DONUT_POS[2] - 4.6, pB);

      RA.root.position.set(ax, absSinBounce(ts, 12.5, 0.35), az);
      RA.root.rotation.y = Math.atan2(DONUT_POS[0] - ax, DONUT_POS[2] - az);
      RA.lunge(ts, 0.72 + 0.28 * pA);
      RA.expr({ eye: 1.0, brow: -0.16, slant: 0.26, smile: -0.3, mouth: 0.15 + 0.85 * mA });

      RB.root.position.set(bx, absSinBounce(ts + 0.25, 13.0, 0.32), bz);
      RB.root.rotation.y = Math.atan2(DONUT_POS[0] - bx, DONUT_POS[2] - bz);
      RB.lunge(ts + 1.2, 0.68 + 0.32 * pB);
      RB.expr({ eye: 1.05, brow: -0.18, slant: 0.28, smile: -0.35, mouth: 0.15 + 0.85 * mB });

      X.leaf(ts * 1.4, [2.0, 8, 4], [28, 16, 26], { n: 80, Sz: 0.65 });
      const midX = (ax + bx) * 0.5;
      const midZ = (az + bz) * 0.5;
      // Front-facing camera (yaw around PI) so we clearly see both rivals' faces, crimson jacket vs teal hoodie!
      const c = camAt([midX, 6.4, midZ], [0.5, 0.52], mix(27.5, 23.0, q), mix(PI - 0.28, PI + 0.22, io(q)), mix(0.04, 0.09, q), 38, 0.12);
      return { ...c, focus: V3(midX, 6.2, midZ) };
    },
  });

  // ---------------------------------------------------------------------------
  // 5. KNIGHT THREAT / HIT #1 STOMP (11.5 – 14.2 s): Deep Red
  // Knight shouts "STEP BACK!" (11.55-12.58) -> stomps boot right on HIT1 = 12.60 s
  // ---------------------------------------------------------------------------
  add(11.5, 14.2, {
    cast: [DK, RA, RB],
    N: 28,
    R: 22,
    skyR: 22,
    mood: DEEP_RED,
    look: { bloom: 0.64 },
    wind: [0, 0, -22],
    pose: (s, ts, q) => {
      resetBase(DEEP_RED, DK, RA, RB, donutObj, ...X.ring);
      showBakeryStall(X, 1.0);
      donutObj.root.visible = true;
      donutObj.root.position.set(...DONUT_POS);
      donutObj.update(ts, 0.9);

      const m = tk(ts, ts, [[11.55, 11.99], [12.04, 12.58]], 1, 8);
      const u = ts - HIT1;
      const stompLift = u < 0 ? ss(11.75, 12.42, ts) : Math.max(0, 1 - ss(0, 0.08, u));
      const slam = u >= 0 ? exp(-u * 6.0) : 0;

      DK.root.position.set(...KNIGHT_POS);
      DK.root.rotation.y = PI + 0.08;
      DK.pose({
        hp: [0, -0.30 * slam - 0.12 * stompLift, 0],
        tr: [0.10 + 0.16 * slam - 0.08 * stompLift, 0, 0],
        h: [0.04 - 0.14 * m + 0.12 * slam, 0, 0],
        feet: [
          [-1.55, 1.22 + 2.6 * stompLift, 1.45 * stompLift],
          [1.45, 1.22, -0.25],
        ],
        arms: [
          { T: [4.8, 3.8 * stompLift + 1.2 * (1 - stompLift), 1.4], h: "fist" },
          { T: [4.8, 3.2 * stompLift + 1.2 * (1 - stompLift), 1.2], h: "fist" },
        ],
      });
      DK.expr({ angry: 1.0, roar: u < 0 ? m : 0.45 * slam });

      // Both rivals skid back wide apart on the stomp so the Knight & shockwave ring stay clean
      const skid = u > 0 ? eo(cl(u / 0.65)) : 0;
      const rAx = mix(-4.8, -9.2, skid);
      const rAz = mix(3.4, -0.6, skid);
      const rBx = mix(9.4, 13.8, skid);
      const rBz = mix(3.2, -0.8, skid);

      RA.root.position.set(rAx, 0, rAz);
      RA.root.rotation.y = Math.atan2(KNIGHT_POS[0] - rAx, KNIGHT_POS[2] - rAz);
      RA.stand(ts, 0.5, { y: -0.45 * skid, lean: -0.22 * skid });
      RA.expr({ eye: mix(0.9, 1.55, skid), brow: 0.28 * skid, mouth: 0.85 * skid, wide: 1.3 });

      RB.root.position.set(rBx, 0, rBz);
      RB.root.rotation.y = Math.atan2(KNIGHT_POS[0] - rBx, KNIGHT_POS[2] - rBz);
      RB.stand(ts, 0.5, { y: -0.42 * skid, lean: -0.25 * skid });
      RB.expr({ eye: mix(0.9, 1.55, skid), brow: 0.28 * skid, mouth: 0.85 * skid, wide: 1.3 });

      if (u >= 0) {
        const bp = DK.bootWorldPos();
        X.land(ts, HIT1, [bp.x, 0, bp.z], 1.55, [0.88, 0.42, 0.25]);
        for (let i = 0; i < 2; i++) {
          const r = (u - 0.05 * i) / 0.65;
          if (r > 0 && r < 1) {
            rg(i, [bp.x, 0.35, bp.z], mix(1.4, 22, eo(r)), 1.1 * (1 - r), [PI / 2, 0, 0], [2.2, 0.95, 0.45]);
          }
        }
        flare(0, [bp.x, 0.85, bp.z], mix(14, 4, cl(u * 4.5)), 0.75 * exp(-u * 8), [2.2, 1.1, 0.5]);
      }

      const c = camAt([KNIGHT_POS[0], 9.2, KNIGHT_POS[2] - 1.5], [0.5, 0.50], mix(40.0, 34.0, eo(q)), mix(-0.14, 0.12, q), mix(0.04, 0.10, q), 38, 0.10);
      X.kick(c, ts, u >= 0 ? 0.65 * exp(-u * 7.0) : 0.10 * m, 15);
      return { ...c, focus: V3(KNIGHT_POS[0], 9.0, KNIGHT_POS[2]), flash: 0.28 * pulse(ts, HIT1, 0.04) };
    },
  });

  // ---------------------------------------------------------------------------
  // 6. HERO & TINY PLASTIC FORK (14.2 – 16.8 s): Cool Slate-Blue push-in
  // Hero calmly steps forward ("Excuse me." 15.10-16.34) showcasing the tiny fork
  // ---------------------------------------------------------------------------
  add(14.2, 16.8, {
    cast: [H],
    N: 34,
    R: 18,
    skyR: 18,
    mood: SLATE,
    pose: (s, ts, q) => {
      resetBase(SLATE, H, DK, donutObj);
      showBakeryStall(X, 1.3);
      donutObj.root.visible = true;
      donutObj.root.position.set(...DONUT_POS);
      donutObj.update(ts, 0.95);

      // Looming dragon-knight blurred in background for tension
      DK.root.position.set(...KNIGHT_POS);
      DK.root.rotation.y = PI + 0.12;
      DK.expr({ angry: 0.85, roar: 0 });

      const step = io(cl(s / 1.1));
      const m = tk(ts, ts, [[15.10, 16.34]], 0.35, 9);
      H.root.position.set(0.3, 0, mix(-1.4, 0.4, step));
      H.root.rotation.y = PI + 0.12;
      H.idle(ts, {
        hx: 0.04,
        hy: -0.06,
        forkPos: [1.75, 2.35, 2.55],
        forkDir: [0.10, 0.88, 0.45],
      });
      H.expr({ eye: 0.34, mouth: m, smile: 0, brow: 0, slant: 0, wide: 1, eyeR: -1 });

      X.leaf(ts * 0.8, [0, 10, 2], [22, 18, 18], { n: 55, Sz: 0.55 });
      const c = camAt(
        [H.root.position.x - 0.1, 7.6, H.root.position.z],
        [0.50, 0.49],
        mix(23.0, 18.2, eo(q)),
        mix(-0.18, -0.05, q),
        mix(0.0, 0.03, q),
        35,
        0.16
      );
      return { ...c, focus: V3(H.root.position.x + 0.15, 7.4, H.root.position.z - 0.8) };
    },
  });

  // ---------------------------------------------------------------------------
  // 7. THE TINY MOVE — SLOW-MO (16.8 – 19.65 s)
  // Exact slow curve requested; Hero gently reaches down and pokes Knight's boot.
  // ---------------------------------------------------------------------------
  const slow = [[17.2, 1.2], [17.65, 1.15], [17.9, 0.14], [19.35, 0.14], [19.58, 1.2]];
  add(16.8, 19.65, {
    cast: [H, DK],
    N: 34,
    R: 22,
    skyR: 22,
    mood: SLATE,
    slow,
    look: { bloom: 0.58, vig: 0.66 },
    wind: [-1.5, 0.5, -10],
    pose: (s, ts, q) => {
      resetBase(SLATE, H, DK, donutObj);
      donutObj.root.visible = true;
      donutObj.root.position.set(...DONUT_POS);
      donutObj.update(ts, 1.0);

      DK.root.position.set(...KNIGHT_POS);
      DK.root.rotation.y = PI + 0.22;
      DK.pose({ hp: [0, 0, 0], tr: [0.06, 0, 0], h: [0.16, 0, 0] });
      DK.expr({ angry: 0.75, roar: 0 });
      const boot = DK.bootWorldPos();

      // Place Hero right beside the giant right boot so the fork tip touches it cleanly at HIT2
      const hx = boot.x - 1.35;
      const hz = boot.z - 2.65;
      H.root.position.set(hx, 0, hz);
      H.root.rotation.y = Math.atan2(boot.x - hx, boot.z - hz);

      const pokeT = cl((ts - 17.55) / (HIT2 - 17.55));
      H.idle(ts, { hx: 0.14, hy: 0, fork: false });
      H.poke(pokeT, {
        armIdx: 0,
        base: [0.95, 0.95, 2.05],
        reach: 1.55,
        dir: [0.15, -0.35, 0.92],
        palm: [1, 0, 0],
      });
      H.noBlink();

      // Slow drifting dust/embers around the boot during real-time glide
      E.sp.set({
        Kind: 2, T: ts, S: 16.5, E: 20.0, C: [boot.x, 1.6, boot.z],
        Box: [4.5, 3.0, 4.5], V: [0.2, 0.5, 0.1], Vr: [0.9, 0.6, 0.9],
        Life: 2.2, Sz: 0.08, Drag: 0.4, Turb: 0.35, G: [0, 0.05, 0],
        Col: [2.4, 2.6, 3.2], Col2: [1.6, 1.9, 2.5], Tw: 1, I: 1,
      });

      // Side-profile anime shot from the OPEN side (yaw ~ -1.35) showing Hero's tiny white fork reaching the Knight's giant boot
      const c = camAt(
        [mix(hx, boot.x, 0.56), mix(3.8, 3.0, eo(q)), mix(hz, boot.z, 0.56)],
        [0.5, 0.50],
        key(X.rt, [[16.8, 22.0], [17.9, 18.0], [19.2, 15.2], [19.65, 14.5]]),
        key(X.rt, [[16.8, -1.18], [18.4, -1.34], [19.65, -1.42]]),
        key(X.rt, [[16.8, 0.10], [18.6, 0.06], [19.65, 0.04]]),
        38,
        0.12
      );
      return { ...c, focus: V3(mix(hx, boot.x, 0.58), 2.8, mix(hz, boot.z, 0.58)) };
    },
  });

  // ---------------------------------------------------------------------------
  // 8–9. MASSIVE PAYOFF (19.65 – 26.8 s): Gold -> Sky Blue
  // Note: overlay(ctx, t) draws 3 distinct B&W ink impact frames across 19.65–19.80 s!
  // At u = ts - HIT2 > 0: stone cracks erupt, flare + 3 shockwave rings + sparks,
  // Dragon-Knight blasts straight UP into the painted sky punching through cloudBurst,
  // RivalA & RivalB tumble backward across the square, Hero stands COMPLETELY STILL.
  // ---------------------------------------------------------------------------
  add(19.65, 26.8, {
    cast: [H, DK, RA, RB],
    N: 26,
    R: 32,
    skyR: 32,
    mood: PAYOFF_GOLD,
    look: { bloom: 0.68, sat: 1.18 },
    wind: (t) => [2, t < 20.5 ? -18 : 14, -12],
    pose: (s, ts, q) => {
      const mNow = X.lerpM(PAYOFF_GOLD, SKY_BLUE, ss(21.2, 24.4, ts));
      resetBase(mNow, H, DK, RA, RB, donutObj, cracksObj, cloudsObj, ...X.ring);
      showBakeryStall(X, 1.4);

      donutObj.root.visible = true;
      donutObj.root.position.set(...DONUT_POS);
      donutObj.update(ts, 1.35);

      const u = max(0, ts - HIT2);
      const impactP = V3(KNIGHT_POS[0] - 0.6, 0.8, KNIGHT_POS[2] - 1.5);

      // Erupting 3D stone slabs & crack rings
      cracksObj.root.visible = true;
      cracksObj.root.position.set(impactP.x, 0, impactP.z);
      cracksObj.update(cl(u / 0.9));

      // Painted cloud ring burst punched through as Knight rockets upward
      const cloudP = cl((u - 0.35) / 1.4);
      cloudsObj.root.visible = cloudP > 0.001;
      cloudsObj.root.position.set(KNIGHT_POS[0], 42, KNIGHT_POS[2]);
      cloudsObj.root.scale.setScalar(1.35);
      cloudsObj.update(cloudP);

      // Dragon-Knight blasts straight UP into the sky
      const launchY = 140 * eo(cl(u / 2.2));
      DK.root.position.set(KNIGHT_POS[0], launchY, KNIGHT_POS[2]);
      DK.root.rotation.set(-0.28 * cl(u / 1.1), PI + u * 2.2, 0.14 * sin(u * 6));
      DK.pose({
        hp: [0, 0, 0],
        tr: [-0.35 * cl(u / 0.4), 0, 0],
        arms: [
          { T: [5.4, 3.8, 0.8], h: "open" },
          { T: [5.4, 3.8, 0.8], h: "open" },
        ],
      });
      DK.expr({ shock: 1.0, roar: 0.75 });

      // Both rivals tumble backward across the square
      const fly = eo(cl(u / 1.9));
      const arc = 4 * 12 * fly * (1 - fly);
      RA.root.position.set(mix(-2.4, -18.0, fly), arc, mix(1.5, -14.0, fly));
      RA.tumble(u * 1.4);

      const flyB = eo(cl((u - 0.06) / 1.95));
      const arcB = 4 * 10.5 * flyB * (1 - flyB);
      RB.root.position.set(mix(7.4, 21.0, flyB), arcB, mix(1.2, -12.0, flyB));
      RB.tumble(u * 1.32);

      // Hero stands COMPLETELY STILL, unbothered, doesn't even blink
      H.root.position.set(impactP.x - 1.35, 0, impactP.z - 2.65);
      H.root.rotation.y = PI + 0.08;
      H.idle(0, { hx: 0.04, forkPos: [1.55, 2.05, 2.45], forkDir: [0.08, 0.88, 0.45] });
      H.noBlink();

      // Massive burst VFX at boot contact
      if (u < 1.8) {
        flare(0, impactP, mix(36, 10, cl(u * 2.8)), 2.0 * exp(-u * 4.5), [2.1, 1.6, 0.9]);
      }
      for (let i = 0; i < 3; i++) {
        const r = (u - 0.055 * i) / 0.85;
        if (r > 0 && r < 1) {
          rg(i, [impactP.x, 0.4, impactP.z], mix(1.0, 34, eo(r)), 1.6 * (1 - r), [PI / 2, 0, 0], [2.2, 1.65, 0.9]);
        }
      }
      E.sp.set({
        Kind: 0, T: ts, S: HIT2 - 0.01, E: HIT2 + 0.12, Once: 1,
        C: [impactP.x, 1.0, impactP.z], Box: [0.9, 0.7, 0.9],
        V: [0, 14, 0], Vr: [28, 22, 28], Life: 1.35, Sz: 0.11, Str: 0.06,
        G: [0, -18, 0], Drag: 0.65, Col: [3.8, 2.8, 1.3], Col2: [2.6, 1.1, 0.3],
      });
      X.land(ts, HIT2 + 0.02, [impactP.x, 0, impactP.z], 2.2);

      // Camera pulls wide to frame stone cracks, calm Hero, tumbling rivals, AND Knight bursting through clouds
      const lookY = mix(8.5, 17.5, io(cl((u - 0.15) / 2.4))) * (1 - ss(4.2, 6.2, u)) + 8.5 * ss(4.2, 6.2, u);
      const dist = mix(30.0, 52.0, eo(cl(u / 1.8))) * (1 - 0.30 * ss(4.2, 6.5, u));
      const pitch = mix(0.02, 0.14, io(cl((u - 0.2) / 1.8))) * (1 - ss(4.0, 6.2, u)) + 0.0 * ss(4.0, 6.2, u);
      const c = camAt([impactP.x, lookY, impactP.z + 2.0], [0.5, 0.52], dist, mix(-0.16, 0.22, q), pitch, 42, 0.08);
      X.kick(c, ts, 0.85 * exp(-u * 4.5), 16);
      return { ...c, focus: V3(impactP.x, mix(7, 16, cl(u / 2.2)), impactP.z), flash: 0.62 * pulse(ts, HIT2, 0.04) };
    },
  });

  // ---------------------------------------------------------------------------
  // 10. CALM UNBOTHERED END & LOOP (26.8 – 30.0 s): Golden Dusk
  // Matches Shot 1's angle/framing so it loops seamlessly back to t = 0.
  // Hero calmly holds tiny plastic fork, glowing donut safe behind him.
  // ---------------------------------------------------------------------------
  add(26.8, 30.0, {
    cast: [H],
    N: 32,
    R: 20,
    skyR: 20,
    mood: DUSK,
    pose: (s, ts, q) => {
      resetBase(DUSK, H, donutObj);
      showBakeryStall(X, 1.9);
      fanCrowd(X, ts, 6);

      donutObj.root.visible = true;
      donutObj.root.position.set(...DONUT_POS);
      donutObj.update(ts, 1.05);

      const m = tk(ts, ts, [[27.10, 28.34]], 0.35, 8);
      H.root.position.set(-0.4, 0, 0.2);
      H.root.rotation.y = PI;
      H.idle(ts, { hx: 0.06 + 0.02 * sin(ts * 0.9), forkPos: [1.55, 2.05, 2.45], forkDir: [0.08, 0.88, 0.45] });
      H.expr({ eye: 0.34, mouth: m, smile: 0, brow: 0, slant: 0, wide: 1, eyeR: -1 });

      X.leaf(ts, [0, 13, 8], [38, 26, 32], { n: 95 });
      // Blend smoothly back into Shot 1's exact opening camera
      const c = camAt(
        [0.4, 8.8, 1.8],
        [mix(0.505, 0.50, eo(q)), mix(0.53, 0.55, eo(q))],
        mix(26.5, 32.5, eo(q)),
        mix(-0.02, -0.10, q),
        mix(-0.01, -0.05, q),
        38,
        0.18
      );
      return { ...c, focus: V3(-0.2, 7.8, 0.6) };
    },
  });

  X.S.sort((a, b) => a.t0 - b.t0);

  // Word/beat-locked captions + 3 B&W ink impact frames at 19.65-19.80 s
  const capOverlay = make([
    [0.05, 0.95, [g("IN THIS TOWN,", 112)], 365, 1],
    [0.98, 2.35, [w("you never touch the baker's last donut.", 74)], 398],
    [5.80, 6.45, [g("MY", 132)]],
    [6.48, 7.28, [g("DONUT.", 128)]],
    [8.30, 9.05, [g("MINE", 120)]],
    [9.10, 9.76, [g("FIRST!", 122)]],
    [9.85, 11.02, [g("NO, MINE!", 116)]],
    [11.55, 12.01, [g("STEP", 128)]],
    [12.04, 12.60, [g("BACK!", 130)]],
    [15.10, 16.36, [hr("Excuse me.", 116)]],
    [27.10, 28.36, [hr("Nice try.", 122)]],
    [28.80, 29.60, [it("And that's why...", 96)]],
  ]);

  return { shots: X.S, enter() {}, overlay: capOverlay };
}

function absSinBounce(t, freq, amp) {
  return Math.abs(sin(t * freq)) * amp;
}
