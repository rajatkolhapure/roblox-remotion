#!/usr/bin/env node
/**
 * Zero-dependency ESM validator for AGENTS.md visual rules across src/locations/*.tsx.
 *
 * Usage:
 *   node scripts/validate-location-rules.mjs [--json] [--strict] [--root <dir>]
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = path.resolve(SCRIPT_DIR, '..');
const MIN_RADIUS = 0.08;
const MIN_SEGMENTS = 4;

const INTERIOR_PATTERN =
  /(Interior|Indoor|Room|Bedroom|Office|Hallway|Hall|Basement|Vault|Bunker|Lab|Lounge|Classroom|Cafeteria|Bakery|Library|Gymnasium|Gym|Arcade|Diner|Ward|Hospital|Station|Precinct|Mall|Atrium|Train|Car|Subway|Courtroom|Abyss|Farm|Kitchen|Dungeon|Cell|Prison|Warehouse|Studio|Theater|Theatre|Store|Shop|Bank|Hotel|Lobby|Museum|Church|Cathedral|Garage|Attic|Closet|Bath|Corridor|Cabin)/i;

const EXTERIOR_PATTERN =
  /(Exterior|Outdoor|Rooftop|Street|Road|Alley|Neighborhood|Town|City|Forest|Woods|Jungle|Desert|Beach|Island|Mountain|Park|Plaza|Yard|Garden|Courtyard|Sanctuary|Arena|Stadium|Bridge|Harbor|Dock|Pier|Roof|Terrace|Balcony|Camp|Field|Meadow|Canyon|Valley|Cliff|TownSquare|Market|Highway|Avenue|Sky)/i;

function parseArgs(argv) {
  const opts = {json: false, strict: false, root: DEFAULT_ROOT, help: false, error: null};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--strict') {
      opts.strict = true;
    } else if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--root') {
      const next = argv[++i];
      if (!next) {
        opts.error = 'Missing value for --root';
        return opts;
      }
      opts.root = path.resolve(next);
    } else if (arg.startsWith('--root=')) {
      const value = arg.slice('--root='.length);
      if (!value) {
        opts.error = 'Missing value for --root';
        return opts;
      }
      opts.root = path.resolve(value);
    } else {
      opts.error = `Unknown argument: ${arg}`;
      return opts;
    }
  }
  return opts;
}

function readTextIfExists(filePath) {
  try {
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      return null;
    }
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return null;
  }
}

/**
 * Strips // and /* *\/ comments while keeping string characters and all newlines
 * intact so regex matches report exact 1-indexed line and column numbers.
 */
function stripCommentsKeepLines(source) {
  const out = new Array(source.length);
  let i = 0;
  const len = source.length;

  while (i < len) {
    const ch = source[i];
    const next = source[i + 1];

    if (ch === '/' && next === '*') {
      out[i] = ' ';
      out[i + 1] = ' ';
      i += 2;
      while (i < len) {
        if (source[i] === '*' && source[i + 1] === '/') {
          out[i] = ' ';
          out[i + 1] = ' ';
          i += 2;
          break;
        }
        out[i] = source[i] === '\n' ? '\n' : ' ';
        i++;
      }
      continue;
    }

    if (ch === '/' && next === '/' && source[i - 1] !== ':') {
      while (i < len && source[i] !== '\n') {
        out[i] = ' ';
        i++;
      }
      continue;
    }

    if (ch === '"' || ch === "'") {
      // Only consume as a string literal if it closes on the same line, so
      // apostrophes inside JSX text nodes cannot swallow subsequent code.
      let j = i + 1;
      let closed = false;
      while (j < len && source[j] !== '\n' && source[j] !== '\r') {
        if (source[j] === '\\') {
          j += 2;
          continue;
        }
        if (source[j] === ch) {
          closed = true;
          j++;
          break;
        }
        j++;
      }
      if (closed) {
        for (let k = i; k < j; k++) out[k] = source[k];
        i = j;
        continue;
      }
    }

    out[i] = ch;
    i++;
  }

  return out.join('');
}

