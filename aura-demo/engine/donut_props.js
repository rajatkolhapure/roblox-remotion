// Reusable 3D hero props and payoff VFX helpers for "The Baker's Last Donut"
import { THREE, G, mat, M, grp, ss, cl, mix, eo, ei, hs, sin, cos, PI, abs, min, max, pow, exp } from "./base.js";

// Lightweight additive radial/fresnel glow material that skips the shadow pass (uPass == 1)
function glowMat(color = [1.0, 0.76, 0.28], { mode = "disc", power = 2.6, intensity = 1.0 } = {}) {
  const vs = `precision highp float;
in vec3 position;
in vec3 normal;
in vec2 uv;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
out vec2 vUv;
out vec3 vN, vP;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vP = wp.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
  const fs = `precision highp float;
in vec2 vUv;
in vec3 vN, vP;
out vec4 oC;
uniform int uPass;
uniform vec3 cameraPosition;
uniform vec3 uCol;
uniform float uInt;
uniform float uPow;
uniform float uMode;
void main() {
  if (uPass == 1) discard;
  float a = 0.0;
  if (uMode < 0.5) {
    // Soft radial disc / halo billboard
    float r = length(vUv - 0.5) * 2.0;
    if (r > 1.0) discard;
    float core = pow(max(0.0, 1.0 - r), uPow);
    float ring = exp(-pow((r - 0.56) / 0.14, 2.0)) * 0.28;
    a = (core + ring) * uInt;
  } else if (uMode < 1.5) {
    // Fresnel sphere aura
    vec3 V = normalize(cameraPosition - vP);
    float ndv = abs(dot(normalize(vN), V));
    a = pow(max(0.0, 1.0 - ndv), uPow) * 0.75 * uInt + pow(max(0.0, ndv), 2.5) * 0.14 * uInt;
  } else {
    // Expanding shockwave ring
    float r = length(vUv - 0.5) * 2.0;
    if (r > 1.0) discard;
    float edge = exp(-pow((r - 0.80) / 0.12, 2.0));
    a = edge * uInt;
  }
  oC = vec4(uCol * a, a);
}`;
  const uniforms = {
    uPass: G.uPass,
    uCol: { value: new THREE.Vector3(color[0], color[1], color[2]) },
    uInt: { value: intensity },
    uPow: { value: power },
    uMode: { value: mode === "disc" ? 0 : mode === "fresnel" ? 1 : 2 },
  };
  const m = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: vs,
    fragmentShader: fs,
    uniforms,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  m.U = uniforms;
  return m;
}

// ---------------------------------------------------------------------------
// 1. glowingDonut()
// Turned wooden baker's pedestal (height ~4.2, grounded at y = 0) +
// glowing lantern plate + thick baked golden glazed donut (outer diam ~3.20)
// with scalloped pink/gold icing, 18 pill sprinkles, and additive golden aura.
// Returns { root, donut, halo, update(ts, intensity = 1) }
// ---------------------------------------------------------------------------
export function glowingDonut() {
  const root = grp();

  // Materials matching Film's custom shader pipeline
  const stoneMat = mat(9, { cA: [0.30, 0.27, 0.25], kA: 0.84, kB: 0.18, kC: 4.5 });
  const woodMat = mat(9, { cA: [0.22, 0.11, 0.052], kA: 0.56, kB: 0.22, kC: 5.5 });
  const woodDarkMat = mat(9, { cA: [0.13, 0.065, 0.032], kA: 0.62, kB: 0.16, kC: 6.0 });
  const brassMat = mat(5, { cA: [0.95, 0.72, 0.28], kA: 0.24 });
  const plateGlowMat = mat(10, { cA: [1.0, 0.76, 0.30], kA: 2.3 });
  const doughMat = mat(9, { cA: [0.76, 0.44, 0.15], kA: 0.66, kB: 0.32, kC: 6.5 });
  const doughRingMat = mat(9, { cA: [0.91, 0.67, 0.31], kA: 0.72, kB: 0.38, kC: 5.0 });
  const icingMat = mat(9, { cA: [0.98, 0.48, 0.62], kA: 0.13, kB: 0.34, kC: 3.2 });
  const goldDrizzleMat = mat(5, { cA: [1.0, 0.80, 0.28], kA: 0.15 });

  // Grounded stone plinth ring (y = 0 .. 0.22)
  M(new THREE.CylinderGeometry(1.78, 1.92, 0.22, 32), stoneMat, [0, 0.11, 0], root);

  // Turned wooden pedestal profile (y = 0.20 .. 4.10)
  const pts = [
    [0.00, 0.20],
    [1.62, 0.20],
    [1.62, 0.42],
    [1.46, 0.56],
    [1.22, 0.68],
    [1.22, 0.84],
    [0.98, 0.98],
    [0.72, 1.24],
    [0.64, 1.68],
    [0.82, 2.15], // graceful baluster bulge
    [0.84, 2.38],
    [0.62, 2.86],
    [0.58, 3.24],
    [0.76, 3.44],
    [1.14, 3.68],
    [1.44, 3.86],
    [1.56, 4.02],
    [1.50, 4.12],
    [0.00, 4.12],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const pedGeo = new THREE.LatheGeometry(pts, 36);
  M(pedGeo, woodMat, [0, 0, 0], root);

  // Stacked beveled wood trim rings for crisp silhouette
  M(new THREE.CylinderGeometry(1.48, 1.56, 0.12, 32), woodDarkMat, [0, 0.48, 0], root);
  M(new THREE.CylinderGeometry(0.90, 0.90, 0.12, 28), woodDarkMat, [0, 2.26, 0], root);

  // Antique brass inlay bands around pedestal
  M(new THREE.TorusGeometry(1.24, 0.055, 12, 36), brassMat, [0, 0.78, 0], root, { r: [PI / 2, 0, 0] });
  M(new THREE.TorusGeometry(0.86, 0.05, 12, 32), brassMat, [0, 2.26, 0], root, { r: [PI / 2, 0, 0] });
  M(new THREE.TorusGeometry(0.66, 0.048, 12, 32), brassMat, [0, 3.36, 0], root, { r: [PI / 2, 0, 0] });

  // Glowing lantern rim & baker's display plate (top at y = 4.24)
  M(new THREE.CylinderGeometry(1.66, 1.54, 0.12, 36), brassMat, [0, 4.15, 0], root);
  M(new THREE.TorusGeometry(1.66, 0.075, 12, 40), brassMat, [0, 4.21, 0], root, { r: [PI / 2, 0, 0] });
  const plateGlow = M(new THREE.CylinderGeometry(1.52, 1.52, 0.06, 36), plateGlowMat, [0, 4.22, 0], root, { noCast: true });

  // 8 small decorative brass studs around lantern rim
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2;
    M(new THREE.SphereGeometry(0.08, 10, 8), brassMat, [cos(a) * 1.69, 4.21, sin(a) * 1.69], root);
  }

  // Hero Donut group (floats gently centered at y = 5.60, outer diameter = 3.20 units)
  const donut = grp([0, 5.60, 0], root);
  const donutTilt = grp([0, 0, 0], donut);
  donutTilt.rotation.set(0.38, 0, -0.10);

  const majorR = 1.05;
  const tubeR = 0.55;

  // Main thick golden-brown baked dough torus (slightly plump vertically)
  const doughGeo = new THREE.TorusGeometry(majorR, tubeR, 28, 56);
  const doughMesh = M(doughGeo, doughMat, [0, 0, 0], donutTilt, { r: [PI / 2, 0, 0], s: [1, 1, 1.04] });
  doughMesh.name = "donut_dough";

  // Lighter golden bakery proofing belt around the equator
  M(new THREE.TorusGeometry(majorR, tubeR * 0.99, 16, 48), doughRingMat, [0, 0.0, 0], donutTilt, {
    r: [PI / 2, 0, 0],
    s: [1.018, 1.018, 0.36],
  });

  // Scalloped glossy pink-gold icing cap on the upper half of the donut
  const icingGeo = new THREE.TorusGeometry(majorR, tubeR + 0.032, 24, 64);
  const pos = icingGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i); // torus axis is Z before X-rotation of PI/2
    const ang = Math.atan2(y, x);
    const rXY = Math.hypot(x, y);
    const isOuter = rXY > majorR ? 1 : 0;
    const scallop =
      0.095 * sin(ang * 9.0) +
      0.045 * cos(ang * 15.0 + 0.7) +
      0.030 * sin(ang * 6.0 - 0.4);
    // Keep top dome thick and glossy, pull bottom skirt into organic scalloped drips
    if (z < 0.05) {
      const targetBottom = isOuter ? -0.06 + scallop : 0.02 + scallop * 0.55;
      if (z < targetBottom) {
        const pull = (targetBottom - z) * 0.88;
        z = targetBottom - (z - targetBottom) * 0.05;
        // Tuck the rim inward slightly so icing hugs the dough instead of poking out
        const nx = (x / (rXY || 1)) * (rXY - (isOuter ? 0.06 : -0.05) * cl(pull * 2.5));
        const ny = (y / (rXY || 1)) * (rXY - (isOuter ? 0.06 : -0.05) * cl(pull * 2.5));
        pos.setXYZ(i, nx, ny, z);
        continue;
      }
    }
    pos.setZ(i, z);
  }
  icingGeo.computeVertexNormals();
  // Rotate so the icing cap sits cleanly on top (+Y) of the torus
  M(icingGeo, icingMat, [0, 0.04, 0], donutTilt, { r: [-PI / 2, 0, 0] });

  // Secondary golden honey drizzle ribbon hugging the top ridge
  const drizzleCurvePts = [];
  const dSteps = 72;
  for (let i = 0; i < dSteps; i++) {
    const a = (i / dSteps) * PI * 2;
    const wave = sin(a * 8.0) * 0.22;
    const r = majorR + wave;
    const offset = r - majorR;
    const h = Math.sqrt(max(0.02, (tubeR + 0.058) ** 2 - offset ** 2)) + 0.03;
    drizzleCurvePts.push(new THREE.Vector3(cos(a) * r, h, sin(a) * r));
  }
  const drizzleCurve = new THREE.CatmullRomCurve3(drizzleCurvePts, true);
  M(new THREE.TubeGeometry(drizzleCurve, 96, 0.042, 8, true), goldDrizzleMat, [0, 0, 0], donutTilt);

  // 18 colorful rounded pill sprinkles (CapsuleGeometry) oriented along icing tangent
  const sprinkleCols = [
    [1.0, 0.84, 0.22], // butter gold
    [0.24, 0.80, 0.98], // sky cyan
    [0.98, 0.28, 0.34], // berry red
    [0.34, 0.90, 0.56], // mint green
    [1.0, 0.96, 0.88], // cream white
    [0.74, 0.44, 0.98], // lavender
  ];
  const sprinkleMats = sprinkleCols.map((c) => mat(9, { cA: c, kA: 0.20, kB: 0.32, kC: 2.0 }));
  const spGeo = new THREE.CapsuleGeometry(0.050, 0.16, 6, 10);
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 18; i++) {
    const ang = (i / 18) * PI * 2 + (hs(i, 3) - 0.5) * 0.18;
    const radOff = (hs(i, 7) - 0.5) * 0.56; // across upper half of tube
    const r = majorR + radOff;
    const dr = r - majorR;
    const surfY = Math.sqrt(max(0.04, (tubeR + 0.036) ** 2 - dr ** 2)) + 0.04;
    const n = new THREE.Vector3(cos(ang) * dr, surfY - 0.04, sin(ang) * dr).normalize();
    const posS = new THREE.Vector3(cos(ang) * r, surfY + 0.015, sin(ang) * r);
    const sp = M(spGeo, sprinkleMats[i % sprinkleMats.length], [posS.x, posS.y, posS.z], donutTilt);
    // Align capsule Y-axis tangent to surface, rotated deterministically
    const qNorm = new THREE.Quaternion().setFromUnitVectors(up, n);
    const qFlat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), PI / 2);
    const qSpin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), hs(i, 11) * PI);
    sp.quaternion.copy(qNorm).multiply(qFlat).multiply(qSpin);
  }

  // Soft additive golden glow halo/aura
  const halo = grp([0, 5.60, 0], root);
  const auraSphereMat = glowMat([1.0, 0.78, 0.30], { mode: "fresnel", power: 2.3, intensity: 0.72 });
  const auraSphere = M(new THREE.SphereGeometry(2.35, 24, 18), auraSphereMat, [0, 0, 0], halo, { noCast: true, order: 4 });
  const discMat = glowMat([1.0, 0.80, 0.32], { mode: "disc", power: 2.4, intensity: 0.65 });
  const discA = M(new THREE.CircleGeometry(3.2, 36), discMat, [0, 0, 0], halo, { noCast: true, order: 3 });
  const discB = M(new THREE.CircleGeometry(3.2, 36), discMat, [0, 0, 0], halo, {
    r: [0, PI / 2, 0],
    noCast: true,
    order: 3,
  });
  const baseGlowMat = glowMat([1.0, 0.72, 0.24], { mode: "disc", power: 2.0, intensity: 0.55 });
  const baseDisc = M(new THREE.CircleGeometry(2.4, 32), baseGlowMat, [0, 4.30, 0], root, {
    r: [-PI / 2, 0, 0],
    noCast: true,
    order: 2,
  });

  function update(ts = 0, intensity = 1) {
    const k = max(0, intensity);
    const bob = sin(ts * 1.9) * 0.14;
    const pulse = 0.88 + 0.18 * sin(ts * 3.1);
    donut.position.y = 5.60 + bob;
    donut.rotation.y = ts * 0.55;
    donutTilt.rotation.x = 0.38 + sin(ts * 1.2) * 0.05;
    halo.position.y = 5.60 + bob;
    halo.scale.setScalar(0.95 + 0.10 * pulse * min(1.8, k));
    discA.rotation.z = ts * 0.18;
    discB.rotation.z = -ts * 0.14;
    auraSphereMat.U.uInt.value = 0.72 * pulse * k;
    discMat.U.uInt.value = 0.58 * pulse * k;
    baseGlowMat.U.uInt.value = 0.55 * (0.85 + 0.15 * sin(ts * 3.7)) * k;
    plateGlow.material.U.kA.value = (1.8 + 0.6 * pulse) * max(0.3, k);
    auraSphere.visible = k > 0.01;
    discA.visible = k > 0.01;
    discB.visible = k > 0.01;
    baseDisc.visible = k > 0.01;
  }

  update(0, 1);
  return { root, donut, halo, update };
}

// ---------------------------------------------------------------------------
// 2. groundCracks(count = 14)
// Physical extruded 3D radial fracture slabs & jagged stone wedges arranged in
// two concentric rings + flying/settled debris + glowing amber crack seam ring.
// Pure deterministic function of progress (0 = hidden, 0..1 = burst & settle).
// Returns { root, update(progress) }
// ---------------------------------------------------------------------------
export function groundCracks(count = 14) {
  const root = grp();
  const stoneMat = mat(9, { cA: [0.22, 0.20, 0.19], kA: 0.86, kB: 0.14, kC: 4.2 });
  const darkStoneMat = mat(9, { cA: [0.14, 0.125, 0.12], kA: 0.90, kB: 0.10, kC: 5.5 });
  const seamGlowMat = mat(10, { cA: [1.0, 0.56, 0.12], kA: 3.4 });

  // Build jagged beveled slab geometry via ExtrudeGeometry
  function makeSlabGeo(width, length, thickness, seedIdx) {
    const hw = width * 0.5;
    const shape = new THREE.Shape();
    shape.moveTo(-hw * (0.55 + hs(seedIdx, 1) * 0.35), 0);
    shape.lineTo(hw * (0.50 + hs(seedIdx, 2) * 0.35), 0.04 * length);
    shape.lineTo(hw * (0.85 + hs(seedIdx, 3) * 0.35), length * 0.45);
    shape.lineTo(hw * (0.62 + hs(seedIdx, 4) * 0.45), length * 0.88);
    shape.lineTo((hs(seedIdx, 5) - 0.5) * hw * 0.8, length * (0.98 + hs(seedIdx, 6) * 0.18));
    shape.lineTo(-hw * (0.72 + hs(seedIdx, 7) * 0.35), length * 0.80);
    shape.lineTo(-hw * (0.88 + hs(seedIdx, 8) * 0.25), length * 0.36);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.06,
      bevelSegments: 2,
    });
    // Lay slab flat in XZ plane pointing outward along +Z
    g.rotateX(PI / 2);
    g.translate(0, thickness * 0.5, 0);
    g.computeVertexNormals();
    return g;
  }

  // Glowing amber-gold seam ring + radial glowing fissures beneath the slabs
  const seamGroup = grp([0, 0.03, 0], root);
  const innerSeam = M(new THREE.RingGeometry(0.9, 2.35, 32), seamGlowMat, [0, 0.02, 0], seamGroup, {
    r: [-PI / 2, 0, 0],
    noCast: true,
  });
  innerSeam.name = "crack_seam_inner";

  const outerSeam = M(new THREE.RingGeometry(2.6, 3.3, 32), seamGlowMat, [0, 0.015, 0], seamGroup, {
    r: [-PI / 2, 0, 0],
    noCast: true,
  });
  outerSeam.name = "crack_seam_outer";

  const slabs = [];
  // Inner ring of primary jagged stone wedges
  for (let i = 0; i < count; i++) {
    const a = (i / count) * PI * 2 + (hs(i, 12) - 0.5) * 0.18;
    const len = 1.9 + hs(i, 13) * 1.1;
    const wid = 0.85 + hs(i, 14) * 0.55;
    const thk = 0.44 + hs(i, 15) * 0.26;
    const pivot = grp([cos(a) * 1.35, 0, sin(a) * 1.35], root);
    pivot.rotation.y = Math.atan2(cos(a), sin(a));
    M(makeSlabGeo(wid, len, thk, i + 1), i % 2 ? stoneMat : darkStoneMat, [0, 0, 0], pivot);

    // Radial glowing fissure strip between/beneath wedges
    const fisGeo = new THREE.PlaneGeometry(0.24 + hs(i, 17) * 0.14, len * 1.65);
    fisGeo.rotateX(-PI / 2);
    M(fisGeo, seamGlowMat, [cos(a + PI / count) * 2.55, 0.025, sin(a + PI / count) * 2.55], seamGroup, {
      r: [0, Math.atan2(cos(a + PI / count), sin(a + PI / count)), 0],
      noCast: true,
    });

    slabs.push({
      pivot,
      ang: a,
      baseR: 1.35 + hs(i, 19) * 0.22,
      maxTilt: 0.42 + hs(i, 20) * 0.34, // tilts outward dramatically
      maxLift: 0.38 + hs(i, 21) * 0.46,
      rollJitter: (hs(i, 22) - 0.5) * 0.26,
      delay: hs(i, 23) * 0.08,
      ring: 0,
    });
  }

  // Outer ring of secondary shattered stone wedges
  const outerCount = max(8, Math.round(count * 0.75));
  for (let i = 0; i < outerCount; i++) {
    const a = (i / outerCount) * PI * 2 + PI / outerCount + (hs(i, 31) - 0.5) * 0.22;
    const len = 1.6 + hs(i, 32) * 1.2;
    const wid = 1.0 + hs(i, 33) * 0.65;
    const thk = 0.34 + hs(i, 34) * 0.22;
    const pivot = grp([cos(a) * 3.45, 0, sin(a) * 3.45], root);
    pivot.rotation.y = Math.atan2(cos(a), sin(a));
    M(makeSlabGeo(wid, len, thk, i + 100), stoneMat, [0, 0, 0], pivot);
    slabs.push({
      pivot,
      ang: a,
      baseR: 3.45 + hs(i, 35) * 0.4,
      maxTilt: 0.24 + hs(i, 36) * 0.28,
      maxLift: 0.22 + hs(i, 37) * 0.34,
      rollJitter: (hs(i, 38) - 0.5) * 0.22,
      delay: 0.06 + hs(i, 39) * 0.12,
      ring: 1,
    });
  }

  // Small jagged rock debris chunks kicked up on impact
  const debris = [];
  const debGeo = new THREE.DodecahedronGeometry(0.28, 0);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * PI * 2 + hs(i, 51) * 0.4;
    const m = M(debGeo, i % 2 ? stoneMat : darkStoneMat, [0, -1, 0], root, {
      s: [0.6 + hs(i, 52) * 0.85, 0.45 + hs(i, 53) * 0.65, 0.6 + hs(i, 54) * 0.8],
    });
    debris.push({
      m,
      ang: a,
      r0: 1.2 + hs(i, 55) * 1.4,
      rVel: 2.2 + hs(i, 56) * 2.8,
      hPeak: 1.4 + hs(i, 57) * 2.6,
      spin: 2.5 + hs(i, 58) * 5.0,
      delay: hs(i, 59) * 0.06,
    });
  }

  function update(progress = 0) {
    const p = cl(progress);
    if (p <= 0.001) {
      root.visible = false;
      return;
    }
    root.visible = true;

    // Fast violent burst up (0..0.22), subtle bounce/recoil (0.22..0.58), heavy settle (0.58..1.0)
    const glowEnv = ss(0.0, 0.08, p) * mix(1.0, 0.48, ss(0.25, 1.0, p));
    seamGlowMat.U.kA.value = 3.8 * glowEnv;
    seamGroup.scale.setScalar(mix(0.45, 1.08, eo(min(1, p * 2.8))));

    for (const s of slabs) {
      const lp = cl((p - s.delay) / (1 - s.delay));
      const pop = eo(min(1, lp * 4.5));
      const overshoot = sin(min(1, lp * 2.6) * PI) * 0.22 * (1 - ss(0.25, 0.72, lp));
      const amt = pop + overshoot;
      const settleShake = lp < 0.65 ? sin(lp * 58 + s.ang * 3) * 0.04 * (1 - lp / 0.65) : 0;

      const rad = s.baseR + amt * (s.ring === 0 ? 0.34 : 0.46);
      s.pivot.position.set(cos(s.ang) * rad, mix(-0.78, s.maxLift, amt) + settleShake, sin(s.ang) * rad);
      // Tilt outward (negative X rotation lifts the inner edge near 0,0,0 up while outer dips)
      s.pivot.rotation.x = -(s.maxTilt * amt) + settleShake;
      s.pivot.rotation.z = s.rollJitter * amt;
    }

    for (const d of debris) {
      const lp = cl((p - d.delay) / (1 - d.delay));
      const arcT = min(1, lp * 1.45);
      const y = 4 * d.hPeak * arcT * (1 - arcT) + 0.14 * ss(0.8, 1.0, arcT);
      const r = d.r0 + d.rVel * eo(lp);
      d.m.position.set(cos(d.ang) * r, lp <= 0.001 ? -1.0 : y, sin(d.ang) * r);
      d.m.rotation.set(lp * d.spin, d.ang + lp * d.spin * 0.7, lp * d.spin * 0.5);
    }
  }

  update(0);
  return { root, update };
}

// ---------------------------------------------------------------------------
// 3. cloudBurst()
// Dramatic upper-sky ring of puffy layered clouds that parts outward in a
// circular blast hole as the Dragon-Knight shoots straight through them.
// Returns { root, update(progress) }
// ---------------------------------------------------------------------------
export function cloudBurst() {
  const root = grp();
  const cloudWhiteMat = mat(9, { cA: [0.97, 0.94, 0.90], kA: 0.92, kB: 0.68, kC: 1.6 });
  const cloudGoldMat = mat(9, { cA: [1.0, 0.85, 0.60], kA: 0.88, kB: 0.72, kC: 1.8 });
  const ringMat = glowMat([1.0, 0.90, 0.68], { mode: "ring", power: 2.0, intensity: 0.95 });

  const shockRing = M(new THREE.PlaneGeometry(24, 24), ringMat, [0, 0, 0], root, {
    r: [-PI / 2, 0, 0],
    noCast: true,
    order: 3,
  });

  const clusters = [];
  const count = 16;
  const puffGeo = new THREE.SphereGeometry(1, 14, 10);

  for (let i = 0; i < count; i++) {
    const a = (i / count) * PI * 2 + (hs(i, 71) - 0.5) * 0.14;
    const isInner = i % 2 === 0;
    const clGroup = grp([0, 0, 0], root);

    // Multi-lobe puffy cloud cluster
    const lobes = isInner ? 5 : 4;
    for (let j = 0; j < lobes; j++) {
      const lx = (hs(i * 11 + j, 73) - 0.5) * 3.6;
      const ly = (hs(i * 11 + j, 74) - 0.5) * 1.4;
      const lz = (hs(i * 11 + j, 75) - 0.5) * 3.2;
      const sr = (isInner ? 1.9 : 2.5) * (0.75 + hs(i * 11 + j, 76) * 0.55);
      M(puffGeo, j === 0 && isInner ? cloudGoldMat : cloudWhiteMat, [lx, ly, lz], clGroup, {
        s: [sr * 1.25, sr * 0.72, sr * 1.15],
        noCast: true,
      });
    }

    clusters.push({
      g: clGroup,
      ang: a,
      r0: isInner ? 2.4 : 4.8,
      r1: isInner ? 13.5 + hs(i, 77) * 3.5 : 19.5 + hs(i, 78) * 5.0,
      y0: isInner ? (hs(i, 79) - 0.5) * 1.2 : 1.4 + hs(i, 80) * 1.6,
      y1: isInner ? 2.2 + hs(i, 81) * 3.0 : 3.2 + hs(i, 82) * 3.8,
      sc0: isInner ? 1.15 : 1.35,
      sc1: isInner ? 1.65 : 1.9,
      delay: isInner ? 0.0 : 0.06 + hs(i, 83) * 0.06,
    });
  }

  function update(progress = 0) {
    const p = cl(progress);
    const blast = eo(p);

    // Expanding shockwave ring at the circular punch hole
    const ringAlpha = ss(0.02, 0.14, p) * (1 - ss(0.55, 1.0, p));
    ringMat.U.uInt.value = 1.25 * ringAlpha;
    shockRing.scale.setScalar(mix(0.35, 1.85, blast));
    shockRing.visible = ringAlpha > 0.01;

    for (const c of clusters) {
      const lp = cl((p - c.delay) / (1 - c.delay));
      const e = eo(lp);
      const r = mix(c.r0, c.r1, e);
      const y = mix(c.y0, c.y1, e);
      c.g.position.set(cos(c.ang) * r, y, sin(c.ang) * r);
      c.g.rotation.y = c.ang;
      c.g.rotation.z = e * 0.25;
      c.g.scale.setScalar(mix(c.sc0, c.sc1, e));
    }
  }

  update(0);
  return { root, update };
}

// ---------------------------------------------------------------------------
// 4. createInkOverlay()
// High-contrast black-and-white anime/comic ink impact frames (idx = 0, 1, 2)
// Works BOTH directly on the 2D Canvas overlay used by Film.frame (draw(ctx, w, h))
// AND via an optional SVG/DOM element { el, setFrame(idx) }.
// ---------------------------------------------------------------------------
function makeInkSvg(idx) {
  if (idx !== 0 && idx !== 1 && idx !== 2) return "";
  const isInv = idx === 1;
  const bg = isInv ? "#000000" : "#ffffff";
  const fg = isInv ? "#ffffff" : "#000000";
  const rot = idx === 0 ? 0 : idx === 1 ? 7 : -11;
  const cx = 540, cy = 960;
  const parts = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">`, `<rect width="1080" height="1920" fill="${bg}"/>`];

  // Radial speed lines
  const lines = 44;
  for (let i = 0; i < lines; i++) {
    const a = ((i / lines) * PI * 2) + (rot * PI) / 180 + (hs(i, idx + 1) - 0.5) * 0.05;
    const rIn = (idx === 1 ? 190 : 120) + hs(i, idx + 10) * 260;
    const w = 0.016 + hs(i, idx + 20) * 0.044;
    const rOut = 1400;
    const x1 = cx + cos(a - w * 0.25) * rIn, y1 = cy + sin(a - w * 0.25) * rIn;
    const x2 = cx + cos(a - w) * rOut, y2 = cy + sin(a - w) * rOut;
    const x3 = cx + cos(a + w) * rOut, y3 = cy + sin(a + w) * rOut;
    const x4 = cx + cos(a + w * 0.25) * rIn, y4 = cy + sin(a + w * 0.25) * rIn;
    parts.push(`<polygon points="${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)} ${x3.toFixed(1)},${y3.toFixed(1)} ${x4.toFixed(1)},${y4.toFixed(1)}" fill="${fg}"/>`);
  }

  // Central jagged silhouette starburst
  const spikes = idx === 2 ? 18 : 14;
  const starPts = [];
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * PI * 2 + (rot * PI) / 180;
    const isTip = i % 2 === 0;
    const rad = isTip
      ? (idx === 0 ? 440 : idx === 1 ? 520 : 380) + hs(i, idx + 30) * 210
      : (idx === 0 ? 115 : idx === 1 ? 145 : 95) + hs(i, idx + 40) * 75;
    starPts.push(`${(cx + cos(a) * rad).toFixed(1)},${(cy + sin(a) * rad).toFixed(1)}`);
  }
  parts.push(`<polygon points="${starPts.join(" ")}" fill="${fg}"/>`);

  // Inner counter-star cutout for crisp comic impact silhouette
  const innerPts = [];
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * PI * 2 + (rot * PI) / 180 + 0.08;
    const isTip = i % 2 === 0;
    const rad = isTip ? (idx === 1 ? 260 : 185) + hs(i, idx + 50) * 90 : 52 + hs(i, idx + 60) * 32;
    innerPts.push(`${(cx + cos(a) * rad).toFixed(1)},${(cy + sin(a) * rad).toFixed(1)}`);
  }
  parts.push(`<polygon points="${innerPts.join(" ")}" fill="${bg}"/>`);

  // Frame 1 gets a stark diagonal impact slash wedge across the screen
  if (idx === 1) {
    parts.push(`<polygon points="0,1290 1080,540 1080,690 0,1410" fill="${fg}"/>`);
  }
  parts.push(`</svg>`);
  return parts.join("");
}

