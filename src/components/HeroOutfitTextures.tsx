import * as THREE from 'three';

export type HeroEmblemType = 'eye' | 'star' | 'crest';

export type HeroUniformId =
  | 'academy_navy'
  | 'academy_crimson'
  | 'shadow_trench'
  | 'knight_white';

export interface AcademyBlazerOptions {
  blazerColor?: string;
  tieColor?: string;
  accentColor?: string;
  emblemType?: HeroEmblemType;
  pantsColor?: string;
  shirtColor?: string;
}

export interface ShadowTrenchOptions {
  coatColor?: string;
  accentColor?: string;
  innerColor?: string;
  beltColor?: string;
  pantsColor?: string;
}

export interface KnightTunicOptions {
  tunicColor?: string;
  trimColor?: string;
  accentColor?: string;
  beltColor?: string;
  pantsColor?: string;
  emblemType?: HeroEmblemType;
}

export interface HeroUniformTextureSet {
  torsoFront: THREE.CanvasTexture;
  torsoBack: THREE.CanvasTexture;
  torsoSides: THREE.CanvasTexture;
  arm: THREE.CanvasTexture;
  leg: THREE.CanvasTexture;
  blazerColor: string;
  pantsColor: string;
  shoeColor: string;
  cuffColor: string;
}

const TEX_SIZE = 1024;
const textureSetCache = new Map<string, HeroUniformTextureSet>();

function makeCanvas(size = TEX_SIZE): [HTMLCanvasElement, CanvasRenderingContext2D] | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  return [canvas, ctx];
}

function finalizeTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function shadeHex(hex: string, factor: number): string {
  const c = new THREE.Color(hex);
  const hsl = {h: 0, s: 0, l: 0};
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l * factor)));
  return `#${c.getHexString()}`;
}

function fillFabricWeave(
  ctx: CanvasRenderingContext2D,
  baseColor: string,
  w = TEX_SIZE,
  h = TEX_SIZE,
  contrast = 0.04,
): void {
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, w, h);

  // Subtle vertical tailoring gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, 'rgba(255,255,255,0.06)');
  grad.addColorStop(0.5, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.14)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Fine woven twill lines (crisp & subtle at 1024px)
  ctx.save();
  ctx.strokeStyle = `rgba(255,255,255,${contrast})`;
  ctx.lineWidth = 2;
  for (let i = -h; i < w + h; i += 14) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + h * 0.25, h);
    ctx.stroke();
  }
  ctx.strokeStyle = `rgba(0,0,0,${contrast * 1.4})`;
  for (let i = 7 - h; i < w + h; i += 14) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + h * 0.25, h);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGoldButton(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  accentColor: string,
): void {
  ctx.save();
  // Drop shadow
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.arc(cx + 3, cy + 5, r + 2, 0, Math.PI * 2);
  ctx.fill();

  // Metallic rim
  const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
  grad.addColorStop(0, '#fef9c3');
  grad.addColorStop(0.45, accentColor);
  grad.addColorStop(1, shadeHex(accentColor, 0.55));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Inner embossed ring
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = Math.max(2, r * 0.12);
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.65, 0, Math.PI * 2);
  ctx.stroke();

  // Specular glint
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.arc(cx - r * 0.28, cy - r * 0.28, r * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEmblemBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  emblemType: HeroEmblemType,
  accentColor: string,
  bgColor: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);

  // Shield backing
  const w = size;
  const h = size * 1.12;
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, -h * 0.45);
  ctx.lineTo(w * 0.5, -h * 0.45);
  ctx.lineTo(w * 0.45, h * 0.12);
  ctx.quadraticCurveTo(w * 0.3, h * 0.42, 0, h * 0.54);
  ctx.quadraticCurveTo(-w * 0.3, h * 0.42, -w * 0.45, h * 0.12);
  ctx.closePath();

  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.lineWidth = Math.max(5, size * 0.08);
  ctx.strokeStyle = accentColor;
  ctx.stroke();

  // Inner thin border
  ctx.scale(0.8, 0.8);
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, -h * 0.45);
  ctx.lineTo(w * 0.5, -h * 0.45);
  ctx.lineTo(w * 0.45, h * 0.12);
  ctx.quadraticCurveTo(w * 0.3, h * 0.42, 0, h * 0.54);
  ctx.quadraticCurveTo(-w * 0.3, h * 0.42, -w * 0.45, h * 0.12);
  ctx.closePath();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.stroke();

  ctx.fillStyle = accentColor;
  ctx.strokeStyle = accentColor;

  if (emblemType === 'eye') {
    // Stylized academy eye emblem
    ctx.beginPath();
    ctx.moveTo(-w * 0.36, 0);
    ctx.quadraticCurveTo(0, -h * 0.28, w * 0.36, 0);
    ctx.quadraticCurveTo(0, h * 0.28, -w * 0.36, 0);
    ctx.closePath();
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, size * 0.16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.07, 0, Math.PI * 2);
    ctx.fill();
  } else if (emblemType === 'star') {
    // 4-point radiant star
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? size * 0.38 : size * 0.13;
      const a = (i * Math.PI) / 4 - Math.PI / 2;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else {
    // Royal crest cross + diamond
    ctx.fillRect(-size * 0.07, -size * 0.34, size * 0.14, size * 0.68);
    ctx.fillRect(-size * 0.28, -size * 0.1, size * 0.56, size * 0.14);
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.16);
    ctx.lineTo(size * 0.14, -size * 0.03);
    ctx.lineTo(0, size * 0.1);
    ctx.lineTo(-size * 0.14, -size * 0.03);
    ctx.closePath();
    ctx.fillStyle = '#fef9c3';
    ctx.fill();
  }

  ctx.restore();
}