function buildLineStarts(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '\n') starts.push(i + 1);
  }
  return starts;
}

function offsetToLineCol(lineStarts, offset) {
  let lo = 0;
  let hi = lineStarts.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lineStarts[mid] <= offset) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return {
    line: hi + 1,
    column: offset - lineStarts[hi] + 1,
  };
}

function uniqueSorted(nums) {
  return [...new Set(nums)].sort((a, b) => a - b);
}

function splitTopLevelArgs(argString) {
  const args = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < argString.length; i++) {
    const ch = argString[i];
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    else if (ch === ')' || ch === ']' || ch === '}') depth = Math.max(0, depth - 1);
    else if (ch === ',' && depth === 0) {
      args.push({text: argString.slice(start, i), offset: start});
      start = i + 1;
    }
  }
  args.push({text: argString.slice(start), offset: start});
  return args;
}

function parseNumericLiteral(raw, localConstants) {
  const trimmed = raw.trim();
  if (/^-?(?:\d+\.?\d*|\.\d+)$/.test(trimmed)) {
    return Number(trimmed);
  }
  if (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(trimmed) && localConstants.has(trimmed)) {
    return localConstants.get(trimmed);
  }
  return null;
}

function collectLocalNumericConstants(code) {
  const constants = new Map();
  const re = /\b(?:const|let)\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*(?::\s*number)?\s*=\s*(-?(?:\d+\.?\d*|\.\d+))\s*;/g;
  let match;
  while ((match = re.exec(code)) !== null) {
    constants.set(match[1], Number(match[2]));
  }
  return constants;
}

function classifyLocation(stem) {
  if (/Exterior/i.test(stem)) return 'exterior';
  if (INTERIOR_PATTERN.test(stem)) return 'interior';
  if (EXTERIOR_PATTERN.test(stem)) return 'exterior';
  return 'unknown';
}

function parseIndexRegistrations(indexSource) {
  const map = new Map();
  if (indexSource === null) return {available: false, entries: map};

  const code = stripCommentsKeepLines(indexSource);

  const namedRe = /\bexport\s+(type\s+)?\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g;
  let match;
  while ((match = namedRe.exec(code)) !== null) {
    if (match[1]) continue; // skip `export type { ... }`
    const spec = match[3];
    if (!spec.startsWith('./')) continue;
    const key = path.basename(spec).replace(/\.(?:tsx?|jsx?|mjs|cjs)$/, '');
    if (!map.has(key)) map.set(key, {wildcard: false, symbols: new Set()});
    const entry = map.get(key);
    for (const part of match[2].split(',')) {
      const cleaned = part.trim();
      if (!cleaned || /^type\s+/.test(cleaned)) continue;
      const aliasParts = cleaned.split(/\s+as\s+/);
      entry.symbols.add(aliasParts[0].trim());
      if (aliasParts[1]) entry.symbols.add(aliasParts[1].trim());
    }
  }

  const starRe = /\bexport\s+\*\s+(?:as\s+([A-Za-z_$][A-Za-z0-9_$]*)\s+)?from\s*['"]([^'"]+)['"]/g;
  while ((match = starRe.exec(code)) !== null) {
    const spec = match[2];
    if (!spec.startsWith('./')) continue;
    const key = path.basename(spec).replace(/\.(?:tsx?|jsx?|mjs|cjs)$/, '');
    if (!map.has(key)) map.set(key, {wildcard: false, symbols: new Set()});
    const entry = map.get(key);
    entry.wildcard = true;
    if (match[1]) entry.symbols.add(match[1]);
  }

  const defaultRe = /\bexport\s+\{\s*default\s+as\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\}\s*from\s*['"]([^'"]+)['"]/g;
  while ((match = defaultRe.exec(code)) !== null) {
    const spec = match[2];
    if (!spec.startsWith('./')) continue;
    const key = path.basename(spec).replace(/\.(?:tsx?|jsx?|mjs|cjs)$/, '');
    if (!map.has(key)) map.set(key, {wildcard: false, symbols: new Set()});
    map.get(key).symbols.add(match[1]);
  }

  return {available: true, entries: map};
}

