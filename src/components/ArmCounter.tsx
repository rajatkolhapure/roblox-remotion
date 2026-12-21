import * as THREE from 'three';

export type CounterFormat = 'raw' | 'number' | 'timer' | 'compact';

export interface CounterBadgeStyle {
  /** Solid accent color used for border and header bar */
  color?: string;
  /** Optional short uppercase label above the value (e.g. "STEPS", "TIME", "WATCHING") */
  label?: string;
  /** Solid opaque background color */
  backgroundColor?: string;
  /** Border thickness in canvas pixels */
  borderWidth?: number;
  /** 'pill' for wide above-head counter, 'wrist' for compact forearm screen */
  variant?: 'pill' | 'wrist';
}

export interface ArmCounterSpec {
  /** Static value displayed if startValue/endValue are omitted */
  value?: string | number;
  /** Optional short label above the value ("STEPS", "ALIVE", "VIEWERS", etc.) */
  label?: string;
  /** Solid accent border color (default '#38bdf8') */
  color?: string;
  /** Which arm to mount the wristband counter on (default 'left') */
  arm?: 'left' | 'right';
  /** Optional animated start value */
  startValue?: number;
  /** Optional animated end value */
  endValue?: number;
  /** Frame when animated countdown/count-up begins */
  startFrame?: number;
  /** Frame when animated countdown/count-up finishes */
  endFrame?: number;
  /** Display format for numeric/animated values */
  format?: CounterFormat;
}

