// DAY 5 AURA REEL: "The Tiny Whistle" (30.0 s, 9 shots)
// Rule: "In this town, you never wake the fire monster."
// Setup: Colossal horned fire monster rises behind the town, burning embers, crowd panics, kind girl warns.
// Tiny Move: Calm Nox-style hero raises a tiny shiny whistle and blows ONCE in slow motion.
// Payoff: Shockwave parts the fire sky into pouring blue rain, drowning the monster in steam while hero doesn't blink.
import { library } from "./library.js";
import {
  THREE, V3, G, M, grp, geo, mat, Wd, mood,
  mix, cl, ss, eo, ei, io, key, pulse, bl, tk,
  sin, cos, exp, max, min, abs, PI,
} from "./setup.js";
import * as Tw from "./town.js";
import { merge } from "./chars.js";
import { heroFork, rival } from "./donut_cast.js";
import { make, w, g, it, hr } from "./captions.js";

function createTinyWhistle() {
  const root = grp();
  const metal = mat(5, { cA: [0.84, 0.87, 0.92], kA: 0.16 });
  const gold = mat(5, { cA: [0.95, 0.72, 0.24], kA: 0.22 });
  const dark = mat(9, { cA: [0.06, 0.06, 0.08], kA: 0.6 });

  // Main pea-whistle barrel
  const barrel = M(new THREE.CylinderGeometry(0.18, 0.18, 0.22, 20), metal, [0, 0, 0], root, { r: [0, 0, PI / 2] });
  // Tapered mouthpiece
  M(new THREE.CylinderGeometry(0.065, 0.11, 0.34, 14), metal, [0, 0.07, 0.22], root, { r: [PI / 2 - 0.18, 0, 0] });
  // Brass sound slot lip
  M(new THREE.CylinderGeometry(0.05, 0.05, 0.18, 10), dark, [0, 0.15, 0.06], root, { r: [0, 0, PI / 2] });
  // Lanyard ring at back
  M(new THREE.TorusGeometry(0.075, 0.018, 8, 18), gold, [0, 0.0, -0.22], root, { r: [0, PI / 2, 0] });
  // Thin gold lanyard loop
  M(new THREE.TorusGeometry(0.24, 0.012, 6, 20), gold, [0, -0.22, -0.24], root, { r: [0.3, 0, 0] });
  root.scale.setScalar(1.65);
  return { root, barrel };
}

function attachHorns(T) {
  const mm = T.head.children.find((o) => o.geometry === geo("oHead")).material;
  const hair = T.head.children.filter((o) => o.geometry === geo("oHair"));
  const HL = [];
  for (const s of [-1, 1]) {
    let p = V3(s * 1.05, 2.0, 0.1);
    let a = s * -1.05;
    for (let i = 0; i < 9; i++) {
      const r = 0.46 * (1 - i / 9.6);
      const h = 0.44;
      const d = V3(-sin(a), cos(a), 0.10 + 0.05 * i).normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d);
      HL.push([
        new THREE.CylinderGeometry(0.46 * (1 - (i + 1) / 9.4), r, h * 1.12, 14),
        new THREE.Matrix4().compose(p.clone().addScaledVector(d, h / 2), q, V3(1, 1, 1)),
        [0.16, 0.12, 0.10, 3],
      ]);
      p.addScaledVector(d, h);
      a += s * 0.235;
    }
  }
  const horns = M(merge(HL), mm, null, T.head);
  horns.visible = false;
  return { horns, hair };
}

function holdWhistle(H, whObj, armIdx = 0, pos = [1.45, 2.15, 2.35], dir = [0, 0.2, 1]) {
  H.arm[armIdx].hand.visible = true;
  H.arm[armIdx].setHand("fist");
  H.arm[armIdx].ik(pos, { pole: [1, -0.35, -0.6], f: [dir[0] * 0.2, dir[1], dir[2]], p: [-1, 0, 0.15] });
  if (armIdx === 0) H.pock.visible = false;
  H.root.updateMatrixWorld(true);
  const c = H.torso.localToWorld(V3(...pos));
  H.root.worldToLocal(c);
  whObj.root.position.copy(c).add(V3(0, 0.35, 0.25));
  whObj.root.rotation.set(0.15, 0.05, 0);
  whObj.root.visible = true;
}