function parseRoomCameraBounds(shotSystemSource) {
  const keys = new Set();
  if (shotSystemSource === null) return {available: false, foundObject: false, keys};

  const code = stripCommentsKeepLines(shotSystemSource);
  const declMatch = /\bconst\s+ROOM_CAMERA_BOUNDS\b[^=]*=\s*\{/.exec(code);
  if (!declMatch) return {available: true, foundObject: false, keys};

  const openIdx = declMatch.index + declMatch[0].length - 1;
  let depth = 1;
  let closeIdx = -1;
  for (let i = openIdx + 1; i < code.length; i++) {
    const ch = code[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        closeIdx = i;
        break;
      }
    }
  }
  const body = code.slice(openIdx + 1, closeIdx === -1 ? code.length : closeIdx);

  depth = 0;
  let lineStart = 0;
  for (let i = 0; i <= body.length; i++) {
    const ch = i < body.length ? body[i] : '\n';
    if (ch === '\n') {
      if (depth === 0) {
        const line = body.slice(lineStart, i);
        const keyMatch = /^\s*['"]?([A-Za-z_$][A-Za-z0-9_$]*)['"]?\s*:/.exec(line);
        if (keyMatch) keys.add(keyMatch[1]);
      }
      lineStart = i + 1;
    } else if (ch === '{') {
      if (depth === 0) {
        const prefix = body.slice(lineStart, i);
        const keyMatch = /^\s*['"]?([A-Za-z_$][A-Za-z0-9_$]*)['"]?\s*:\s*$/.exec(prefix);
        if (keyMatch) keys.add(keyMatch[1]);
      }
      depth++;
    } else if (ch === '}') {
      depth = Math.max(0, depth - 1);
    }
  }

  return {available: true, foundObject: true, keys};
}

function collectExports(code, stem) {
  const hasDefaultExport = /\bexport\s+default\b/.test(code);
  const named = new Set();

  const declRe = /\bexport\s+(?:const|let|var|function|class)\s+([A-Za-z_$][A-Za-z0-9_$]*)\b/g;
  let match;
  while ((match = declRe.exec(code)) !== null) {
    named.add(match[1]);
  }

  const listRe = /\bexport\s+(type\s+)?\{([^}]*)\}(?!\s*from\b)/g;
  while ((match = listRe.exec(code)) !== null) {
    if (match[1]) continue;
    for (const part of match[2].split(',')) {
      const cleaned = part.trim();
      if (!cleaned || /^type\s+/.test(cleaned)) continue;
      const aliasParts = cleaned.split(/\s+as\s+/);
      named.add((aliasParts[1] || aliasParts[0]).trim());
    }
  }

  const namedExports = [...named];
  const componentExports = namedExports.filter(
    (name) => name === stem || /^[A-Z][A-Za-z0-9]*[a-z][A-Za-z0-9]*$/.test(name),
  );
  const localBoundsExports = namedExports.filter((name) => /BOUNDS$/i.test(name));

  return {
    hasDefaultExport,
    namedExports,
    componentExports,
    matchesFileName: named.has(stem),
    localBoundsExports,
  };
}

function findMatchingRoundedParamIssues(code, lineStarts, localConstants) {
  const lowRadius = [];
  const lowSegments = [];
  const dynamicSegments = new Set();
  const seenRadiusKey = new Set();
  const seenSegmentsKey = new Set();

  const addRadius = (offset, value, source) => {
    const loc = offsetToLineCol(lineStarts, offset);
    const key = `${loc.line}:${loc.column}:${value}`;
    if (seenRadiusKey.has(key)) return;
    seenRadiusKey.add(key);
    lowRadius.push({line: loc.line, column: loc.column, value, source});
  };

  const addSegments = (offset, value, source) => {
    const loc = offsetToLineCol(lineStarts, offset);
    const key = `${loc.line}:${loc.column}:${value}`;
    if (seenSegmentsKey.has(key)) return;
    seenSegmentsKey.add(key);
    lowSegments.push({line: loc.line, column: loc.column, value, source});
  };

  // 1. Direct JSX prop literals/constants on rounded box components or helpers:
  //    radius={0.04}, segments={3}, radius={CONST}
  const jsxPropRe = /(?<![A-Za-z0-9_$])(radius|segments)\s*=\s*\{\s*([A-Za-z0-9_$.+-]+)\s*\}/g;
  let match;
  while ((match = jsxPropRe.exec(code)) !== null) {
    const kind = match[1];
    const expr = match[2];
    const val = parseNumericLiteral(expr, localConstants);
    if (kind === 'radius' && val !== null && val < MIN_RADIUS) {
      addRadius(match.index, val, `jsx:${expr}`);
    } else if (kind === 'segments') {
      if (val !== null && val < MIN_SEGMENTS) {
        addSegments(match.index, val, `jsx:${expr}`);
      } else if (val === null && /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(expr)) {
        dynamicSegments.add(expr);
      }
    }
  }

  // 2. Default parameters: `radius = 0.09`, `segments = 3`, `segments = FAST_PROP_SEGMENTS`
  const defaultParamRe = /(?<![A-Za-z0-9_$])(radius|segments)\s*=\s*([A-Za-z0-9_$.+-]+)(?=\s*[,)\n}])/g;
  while ((match = defaultParamRe.exec(code)) !== null) {
    const kind = match[1];
    const expr = match[2];
    if (expr === 'true' || expr === 'false' || expr === 'undefined' || expr === 'null') continue;
    const val = parseNumericLiteral(expr, localConstants);
    if (kind === 'radius' && val !== null && val < MIN_RADIUS) {
      addRadius(match.index, val, `default:${expr}`);
    } else if (kind === 'segments') {
      if (val !== null && val < MIN_SEGMENTS) {
        addSegments(match.index, val, `default:${expr}`);
      } else if (val === null && /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(expr)) {
        dynamicSegments.add(expr);
      }
    }
  }

  // 3. Direct constructor calls: new RoundedBoxGeometry(w, h, d, segments, radius)
  const ctorRe = /\bnew\s+(?:THREE\.)?RoundedBoxGeometry\s*\(/g;
  while ((match = ctorRe.exec(code)) !== null) {
    const openParen = match.index + match[0].length - 1;
    let depth = 1;
    let closeParen = -1;
    for (let i = openParen + 1; i < code.length; i++) {
      const ch = code[i];
      if (ch === '(') depth++;
      else if (ch === ')') {
        depth--;
        if (depth === 0) {
          closeParen = i;
          break;
        }
      }
    }
    if (closeParen === -1) continue;
    const argSlice = code.slice(openParen + 1, closeParen);
    const args = splitTopLevelArgs(argSlice);
    if (args.length >= 4) {
      const segRaw = args[3].text.trim();
      const segVal = parseNumericLiteral(segRaw, localConstants);
      if (segVal !== null && segVal < MIN_SEGMENTS) {
        addSegments(openParen + 1 + args[3].offset, segVal, `ctor:${segRaw}`);
      } else if (segVal === null && /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(segRaw) && segRaw !== 'segments') {
        dynamicSegments.add(segRaw);
      }
    }
    if (args.length >= 5) {
      const radRaw = args[4].text.trim();
      const radVal = parseNumericLiteral(radRaw, localConstants);
      if (radVal !== null && radVal < MIN_RADIUS) {
        addRadius(openParen + 1 + args[4].offset, radVal, `ctor:${radRaw}`);
      }
    }
  }

  lowRadius.sort((a, b) => a.line - b.line || a.column - b.column);
  lowSegments.sort((a, b) => a.line - b.line || a.column - b.column);

  return {
    lowRadius,
    lowSegments,
    dynamicSegments: [...dynamicSegments].sort(),
  };
}

