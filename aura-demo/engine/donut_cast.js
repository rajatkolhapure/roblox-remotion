// Characters for "The Baker's Last Donut": heroFork (Nox-style calm hero with tiny white plastic fork),
// dragonKnight (towering ~1.85x armored dragon-knight with horns, slit eyes, cape-wings), and rival (crimson / teal).
import { THREE, V3, mat, M, grp, geo } from "./gl.js";
import { handQ, nz } from "./rig.js";
import { rig, merge } from "./chars.js";
import { Drape, Swing } from "./nphys.js";
import { nox, body, cloth } from "./cast.js";

const { sin, cos, PI, abs, min, max, pow, sqrt } = Math;
const mix = (a, b, t) => a + (b - a) * t;
const cl = (x) => min(1, max(0, x));
const ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const M4 = (p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) =>
  new THREE.Matrix4().compose(
    V3(...p),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),
    V3(...s)
  );

// Smooth tapered tube along a 3D Catmull-Rom curve for curved dragon horns
function taperedTube(points, radii, tubularSegs = 22, radialSegs = 12) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => V3(...p)));
  const frames = curve.computeFrenetFrames(tubularSegs, false);
  const P = [], N = [], I = [];
  const p = V3(), n = V3(), v = V3();
  const sampleR = (t) => {
    const x = cl(t) * (radii.length - 1);
    const i = min(radii.length - 2, Math.floor(x));
    return mix(radii[i], radii[i + 1], x - i);
  };
  for (let i = 0; i <= tubularSegs; i++) {
    const u = i / tubularSegs;
    curve.getPointAt(u, p);
    const r = sampleR(u);
    const Nv = frames.normals[i];
    const Bv = frames.binormals[i];
    for (let j = 0; j <= radialSegs; j++) {
      const a = (j / radialSegs) * PI * 2;
      const ca = cos(a), sa = sin(a);
      n.copy(Nv).multiplyScalar(ca).addScaledVector(Bv, sa).normalize();
      v.copy(p).addScaledVector(n, r);
      P.push(v.x, v.y, v.z);
      N.push(n.x, n.y, n.z);
    }
  }
  const stride = radialSegs + 1;
  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + j + 1;
      const d = i * stride + j + 1;
      I.push(a, b, d, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
}

// Custom clean Nox-style hero face: sleepy half-closed golden-yellow eyes, NO cheek plaster
function makeCleanHeroFace(skin) {
  return mat(21, {
    vc: 1,
    cA: skin,
    kA: 1,
    kB: 0,
    kC: 3,
    uF: [0, 0.34, 0, 0],
    uE: [0, 0, 1, -1],
    code: `{
      s.r = .52; s.w = .35; s.sss = vec3(1.25,.72,.55); s.f0 = .035;
      s.a = cA * (.95 + .1 * vn(o * 1.6));
      if (vON.z > .25) {
        vec2 q = o.xy; float ln = 0.; vec3 ink = vec3(.010,.008,.010); float gw = max(0., kC - 3.);
        for (int i = 0; i < 2; i++) {
          float sd = i == 0 ? -1. : 1.;
          float op = (i == 1 && uE.w > -.5) ? uE.w : uF.y;
          vec2 c = vec2(sd * .46 + uF.x * .05, 1.23);
          vec2 p = q - c; p.x *= sd;
          float R = .185 + .035 * smoothstep(.9, 1.8, op);
          float lidY = mix(-.035, .085, op);
          float d = length((p - vec2(0., -.005)) * vec2(.94, 1.)) - R;
          float below = lidY - p.y;
          float vis = smoothstep(.004, -.004, d) * smoothstep(-.004, .004, below) * step(.04, op);
          float r = length(p - vec2(uF.x * .03 * sd, 0.));
          vec3 ir = mix(vec3(1.,.72,.18), vec3(.66,.30,.04), smoothstep(-.02, .13, p.y));
          ir = mix(ir, vec3(.10,.035,.01), smoothstep(R - .045, R - .01, length(p - vec2(0., -.005))));
          ir *= .85 + .3 * vn(vec3(atan(p.y, p.x) * 6., r * 3., 2.));
          float pr = mix(.064, .050, smoothstep(1., 1.8, op));
          float pu = r - pr;
          ir = mix(ir, vec3(.02,.008,.004), smoothstep(.008, -.008, pu));
          ir += vec3(.95) * smoothstep(.034, .02, length(p - vec2(-.065 * sd, min(.075, lidY - .045))));
          s.a = mix(s.a, ir, vis);
          s.e += vis * ir * (.14 + gw * vec3(2.4,1.7,.8) * smoothstep(-.02, .03, pu));
          float la = sdSeg(p, vec2(-.225, lidY - .010), vec2(.245, lidY - .002)) - .034;
          if (op < .04) la = sdSeg(p, vec2(-.205, -.045), vec2(.215, -.045)) - .034;
          if (op > 1.2) {
            float a2 = abs(length((p - vec2(0., -.005)) * vec2(.94, 1.)) - R) - .024;
            la = mix(la, max(a2, -p.y - .02), smoothstep(1.2, 1.5, op));
          }
          ln = max(ln, smoothstep(.006, -.006, la));
          float bg = abs(length((p - vec2(0., .12)) * vec2(.8, 1.)) - .37) - .011;
          bg = max(bg, p.y + .20); bg = max(bg, abs(p.x) - .13);
          s.a = mix(s.a, s.a * vec3(.62,.50,.50), .68 * smoothstep(.010, -.010, bg) * (1. - smoothstep(.8, 1.4, op)));
          float by = .40 + uF.z;
          vec2 b1 = vec2(-.23, by - uF.w), b2 = vec2(.27, by + .015);
          float bt = clamp(dot(p - b1, b2 - b1) / dot(b2 - b1, b2 - b1), 0., 1.);
          float br = length(p - b1 - (b2 - b1) * bt) - mix(.058, .028, bt);
          ln = max(ln, smoothstep(.006, -.006, br));
        }
        vec2 m = q - vec2(-.02, .53);
        float mo = uE.x;
        float cv = .018 * m.x + uE.y * m.x * m.x * 2.;
        float li = max(abs(m.y - cv) - .024, abs(m.x) - .20);
        if (mo > .02) {
          float w = .1 + .05 * uE.z;
          float el = length((m - vec2(0., -.02 * mo)) / vec2(w, .03 + .09 * mo));
          vec3 mc = mix(vec3(.02,.004,.004), vec3(.3,.04,.03), smoothstep(-.02, -.09 * mo - .02, m.y));
          s.a = mix(s.a, mc, smoothstep(1.03, .97, el));
          li = min(li, abs(el - 1.) * w - .012);
        }
        ln = max(ln, smoothstep(.005, -.005, li));
        s.a = mix(s.a, ink, ln);
      }
    }`
  });
}