function fanCrowd(X, ts, n = 6, panic = 0) {
  X.crowd(
    ts,
    (i) => ({
      hy: 0.22 * sin(i * 1.9 + ts * (1 + 2.5 * panic)),
      hx: -0.18 * panic + 0.05 * cos(i * 2.1),
      scare: panic,
      bowl: false,
    }),
    n
  );
  const pts = [
    [-6.2, 0, 8.2],
    [-3.1, 0, 9.6],
    [3.2, 0, 9.2],
    [6.3, 0, 8.4],
    [-5.0, 0, 14.2],
    [4.9, 0, 14.0],
  ];
  for (let i = 0; i < min(n, pts.length); i++) {
    X.fk[i].root.position.set(...pts[i]);
    X.fk[i].root.rotation.y = PI + (pts[i][0] > 0 ? -0.18 : 0.18);
  }
}

export async function build(F) {
  const X = await library(F, true);
  const { J, T, E, W, add, camAt, flare, rg, GB, PB, CB, GF } = X;

  const H = X.own("hero5", heroFork());
  const RV = X.own("rival5", rival("teal"));
  const WH = createTinyWhistle();
  H.root.add(WH.root);
  WH.root.visible = false;

  const { horns, hair } = attachHorns(T);
  const village = Tw.cottages(
    [
      [-32, 48, 1.05, 0.5],
      [34, 58, 1.15, -0.5],
      [-16, 86, 1.0, 0.2],
      [20, 98, 1.0, -0.25],
      [-46, 94, 1.2, 0.3],
      [52, 106, 1.2, -0.3],
    ],
    8
  );
  W.add(village);
  village.visible = false;

  // Moods: Fiery Hell-Red -> Smoke Amber -> Cool Slate -> Stormy Rain Blue -> Calm Golden Dusk
  const DUSK = mood(GB, {
    sun: [-0.60, 0.36, 0.45],
    sc: [2.9, 1.9, 1.15],
    hor: [0.90, 0.50, 0.28],
    zen: [0.18, 0.15, 0.28],
    gnd: [0.24, 0.14, 0.10],
    fog: [0.46, 0.24, 0.18],
    fd: 0.0017,
    look: { vig: 0.58, sat: 1.16, con: 0.52, bloom: 0.56, exp: 1.10 },
  });
  const FIRE = mood(PB, {
    sun: [0.35, 0.45, -0.8],
    sc: [1.5, 0.62, 0.28],
    hor: [0.32, 0.09, 0.04],
    zen: [0.06, 0.025, 0.03],
    gnd: [0.08, 0.028, 0.015],
    bnc: [0.05, 0.018, 0.01],
    fog: [0.28, 0.075, 0.032],
    fd: 0.0013,
    rim: [1.9, 0.65, 0.20],
    sky: {
      kTop: [0.04, 0.012, 0.016],
      kMid: [0.22, 0.045, 0.020],
      kHor: [0.85, 0.24, 0.055],
      kCl: [0.42, 0.09, 0.028],
      kD1: [0.04, 0.014, 0.010],
      kD2: [0.52, 0.12, 0.035],
      kIn: [1.6, 0.62, 0.18],
      kSunC: [1.4, 0.55, 0.18],
    },
    mt: [
      [0.09, 0.032, 0.024],
      [0.24, 0.08, 0.045],
      [0.025, 0.01, 0.008],
      [0.10, 0.035, 0.02],
    ],
    look: { vig: 0.60, sat: 1.12, con: 0.54, bloom: 0.64, exp: 1.12 },
  });
  const SLATE = mood(CB, {
    sun: [0.35, 0.60, -0.65],
    sc: [1.65, 1.95, 2.55],
    hor: [0.30, 0.44, 0.62],
    zen: [0.09, 0.15, 0.30],
    gnd: [0.14, 0.20, 0.28],
    fog: [0.20, 0.29, 0.42],
    fd: 0.0018,
    look: { vig: 0.54, sat: 1.08, con: 0.52, bloom: 0.50, exp: 1.12 },
  });
  const RAIN_BLUE = mood(CB, {
    sun: [0.25, 0.72, -0.55],
    sc: [1.85, 2.35, 3.05],
    hor: [0.42, 0.66, 0.90],
    zen: [0.10, 0.24, 0.56],
    gnd: [0.16, 0.24, 0.36],
    fog: [0.28, 0.46, 0.66],
    fd: 0.0014,
    look: { vig: 0.48, sat: 1.14, con: 0.50, bloom: 0.58, exp: 1.14 },
  });
  const CLEAR_GOLD = mood(GF, {
    sun: [-0.50, 0.55, 0.50],
    sc: [3.2, 2.45, 1.45],
    hor: [0.85, 0.74, 0.54],
    zen: [0.22, 0.42, 0.76],
    gnd: [0.26, 0.22, 0.16],
    fog: [0.48, 0.46, 0.40],
    fd: 0.0012,
    look: { vig: 0.46, sat: 1.16, con: 0.50, bloom: 0.52, exp: 1.12 },
  });

  const resetBase = (m, ...items) => {
    X.base(m, "b", ...items);
    if (X.hide) X.hide();
    village.visible = false;
    horns.visible = false;
    hair.forEach((h) => (h.visible = true));
    T.bib.visible = true;
    X.ring.forEach((r) => (r.visible = false));
    X.fl.forEach((f) => (f.visible = false));
    H.spoon.visible = false;
    H.bowl.visible = false;
    H.fork.visible = false;
    WH.root.visible = false;
  };

  const HIT1 = 4.2;
  const HIT2 = 19.65;

  // 1. HOOK (0.0 – 3.2 s): Golden Dusk, Hero holding tiny whistle + 6-person crowd
  add(0.0, 3.2, {
    cast: [H],
    N: 26,
    R: 22,
    skyR: 22,
    mood: DUSK,
    pose: (s, ts, q) => {
      resetBase(DUSK, H);
      village.visible = true;
      village.U.kB.value = 1.0;
      fanCrowd(X, ts, 6, 0);

      H.root.position.set(0, 0, 0.2);
      H.root.rotation.y = PI;
      H.idle(ts, { hx: 0.04 + 0.02 * sin(ts) });
      holdWhistle(H, WH, 0, [1.35, 2.25, 2.55], [0, 0.25, 1]);
      H.noBlink();

      X.leaf(ts, [0, 12, 8], [38, 24, 30], { n: 85 });
      const c = camAt(
        [0, 8.8, 0.8],
        [mix(0.50, 0.505, eo(q)), mix(0.54, 0.52, eo(q))],
        mix(31.5, 25.5, eo(q)),
        mix(-0.08, 0.02, q),
        mix(-0.04, 0.0, q),
        38,
        0.16
      );
      return { ...c, focus: V3(0, 8.2, 0.4) };
    },
  });

  // 2. MONSTER RISES (3.2 – 6.8 s): Hell-fire sky, colossal horned monster bursts up
  add(3.2, 6.8, {
    cast: [H],
    N: 28,
    R: 86,
    skyR: 82,
    sunSize: 0.08,
    mood: FIRE,
    wind: [4, 0, -12],
    pose: (s, ts, q) => {
      resetBase(FIRE, H, T);
      village.visible = true;
      village.U.kB.value = 1.6 + 0.5 * sin(ts * 29) * exp(-abs(s - 1.0) * 2.5);
      horns.visible = true;
      hair.forEach((h) => (h.visible = false));
      T.bib.visible = false;

      const up = eo(cl(s / 0.85));
      const roar = ss(0.9, 1.25, s) * (1 - 0.2 * ss(2.8, 3.6, s));
      const jit = 0.02 * sin(ts * 55) * roar;

      H.root.position.set(0, 0, 0);
      H.root.rotation.y = 0.04;
      H.idle(ts, { hx: -0.25 });
      H.noBlink();

      T.root.scale.setScalar(8.4);
      T.root.position.set(0, -82 * (1 - up), 165);
      T.root.rotation.set(0, PI, 0);
      T.lit(0.06);
      T.set({ kB: 0, cB: [1.35, 0.36, 0.07], cA: [0.012, 0.004, 0.003] });
      T.pose({
        hp: [0, -0.2 - 0.45 * roar, 0],
        tr: [0.22 - 0.38 * roar + 0.02 * sin(ts * 2), 0, jit],
        h: [0.16 - 0.36 * roar, 0, jit * 2],
        feet: [[-2.9, 0.5, 0], [2.9, 0.5, 0]],
        arms: [0, 1].map(() => ({
          T: [mix(6.4, 7.1, roar), mix(-1.4, 7.4, roar), mix(2.2, 1.6, roar)],
          f: [0.35, mix(-1, 0.9, roar), 0.35],
          p: [-1, 0, 0.35],
          h: "open",
          pole: [1, mix(0.1, -0.6, roar), -0.6],
        })),
      });
      T.expr({ glow: 3.8, open: 0.88, ang: 0.44, m: 0.25 + 1.45 * roar, br: -0.06 });
      [-0.56, 0.56].forEach((x, i) => flare(i, X.world(T.head, [x, 1.42, 1.7]), 20 + 8 * roar, 0.42 * up, [1.9, 0.72, 0.20]));

      E.du.set({ Kind: 1, T: ts, S: 3.2, E: 4.5, C: [0, 1, 140], Box: [110, 3, 38], V: [0, 14, -14], Vr: [34, 12, 18], Life: 1.8, Sz: 14, Grow: 2.3, Drag: 1.2, Col: [0.42, 0.16, 0.09], Den: 0.10 });
      E.sp.set({ Kind: 0, T: ts, S: 3.0, E: 7.0, C: [0, 18, 30], Box: [76, 48, 66], V: [1.5, 9, -6 - 24 * roar], Vr: [5, 5, 5], G: [0, 2, 0], Drag: 0.2, Life: 2.2, Sz: 0.12, Str: 0.03, Col: [3.4, 1.3, 0.3], Col2: [2.4, 0.55, 0.1], Tw: 0.7, I: 0.85, Turb: 1.2 });

      const c = camAt([0, 12, 0], [0.5, mix(0.90, 0.93, q)], mix(54, 46, io(q)), 0, mix(0.24, 0.27, q), 50, 0.05, { roll: -0.02 + 0.03 * q });
      X.vor(c, 0.5, 0.30, 0, 1);
      X.kick(c, ts, 0.95 * exp(-abs(s - 1.0) * 6) + 0.8 * roar, 14);
      return { ...c, focus: V3(0, 16, 46), flash: 0.16 * pulse(ts, HIT1, 0.04) };
    },
  });

  // 3. CROWD PANICS (6.8 – 10.8 s): Rival yells "RUN!" as sparks fly across town
  add(6.8, 10.8, {
    cast: [RV],
    N: 24,
    R: 26,
    skyR: 26,
    mood: FIRE,
    wind: [-6, 1, -18],
    pose: (s, ts, q) => {
      resetBase(FIRE, RV);
      village.visible = true;
      village.U.kB.value = 1.6;
      fanCrowd(X, ts, 5, 1.0);

      RV.root.position.set(mix(1.5, -2.5, eo(q)), 0, mix(4.2, -2.0, eo(q)));
      RV.root.rotation.y = PI - 0.15;
      RV.lunge(ts, 0.85);
      RV.expr({ eye: 1.0, wide: 1.2, slant: -0.25, mouth: tk(ts, ts, [[7.8, 8.8]], 0.95, 12), brow: 0.25 });

      E.sp.set({ Kind: 0, T: ts, S: 6.5, E: 11.0, C: [0, 10, 12], Box: [44, 24, 34], V: [-6, 5, -18], Vr: [6, 4, 6], G: [0, -2, 0], Drag: 0.4, Life: 1.6, Sz: 0.11, Str: 0.04, Col: [3.2, 1.2, 0.28], Col2: [2.2, 0.5, 0.1], Tw: 0.6, I: 0.9 });
      const c = camAt([RV.root.position.x, 7.6, RV.root.position.z], [0.5, 0.52], mix(24.0, 20.5, eo(q)), mix(0.28, -0.18, q), 0.04, 42, 0.12);
      X.kick(c, ts, 0.18, 13);
      return { ...c, focus: V3(RV.root.position.x, 7.0, RV.root.position.z) };
    },
  });

  // 4. KIND GIRL WARNS (10.8 – 14.2 s)
  add(10.8, 14.2, {
    cast: [J],
    N: 26,
    R: 18,
    skyR: 18,
    mood: DUSK,
    pose: (s, ts, q) => {
      resetBase(DUSK, J);
      village.visible = true;
      const p = io((s - 0.3) / 0.5);
      X.girl(ts, {
        p: [0.4, 0, 0],
        ry: PI,
        hx: -0.08,
        hy: 0.10,
        hz: 0.07 * p,
        eye: bl(s, 0.9),
        mouth: tk(ts, ts, [[11.2, 12.9]], 0.55, 10),
        smile: 0.0,
        brow: 0.24,
      });
      J.arm[1].ik([mix(2.55, 3.55, p), mix(0.3, 4.2, p), mix(0.55, 2.5, p)], { pole: [1, -0.6, -0.4], f: [mix(-0.1, 0.5, p), mix(-1, 0.4, p), mix(0.1, 0.75, p)], p: [-1, 0, 0.1] });
      J.arm[1].setHand(p > 0.5 ? "open" : "relax");
      E.sp.set({ Kind: 0, T: ts, S: 10.5, E: 14.5, C: [0, 10, 4], Box: [28, 22, 22], V: [2, 3, -6], Vr: [4, 3, 4], G: [0, 1, 0], Drag: 0.4, Life: 1.8, Sz: 0.09, Col: [3.0, 1.3, 0.3], Col2: [2.0, 0.5, 0.1], I: 0.7 });
      const c = camAt([0.4, 8.2, 0], [0.49, 0.46], mix(21.5, 17.5, eo(q)), mix(-0.12, 0.08, q), 0.03, 35, 0.18);
      return { ...c, focus: V3(0.4, 7.6, 0) };
    },
  });

  // 5. HERO & TINY WHISTLE (14.2 – 17.0 s): Cool slate mood, deadpan "Okay."
  add(14.2, 17.0, {
    cast: [H],
    N: 28,
    R: 18,
    skyR: 18,
    mood: SLATE,
    pose: (s, ts, q) => {
      resetBase(SLATE, H);
      village.visible = true;
      const lift = io(cl(s / 1.1));
      const m = tk(ts, ts, [[14.8, 15.65]], 0.35, 8);
      H.root.position.set(0, 0, 0);
      H.root.rotation.y = PI;
      H.idle(ts, { hx: 0.03 });
      holdWhistle(H, WH, 0, [mix(1.35, 0.55, lift), mix(2.25, 4.35, lift), mix(2.55, 1.95, lift)], [0, 0.18, 1]);
      H.expr({ eye: 0.34, mouth: m, smile: 0, brow: 0, slant: 0, wide: 1, eyeR: -1 });
      const c = camAt([0.2, 9.6, 0.4], [0.5, 0.48], mix(17.5, 13.8, eo(q)), mix(-0.16, 0.06, q), 0.02, 33, 0.2);
      return { ...c, focus: V3(0, 9.4, 0.6) };
    },
  });

  // 6. SLOW-MO BLOW (17.0 – 19.65 s): Rush -> Float -> Snap
  const slow = [[17.2, 1.2], [17.65, 1.15], [17.9, 0.14], [19.35, 0.14], [19.58, 1.2]];
  add(17.0, 19.65, {
    cast: [H],
    N: 26,
    R: 18,
    skyR: 18,
    mood: SLATE,
    slow,
    look: { bloom: 0.56, vig: 0.64 },
    pose: (s, ts, q) => {
      resetBase(SLATE, H);
      village.visible = true;
      H.root.position.set(0, 0, 0);
      H.root.rotation.y = PI;
      H.idle(ts, { hx: -0.02 });
      holdWhistle(H, WH, 0, [0.35, 4.65, 1.88], [0, 0.12, 1]);
      H.expr({ eye: 0.30, mouth: 0.12 * ss(18.0, 19.4, ts), smile: 0, brow: 0, slant: 0, wide: 1, eyeR: -1 });

      E.fk1.set({ Kind: 2, T: ts, S: 16.5, E: 20.0, C: [0, 9.5, 4.5], Box: [18, 12, 16], V: [0.3, 0.4, 0.1], Vr: [1.0, 0.6, 1.0], Life: 1.8, Sz: 0.055, Drag: 0.35, Turb: 0.3, G: [0, 0.05, 0], Col: [1.5, 2.3, 3.2], Col2: [1.0, 1.8, 2.7], Tw: 1, I: 0.65 });
      const c = camAt([0.1, 9.9, 0.6], [0.5, 0.49], key(X.rt, [[17.0, 15.8], [18.5, 12.8], [19.65, 11.4]]), key(X.rt, [[17.0, -0.82], [18.6, -1.04], [19.65, -1.14]]), 0.04, 34, 0.18);
      return { ...c, focus: V3(0, 9.9, 0.8) };
    },
  });

  // 7. MASSIVE PAYOFF (19.65 – 26.8 s): Fire Sky -> Pouring Blue Rain, monster shrinks & sizzles in steam!
  add(19.65, 26.8, {
    cast: [H],
    N: 26,
    R: 86,
    skyR: 82,
    mood: FIRE,
    wind: [3, -12, 8],
    look: { bloom: 0.66, sat: 1.16 },
    pose: (s, ts, q) => {
      const mNow = X.lerpM(FIRE, RAIN_BLUE, ss(19.8, 22.8, ts));
      resetBase(mNow, H, T, ...X.ring);
      village.visible = true;
      village.U.kB.value = mix(1.6, 0.25, ss(20.0, 23.0, ts));
      horns.visible = true;
      hair.forEach((h) => (h.visible = false));
      T.bib.visible = false;
      fanCrowd(X, ts, 5, 0);

      const u = max(0, ts - HIT2);
      const shrink = ss(0.4, 3.6, u);
      H.root.position.set(0, 0, 0);
      H.root.rotation.y = PI;
      H.idle(ts, { hx: 0.02 });
      holdWhistle(H, WH, 0, [1.25, 2.55, 2.45], [0, 0.2, 1]);
      H.noBlink();

      // Whistle shockwave rings blasting out & upward
      const P = V3(0, 9.8, -1.0);
      if (u < 1.2) {
        flare(0, P, mix(24, 6, cl(u * 3)), 1.4 * exp(-u * 4.5), [1.3, 2.1, 3.2]);
      }
      for (let i = 0; i < 3; i++) {
        const r = (u - 0.08 * i) / 1.1;
        if (r > 0 && r < 1) rg(i, P.toArray(), mix(1.0, 56.0, eo(r)), 1.3 * (1 - r), [PI / 2, 0, 0], [1.2, 2.1, 3.4]);
      }

      // Colossal Fire Monster shrinks & sinks in steam panic
      T.root.scale.setScalar(mix(8.4, 2.4, shrink));
      T.root.position.set(0, mix(0, -14, shrink), 165);
      T.root.rotation.set(0, PI, 0);
      T.lit(mix(0.06, 0.85, shrink));
      T.set({ kB: 0, cB: [mix(1.35, 0.25, shrink), mix(0.36, 0.48, shrink), mix(0.07, 0.72, shrink)], cA: [0.012, 0.01, 0.015] });
      T.pose({ hp: [0, -0.3 * shrink, 0], tr: [0.32 * shrink, 0, 0], h: [0.35 * shrink, 0, 0], feet: [[-2.9, 0.5, 0], [2.9, 0.5, 0]] });
      T.expr({ glow: mix(3.8, 0.4, shrink), open: 0.9, sad: shrink, m: 0.7 });

      // Heavy pouring blue rain streaks
      if (u > 0.15) {
        E.fk1.set({ Kind: 2, T: ts, S: HIT2 + 0.15, E: 27.5, C: [0, 32, 35], Box: [85, 65, 95], V: [-4, -44, -6], Vr: [4, 12, 4], Life: 1.5, Sz: 0.18, Drag: 0.0, Turb: 0.1, G: [0, -18, 0], Col: [1.35, 1.85, 2.5], Col2: [0.85, 1.35, 2.0], Fade: 0.2, I: 0.95 });
        // Massive steam clouds rising off the drenched fire monster
        E.st.set({ Kind: 1, T: ts, S: HIT2 + 0.35, E: 27.5, C: [0, 8, 155], Box: [55, 8, 35], V: [0, 22, -6], Vr: [16, 10, 12], Life: 2.2, Sz: 14, Grow: 2.2, Drag: 0.8, Den: 0.11, Col: [1.1, 1.2, 1.35] });
      }

      const c = camAt([0, 11.5, 8], [0.5, 0.58], mix(42, 54, eo(cl(u / 2.2))), mix(-0.18, 0.12, q), mix(0.08, 0.14, q), 46, 0.08);
      X.kick(c, ts, 0.65 * exp(-u * 5), 14);
      return { ...c, focus: V3(0, 10, 8), flash: 0.32 * pulse(ts, HIT2, 0.04) };
    },
  });

  // 8. CALM SUNLIT END & LOOP (26.8 – 30.0 s)
  add(26.8, 30.0, {
    cast: [H],
    N: 26,
    R: 22,
    skyR: 22,
    mood: CLEAR_GOLD,
    pose: (s, ts, q) => {
      resetBase(CLEAR_GOLD, H);
      village.visible = true;
      village.U.kB.value = 0.4;
      fanCrowd(X, ts, 6, 0);

      const m = tk(ts, ts, [[27.15, 28.15]], 0.35, 8);
      H.root.position.set(0, 0, 0.2);
      H.root.rotation.y = PI;
      H.idle(ts, { hx: 0.04 + 0.02 * sin(ts) });
      holdWhistle(H, WH, 0, [1.35, 2.25, 2.55], [0, 0.25, 1]);
      H.expr({ eye: 0.34, mouth: m, smile: 0, brow: 0, slant: 0, wide: 1, eyeR: -1 });

      X.leaf(ts, [0, 12, 8], [38, 24, 30], { n: 80 });
      const c = camAt(
        [0, 8.8, 0.8],
        [mix(0.505, 0.50, eo(q)), mix(0.52, 0.54, eo(q))],
        mix(25.5, 31.5, eo(q)),
        mix(0.02, -0.08, q),
        mix(0.0, -0.04, q),
        38,
        0.16
      );
      return { ...c, focus: V3(0, 8.2, 0.4) };
    },
  });

  X.S.sort((a, b) => a.t0 - b.t0);

  const overlay = make([
    [0.05, 0.95, [g("IN THIS TOWN,", 112)], 365, 1],
    [0.98, 2.55, [w("you never wake the fire monster.", 78)], 398],
    [4.10, 5.45, [g("BURN!", 136)]],
    [7.80, 8.95, [g("RUN!", 134)]],
    [11.20, 13.00, [it("Wait... stop him!", 96)]],
    [14.80, 15.75, [hr("Okay.", 126)]],
    [27.15, 28.25, [hr("Too loud.", 122)]],
    [28.75, 29.65, [it("And that's why...", 96)]],
  ]);

  return { shots: X.S, enter() {}, overlay };
}