function makeSolidFallbackTexture(color: string): THREE.CanvasTexture {
  const pair = makeCanvas(64);
  if (!pair) {
    return new THREE.CanvasTexture(
      Object.assign({width: 1, height: 1}) as unknown as HTMLCanvasElement,
    );
  }
  const [canvas, ctx] = pair;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 64, 64);
  return finalizeTexture(canvas);
}

/**
 * Generates crisp 1024x1024 procedural canvas textures for a tailored Roblox R6 Academy Blazer uniform.
 * Includes white shirt V, diagonal striped tie, gold buttons, embroidered chest badge, white cuffs, and tailored slacks.
 */
export function createAcademyBlazerTexture({
  blazerColor = '#172554',
  tieColor = '#b91c1c',
  accentColor = '#facc15',
  emblemType = 'eye',
  pantsColor = '#334155',
  shirtColor = '#f8fafc',
}: AcademyBlazerOptions = {}): HeroUniformTextureSet {
  const cacheKey = `academy|${blazerColor}|${tieColor}|${accentColor}|${emblemType}|${pantsColor}|${shirtColor}`;
  const cached = textureSetCache.get(cacheKey);
  if (cached) return cached;

  const darkBlazer = shadeHex(blazerColor, 0.72);
  const seamBlazer = shadeHex(blazerColor, 0.55);
  const lightBlazer = shadeHex(blazerColor, 1.24);
  const shoeColor = '#0f172a';

  // --- TORSO FRONT ---
  const frontPair = makeCanvas();
  if (!frontPair) {
    const fb = makeSolidFallbackTexture(blazerColor);
    return {
      torsoFront: fb,
      torsoBack: fb,
      torsoSides: fb,
      arm: fb,
      leg: fb,
      blazerColor,
      pantsColor,
      shoeColor,
      cuffColor: shirtColor,
    };
  }
  const [frontCanvas, fctx] = frontPair;
  fillFabricWeave(fctx, blazerColor);

  // Subtle side contour shading for crisp 3D depth on flat R6 torso
  const sideGrad = fctx.createLinearGradient(0, 0, TEX_SIZE, 0);
  sideGrad.addColorStop(0, 'rgba(0,0,0,0.22)');
  sideGrad.addColorStop(0.14, 'rgba(0,0,0,0)');
  sideGrad.addColorStop(0.86, 'rgba(0,0,0,0)');
  sideGrad.addColorStop(1, 'rgba(0,0,0,0.22)');
  fctx.fillStyle = sideGrad;
  fctx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);

  // White shirt V opening
  fctx.save();
  fctx.beginPath();
  fctx.moveTo(310, 0);
  fctx.lineTo(714, 0);
  fctx.lineTo(548, 560);
  fctx.lineTo(476, 560);
  fctx.closePath();
  fctx.fillStyle = shirtColor;
  fctx.fill();

  // Shirt center placket shadow
  fctx.strokeStyle = 'rgba(15,23,42,0.16)';
  fctx.lineWidth = 4;
  fctx.beginPath();
  fctx.moveTo(512, 0);
  fctx.lineTo(512, 560);
  fctx.stroke();

  // Crisp shirt collar points
  fctx.fillStyle = '#e2e8f0';
  fctx.beginPath();
  fctx.moveTo(335, 0);
  fctx.lineTo(512, 82);
  fctx.lineTo(405, 175);
  fctx.closePath();
  fctx.fill();
  fctx.beginPath();
  fctx.moveTo(689, 0);
  fctx.lineTo(512, 82);
  fctx.lineTo(619, 175);
  fctx.closePath();
  fctx.fill();

  fctx.fillStyle = shirtColor;
  fctx.beginPath();
  fctx.moveTo(345, 0);
  fctx.lineTo(512, 68);
  fctx.lineTo(415, 152);
  fctx.closePath();
  fctx.fill();
  fctx.beginPath();
  fctx.moveTo(679, 0);
  fctx.lineTo(512, 68);
  fctx.lineTo(609, 152);
  fctx.closePath();
  fctx.fill();
  fctx.restore();

  // Diagonal striped necktie clipped inside shirt V
  fctx.save();
  fctx.beginPath();
  fctx.moveTo(476, 130);
  fctx.lineTo(548, 130);
  fctx.lineTo(570, 470);
  fctx.lineTo(512, 558);
  fctx.lineTo(454, 470);
  fctx.closePath();
  fctx.fillStyle = tieColor;
  fctx.fill();
  fctx.clip();

  // Crisp diagonal stripes
  fctx.strokeStyle = accentColor;
  fctx.lineWidth = 14;
  for (let y = 100; y < 640; y += 64) {
    fctx.beginPath();
    fctx.moveTo(410, y + 60);
    fctx.lineTo(620, y - 35);
    fctx.stroke();
  }
  fctx.strokeStyle = 'rgba(255,255,255,0.4)';
  fctx.lineWidth = 5;
  for (let y = 122; y < 640; y += 64) {
    fctx.beginPath();
    fctx.moveTo(410, y + 60);
    fctx.lineTo(620, y - 35);
    fctx.stroke();
  }
  fctx.restore();

  // Tie knot
  fctx.save();
  fctx.fillStyle = 'rgba(0,0,0,0.28)';
  fctx.beginPath();
  fctx.moveTo(466, 78);
  fctx.lineTo(558, 78);
  fctx.lineTo(540, 148);
  fctx.lineTo(484, 148);
  fctx.closePath();
  fctx.fill();

  const knotGrad = fctx.createLinearGradient(470, 74, 554, 140);
  knotGrad.addColorStop(0, shadeHex(tieColor, 1.18));
  knotGrad.addColorStop(1, shadeHex(tieColor, 0.72));
  fctx.fillStyle = knotGrad;
  fctx.beginPath();
  fctx.moveTo(466, 70);
  fctx.lineTo(558, 70);
  fctx.lineTo(536, 138);
  fctx.lineTo(488, 138);
  fctx.closePath();
  fctx.fill();
  fctx.restore();

  // Left & Right tailored blazer lapels
  const drawLapel = (dir: -1 | 1) => {
    fctx.save();
    fctx.translate(512, 0);
    fctx.scale(dir, 1);

    // Drop shadow under lapel edge
    fctx.fillStyle = 'rgba(0,0,0,0.34)';
    fctx.beginPath();
    fctx.moveTo(204, 0);
    fctx.lineTo(318, 225);
    fctx.lineTo(256, 260);
    fctx.lineTo(295, 315);
    fctx.lineTo(56, 560);
    fctx.lineTo(26, 560);
    fctx.closePath();
    fctx.fill();

    // Lapel body
    fctx.fillStyle = lightBlazer;
    fctx.beginPath();
    fctx.moveTo(192, 0);
    fctx.lineTo(308, 212);
    fctx.lineTo(246, 248);
    fctx.lineTo(286, 304);
    fctx.lineTo(40, 558);
    fctx.lineTo(148, 280);
    fctx.closePath();
    fctx.fill();

    // Accent piping along inner lapel
    fctx.strokeStyle = accentColor;
    fctx.lineWidth = 7;
    fctx.beginPath();
    fctx.moveTo(192, 0);
    fctx.lineTo(306, 210);
    fctx.lineTo(246, 248);
    fctx.lineTo(284, 304);
    fctx.lineTo(42, 555);
    fctx.stroke();

    // Subtle lapel crease line
    fctx.strokeStyle = seamBlazer;
    fctx.lineWidth = 5;
    fctx.beginPath();
    fctx.moveTo(192, 0);
    fctx.lineTo(40, 558);
    fctx.stroke();

    fctx.restore();
  };
  drawLapel(-1);
  drawLapel(1);

  // Center blazer overlap seam below V
  fctx.strokeStyle = seamBlazer;
  fctx.lineWidth = 6;
  fctx.beginPath();
  fctx.moveTo(512, 555);
  fctx.lineTo(512, 1024);
  fctx.stroke();

  // Subtle gold trim edge down bottom center hem
  fctx.strokeStyle = 'rgba(250,204,21,0.35)';
  fctx.lineWidth = 4;
  fctx.beginPath();
  fctx.moveTo(520, 560);
  fctx.lineTo(520, 995);
  fctx.stroke();

  // Gold front buttons (double-breasted tailored look)
  drawGoldButton(fctx, 444, 620, 24, accentColor);
  drawGoldButton(fctx, 580, 620, 24, accentColor);
  drawGoldButton(fctx, 444, 755, 24, accentColor);
  drawGoldButton(fctx, 580, 755, 24, accentColor);

  // Tailored waist pockets with flaps
  const drawPocket = (x: number, y: number, w: number, h: number) => {
    fctx.fillStyle = 'rgba(0,0,0,0.35)';
    fctx.fillRect(x, y + 6, w, h);
    fctx.fillStyle = darkBlazer;
    fctx.fillRect(x, y, w, h);
    fctx.strokeStyle = seamBlazer;
    fctx.lineWidth = 4;
    fctx.strokeRect(x, y, w, h);
    fctx.strokeStyle = accentColor;
    fctx.lineWidth = 3;
    fctx.beginPath();
    fctx.moveTo(x, y + 4);
    fctx.lineTo(x + w, y + 4);
    fctx.stroke();
  };
  drawPocket(110, 770, 230, 58);
  drawPocket(684, 770, 230, 58);

  // Breast pocket welt + embroidered academy emblem badge (wearer's left / viewer's right)
  fctx.fillStyle = darkBlazer;
  fctx.fillRect(686, 405, 198, 22);
  fctx.fillStyle = shirtColor;
  fctx.fillRect(722, 376, 126, 29);
  drawEmblemBadge(fctx, 785, 286, 128, emblemType, accentColor, darkBlazer);

  // Bottom tailored hem stitching + belt shadow peeking at bottom edge
  fctx.fillStyle = '#0f172a';
  fctx.fillRect(0, 968, TEX_SIZE, 56);
  fctx.strokeStyle = 'rgba(255,255,255,0.18)';
  fctx.lineWidth = 3;
  fctx.beginPath();
  fctx.moveTo(0, 964);
  fctx.lineTo(TEX_SIZE, 964);
  fctx.stroke();

  const torsoFront = finalizeTexture(frontCanvas);

  // --- TORSO BACK ---
  const backPair = makeCanvas()!;
  const [backCanvas, bctx] = backPair;
  fillFabricWeave(bctx, blazerColor);

  // Back collar band
  bctx.fillStyle = darkBlazer;
  bctx.fillRect(0, 0, TEX_SIZE, 58);
  bctx.fillStyle = shirtColor;
  bctx.fillRect(280, 0, 464, 24);

  // Shoulder yoke seam
  bctx.strokeStyle = seamBlazer;
  bctx.lineWidth = 6;
  bctx.beginPath();
  bctx.moveTo(0, 145);
  bctx.quadraticCurveTo(512, 185, TEX_SIZE, 145);
  bctx.stroke();

  // Center back seam & tailored vent
  bctx.beginPath();
  bctx.moveTo(512, 145);
  bctx.lineTo(512, 968);
  bctx.stroke();

  bctx.fillStyle = 'rgba(0,0,0,0.32)';
  bctx.fillRect(504, 720, 16, 248);

  // Subtle side princess seams
  bctx.strokeStyle = 'rgba(0,0,0,0.2)';
  bctx.lineWidth = 4;
  bctx.beginPath();
  bctx.moveTo(220, 160);
  bctx.quadraticCurveTo(265, 560, 200, 960);
  bctx.stroke();
  bctx.beginPath();
  bctx.moveTo(804, 160);
  bctx.quadraticCurveTo(759, 560, 824, 960);
  bctx.stroke();

  // Accent emblem stripe on upper back? Keep subtle & classy gold bar below collar
  bctx.fillStyle = accentColor;
  bctx.fillRect(462, 92, 100, 10);

  // Bottom hem
  bctx.fillStyle = '#0f172a';
  bctx.fillRect(0, 968, TEX_SIZE, 56);
  const torsoBack = finalizeTexture(backCanvas);

  // --- TORSO SIDES ---
  const sidePair = makeCanvas()!;
  const [sideCanvas, sctx] = sidePair;
  fillFabricWeave(sctx, blazerColor);
  const sg = sctx.createLinearGradient(0, 0, TEX_SIZE, 0);
  sg.addColorStop(0, 'rgba(0,0,0,0.22)');
  sg.addColorStop(0.5, 'rgba(255,255,255,0.03)');
  sg.addColorStop(1, 'rgba(0,0,0,0.22)');
  sctx.fillStyle = sg;
  sctx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  sctx.strokeStyle = seamBlazer;
  sctx.lineWidth = 8;
  sctx.beginPath();
  sctx.moveTo(512, 0);
  sctx.lineTo(512, 968);
  sctx.stroke();
  sctx.fillStyle = '#0f172a';
  sctx.fillRect(0, 968, TEX_SIZE, 56);
  const torsoSides = finalizeTexture(sideCanvas);

  // --- ARM ---
  const armPair = makeCanvas()!;
  const [armCanvas, actx] = armPair;
  fillFabricWeave(actx, blazerColor);

  // Subtle shoulder cap highlight & elbow crease
  const armGrad = actx.createLinearGradient(0, 0, 0, TEX_SIZE);
  armGrad.addColorStop(0, 'rgba(255,255,255,0.08)');
  armGrad.addColorStop(0.45, 'rgba(0,0,0,0.06)');
  armGrad.addColorStop(0.76, 'rgba(0,0,0,0.2)');
  armGrad.addColorStop(1, 'rgba(0,0,0,0.08)');
  actx.fillStyle = armGrad;
  actx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);

  // Thin gold braid stripe near cuff
  actx.fillStyle = accentColor;
  actx.fillRect(0, 725, TEX_SIZE, 16);
  actx.fillStyle = darkBlazer;
  actx.fillRect(0, 741, TEX_SIZE, 10);

  // Crisp white shirt wrist cuff peeking at bottom
  actx.fillStyle = shirtColor;
  actx.fillRect(0, 795, TEX_SIZE, 128);
  actx.strokeStyle = 'rgba(15,23,42,0.18)';
  actx.lineWidth = 5;
  actx.beginPath();
  actx.moveTo(0, 798);
  actx.lineTo(TEX_SIZE, 798);
  actx.stroke();

  // Cuff buttons
  drawGoldButton(actx, 260, 768, 18, accentColor);
  drawGoldButton(actx, 340, 768, 18, accentColor);

  // Soft cuff shadow band above hand end
  actx.fillStyle = '#d1d5db';
  actx.fillRect(0, 923, TEX_SIZE, 18);
  actx.fillStyle = '#e5e7eb';
  actx.fillRect(0, 941, TEX_SIZE, 83);

  const arm = finalizeTexture(armCanvas);

  // --- LEG ---
  const legPair = makeCanvas()!;
  const [legCanvas, lctx] = legPair;
  fillFabricWeave(lctx, pantsColor, TEX_SIZE, TEX_SIZE, 0.025);

  // Top belt band shadow
  lctx.fillStyle = '#0f172a';
  lctx.fillRect(0, 0, TEX_SIZE, 64);

  // Tailored center trouser crease
  lctx.strokeStyle = 'rgba(255,255,255,0.12)';
  lctx.lineWidth = 8;
  lctx.beginPath();
  lctx.moveTo(508, 70);
  lctx.lineTo(508, 825);
  lctx.stroke();
  lctx.strokeStyle = 'rgba(0,0,0,0.22)';
  lctx.lineWidth = 6;
  lctx.beginPath();
  lctx.moveTo(520, 70);
  lctx.lineTo(520, 825);
  lctx.stroke();

  // Side trouser seams
  lctx.strokeStyle = 'rgba(0,0,0,0.25)';
  lctx.lineWidth = 10;
  lctx.beginPath();
  lctx.moveTo(36, 0);
  lctx.lineTo(36, 825);
  lctx.stroke();
  lctx.beginPath();
  lctx.moveTo(988, 0);
  lctx.lineTo(988, 825);
  lctx.stroke();

  // Trouser cuff hem
  lctx.fillStyle = shadeHex(pantsColor, 0.7);
  lctx.fillRect(0, 815, TEX_SIZE, 28);

  // Sleek dark dress shoe
  lctx.fillStyle = shoeColor;
  lctx.fillRect(0, 843, TEX_SIZE, 181);
  // Subtle leather sheen band
  lctx.fillStyle = 'rgba(255,255,255,0.12)';
  lctx.fillRect(140, 882, 744, 24);
  // Sole edge
  lctx.fillStyle = '#020617';
  lctx.fillRect(0, 976, TEX_SIZE, 48);
  const leg = finalizeTexture(legCanvas);

  const result: HeroUniformTextureSet = {
    torsoFront,
    torsoBack,
    torsoSides,
    arm,
    leg,
    blazerColor,
    pantsColor,
    shoeColor,
    cuffColor: shirtColor,
  };
  textureSetCache.set(cacheKey, result);
  return result;
}