function analyzeLocationFile(filePath, indexInfo, boundsInfo) {
  const fileName = path.basename(filePath);
  const stem = fileName.replace(/\.tsx$/, '');
  const raw = fs.readFileSync(filePath, 'utf8');
  const code = stripCommentsKeepLines(raw);
  const lineStarts = buildLineStarts(code);
  const localConstants = collectLocalNumericConstants(code);
  const classification = classifyLocation(stem);

  // 1. Sharp <boxGeometry occurrences
  const boxOccurrences = [];
  const boxRe = /<box(?:Buffer)?Geometry\b/g;
  let match;
  while ((match = boxRe.exec(code)) !== null) {
    const loc = offsetToLineCol(lineStarts, match.index);
    boxOccurrences.push({line: loc.line, column: loc.column, tag: match[0].slice(1)});
  }
  const imperativeBoxLines = [];
  const impBoxRe = /\bnew\s+(?:THREE\.)?Box(?:Buffer)?Geometry\b/g;
  while ((match = impBoxRe.exec(code)) !== null) {
    imperativeBoxLines.push(offsetToLineCol(lineStarts, match.index).line);
  }

  // 2. RoundedBoxGeometry usage + radius/segments checks
  const importsRoundedBox =
    /\bRoundedBoxGeometry\b/.test(code) || /\bimport\s*\{[^}]*\bRoundedBox\b[^}]*\}/.test(code);
  const roundedCtorCount = (code.match(/\bnew\s+(?:THREE\.)?RoundedBoxGeometry\b/g) || []).length;
  const roundedJsxCount = (code.match(/<(?:RoundedBox|RBox)\b/g) || []).length;
  const usesRoundedBox = importsRoundedBox && (roundedCtorCount > 0 || roundedJsxCount > 0);
  const roundedParams = findMatchingRoundedParamIssues(code, lineStarts, localConstants);

  // 3. NoiseMaterial usage
  const noiseMaterialCount = (code.match(/<NoiseMaterial\b/g) || []).length;
  const usesNoiseMaterial = noiseMaterialCount > 0;

  // 4. <RobloxSkybox presence
  const skyboxCount = (code.match(/<RobloxSkybox\b/g) || []).length;
  const hasSkybox = skyboxCount > 0;

  // 5. Exports & index.ts registration
  const exportsInfo = collectExports(code, stem);
  const indexEntry = indexInfo.available ? indexInfo.entries.get(stem) || null : null;
  const registeredInIndex = indexInfo.available
    ? Boolean(
        indexEntry &&
          (indexEntry.wildcard ||
            indexEntry.symbols.has(stem) ||
            exportsInfo.componentExports.some((name) => indexEntry.symbols.has(name))),
      )
    : null;

  // 6. ROOM_CAMERA_BOUNDS key in shotSystem.ts
  const hasRoomCameraBounds =
    boundsInfo.available && boundsInfo.foundObject
      ? boundsInfo.keys.has(stem) ||
        exportsInfo.componentExports.some((name) => boundsInfo.keys.has(name))
      : null;

  // Classify findings into errors vs warnings
  const errors = [];
  const warnings = [];

  if (boxOccurrences.length > 0) {
    const lines = uniqueSorted(boxOccurrences.map((o) => o.line));
    errors.push(`Sharp <boxGeometry> x${boxOccurrences.length} (lines: ${lines.join(', ')})`);
  }
  if (imperativeBoxLines.length > 0) {
    const lines = uniqueSorted(imperativeBoxLines);
    errors.push(`Imperative new BoxGeometry() x${imperativeBoxLines.length} (lines: ${lines.join(', ')})`);
  }

  if (!usesRoundedBox) {
    errors.push('Missing RoundedBoxGeometry usage');
  }

  if (roundedParams.lowRadius.length > 0) {
    const preview = roundedParams.lowRadius
      .slice(0, 6)
      .map((item) => `L${item.line}(${item.value})`)
      .join(', ');
    const extra =
      roundedParams.lowRadius.length > 6 ? `, +${roundedParams.lowRadius.length - 6} more` : '';
    warnings.push(`radius < ${MIN_RADIUS} x${roundedParams.lowRadius.length}: ${preview}${extra}`);
  }

  if (roundedParams.lowSegments.length > 0) {
    const preview = roundedParams.lowSegments
      .slice(0, 6)
      .map((item) => `L${item.line}(${item.value})`)
      .join(', ');
    const extra =
      roundedParams.lowSegments.length > 6 ? `, +${roundedParams.lowSegments.length - 6} more` : '';
    warnings.push(`segments < ${MIN_SEGMENTS} x${roundedParams.lowSegments.length}: ${preview}${extra}`);
  }

  if (!usesNoiseMaterial) {
    errors.push('Missing <NoiseMaterial /> usage');
  }

  if (classification === 'exterior' && !hasSkybox) {
    errors.push('Likely exterior location missing <RobloxSkybox />');
  }

  if (!exportsInfo.hasDefaultExport && exportsInfo.componentExports.length === 0) {
    errors.push('Missing default or named component export');
  }

  if (indexInfo.available && !registeredInIndex) {
    warnings.push('Not registered in src/locations/index.ts');
  }

  if (boundsInfo.available && boundsInfo.foundObject && classification === 'interior' && !hasRoomCameraBounds) {
    warnings.push('Interior location missing ROOM_CAMERA_BOUNDS key in src/camera/shotSystem.ts');
  }

  const status = errors.length > 0 ? 'FAIL' : warnings.length > 0 ? 'WARN' : 'PASS';

  return {
    file: fileName,
    name: stem,
    classification,
    status,
    boxGeometry: {
      count: boxOccurrences.length,
      lines: uniqueSorted(boxOccurrences.map((o) => o.line)),
      occurrences: boxOccurrences,
      imperativeLines: uniqueSorted(imperativeBoxLines),
    },
    roundedBox: {
      used: usesRoundedBox,
      importsRoundedBox,
      ctorCount: roundedCtorCount,
      jsxCount: roundedJsxCount,
      lowRadius: roundedParams.lowRadius,
      lowSegments: roundedParams.lowSegments,
      dynamicSegments: roundedParams.dynamicSegments,
    },
    noiseMaterial: {
      used: usesNoiseMaterial,
      count: noiseMaterialCount,
    },
    skybox: {
      present: hasSkybox,
      count: skyboxCount,
      requiredForExterior: classification === 'exterior',
    },
    exports: {
      ...exportsInfo,
      registeredInIndex,
    },
    cameraBounds: {
      hasRoomCameraBounds,
      requiredForInterior: classification === 'interior',
      localBoundsExports: exportsInfo.localBoundsExports,
    },
    errors,
    warnings,
  };
}