export function formatCounterValue(
  value: string | number | undefined,
  format: CounterFormat = 'raw',
): string {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string' && format === 'raw') {
    return value.trim().slice(0, 12);
  }
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return String(value).trim().slice(0, 12);
  }
  if (format === 'timer') {
    const clamped = Math.max(0, Math.floor(num));
    const hrs = Math.floor(clamped / 3600);
    const mins = Math.floor((clamped % 3600) / 60);
    const secs = clamped % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
  }
  if (format === 'compact') {
    const abs = Math.abs(num);
    if (abs >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
    if (abs >= 1_000) return `${(num / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
    return String(Math.round(num));
  }
  if (format === 'number') {
    return Math.round(num).toLocaleString('en-US');
  }
  return String(value).trim().slice(0, 12);
}

export function resolveCounterText(
  spec: {
    value?: string | number;
    startValue?: number;
    endValue?: number;
    startFrame?: number;
    endFrame?: number;
    format?: CounterFormat;
  },
  frame: number,
): string {
  const {value, startValue, endValue, startFrame, endFrame, format = 'raw'} = spec;
  if (
    typeof startValue === 'number' &&
    typeof endValue === 'number' &&
    typeof startFrame === 'number' &&
    typeof endFrame === 'number' &&
    endFrame > startFrame
  ) {
    const t = Math.max(0, Math.min(1, (frame - startFrame) / (endFrame - startFrame)));
    const current = startValue + (endValue - startValue) * t;
    const resolvedFormat = format === 'raw' ? 'number' : format;
    return formatCounterValue(current, resolvedFormat);
  }
  return formatCounterValue(value, format);
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Draws a firm, opaque, razor-sharp rectangular counter badge with a solid
 * colored border, crisp optional header bar, and high-contrast flat digits
 * (zero blur, zero glow halo, zero glossy sheen).
 */
export function drawCounterBadge(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  text: string,
  style: CounterBadgeStyle = {},
): void {
  const {
    color = '#facc15',
    label,
    backgroundColor = '#090b10',
    borderWidth,
    variant = 'pill',
  } = style;

  ctx.clearRect(0, 0, width, height);
  if (!text) return;

  const isWrist = variant === 'wrist';
  const cleanLabel = (label ?? '').trim().toUpperCase().slice(0, 14);
  const centerX = width / 2;

  if (!isWrist) {
    // Crisp white minimal card — clean white background, sharp dark border, bold black digits
    const cardPadX = 28;
    const cardPadY = 22;
    const cardW = width - cardPadX * 2;
    const cardH = height - cardPadY * 2;
    const cardRadius = 18;
    const cardStroke = borderWidth ?? 14;
    const cardBorderColor = '#0f172a';

    // Tight crisp offset shadow for firm daylight separation (zero blur)
    drawRoundedRectPath(
      ctx,
      cardPadX + 6,
      cardPadY + 8,
      cardW,
      cardH,
      cardRadius,
    );
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.fill();

    // Pure crisp white fill
    drawRoundedRectPath(ctx, cardPadX, cardPadY, cardW, cardH, cardRadius);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // Sharp solid dark border
    drawRoundedRectPath(
      ctx,
      cardPadX + cardStroke / 2,
      cardPadY + cardStroke / 2,
      cardW - cardStroke,
      cardH - cardStroke,
      Math.max(4, cardRadius - cardStroke / 2),
    );
    ctx.lineWidth = cardStroke;
    ctx.strokeStyle = cardBorderColor;
    ctx.stroke();

    if (cleanLabel) {
      ctx.font = '800 50px "Inter", "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#475569';
      ctx.fillText(cleanLabel, centerX, cardPadY + cardH * 0.28);
    }

    const valueLen = text.length;
    const maxValSize =
      valueLen <= 2
        ? 210
        : valueLen <= 4
          ? 182
          : valueLen <= 6
            ? 150
            : valueLen <= 8
              ? 124
              : 100;
    const valSize = cleanLabel ? Math.round(maxValSize * 0.82) : maxValSize;
    const valY = cleanLabel ? cardPadY + cardH * 0.65 : cardPadY + cardH * 0.52;

    ctx.font = `900 ${valSize}px "Inter", "Segoe UI", "Arial Black", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#090b10';
    ctx.fillText(text, centerX, valY);
    return;
  }

  const strokeW = borderWidth ?? 20;
  const pad = 10;
  const bx = pad;
  const by = pad;
  const bw = width - pad * 2;
  const bh = height - pad * 2;
  const radius = 14;

  // Solid crisp outer dark outline (hard edge separation, zero blur)
  drawRoundedRectPath(ctx, bx - 4, by - 4, bw + 8, bh + 8, radius + 4);
  ctx.fillStyle = '#000000';
  ctx.fill();

  // Solid opaque background fill
  drawRoundedRectPath(ctx, bx, by, bw, bh, radius);
  ctx.fillStyle = backgroundColor;
  ctx.fill();

  if (cleanLabel) {
    // Firm solid accent header strip across the top inside the border
    ctx.save();
    drawRoundedRectPath(ctx, bx, by, bw, bh, radius);
    ctx.clip();
    const headerH = Math.round(bh * 0.34);
    ctx.fillStyle = color;
    ctx.fillRect(bx, by, bw, headerH);
    ctx.restore();

    ctx.font = '900 60px "Inter", "Segoe UI", "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#090b10';
    ctx.fillText(cleanLabel, centerX, by + bh * 0.19);
  }

  // Crisp solid colored border (drawn after header so corners stay razor sharp)
  drawRoundedRectPath(
    ctx,
    bx + strokeW / 2,
    by + strokeW / 2,
    bw - strokeW,
    bh - strokeW,
    Math.max(4, radius - strokeW / 2),
  );
  ctx.lineWidth = strokeW;
  ctx.strokeStyle = color;
  ctx.stroke();

  // Crisp flat high-contrast digits (zero glow, zero fuzz)
  const valueLen = text.length;
  const maxValSize =
    valueLen <= 3
      ? 180
      : valueLen <= 5
        ? 148
        : valueLen <= 7
          ? 118
          : 94;
  const valSize = cleanLabel ? Math.round(maxValSize * 0.84) : maxValSize;
  const valY = cleanLabel ? by + bh * 0.67 : by + bh * 0.51;

  ctx.font = `900 ${valSize}px "Inter", "Segoe UI", "Arial Black", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, centerX, valY);
}

export function createCounterBadgeCanvas(
  text: string,
  style: CounterBadgeStyle = {},
): {canvas: HTMLCanvasElement; texture: THREE.CanvasTexture} {
  const isWrist = style.variant === 'wrist';
  const canvas = document.createElement('canvas');
  canvas.width = isWrist ? 768 : 1024;
  canvas.height = isWrist ? 320 : 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    drawCounterBadge(ctx, canvas.width, canvas.height, text, style);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return {canvas, texture};
}