export function createInkOverlay() {
  let activeIdx = -1;
  const hasDom = typeof document !== "undefined" && typeof document.createElement === "function";
  const el = hasDom ? document.createElement("div") : { style: {}, innerHTML: "", dataset: {} };
  if (hasDom) {
    el.style.position = "fixed";
    el.style.inset = "0";
    el.style.width = "100%";
    el.style.height = "100%";
    el.style.pointerEvents = "none";
    el.style.zIndex = "999";
    el.style.display = "none";
  }

  function setFrame(idx) {
    const valid = idx === 0 || idx === 1 || idx === 2 ? idx : -1;
    if (valid === activeIdx) return;
    activeIdx = valid;
    if (valid < 0) {
      el.style.display = "none";
      el.innerHTML = "";
    } else {
      el.style.display = "block";
      el.innerHTML = makeInkSvg(valid);
    }
  }

  // Draws directly onto the Film 2D overlay canvas (used by Film.frame -> F.overlay)
  function draw(ctx, w = ctx.canvas.width, h = ctx.canvas.height) {
    const idx = activeIdx;
    if (idx !== 0 && idx !== 1 && idx !== 2) return;
    const isInv = idx === 1;
    const bg = isInv ? "#000000" : "#ffffff";
    const fg = isInv ? "#ffffff" : "#000000";
    const rot = idx === 0 ? 0 : idx === 1 ? 7 : -11;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const sc = w / 1080;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Radial speed lines
    ctx.fillStyle = fg;
    const lines = 44;
    for (let i = 0; i < lines; i++) {
      const a = (i / lines) * PI * 2 + (rot * PI) / 180 + (hs(i, idx + 1) - 0.5) * 0.05;
      const rIn = ((idx === 1 ? 190 : 120) + hs(i, idx + 10) * 260) * sc;
      const halfW = 0.016 + hs(i, idx + 20) * 0.044;
      const rOut = max(w, h) * 1.1;
      ctx.beginPath();
      ctx.moveTo(cx + cos(a - halfW * 0.25) * rIn, cy + sin(a - halfW * 0.25) * rIn);
      ctx.lineTo(cx + cos(a - halfW) * rOut, cy + sin(a - halfW) * rOut);
      ctx.lineTo(cx + cos(a + halfW) * rOut, cy + sin(a + halfW) * rOut);
      ctx.lineTo(cx + cos(a + halfW * 0.25) * rIn, cy + sin(a + halfW * 0.25) * rIn);
      ctx.closePath();
      ctx.fill();
    }

    // Central jagged starburst silhouette
    const spikes = idx === 2 ? 18 : 14;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i / (spikes * 2)) * PI * 2 + (rot * PI) / 180;
      const isTip = i % 2 === 0;
      const rad =
        (isTip
          ? (idx === 0 ? 440 : idx === 1 ? 520 : 380) + hs(i, idx + 30) * 210
          : (idx === 0 ? 115 : idx === 1 ? 145 : 95) + hs(i, idx + 40) * 75) * sc;
      const px = cx + cos(a) * rad;
      const py = cy + sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    // Inner counter-star cutout
    ctx.fillStyle = bg;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i / (spikes * 2)) * PI * 2 + (rot * PI) / 180 + 0.08;
      const isTip = i % 2 === 0;
      const rad = (isTip ? (idx === 1 ? 260 : 185) + hs(i, idx + 50) * 90 : 52 + hs(i, idx + 60) * 32) * sc;
      const px = cx + cos(a) * rad;
      const py = cy + sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    // Frame 1 gets a stark diagonal slash wedge
    if (idx === 1) {
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.67);
      ctx.lineTo(w, h * 0.28);
      ctx.lineTo(w, h * 0.36);
      ctx.lineTo(0, h * 0.73);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  return { el, setFrame, draw };
}