// Tiny glossy white plastic fork (origin at grip center, pointing +Y)
function buildPlasticFork() {
  const g = grp();
  const plastic = mat(21, {
    code: `{
      s.a = vec3(.95, .94, .91) * (.97 + .04 * vn(o * 12.));
      s.r = .13;
      s.f0 = .065;
      s.w = .10;
      s.sh = .22;
      s.e = vec3(.06, .06, .055);
      vec3 R = reflect(-V, s.n);
      s.e += vec3(.55, .56, .60) * softbox(R) * .28;
    }`
  });
  const parts = [];
  const wCol = [0.95, 0.94, 0.91, 4];

  // Handle (tapered flat rounded grip)
  parts.push([new THREE.CylinderGeometry(0.056, 0.088, 1.02, 16), M4([0, -0.46, 0], [0, 0, 0], [1.05, 1, 0.42]), wCol]);
  // Rounded handle end cap
  parts.push([new THREE.SphereGeometry(0.088, 16, 12), M4([0, -0.97, 0], [0, 0, 0], [1.05, 0.72, 0.42]), wCol]);
  // Subtle molded grip ridge along handle
  parts.push([new THREE.CylinderGeometry(0.022, 0.030, 0.76, 10), M4([0, -0.50, 0.028], [0, 0, 0], [1.0, 1, 0.45]), wCol]);

  // Tapered neck curving gently forward
  parts.push([new THREE.CylinderGeometry(0.044, 0.056, 0.40, 14), M4([0, 0.24, 0.015], [0.06, 0, 0], [1.05, 1, 0.42]), wCol]);

  // Molded curved shoulder / fan base where tines join
  parts.push([new THREE.SphereGeometry(0.225, 18, 14), M4([0, 0.50, 0.028], [0.10, 0, 0], [1.02, 0.55, 0.22]), wCol]);
  parts.push([new THREE.CapsuleGeometry(0.036, 0.34, 8, 12), M4([0, 0.56, 0.035], [0, 0, PI / 2], [1, 1, 0.58]), wCol]);

  // 4 slender tapered tines with slightly curved tips
  const xs = [-0.156, -0.052, 0.052, 0.156];
  for (let i = 0; i < 4; i++) {
    const x = xs[i];
    const outer = i === 0 || i === 3;
    const h = outer ? 0.59 : 0.62;
    const y0 = 0.56 + h * 0.5;
    parts.push([new THREE.CylinderGeometry(0.009, 0.023, h, 10), M4([x, y0, 0.045], [0.05, 0, -x * 0.08], [1, 1, 0.55]), wCol]);
    parts.push([new THREE.SphereGeometry(0.010, 8, 8), M4([x * 0.96, 0.56 + h, 0.060], [0, 0, 0], [1, 1.3, 0.55]), wCol]);
  }

  M(merge(parts), plastic, null, g);
  g.tipLocal = V3(0, 1.19, 0.062);
  g.material = plastic;
  return g;
}

// ---------- 1. HERO WITH TINY WHITE PLASTIC FORK
export function heroFork() {
  const skin = [0.55, 0.355, 0.25];
  const H = nox();
  H.name = "heroFork";

  // Clean face without cheek plaster, keeping Nox's calm sleepy golden-yellow eyes
  const oldFace = H.face;
  H.face = makeCleanHeroFace(skin);
  H.head.children.forEach((c) => {
    if (c.material === oldFace) c.material = H.face;
  });

  // Hide wooden spoon and bowl by default
  H.spoon.visible = false;
  H.bowl.visible = false;

  // Detailed tiny white glossy plastic fork
  H.fork = buildPlasticFork();
  H.fork.visible = true;
  H.root.add(H.fork);

  // Lock eyes calm half-closed, zero smile
  H.noBlink = () => {
    H.expr({ eye: 0.34, smile: 0, mouth: 0, brow: 0, slant: 0, wide: 1, eyeR: -1 });
    return H;
  };

  // World-space position of the fork tine tips
  H.forkTipWorldPos = () => {
    H.root.updateMatrixWorld(true);
    return H.fork.tipLocal.clone().applyMatrix4(H.fork.matrixWorld);
  };

  // Pose arm & lock fist cleanly onto fork handle without clipping
  H.holdFork = (armIdx = 0, pos = [1.55, 1.85, 2.35], dir = [0, 0.15, 1], palm = [1, 0, 0], o = {}) => {
    const m = armIdx ? 1 : -1;
    const D = V3(dir[0] * m, dir[1], dir[2]).normalize();
    const pn = V3(palm[0] * m, palm[1], palm[2]);
    pn.addScaledVector(D, -pn.dot(D));
    if (pn.lengthSq() < 1e-5) pn.set(0, 1, 0).addScaledVector(D, -D.y);
    pn.normalize();
    const f = D.clone().cross(pn).multiplyScalar(o.s ?? ((dir[1] < 0 ? -1 : 1) * m));
    const q = handQ(f, pn);
    const w = V3(0, -0.92, 0.46).multiplyScalar(o.hs ?? 1.16).applyQuaternion(q);

    const a = H.arm[armIdx];
    a.hand.visible = true;
    a.hand.scale.setScalar(o.hs ?? 1.16);
    a.setHand("fist");
    a.ik(V3(pos[0] * m, pos[1], pos[2]).sub(w), {
      pole: o.pole ?? [0.95, -0.35, -0.55],
      f,
      p: pn,
    });
    if (armIdx === 0) H.pock.visible = false;

    H.root.updateMatrixWorld(true);
    const c = H.torso.localToWorld(V3(...pos));
    H.root.worldToLocal(c);
    H.fork.position.copy(c);

    const y = V3(...dir).normalize();
    const z = V3(...(o.z ?? [0, 1, 0]));
    z.addScaledVector(y, -z.dot(y));
    if (z.lengthSq() < 1e-5) z.set(1, 0, 0).addScaledVector(y, -y.x);
    z.normalize();
    const x = y.clone().cross(z).normalize();
    z.copy(x).cross(y).normalize();

    const iq = H.root.getWorldQuaternion(new THREE.Quaternion())
      .invert()
      .multiply(H.torso.getWorldQuaternion(new THREE.Quaternion()));
    H.fork.quaternion
      .setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z))
      .premultiply(iq);
    H.fork.visible = true;
    return H.fork;
  };

  // Gentle forward poke animation (t in 0..1)
  H.poke = (t = 0, o = {}) => {
    const p = cl(t);
    const u = p < 0.42 ? ss(0, 0.42, p) : 1 - ss(0.42, 1, p);
    const armIdx = o.armIdx ?? 0;
    const base = o.base ?? [1.55, 1.85, 2.35];
    const reach = o.reach ?? 1.18;
    const pos = [base[0] - u * 0.08, base[1] + u * 0.14, base[2] + u * reach];
    const dir = o.dir ?? [0, 0.14 + u * 0.04, 1];
    const palm = o.palm ?? [1, 0, 0];
    H.torso.rotation.x += u * 0.05;
    H.holdFork(armIdx, pos, dir, palm, o);
    H.noBlink();
    return H.forkTipWorldPos();
  };

  // Keep bowl & spoon hidden during idle unless caller explicitly supplies o.bowl
  const origIdle = H.idle;
  H.idle = (ts, o = {}) => {
    origIdle(ts, o);
    if (!o.bowl) H.bowl.visible = false;
    H.spoon.visible = false;
    if (o.fork !== false) {
      H.holdFork(o.forkArm ?? 0, o.forkPos, o.forkDir, o.forkPalm);
    }
  };

  // Default relaxed fork hold + calm eyes
  H.idle(0);
  H.noBlink();
  return H;
}