/**
 * Generates crisp 1024x1024 procedural textures for a sleek Shadow Trench coat uniform.
 */
export function createShadowTrenchTexture({
  coatColor = '#18181b',
  accentColor = '#38bdf8',
  innerColor = '#09090b',
  beltColor = '#0f172a',
  pantsColor = '#1e293b',
}: ShadowTrenchOptions = {}): HeroUniformTextureSet {
  const cacheKey = `shadow|${coatColor}|${accentColor}|${innerColor}|${beltColor}|${pantsColor}`;
  const cached = textureSetCache.get(cacheKey);
  if (cached) return cached;

  const lapelColor = shadeHex(coatColor, 1.32);
  const seamColor = '#09090b';
  const shoeColor = '#09090b';

  const frontPair = makeCanvas();
  if (!frontPair) {
    const fb = makeSolidFallbackTexture(coatColor);
    return {
      torsoFront: fb,
      torsoBack: fb,
      torsoSides: fb,
      arm: fb,
      leg: fb,
      blazerColor: coatColor,
      pantsColor,
      shoeColor,
      cuffColor: accentColor,
    };
  }
  const [frontCanvas, fctx] = frontPair;
  fillFabricWeave(fctx, coatColor, TEX_SIZE, TEX_SIZE, 0.03);

  // Dark inner turtleneck/vest V
  fctx.fillStyle = innerColor;
  fctx.beginPath();
  fctx.moveTo(310, 0);
  fctx.lineTo(714, 0);
  fctx.lineTo(548, 590);
  fctx.lineTo(476, 590);
  fctx.closePath();
  fctx.fill();

  // Sharp glowing/silver accent trim down the collar inner edge
  fctx.strokeStyle = accentColor;
  fctx.lineWidth = 8;
  fctx.beginPath();
  fctx.moveTo(320, 0);
  fctx.lineTo(512, 588);
  fctx.lineTo(704, 0);
  fctx.stroke();

  // Wide structured trench lapels
  for (const dir of [-1, 1] as const) {
    fctx.save();
    fctx.translate(512, 0);
    fctx.scale(dir, 1);
    fctx.fillStyle = lapelColor;
    fctx.beginPath();
    fctx.moveTo(192, 0);
    fctx.lineTo(360, 210);
    fctx.lineTo(282, 265);
    fctx.lineTo(330, 355);
    fctx.lineTo(42, 600);
    fctx.lineTo(155, 290);
    fctx.closePath();
    fctx.fill();
    fctx.strokeStyle = seamColor;
    fctx.lineWidth = 5;
    fctx.stroke();
    fctx.restore();
  }

  // Double-breasted dark silver buttons
  drawGoldButton(fctx, 415, 585, 22, '#94a3b8');
  drawGoldButton(fctx, 609, 585, 22, '#94a3b8');
  drawGoldButton(fctx, 415, 715, 22, '#94a3b8');
  drawGoldButton(fctx, 609, 715, 22, '#94a3b8');

  // Heavy utility belt & buckle
  fctx.fillStyle = beltColor;
  fctx.fillRect(0, 795, TEX_SIZE, 78);
  fctx.strokeStyle = 'rgba(255,255,255,0.18)';
  fctx.lineWidth = 4;
  fctx.strokeRect(4, 799, TEX_SIZE - 8, 70);
  // Buckle
  fctx.fillStyle = accentColor;
  fctx.fillRect(452, 788, 120, 92);
  fctx.fillStyle = beltColor;
  fctx.fillRect(472, 808, 80, 52);

  // Coat center overlap seam
  fctx.strokeStyle = seamColor;
  fctx.lineWidth = 7;
  fctx.beginPath();
  fctx.moveTo(512, 873);
  fctx.lineTo(512, 1024);
  fctx.stroke();
  const torsoFront = finalizeTexture(frontCanvas);

  const backPair = makeCanvas()!;
  const [backCanvas, bctx] = backPair;
  fillFabricWeave(bctx, coatColor, TEX_SIZE, TEX_SIZE, 0.03);
  // Storm flap
  bctx.fillStyle = lapelColor;
  bctx.fillRect(100, 120, 824, 210);
  bctx.strokeStyle = seamColor;
  bctx.lineWidth = 6;
  bctx.strokeRect(100, 120, 824, 210);
  bctx.fillStyle = beltColor;
  bctx.fillRect(0, 795, TEX_SIZE, 78);
  bctx.strokeStyle = seamColor;
  bctx.lineWidth = 7;
  bctx.beginPath();
  bctx.moveTo(512, 330);
  bctx.lineTo(512, 1024);
  bctx.stroke();
  const torsoBack = finalizeTexture(backCanvas);

  const sidePair = makeCanvas()!;
  const [sideCanvas, sctx] = sidePair;
  fillFabricWeave(sctx, coatColor, TEX_SIZE, TEX_SIZE, 0.03);
  sctx.fillStyle = beltColor;
  sctx.fillRect(0, 795, TEX_SIZE, 78);
  const torsoSides = finalizeTexture(sideCanvas);

  const armPair = makeCanvas()!;
  const [armCanvas, actx] = armPair;
  fillFabricWeave(actx, coatColor, TEX_SIZE, TEX_SIZE, 0.03);
  // Belted cuff strap
  actx.fillStyle = beltColor;
  actx.fillRect(0, 760, TEX_SIZE, 64);
  actx.fillStyle = accentColor;
  actx.fillRect(0, 748, TEX_SIZE, 12);
  actx.fillRect(420, 768, 96, 48);
  const arm = finalizeTexture(armCanvas);

  const legPair = makeCanvas()!;
  const [legCanvas, lctx] = legPair;
  fillFabricWeave(lctx, pantsColor, TEX_SIZE, TEX_SIZE, 0.025);
  lctx.fillStyle = shoeColor;
  lctx.fillRect(0, 760, TEX_SIZE, 264);
  lctx.fillStyle = accentColor;
  lctx.fillRect(0, 760, TEX_SIZE, 12);
  lctx.fillStyle = '#020617';
  lctx.fillRect(0, 968, TEX_SIZE, 56);
  const leg = finalizeTexture(legCanvas);

  const result: HeroUniformTextureSet = {
    torsoFront,
    torsoBack,
    torsoSides,
    arm,
    leg,
    blazerColor: coatColor,
    pantsColor,
    shoeColor,
    cuffColor: accentColor,
  };
  textureSetCache.set(cacheKey, result);
  return result;
}