function pad(value, width, align = 'left') {
  const str = String(value);
  if (str.length >= width) return str;
  const gap = ' '.repeat(width - str.length);
  return align === 'right' ? gap + str : str + gap;
}

function formatTable(results, meta, strict) {
  const lines = [];
  const rows = results.map((r) => ({
    name: r.name,
    type: r.classification === 'exterior' ? 'ext' : r.classification === 'interior' ? 'int' : 'unk',
    box:
      r.boxGeometry.count + r.boxGeometry.imperativeLines.length === 0
        ? '0'
        : `${r.boxGeometry.count + r.boxGeometry.imperativeLines.length}`,
    rbox: r.roundedBox.used ? 'ok' : 'MISS',
    rad: String(r.roundedBox.lowRadius.length),
    seg:
      r.roundedBox.lowSegments.length > 0
        ? String(r.roundedBox.lowSegments.length)
        : r.roundedBox.dynamicSegments.length > 0
          ? 'dyn'
          : '0',
    noise: r.noiseMaterial.used ? String(r.noiseMaterial.count) : 'MISS',
    sky: r.skybox.present ? 'yes' : r.skybox.requiredForExterior ? 'MISS' : 'no',
    exp: r.exports.matchesFileName
      ? 'named'
      : r.exports.hasDefaultExport
        ? 'def'
        : r.exports.componentExports.length > 0
          ? 'other'
          : 'MISS',
    idx: !meta.indexFile.available ? 'n/a' : r.exports.registeredInIndex ? 'yes' : 'no',
    bnd:
      !meta.shotSystemFile.available || !meta.shotSystemFile.foundRoomCameraBounds
        ? 'n/a'
        : r.classification === 'interior'
          ? r.cameraBounds.hasRoomCameraBounds
            ? 'yes'
            : 'no'
          : r.cameraBounds.hasRoomCameraBounds
            ? 'yes'
            : '-',
    status: r.status,
  }));

  const cols = [
    {key: 'name', label: 'Location', align: 'left'},
    {key: 'type', label: 'Type', align: 'left'},
    {key: 'box', label: 'Box', align: 'right'},
    {key: 'rbox', label: 'RBox', align: 'left'},
    {key: 'rad', label: 'R<.08', align: 'right'},
    {key: 'seg', label: 'Seg<4', align: 'right'},
    {key: 'noise', label: 'Noise', align: 'right'},
    {key: 'sky', label: 'Sky', align: 'left'},
    {key: 'exp', label: 'Exp', align: 'left'},
    {key: 'idx', label: 'Idx', align: 'left'},
    {key: 'bnd', label: 'Bnd', align: 'left'},
    {key: 'status', label: 'Status', align: 'left'},
  ];

  const widths = cols.map((col) =>
    Math.max(col.label.length, ...rows.map((row) => String(row[col.key]).length)),
  );
  const renderRow = (cells) =>
    cells.map((cell, i) => pad(cell, widths[i], cols[i].align)).join('  ');
  const divider = widths.map((w) => '-'.repeat(w)).join('  ');

  lines.push(`Location Rules Audit (${results.length} files${strict ? ', strict mode' : ''})`);
  lines.push(renderRow(cols.map((c) => c.label)));
  lines.push(divider);
  for (const row of rows) {
    lines.push(renderRow(cols.map((c) => row[c.key])));
  }
  lines.push(divider);

  const passCount = results.filter((r) => r.status === 'PASS').length;
  const warnCount = results.filter((r) => r.status === 'WARN').length;
  const failCount = results.filter((r) => r.status === 'FAIL').length;
  const totalErrors = results.reduce((sum, r) => sum + r.errors.length, 0);
  const totalWarnings = results.reduce((sum, r) => sum + r.warnings.length, 0);

  lines.push(
    `Summary: PASS=${passCount}  WARN=${warnCount}  FAIL=${failCount}  Errors=${totalErrors}  Warnings=${totalWarnings}`,
  );
  if (!meta.indexFile.available) {
    lines.push('Note: src/locations/index.ts not found (registration check skipped).');
  }
  if (!meta.shotSystemFile.available) {
    lines.push('Note: src/camera/shotSystem.ts not found (ROOM_CAMERA_BOUNDS check skipped).');
  } else if (!meta.shotSystemFile.foundRoomCameraBounds) {
    lines.push('Note: ROOM_CAMERA_BOUNDS not found in src/camera/shotSystem.ts (bounds check skipped).');
  }

  const flagged = results.filter((r) => r.errors.length > 0 || r.warnings.length > 0);
  if (flagged.length > 0) {
    lines.push('');
    lines.push('Findings:');
    for (const r of flagged) {
      lines.push(`  ${r.file} [${r.status}]`);
      for (const err of r.errors) lines.push(`    ERROR: ${err}`);
      for (const warn of r.warnings) lines.push(`    WARN:  ${warn}`);
    }
  }

  return lines.join('\n');
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    process.stdout.write(
      [
        'Usage: node scripts/validate-location-rules.mjs [options]',
        '',
        'Options:',
        '  --json         Emit structured JSON output instead of a summary table',
        '  --strict       Exit with code 1 if any warnings are found',
        '  --root <dir>   Override repository root directory (default: repo root)',
        '  -h, --help     Show this help message',
        '',
      ].join('\n'),
    );
    process.exit(0);
  }
  if (opts.error) {
    process.stderr.write(`Error: ${opts.error}\n`);
    process.exit(2);
  }

  const locationsDir = path.join(opts.root, 'src', 'locations');
  const indexPath = path.join(locationsDir, 'index.ts');
  const shotSystemPath = path.join(opts.root, 'src', 'camera', 'shotSystem.ts');

  const indexSource = readTextIfExists(indexPath);
  const shotSystemSource = readTextIfExists(shotSystemPath);
  const indexInfo = parseIndexRegistrations(indexSource);
  const boundsInfo = parseRoomCameraBounds(shotSystemSource);

  const meta = {
    root: opts.root,
    locationsDir,
    locationsDirExists: fs.existsSync(locationsDir) && fs.statSync(locationsDir).isDirectory(),
    indexFile: {
      path: indexPath,
      available: indexInfo.available,
    },
    shotSystemFile: {
      path: shotSystemPath,
      available: boundsInfo.available,
      foundRoomCameraBounds: boundsInfo.foundObject,
      keyCount: boundsInfo.keys.size,
    },
    strict: opts.strict,
    thresholds: {
      minRadius: MIN_RADIUS,
      minSegments: MIN_SEGMENTS,
    },
  };

  if (!meta.locationsDirExists) {
    const payload = {
      ok: false,
      meta,
      summary: {total: 0, pass: 0, warn: 0, fail: 0, errors: 1, warnings: 0},
      error: `Locations directory not found: ${locationsDir}`,
      locations: [],
    };
    if (opts.json) {
      process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
    } else {
      process.stdout.write(`Error: Locations directory not found: ${locationsDir}\n`);
    }
    process.exit(1);
  }

  const files = fs
    .readdirSync(locationsDir)
    .filter((name) => name.endsWith('.tsx'))
    .sort((a, b) => a.localeCompare(b))
    .map((name) => path.join(locationsDir, name));

  const results = files.map((file) => analyzeLocationFile(file, indexInfo, boundsInfo));

  const summary = {
    total: results.length,
    pass: results.filter((r) => r.status === 'PASS').length,
    warn: results.filter((r) => r.status === 'WARN').length,
    fail: results.filter((r) => r.status === 'FAIL').length,
    errors: results.reduce((sum, r) => sum + r.errors.length, 0),
    warnings: results.reduce((sum, r) => sum + r.warnings.length, 0),
  };

  const missingOptionalMeta =
    !meta.indexFile.available || !meta.shotSystemFile.available || !meta.shotSystemFile.foundRoomCameraBounds;
  const ok =
    summary.errors === 0 && (!opts.strict || (summary.warnings === 0 && !missingOptionalMeta));

  if (opts.json) {
    process.stdout.write(`${JSON.stringify({ok, meta, summary, locations: results}, null, 2)}\n`);
  } else {
    process.stdout.write(`${formatTable(results, meta, opts.strict)}\n`);
  }

  process.exit(ok ? 0 : 1);
}

main();