// ---------- 2. TOWERING ARMORED DRAGON-KNIGHT (~1.85x human scale)
function obsidianArmorMat() {
  return mat(21, {
    vc: 1,
    code: `{
      float f = vC.a;
      vec3 c = vC.rgb;
      float n = fbm(o * 1.9 + 2.5);
      float n2 = vn(o * 24.);
      if (f < 1.5) {
        // Dark crimson trim / fabric under-layer
        s.a = c * (.74 + .5 * n);
        s.r = .78; s.w = .32; s.sh = .35;
        on = bumpO(on, GRAD(rough3, o * 2.1, .04), .045);
      } else if (f < 2.5) {
        // Tarnished bronze / dragon-gold trim
        s.a = c * vec3(1.12, .94, .62) * (.82 + .32 * n);
        s.m = .88; s.r = .28 + .1 * n2; s.w = .15;
        vec3 n0 = normalize(mat3(modelMatrix) * on);
        s.e = vec3(1., .52, .12) * (softbox(reflect(-V, n0)) * .32 + .06);
        on = bumpO(on, GRAD(rough3, o * 3.0, .03), .012);
      } else {
        // Forged obsidian / charcoal iron plate
        s.a = mix(c * .78, c * 1.38 + vec3(.02, .022, .030), smoothstep(.36, .78, n));
        s.m = .86; s.r = .26 + .24 * n + .06 * n2; s.w = .08;
        s.sh = .18;
        on = bumpO(on, GRAD(rough3, o * 2.2, .04), .035);
      }
      s.n = normalize(mat3(modelMatrix) * on);
    }`
  });
}