/**
 * Generates crisp 1024x1024 procedural textures for a regal white & gold Knight Tunic uniform.
 */
export function createKnightTunicTexture({
  tunicColor = '#f8fafc',
  trimColor = '#eab308',
  accentColor = '#1d4ed8',
  beltColor = '#3f2e21',
  pantsColor = '#334155',
  emblemType = 'crest',
}: KnightTunicOptions = {}): HeroUniformTextureSet {
  const cacheKey = `knight|${tunicColor}|${trimColor}|${accentColor}|${beltColor}|${pantsColor}|${emblemType}`;
  const cached = textureSetCache.get(cacheKey);
  if (cached) return cached;

  const shoeColor = '#1c1917';
  const frontPair = makeCanvas();
  if (!frontPair) {
    const fb = makeSolidFallbackTexture(tunicColor);
    return {
      torsoFront: fb,
      torsoBack: fb,
      torsoSides: fb,
      arm: fb,
      leg: fb,
      blazerColor: tunicColor,
      pantsColor,
      shoeColor,
      cuffColor: trimColor,
    };
  }
  const [frontCanvas, fctx] = frontPair;
  fillFabricWeave(fctx, tunicColor, TEX_SIZE, TEX_SIZE, 0.025);

  // Accent royal vertical sash panels
  fctx.fillStyle = accentColor;
  fctx.fillRect(390, 0, 244, 1024);

  // Gold borders framing the royal sash
  fctx.fillStyle = trimColor;
  fctx.fillRect(374, 0, 22, 1024);
  fctx.fillRect(628, 0, 22, 1024);
  // Gold shoulder mantle trim
  fctx.fillRect(0, 0, TEX_SIZE, 48);

  // Large central royal crest
  drawEmblemBadge(fctx, 512, 340, 210, emblemType, trimColor, '#0f172a');

  // Heavy leather belt with ornate gold buckle
  fctx.fillStyle = beltColor;
  fctx.fillRect(0, 740, TEX_SIZE, 96);
  fctx.fillStyle = trimColor;
  fctx.fillRect(426, 728, 172, 120);
  fctx.fillStyle = beltColor;
  fctx.fillRect(454, 756, 116, 64);

  // Gold bottom hem trim
  fctx.fillStyle = trimColor;
  fctx.fillRect(0, 968, TEX_SIZE, 28);
  const torsoFront = finalizeTexture(frontCanvas);

  const backPair = makeCanvas()!;
  const [backCanvas, bctx] = backPair;
  fillFabricWeave(bctx, tunicColor, TEX_SIZE, TEX_SIZE, 0.025);
  bctx.fillStyle = accentColor;
  bctx.fillRect(426, 0, 172, 1024);
  bctx.fillStyle = trimColor;
  bctx.fillRect(410, 0, 18, 1024);
  bctx.fillRect(596, 0, 18, 1024);
  bctx.fillStyle = beltColor;
  bctx.fillRect(0, 740, TEX_SIZE, 96);
  const torsoBack = finalizeTexture(backCanvas);

  const sidePair = makeCanvas()!;
  const [sideCanvas, sctx] = sidePair;
  fillFabricWeave(sctx, tunicColor, TEX_SIZE, TEX_SIZE, 0.025);
  sctx.fillStyle = beltColor;
  sctx.fillRect(0, 740, TEX_SIZE, 96);
  sctx.fillStyle = trimColor;
  sctx.fillRect(0, 968, TEX_SIZE, 28);
  const torsoSides = finalizeTexture(sideCanvas);

  const armPair = makeCanvas()!;
  const [armCanvas, actx] = armPair;
  fillFabricWeave(actx, tunicColor, TEX_SIZE, TEX_SIZE, 0.025);
  // Gold bracer cuffs
  actx.fillStyle = accentColor;
  actx.fillRect(0, 720, TEX_SIZE, 160);
  actx.fillStyle = trimColor;
  actx.fillRect(0, 712, TEX_SIZE, 22);
  actx.fillRect(0, 864, TEX_SIZE, 22);
  const arm = finalizeTexture(armCanvas);

  const legPair = makeCanvas()!;
  const [legCanvas, lctx] = legPair;
  fillFabricWeave(lctx, pantsColor, TEX_SIZE, TEX_SIZE, 0.025);
  lctx.fillStyle = shoeColor;
  lctx.fillRect(0, 740, TEX_SIZE, 284);
  lctx.fillStyle = trimColor;
  lctx.fillRect(0, 736, TEX_SIZE, 18);
  const leg = finalizeTexture(legCanvas);

  const result: HeroUniformTextureSet = {
    torsoFront,
    torsoBack,
    torsoSides,
    arm,
    leg,
    blazerColor: tunicColor,
    pantsColor,
    shoeColor,
    cuffColor: trimColor,
  };
  textureSetCache.set(cacheKey, result);
  return result;
}

/**
 * Convenience resolver for the built-in heroUniform presets on RobloxSeedCharacter.
 */
export function getHeroUniformTextures(uniform: HeroUniformId): HeroUniformTextureSet {
  switch (uniform) {
    case 'academy_navy':
      return createAcademyBlazerTexture({
        blazerColor: '#172554',
        tieColor: '#b91c1c',
        accentColor: '#facc15',
        emblemType: 'eye',
        pantsColor: '#334155',
      });
    case 'academy_crimson':
      return createAcademyBlazerTexture({
        blazerColor: '#7f1d1d',
        tieColor: '#0f172a',
        accentColor: '#facc15',
        emblemType: 'crest',
        pantsColor: '#1e293b',
      });
    case 'shadow_trench':
      return createShadowTrenchTexture();
    case 'knight_white':
      return createKnightTunicTexture();
  }
}