export function dragonKnight() {
  const K = rig({}, {
    hy: 5.5,
    neck: [0, 4.78, 0.08],
    sh: [2.75, 3.65, 0],
    el: [0.38, -2.05, 0],
    wr: [0, -1.95, 0],
    lh: [1.18, 0, 0],
    kn: [0.02, -2.42, 0],
    an: [0, -1.88, 0],
    feet: [[-1.45, 1.24, 0], [1.45, 1.24, 0]],
    arm: { T: [3.95, 0.65, 0.75], f: [-0.05, -1, 0.15], p: [-1, 0, 0.1], pole: [0.8, 0.05, -1] }
  });
  K.name = "dragonKnight";
  K.soft = [];
  K.root.scale.setScalar(1.85);

  const armor = obsidianArmorMat();
  const IR = [0.095, 0.095, 0.118, 4];     // charcoal obsidian plate
  const IR2 = [0.055, 0.054, 0.068, 4];    // darker recessed iron
  const BZ = [0.68, 0.42, 0.16, 2];        // tarnished dragon bronze
  const CR = [0.38, 0.045, 0.055, 1];      // deep crimson cloth/accent
  const HN = [0.16, 0.14, 0.15, 4];        // dark horn keratin-iron

  // --- Torso: sculpted breastplate, ribbed abdomen, gorget, belt & tassets
  {
    const L = [
      // Core armored torso
      [new THREE.CylinderGeometry(2.12, 1.62, 3.15, 18), M4([0, 2.75, 0], [0, 0, 0], [1.06, 1, 0.74]), IR],
      // Sculpted chest dome & central keel
      [new THREE.SphereGeometry(2.05, 18, 14), M4([0, 3.18, 0.42], [0.12, 0, 0], [1.04, 0.72, 0.60]), IR],
      [new THREE.ConeGeometry(0.48, 2.55, 6), M4([0, 2.95, 1.56], [PI + 0.12, PI / 6, 0], [0.85, 1, 0.55]), BZ],
      // Ribbed abdomen plates
      [new THREE.TorusGeometry(1.52, 0.24, 8, 20), M4([0, 1.38, 0.02], [PI / 2, 0, 0], [1.08, 0.76, 0.9]), IR2],
      [new THREE.TorusGeometry(1.48, 0.22, 8, 20), M4([0, 0.88, 0.02], [PI / 2, 0, 0], [1.08, 0.76, 0.9]), IR2],
      // Gorget / collar guard
      [new THREE.CylinderGeometry(1.22, 1.68, 0.86, 18), M4([0, 4.46, 0.04], [0, 0, 0], [1.06, 1, 0.86]), IR],
      [new THREE.TorusGeometry(1.26, 0.14, 8, 22), M4([0, 4.82, 0.06], [PI / 2 + 0.08, 0, 0], [1.06, 0.86, 1]), BZ],
      // Back spine plates
      [new THREE.CylinderGeometry(0.32, 0.44, 3.2, 8), M4([0, 2.65, -1.42], [0, 0, 0], [1.0, 1, 0.62]), IR2],
      // Heavy bronze belt & buckle
      [new THREE.TorusGeometry(1.56, 0.24, 8, 22), M4([0, 0.30, 0.02], [PI / 2, 0, 0], [1.10, 0.80, 1.0]), BZ],
      [new THREE.SphereGeometry(0.42, 12, 10), M4([0, 0.30, 1.32], [0, 0, 0], [1.15, 0.88, 0.55]), BZ],
      // Front crimson loin tabard under armor
      [new THREE.CapsuleGeometry(0.64, 1.9, 6, 10), M4([0, -0.95, 1.08], [0.06, 0, 0], [1.05, 1.0, 0.20]), CR],
      // Layered waist tasset plates
      [new THREE.CapsuleGeometry(0.68, 1.45, 6, 10), M4([-1.46, -0.58, 0.22], [0, 0, -0.18], [0.55, 1, 1.25]), IR],
      [new THREE.CapsuleGeometry(0.68, 1.45, 6, 10), M4([1.46, -0.58, 0.22], [0, 0, 0.18], [0.55, 1, 1.25]), IR],
      [new THREE.CapsuleGeometry(0.56, 1.15, 6, 10), M4([-0.92, -0.62, 1.02], [0.08, 0.25, -0.08], [1.05, 1, 0.34]), IR],
      [new THREE.CapsuleGeometry(0.56, 1.15, 6, 10), M4([0.92, -0.62, 1.02], [0.08, -0.25, 0.08], [1.05, 1, 0.34]), IR],
      // Chest diagonal dragon ribs
      [new THREE.CapsuleGeometry(0.11, 1.4, 6, 8), M4([-0.92, 3.35, 1.32], [0.22, 0.15, -0.62], [1, 1, 0.6]), BZ],
      [new THREE.CapsuleGeometry(0.11, 1.4, 6, 8), M4([0.92, 3.35, 1.32], [0.22, -0.15, 0.62], [1, 1, 0.6]), BZ],
    ];
    M(merge(L), armor, null, K.torso);
  }

  // --- Pelvis / hips armor core
  {
    const L = [
      [new THREE.SphereGeometry(1.52, 16, 12), M4([0, 0.05, 0], [0, 0, 0], [1.14, 0.65, 0.82]), IR2],
      [new THREE.CapsuleGeometry(0.68, 1.4, 6, 10), M4([0, -0.55, -0.95], [-0.14, 0, 0], [1.45, 0.9, 0.35]), IR],
    ];
    M(merge(L), armor, null, K.hips);
  }

  // --- Arms: spiked pauldrons, rerebraces, couters, vambraces, armored gauntlets
  const pauldronGeo = merge([
    [new THREE.SphereGeometry(1.18, 18, 14), M4([0.28, 0.18, 0], [0, 0, -0.35], [1.18, 0.82, 1.08]), IR],
    [new THREE.TorusGeometry(1.06, 0.12, 8, 20), M4([0.32, -0.25, 0], [PI / 2, 0, -0.32], [1.18, 1.08, 1]), BZ],
    [new THREE.SphereGeometry(0.95, 14, 12), M4([0.62, -0.22, 0], [0, 0, -0.45], [1.10, 0.52, 0.98]), IR2],
    // Curved dragon spikes on pauldron
    [taperedTube([[0.25, 0.68, 0.12], [0.88, 1.38, -0.10], [1.38, 1.98, -0.45]], [0.28, 0.14, 0.025], 12, 10), M4(), HN],
    [taperedTube([[0.58, 0.35, -0.35], [1.18, 0.85, -0.68], [1.56, 1.25, -1.05]], [0.20, 0.10, 0.020], 10, 8), M4(), BZ],
    [taperedTube([[0.42, 0.42, 0.48], [0.95, 0.92, 0.62], [1.32, 1.34, 0.52]], [0.17, 0.085, 0.018], 10, 8), M4(), HN],
  ]);
  const upperArmGeo = merge([
    [new THREE.CapsuleGeometry(0.66, 1.45, 8, 14), M4([0.20, -1.02, 0], [0, 0, 0.18], [1, 1, 1]), IR2],
    [new THREE.TorusGeometry(0.66, 0.09, 6, 16), M4([0.28, -1.45, 0], [PI / 2, 0, 0.18], [1, 1, 1]), BZ],
  ]);
  const foreArmGeo = merge([
    [new THREE.CylinderGeometry(0.76, 0.58, 1.95, 14), M4([0.02, -0.98, 0], [0, 0, -0.02], [1.02, 1, 0.94]), IR],
    [new THREE.SphereGeometry(0.72, 14, 12), M4([0.06, -0.02, -0.05], [0, 0, 0], [1.06, 0.90, 1.06]), IR],
    [new THREE.TorusGeometry(0.74, 0.10, 6, 16), M4([0.04, -0.58, 0], [PI / 2, 0, 0], [1, 1, 1]), BZ],
    // Gauntlet elbow fin
    [new THREE.ConeGeometry(0.24, 1.05, 6), M4([0.62, -0.35, -0.45], [-0.45, 0, -0.78], [0.7, 1, 0.5]), HN],
  ]);
  const gauntletRelax = merge([
    [new THREE.SphereGeometry(0.62, 12, 10), M4([0, -0.32, 0.08], [0, 0, 0], [0.95, 1.08, 0.78]), IR],
    [new THREE.CapsuleGeometry(0.16, 0.52, 6, 8), M4([-0.30, -0.90, 0.16], [0.16, 0, 0], [1, 1, 1]), IR2],
    [new THREE.CapsuleGeometry(0.16, 0.56, 6, 8), M4([-0.08, -0.94, 0.20], [0.16, 0, 0], [1, 1, 1]), IR2],
    [new THREE.CapsuleGeometry(0.15, 0.52, 6, 8), M4([0.14, -0.92, 0.18], [0.16, 0, 0], [1, 1, 1]), IR2],
    [new THREE.CapsuleGeometry(0.14, 0.44, 6, 8), M4([0.34, -0.84, 0.14], [0.18, 0, -0.1], [1, 1, 1]), IR2],
    [new THREE.CapsuleGeometry(0.16, 0.38, 6, 8), M4([0.52, -0.42, 0.32], [0.45, 0, -0.55], [1, 1, 1]), IR2],
    [new THREE.TorusGeometry(0.54, 0.09, 6, 14), M4([0, -0.02, 0.04], [PI / 2, 0, 0], [1, 0.85, 1]), BZ],
  ]);
  const gauntletFist = merge([
    [new THREE.SphereGeometry(0.68, 14, 12), M4([0.02, -0.46, 0.12], [0, 0, 0], [1.02, 0.96, 0.98]), IR],
    [new THREE.TorusGeometry(0.56, 0.11, 6, 14), M4([0, -0.04, 0.04], [PI / 2, 0, 0], [1, 0.85, 1]), BZ],
    [new THREE.CapsuleGeometry(0.14, 0.56, 6, 8), M4([0.02, -0.68, 0.56], [0, 0, PI / 2], [1, 1, 0.72]), BZ],
  ]);

  K.arm.forEach((a) => {
    M(pauldronGeo, armor, null, a.sh);
    M(upperArmGeo, armor, null, a.sh);
    M(foreArmGeo, armor, null, a.el);
    a.hand = M(gauntletRelax, armor, null, a.hg);
    a.setHand = (n) => {
      a.hand.geometry = n === "fist" || n === "grip" ? gauntletFist : gauntletRelax;
    };
  });

  // --- Legs & Oversized Heavy Iron Boots
  const thighGeo = merge([
    [new THREE.CapsuleGeometry(0.86, 1.55, 8, 14), M4([0, -1.22, 0], [0, 0, 0], [1.02, 1, 1.06]), IR2],
    [new THREE.SphereGeometry(0.82, 12, 10), M4([0.16, -2.35, 0.42], [0, 0, 0], [0.95, 0.88, 0.82]), IR],
    [new THREE.ConeGeometry(0.24, 0.72, 6), M4([0.16, -2.32, 1.02], [PI / 2 - 0.15, 0, 0], [0.85, 1, 0.55]), BZ],
  ]);
  const bootGeo = merge([
    // Massive rounded iron greave (lower shin)
    [new THREE.CylinderGeometry(0.86, 0.96, 2.02, 16), M4([0.08, -0.82, 0.02], [0, 0, 0], [1.04, 1, 1.06]), IR],
    [new THREE.TorusGeometry(0.88, 0.11, 8, 18), M4([0.08, 0.12, 0.02], [PI / 2, 0, 0], [1.05, 1.06, 1]), BZ],
    // Thick armored ankle collar
    [new THREE.TorusGeometry(0.92, 0.14, 8, 18), M4([0.08, -0.35, 0.05], [PI / 2 + 0.08, 0, 0], [1.06, 1.08, 1]), IR2],
  ]);
  const sabatonGeo = merge([
    // Sole plate
    [new THREE.CylinderGeometry(0.96, 1.02, 0.34, 16), M4([0, -1.06, 0.72], [0, 0, 0], [1.02, 1, 1.62]), IR2],
    // Main armored foot dome
    [new THREE.SphereGeometry(0.98, 16, 12), M4([0, -0.68, 0.42], [0, 0, 0], [1.02, 0.66, 1.32]), IR],
    // Oversized rounded heavy iron toe cap (reaches z ≈ +2.38)
    [new THREE.SphereGeometry(0.86, 16, 12), M4([0, -0.78, 1.56], [0, 0, 0], [1.00, 0.58, 1.02]), IR],
    // Bronze toe band & ridge
    [new THREE.TorusGeometry(0.76, 0.09, 6, 16), M4([0, -0.72, 1.35], [PI / 2 + 0.25, 0, 0], [1.08, 0.9, 1]), BZ],
    [new THREE.ConeGeometry(0.28, 0.72, 6), M4([0, -0.62, 2.02], [PI / 2 + 0.1, 0, 0], [0.85, 1, 0.48]), BZ],
    // Rear heel spur
    [new THREE.ConeGeometry(0.18, 0.58, 6), M4([0, -0.72, -1.08], [-PI / 2, 0, 0], [0.8, 1, 0.6]), HN],
  ]);

  K.leg.forEach((l) => {
    M(thighGeo, armor, null, l.hip);
    M(bootGeo, armor, null, l.knee);
    M(sabatonGeo, armor, null, l.ank);
  });

  // --- Helmeted Dragon Head: curved twin horns, dorsal crest, glowing amber slit eyes, articulated jaw
  {
    const H = [];
    // Neck under-helm
    H.push([new THREE.CylinderGeometry(0.76, 0.92, 1.15, 14), M4([0, 0.12, -0.05]), IR2]);
    // Main dragon helm skull
    H.push([new THREE.SphereGeometry(1.42, 20, 16), M4([0, 1.38, -0.04], [0, 0, 0], [0.96, 1.08, 1.08]), IR]);
    // Snout/brow visor overhanging glowing eyes
    H.push([new THREE.CylinderGeometry(0.88, 1.24, 0.78, 12), M4([0, 1.48, 0.92], [PI / 2 + 0.28, 0, 0], [1.08, 1, 0.56]), IR]);
    // V-shaped brow ridge
    H.push([new THREE.CapsuleGeometry(0.15, 0.98, 6, 8), M4([-0.52, 1.62, 1.32], [0.22, 0.18, 1.25], [1, 1, 0.7]), BZ]);
    H.push([new THREE.CapsuleGeometry(0.15, 0.98, 6, 8), M4([0.52, 1.62, 1.32], [0.22, -0.18, -1.25], [1, 1, 0.7]), BZ]);
    // Swept cheek plates
    H.push([new THREE.CapsuleGeometry(0.42, 1.05, 6, 10), M4([-1.06, 0.98, 0.62], [0.35, -0.25, -0.28], [0.58, 1, 1.2]), IR]);
    H.push([new THREE.CapsuleGeometry(0.42, 1.05, 6, 10), M4([1.06, 0.98, 0.62], [0.35, 0.25, 0.28], [0.58, 1, 1.2]), IR]);
    // Curved twin dragon horns sweeping up & back
    for (const s of [-1, 1]) {
      H.push([
        taperedTube(
          [
            [s * 0.92, 1.98, 0.08],
            [s * 1.42, 2.68, -0.35],
            [s * 1.78, 3.45, -1.10],
            [s * 1.65, 4.18, -1.85],
            [s * 1.42, 4.65, -2.18],
          ],
          [0.34, 0.26, 0.17, 0.095, 0.025],
          20,
          12
        ),
        M4(),
        HN,
      ]);
      // Bronze horn collar ring
      H.push([new THREE.TorusGeometry(0.32, 0.08, 6, 14), M4([s * 1.02, 2.15, -0.02], [0.65, 0, -s * 0.55]), BZ]);
    }
    // Dorsal ridge crest running down the crown to back of helm
    const crestPts = [
      [0, 2.68, 0.42, 0.48, -0.38],
      [0, 2.86, -0.18, 0.64, -0.58],
      [0, 2.68, -0.82, 0.72, -0.82],
      [0, 2.24, -1.35, 0.66, -1.08],
      [0, 1.62, -1.66, 0.52, -1.32],
    ];
    for (const [x, y, z, h, rx] of crestPts) {
      H.push([new THREE.ConeGeometry(0.18, h, 5), M4([x, y, z], [rx, 0, 0], [0.65, 1, 1.3]), BZ]);
    }
    M(merge(H), armor, null, K.head);

    // Dark recess inside visor
    M(new THREE.SphereGeometry(1.16, 14, 12), mat(9, { cA: [0.015, 0.012, 0.015], kA: 0.9 }), [0, 1.28, 0.34], K.head, { s: [0.98, 0.56, 0.88] });

    // Glowing amber/orange slit eyes
    K.eyeMat = mat(10, { cA: [3.0, 1.4, 0.25], kA: 1.0 });
    K.eyes = [-1, 1].map((s) =>
      M(
        new THREE.CapsuleGeometry(0.085, 0.42, 6, 10),
        K.eyeMat,
        [s * 0.52, 1.36, 1.34],
        K.head,
        { r: [0, s * 0.26, PI / 2 + s * 0.26], s: [1.0, 1.0, 0.45], noCast: 1 }
      )
    );

    // Articulated lower jaw visor (opens on roar)
    K.jaw = grp([0, 0.86, 0.32], K.head);
    const J = [
      [new THREE.CylinderGeometry(0.68, 0.52, 0.58, 12), M4([0, -0.18, 0.62], [PI / 2 + 0.16, 0, 0], [1.14, 1, 0.66]), IR],
      [new THREE.ConeGeometry(0.26, 0.52, 6), M4([0, -0.26, 1.08], [PI / 2 + 0.28, 0, 0], [0.95, 1, 0.42]), BZ],
    ];
    M(merge(J), armor, null, K.jaw);

    // Subtle ember glow inside throat visible when jaw drops on roar
    K.roarGlow = M(
      new THREE.SphereGeometry(0.46, 12, 10),
      mat(10, { cA: [2.8, 0.85, 0.14], kA: 0.0 }),
      [0, 0.82, 0.88],
      K.head,
      { s: [1.2, 0.42, 0.7], noCast: 1 }
    );
    K.roarGlow.visible = false;
  }

  // --- Layered dark crimson / obsidian torn cape-wings (Drape)
  const wingMat = cloth({
    paint: `
      vec3 obs = vec3(.045, .040, .056);
      vec3 crm = vec3(.34, .042, .050);
      float edge = min(q.x, 1. - q.x);
      float hem = 1. - q.y;
      vec3 base = in_ ? crm * (.78 + .42 * vn(vec3(q.x * 48., q.y * 36., 1.))) : obs * (.72 + .5 * n);
      // subtle dark crimson trim running near torn edge & lower hem
      float band = smoothstep(.16, .04, hem) + smoothstep(.10, .02, edge) * .65;
      if (!in_) base = mix(base, crm * .65, band * .72);
      s.a = base * (.88 + .24 * vn(o * 42.));
    `
  });
  for (const s of [-1, 1]) {
    const nPts = 9;
    const top = Array.from({ length: nPts }, (_, i) => {
      const u = i / (nPts - 1);
      return [s * (0.45 + u * 2.15), 4.18 - u * 0.42, -1.62 + u * 0.25];
    });
    const out = top.map((_, i) => {
      const u = i / (nPts - 1);
      return [s * (0.35 + u * 0.95), 0.10 * (1 - u), -0.92];
    });
    const drape = new Drape({
      anchor: K.torso,
      top,
      out,
      len: 8.8,
      flare: 0.24,
      nv: 10,
      g: 52,
      drag: 1.05,
      sg: s > 0 ? 1 : -1,
      th: 0.10,
      // Jagged torn wing silhouette
      lenU: (u) => {
        const arc = 0.72 + 0.34 * sin(u * PI * 0.85);
        const tear = 0.14 * abs(sin(u * PI * 3.5 + 0.4));
        return arc - tear;
      },
      caps: () => [
        ...K.leg.flatMap((l) => [
          [l.hip, [0, 0.2, 0], l.knee, [0, 0, 0], 1.45],
          [l.knee, [0, 0, 0], l.ank, [0, 0, 0], 1.38],
        ]),
        [K.torso, [-1.1, 0.4, 0], K.torso, [-1.0, 3.6, 0], 1.85],
        [K.torso, [1.1, 0.4, 0], K.torso, [1.0, 3.6, 0], 1.85],
      ],
      m: wingMat,
    });
    K.soft.push(drape);
    if (s < 0) K.wingL = drape;
    else K.wingR = drape;
  }

  // World-space anchor at the front toe of his RIGHT boot (K.leg[0] is right leg, side.scale.x = -1)
  K.bootWorldPos = () => {
    K.root.updateMatrixWorld(true);
    return V3(0, -0.78, 2.38).applyMatrix4(K.leg[0].ank.matrixWorld);
  };

  // Expressions: angry, shock, roar
  K.expr = (o = {}) => {
    const angry = cl(o.angry ?? 0);
    const shock = cl(o.shock ?? 0);
    const roar = cl(o.roar ?? 0);
    const glow = 1.0 + angry * 0.45 + shock * 0.55 + roar * 1.15;
    K.eyeMat.U.kA.value = glow;
    K.eyes.forEach((eye, i) => {
      const s = i ? 1 : -1;
      const sx = 1.0 + shock * 0.35 + roar * 0.18 - angry * 0.28;
      const sy = 1.0 + shock * 0.22 + roar * 0.15;
      eye.scale.set(sx, sy, 0.45);
      eye.rotation.z = PI / 2 + s * (0.26 + angry * 0.22 - shock * 0.14);
    });
    K.jaw.rotation.x = roar * 0.62 + shock * 0.22;
    K.roarGlow.visible = roar > 0.08;
    K.roarGlow.material.U.kA.value = roar * 1.4;
    return K;
  };

  K.pose();
  K.expr({ angry: 0.25 });
  return K;
}

// ---------- 3. TWO DISTINCT ROWDY RIVALS ('crimson' | 'teal')
export function rival(variant = "crimson") {
  const isCrimson = variant !== "teal";
  const skin = isCrimson ? [0.60, 0.37, 0.24] : [0.64, 0.42, 0.30];
  const primary = isCrimson ? [0.68, 0.075, 0.095] : [0.065, 0.56, 0.58];
  const secondary = isCrimson ? [0.11, 0.095, 0.115] : [0.07, 0.10, 0.16];
  const accent = isCrimson ? [0.90, 0.64, 0.16] : [0.12, 0.80, 0.78];
  const pants = isCrimson ? [0.095, 0.090, 0.110] : [0.085, 0.105, 0.140];
  const hairCol = isCrimson ? [0.095, 0.055, 0.038] : [0.055, 0.048, 0.058];

  const R = body({}, {
    skin,
    sx: 2.52,
    up: "nUpper",
    fo: "nFore",
    hs: 1.12,
    pants,
    boot: "nBoot",
  });
  R.name = isCrimson ? "rival_crimson" : "rival_teal";
  R.variant = isCrimson ? "crimson" : "teal";

  // Clean material overrides for arms & boots so no Nox colors leak through
  const matPrimary = mat(9, { cA: primary, kA: 0.84, kB: 0.22, kC: 5 });
  const matSecondary = mat(9, { cA: secondary, kA: 0.88, kB: 0.20, kC: 5 });
  const matAccent = mat(9, { cA: accent, kA: 0.62, kB: 0.15, kC: 4 });
  const matToy = mat(23, { vc: 1, kC: 6 });

  R.arm.forEach((a) => {
    a.sh.children.forEach((ch) => { if (ch.isMesh) ch.material = matPrimary; });
    a.el.children.forEach((ch) => { if (ch.isMesh) ch.material = isCrimson ? matSecondary : matPrimary; });
  });
  R.leg.forEach((l) => {
    l.ank.children.forEach((ch) => { if (ch.isMesh) ch.material = matSecondary; });
    // Colored sneaker trim ring on ankle
    M(new THREE.TorusGeometry(0.92, 0.10, 6, 16), matAccent, [0, -0.35, 0.18], l.ank, { r: [PI / 2, 0, 0], s: [0.95, 1.15, 1] });
  });

  // Layered jacket / hoodie torso
  {
    const P = [primary[0], primary[1], primary[2], 1];
    const S2 = [secondary[0], secondary[1], secondary[2], 1];
    const A2 = [accent[0], accent[1], accent[2], isCrimson ? 2 : 4];
    const L = [
      // Rounded torso core
      [new THREE.CylinderGeometry(2.08, 1.72, 4.35, 20), M4([0, 2.38, 0], [0, 0, 0], [1.06, 1, 0.72]), P],
      // Rounded shoulders cap
      [new THREE.SphereGeometry(2.14, 18, 14), M4([0, 4.18, 0], [0, 0, 0], [1.06, 0.56, 0.72]), P],
      // Collar / neck band
      [new THREE.TorusGeometry(1.18, 0.24, 8, 22), M4([0, 4.92, 0.04], [PI / 2 + 0.1, 0, 0], [1.08, 0.90, 1]), S2],
      // Bottom ribbed waist hem
      [new THREE.TorusGeometry(1.66, 0.22, 8, 22), M4([0, 0.22, 0.0], [PI / 2, 0, 0], [1.08, 0.76, 1]), S2],
    ];
    if (isCrimson) {
      // Bold varsity jacket zipper stripe & lapel trims
      L.push([new THREE.CapsuleGeometry(0.14, 4.1, 6, 8), M4([0, 2.42, 1.48], [0, 0, 0], [1, 1, 0.4]), A2]);
      L.push([new THREE.SphereGeometry(0.32, 10, 8), M4([-0.92, 3.68, 1.48], [0, 0, 0], [1.0, 1.0, 0.35]), A2]);
    } else {
      // Teal hoodie kangaroo pocket & hood draped behind neck
      L.push([new THREE.CapsuleGeometry(0.68, 1.45, 6, 10), M4([0, 1.08, 1.26], [0, 0, PI / 2], [0.85, 1.0, 0.38]), S2]);
      L.push([new THREE.SphereGeometry(1.52, 14, 12), M4([0, 4.68, -0.78], [-0.28, 0, 0], [1.08, 0.65, 0.85]), P]);
    }
    M(merge(L), matToy, null, R.torso);
  }

  // Clean expressive face (kB: 0 -> NO cheek plaster)
  R.face = mat(2, { vc: 1, cA: skin, kA: 1, kB: 0, uF: [0, 0.86, 0, 0], uE: [0, 0.2, 1, -1] });
  M("head", R.face, null, R.head);

  // Distinct hair & headgear
  if (isCrimson) {
    // Spiky dark hair + bold gold headband with trailing ribbon
    const H = [
      [new THREE.SphereGeometry(1.48, 18, 14), M4([0, 1.62, -0.10], [0, 0, 0], [1.02, 0.88, 1.05]), [hairCol[0], hairCol[1], hairCol[2], 1]],
    ];
    const spikes = [
      [[0, 2.55, 0.35], [0.65, 0, 0]],
      [[-0.65, 2.42, 0.15], [0.35, 0, 0.45]],
      [[0.65, 2.42, 0.15], [0.35, 0, -0.45]],
      [[0, 2.42, -0.58], [-0.55, 0, 0]],
      [[-0.85, 2.15, -0.45], [-0.35, 0, 0.65]],
      [[0.85, 2.15, -0.45], [-0.35, 0, -0.65]],
    ];
    for (const [p, r] of spikes) {
      H.push([new THREE.ConeGeometry(0.42, 1.15, 7), M4(p, r, [1, 1, 0.9]), [hairCol[0], hairCol[1], hairCol[2], 1]]);
    }
    M(merge(H), mat(9, { cA: hairCol, kA: 0.52, kC: 4 }), null, R.head);
    // Gold headband
    M(new THREE.TorusGeometry(1.42, 0.17, 10, 26), matAccent, [0, 1.88, 0.02], R.head, { r: [PI / 2 - 0.10, 0, 0], s: [1.02, 1.06, 1.0] });
    // Swinging headband tails at back
    for (const s of [-1, 1]) {
      const tg = grp([s * 0.25, 1.82, -1.42], R.head);
      M(new THREE.CapsuleGeometry(0.11, s < 0 ? 1.35 : 0.95, 6, 8), matAccent, [0, s < 0 ? -0.68 : -0.48, 0], tg, { s: [1.2, 1, 0.35] });
      R.soft.push(new Swing(tg, {
        rest: [s * 0.22, -0.85, -0.45],
        f: 2.2,
        z: 0.18,
        grav: 0.45,
        L: 1.4,
        wind: 0.7,
        lim: (d) => { if (d.z > -0.15) d.z = -0.15; },
      }));
    }
  } else {
    // Dark cap with curved brim + hair peeking underneath
    M(new THREE.SphereGeometry(1.44, 18, 14), mat(9, { cA: hairCol, kA: 0.55, kC: 4 }), [0, 1.48, -0.14], R.head, { s: [1.0, 0.78, 1.02] });
    const C = [
      // Rounded cap crown
      [new THREE.SphereGeometry(1.52, 20, 14), M4([0, 1.88, -0.04], [-0.08, 0, 0], [1.02, 0.72, 1.06]), [secondary[0], secondary[1], secondary[2], 1]],
      // Cap button
      [new THREE.SphereGeometry(0.16, 10, 8), M4([0, 2.94, -0.06]), [accent[0], accent[1], accent[2], 4]],
      // Curved forward brim
      [new THREE.CylinderGeometry(1.36, 1.44, 0.16, 20), M4([0, 1.82, 1.06], [0.16, 0, 0], [1.02, 1.0, 0.72]), [secondary[0], secondary[1], secondary[2], 1]],
      // Teal brim trim
      [new THREE.TorusGeometry(1.36, 0.06, 6, 22), M4([0, 1.86, 0.04], [PI / 2 - 0.08, 0, 0], [1.02, 1.06, 1]), [accent[0], accent[1], accent[2], 4]],
    ];
    M(merge(C), matToy, null, R.head);
  }

  // Ensure R.expr handles partial args cleanly
  R.expr = (o = {}) => {
    R.face.U.uF.value.set(o.look ?? 0, o.eye ?? 0.85, o.brow ?? 0, o.slant ?? 0);
    R.face.U.uE.value.set(o.mouth ?? 0, o.smile ?? 0.15, o.wide ?? 1, o.eyeR ?? -1);
    return R;
  };

  // Rowdy forward lunge pose
  R.lunge = (ts = 0, amt = 1) => {
    const a = cl(amt);
    const sway = 0.03 * sin(ts * 6.0);
    R.stand(ts, 0.6, {
      y: -0.62 * a,
      lean: 0.34 * a,
      tw: (isCrimson ? -0.22 : 0.22) * a,
      feet: [
        [-1.18, 1.22, -1.65 * a],
        [1.18, 1.22, 1.55 * a],
      ],
      ft: [{ x: 0.38 * a }, { x: -0.18 * a }],
    });
    R.headPose(-0.20 * a + sway, (isCrimson ? 0.18 : -0.18) * a, 0.05 * a);
    // Lead arm punches/reaches forward, rear arm cocked back
    const lead = isCrimson ? 0 : 1;
    const rear = 1 - lead;
    R.arm[lead].ik([1.95, 2.55 + sway, 3.05 * a + 0.8 * (1 - a)], {
      pole: [0.9, -0.1, -0.7],
      f: [0, 0.15, 1],
      p: [-1, 0, 0],
    });
    R.arm[lead].setHand("fist");
    R.arm[lead].hand.visible = true;
    R.arm[rear].ik([3.15, 2.15, -1.45 * a], {
      pole: [0.9, 0.2, -0.6],
      f: [0, -0.4, 0.9],
      p: [-1, 0, 0],
    });
    R.arm[rear].setHand("fist");
    R.arm[rear].hand.visible = true;
    R.expr({ eye: 0.92, brow: -0.14, slant: 0.24, smile: -0.35, mouth: 0.52 * a });
    return R;
  };

  // Clean mid-air tumble when blasted backward (u: 0..1+)
  R.tumble = (u = 0) => {
    const t = max(0, u);
    const spin = t * PI * 2.4;
    R.hips.position.set(0, 5.45, 0);
    R.hips.rotation.set(
      -spin * (isCrimson ? 1.0 : 0.92),
      t * (isCrimson ? 0.9 : -1.1),
      t * (isCrimson ? 0.55 : -0.65)
    );
    R.torso.rotation.set(-0.22 * sin(spin * 0.5), 0.18 * cos(spin), 0);
    R.headPose(-0.32, 0.18 * sin(spin), 0.15 * cos(spin));
    // Flailing tucked-and-extended limbs
    R.leg.forEach((l, i) => {
      const ph = spin + i * PI;
      l.hip.rotation.set(-0.65 + 0.55 * sin(ph), 0, (i ? 1 : -1) * 0.22);
      l.knee.rotation.set(0.95 + 0.45 * cos(ph), 0, 0);
      l.ank.rotation.set(0.35, 0, 0);
    });
    R.arm.forEach((a, i) => {
      const ph = spin * 1.15 + i * PI * 0.85;
      a.ik([3.2 + 0.9 * sin(ph), 3.6 + 1.1 * cos(ph), 1.4 * sin(ph)], {
        pole: [0.8, 0.4, -0.6],
        f: [0.4, 0.8, 0.2],
        p: [-1, 0, 0],
      });
      a.setHand("open");
      a.hand.visible = true;
    });
    R.expr({ eye: 1.55, brow: 0.26, slant: -0.14, smile: -0.1, mouth: 0.92, wide: 1.35 });
    return R;
  };

  // Default poised stance
  R.stand(0, 0.5);
  R.arm.forEach((a) => {
    a.ik([3.0, 1.35, 0.65], { pole: [1, 0.1, -0.7], f: [0, -1, 0.2], p: [-1, 0, 0] });
    a.setHand("fist");
  });
  R.expr({ eye: 0.85, brow: -0.08, slant: 0.16, smile: 0.1, mouth: 0 });
  return R;
}
