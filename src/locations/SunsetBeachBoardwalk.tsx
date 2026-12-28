import React, {useEffect, useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {RobloxSkybox} from '../components/RobloxSkybox';
import type {CameraBounds} from '../camera/shotSystem';

/**
 * Recommended exterior CameraBounds for `SunsetBeachBoardwalk`:
 *
 * ```ts
 * SunsetBeachBoardwalk: {
 *   minX: -14.5,
 *   maxX: 14.5,
 *   minY: 0.7,
 *   maxY: 16.0,
 *   minZ: -31.0,
 *   maxZ: 15.5,
 * },
 * ```
 *
 * Grounded staging coordinates (characters ~2.96 units tall, keep >=2.6 units apart):
 * - Main flat sandy beach stage: x in [-4.0, 3.6], z in [-2.0, 8.5], ground y = 0.0
 * - Raised wooden boardwalk pier deck: x in [4.5, 10.3], z in [-25.0, 4.5], deck top y = 1.60
 * - Pier end lookout deck: x in [3.5, 11.3], z in [-30.0, -25.0], deck top y = 1.60
 * - Pier entry stairs connect sand (y = 0.0, z = 7.3) cleanly up to deck (y = 1.60, z = 4.5)
 * - Shoreline wet-sand transition begins near z ~= -8.5..-11.5 (ocean surface y = -0.55)
 * - Ideal hero establishing shot: camera around [0.4, 3.6, 11.2] looking at [0.2, 2.0, -6.0]
 */
export const SUNSET_BEACH_BOARDWALK_CAMERA_BOUNDS: CameraBounds = {
  minX: -14.5,
  maxX: 14.5,
  minY: 0.7,
  maxY: 16.0,
  minZ: -31.0,
  maxZ: 15.5,
};

export interface SunsetBeachBoardwalkProps {
  mood?: 'sunset' | 'day' | 'night';
}

const DEFAULT_RADIUS = 0.09;
const DEFAULT_SEGMENTS = 4;

/** Smooth cubic interpolation clamped to [0, 1]. */
function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/**
 * Shared terrain height function so sculpted beach sand, wet shoreline,
 * and every grounded prop align tightly with zero floating or sinking.
 * Flat center stage stays at exact y = 0.0 across x in [-15, 15], z in [-2.5, 10.5].
 */
function getSandHeight(x: number, z: number): number {
  const zCurve = Math.sin(x * 0.14) * 0.9 + Math.cos(x * 0.07) * 0.6;
  const slopeStart = Math.min(-4.2 + zCurve, -2.7);
  let y = 0;

  // Seaward slope beneath the waterline (y = -0.55 occurs around z ~= -10.8 + zCurve).
  if (z < slopeStart) {
    const seaT = smoothstep01((slopeStart - z) / 18.0);
    y -= seaT * 1.8;
  }

  // Gentle wind-sculpted coastal dunes behind the beach (onshore +z) for reverse angles.
  if (z > 10.8) {
    const duneT = smoothstep01((z - 10.8) / 12.0);
    const wave =
      Math.sin(x * 0.21 + 0.5) * 0.42 +
      Math.cos(x * 0.09 - 0.3) * 0.35 +
      Math.sin((x + z) * 0.15) * 0.14;
    y += duneT * (2.35 + wave);
  }

  // Subtle flank berms outside the primary playable beach width.
  const absX = Math.abs(x);
  if (absX > 15.5) {
    const flankT = smoothstep01((absX - 15.5) / 16.0);
    const seaAtten = z < -5 ? 1 - smoothstep01((-5 - z) / 10.0) : 1;
    const ripple = Math.sin(z * 0.2 + x * 0.13) * 0.35;
    y += flankT * seaAtten * (1.85 + ripple);
  }

  return y;
}

/** Shared rounded-box primitive (zero sharp boxes, radius >= 0.08, segments = 4). */
const RBox: React.FC<{
  args: [number, number, number];
  radius?: number;
  segments?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
  children?: React.ReactNode;
}> = ({
  args,
  radius = DEFAULT_RADIUS,
  segments = DEFAULT_SEGMENTS,
  position,
  rotation,
  castShadow = true,
  receiveShadow = true,
  children,
}) => {
  const [w, h, d] = args;
  const geo = useMemo(() => {
    const safeR = Math.max(0.01, Math.min(radius, w * 0.42, h * 0.42, d * 0.42));
    return new RoundedBoxGeometry(w, h, d, segments, safeR);
  }, [w, h, d, segments, radius]);

  useEffect(() => () => geo.dispose(), [geo]);

  return (
    <mesh
      geometry={geo}
      position={position}
      rotation={rotation}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      {children}
    </mesh>
  );
};

/** Smooth hanging rope / cable along a 3D catenary between two points. */
const CatenaryTube: React.FC<{
  start: [number, number, number];
  end: [number, number, number];
  sag: number;
  tubeRadius: number;
  color: string;
  roughness?: number;
  tubularSegments?: number;
  castShadow?: boolean;
  emissive?: string;
  emissiveIntensity?: number;
}> = ({
  start,
  end,
  sag,
  tubeRadius,
  color,
  roughness = 0.88,
  tubularSegments = 16,
  castShadow = false,
  emissive,
  emissiveIntensity = 0,
}) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const steps = 8;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = THREE.MathUtils.lerp(start[0], end[0], t);
      const yBase = THREE.MathUtils.lerp(start[1], end[1], t);
      const z = THREE.MathUtils.lerp(start[2], end[2], t);
      const drop = 4 * t * (1 - t) * sag;
      pts.push(new THREE.Vector3(x, yBase - drop, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, tubularSegments, tubeRadius, 8, false);
  }, [
    start[0],
    start[1],
    start[2],
    end[0],
    end[1],
    end[2],
    sag,
    tubeRadius,
    tubularSegments,
  ]);

  useEffect(() => () => geo.dispose(), [geo]);

  return (
    <mesh geometry={geo} castShadow={castShadow}>
      {emissive ? (
        <meshStandardMaterial
          color={color}
          roughness={roughness}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      ) : (
        <NoiseMaterial kind="fabric" color={color} repeat={[3, 1]} roughness={roughness} />
      )}
    </mesh>
  );
};

/** Sculpted sandy beach terrain + damp wet-sand shoreline ribbon. */
const SculptedBeachSand: React.FC<{mood: 'sunset' | 'day' | 'night'}> = ({mood}) => {
  const sandGeo = useMemo(() => {
    const width = 96;
    const depth = 64;
    const segX = 64;
    const segZ = 48;
    const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
    geo.rotateX(-Math.PI / 2);
    // Span x: [-48, 48], z: [-36, 28]
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i) - 4;
      pos.setZ(i, z);
      pos.setY(i, getSandHeight(x, z));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const wetSandGeo = useMemo(() => {
    const width = 84;
    const depth = 7.4;
    const segX = 56;
    const segZ = 10;
    const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const localZ = pos.getZ(i);
      const zCurve = Math.sin(x * 0.14) * 0.9 + Math.cos(x * 0.07) * 0.6;
      const z = -10.8 + zCurve + localZ;
      pos.setZ(i, z);
      pos.setY(i, getSandHeight(x, z) + 0.028);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      sandGeo.dispose();
      wetSandGeo.dispose();
    };
  }, [sandGeo, wetSandGeo]);

  const drySandColor =
    mood === 'night' ? '#8c7660' : mood === 'day' ? '#edd2a6' : '#e0b583';
  const wetSandColor =
    mood === 'night' ? '#56473a' : mood === 'day' ? '#b38f67' : '#9c714d';

  return (
    <group>
      <mesh geometry={sandGeo} receiveShadow>
        <NoiseMaterial
          kind="stucco"
          color={drySandColor}
          repeat={[20, 14]}
          roughness={0.94}
          bumpScale={0.07}
          metalness={0.0}
        />
      </mesh>
      <mesh geometry={wetSandGeo} receiveShadow>
        <NoiseMaterial
          kind="stucco"
          color={wetSandColor}
          repeat={[18, 2]}
          roughness={0.42}
          bumpScale={0.04}
          metalness={0.08}
        />
      </mesh>
    </group>
  );
};

/** Layered glistening ocean surface with deterministic waves, sun path, and animated foam. */
const OceanWaterAndFoam: React.FC<{
  mood: 'sunset' | 'day' | 'night';
  timeSec: number;
}> = ({mood, timeSec}) => {
  const waveGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(210, 108, 44, 24);
    geo.rotateX(-Math.PI / 2);
    // Shift so z spans [-116, -8]
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      pos.setZ(i, pos.getZ(i) - 62);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const foamGeos = useMemo(() => {
    return [0, 1, 2].map((bandIdx) => {
      const geo = new THREE.PlaneGeometry(88, 1.05 + bandIdx * 0.22, 64, 2);
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const zCurve =
          Math.sin(x * 0.14) * 0.9 +
          Math.cos(x * 0.07) * 0.6 +
          Math.sin(x * 0.58 + bandIdx * 1.9) * 0.34;
        pos.setZ(i, pos.getZ(i) + zCurve);
      }
      geo.computeVertexNormals();
      return geo;
    });
  }, []);

  useEffect(() => {
    return () => {
      waveGeo.dispose();
      foamGeos.forEach((g) => g.dispose());
    };
  }, [waveGeo, foamGeos]);

  // Deterministic rolling swell height update without reallocating geometry.
  useLayoutEffect(() => {
    const pos = waveGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const shoreFade = smoothstep01((-9.0 - z) / 8.0);
      const y =
        -0.55 +
        shoreFade *
          (Math.sin(x * 0.11 + timeSec * 1.1) * 0.09 +
            Math.cos(z * 0.24 - timeSec * 1.35) * 0.12 +
            Math.sin((x + z) * 0.16 + timeSec * 0.8) * 0.06);
      pos.setY(i, y);
    }
    pos.needsUpdate = true;
    waveGeo.computeVertexNormals();
  }, [waveGeo, timeSec]);

  const waterBaseColor =
    mood === 'night' ? '#091f38' : mood === 'day' ? '#136b99' : '#1b506e';
  const waterSurfaceColor =
    mood === 'night' ? '#103358' : mood === 'day' ? '#1e8fbc' : '#2a6b8a';
  const glintColor =
    mood === 'night' ? '#9bc2ff' : mood === 'day' ? '#e8f7ff' : '#ffd28e';
  const glintEmissive =
    mood === 'night' ? '#4a7cc9' : mood === 'day' ? '#b8e8ff' : '#ff9f4a';

  const shimmerBands = useMemo(() => {
    return Array.from({length: 14}, (_, i) => {
      const t = i / 13;
      return {
        z: -15 - t * 62,
        w: 2.8 + t * 14.0,
        d: 0.42 + t * 0.85,
        xOff: Math.sin(i * 1.7) * (0.4 + t * 2.2),
        phase: i * 0.72,
      };
    });
  }, []);

  return (
    <group>
      {/* Deep seabed-tinting underlayer */}
      <mesh position={[0, -0.82, -62]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[220, 112]} />
        <meshStandardMaterial color={waterBaseColor} roughness={0.62} metalness={0.18} />
      </mesh>

      {/* Animated reflective ocean surface */}
      <mesh geometry={waveGeo} receiveShadow>
        <meshStandardMaterial
          color={waterSurfaceColor}
          roughness={0.17}
          metalness={0.38}
          transparent
          opacity={0.86}
        />
      </mesh>

      {/* Glistening sun/moon reflection path stretching toward horizon */}
      {shimmerBands.map((band, i) => {
        const pulse = 0.55 + 0.45 * Math.sin(timeSec * 2.2 + band.phase);
        const shiftX = Math.sin(timeSec * 0.9 + band.phase) * 0.45;
        return (
          <mesh
            key={i}
            position={[-6.5 + band.xOff + shiftX, -0.44, band.z]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[band.w * (0.88 + pulse * 0.2), band.d]} />
            <meshStandardMaterial
              color={glintColor}
              emissive={glintEmissive}
              emissiveIntensity={
                mood === 'night'
                  ? 0.45 * pulse
                  : mood === 'day'
                    ? 0.35 * pulse
                    : 1.05 * pulse
              }
              roughness={0.15}
              transparent
              opacity={mood === 'night' ? 0.24 * pulse : 0.34 * pulse}
              depthWrite={false}
            />
          </mesh>
        );
      })}

      {/* Animated scalloped shoreline foam ribbons */}
      {foamGeos.map((geo, i) => {
        const cycle = (timeSec * 0.48 + i * 0.33) % 1;
        const surgeZ = -10.8 + Math.sin(cycle * Math.PI) * 1.95 - i * 1.15;
        const alpha = Math.sin(cycle * Math.PI) * (i === 0 ? 0.72 : 0.44);
        return (
          <mesh key={i} geometry={geo} position={[0, -0.49 + i * 0.015, surgeZ]}>
            <meshStandardMaterial
              color="#fff9ef"
              emissive={mood === 'sunset' ? '#ffd9b0' : '#dceeff'}
              emissiveIntensity={mood === 'night' ? 0.06 : 0.22}
              roughness={0.62}
              transparent
              opacity={Math.max(0.08, alpha)}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/** Raised wooden boardwalk pier on cylindrical pilings, rope rails, string lights & benches. */
const BoardwalkPier: React.FC<{mood: 'sunset' | 'day' | 'night'}> = ({mood}) => {
  const pierX = 7.4;
  const deckW = 5.8;
  const deckTopY = 1.6;
  const deckThick = 0.28;
  const deckCenterY = deckTopY - deckThick / 2;
  const halfW = deckW / 2;
  const zStart = 4.5;
  const zEnd = -25.0;
  const mainLen = zStart - zEnd;
  const mainCenterZ = (zStart + zEnd) / 2;

  const pilingZList = [4.0, -1.2, -6.4, -11.6, -16.8, -22.0, -25.2];
  const lampZList = [3.6, -3.4, -10.4, -17.4, -24.4];
  const railZList = [4.0, 0.2, -3.6, -7.4, -11.2, -15.0, -18.8, -22.6, -25.0];
  const isLit = mood !== 'day';

  const plankBands = useMemo(() => {
    const out: {z: number; tone: string}[] = [];
    const tones = ['#966742', '#8c5e3a', '#a17049', '#835735'];
    for (let i = 0; i < 42; i++) {
      const z = zStart - 0.35 - i * 0.7;
      if (z < zEnd - 0.2) break;
      out.push({z, tone: tones[i % tones.length]});
    }
    return out;
  }, []);

  return (
    <group>
      {/* Main planked deck base + subtle individual raised plank variation */}
      <RBox args={[deckW, deckThick, mainLen]} radius={0.08} position={[pierX, deckCenterY, mainCenterZ]}>
        <NoiseMaterial kind="wood" color="#8c5f3b" repeat={[3, 12]} roughness={0.84} bumpScale={0.1} />
      </RBox>
      {plankBands.map((p, idx) => (
        <RBox
          key={idx}
          args={[deckW - 0.42, 0.16, 0.56]}
          radius={0.08}
          position={[pierX, deckTopY - 0.05, p.z]}
          castShadow={false}
        >
          <NoiseMaterial kind="wood" color={p.tone} repeat={[2, 1]} roughness={0.82} bumpScale={0.08} />
        </RBox>
      ))}

      {/* Raised side curb timbers */}
      {[-1, 1].map((side) => (
        <RBox
          key={side}
          args={[0.28, 0.24, mainLen]}
          radius={0.08}
          position={[pierX + side * (halfW - 0.14), deckTopY + 0.08, mainCenterZ]}
        >
          <NoiseMaterial kind="wood" color="#6b4428" repeat={[1, 10]} roughness={0.86} />
        </RBox>
      ))}

      {/* Under-deck longitudinal stringer beams */}
      {[-2.2, 0, 2.2].map((ox) => (
        <RBox
          key={ox}
          args={[0.32, 0.42, mainLen + 0.4]}
          radius={0.08}
          position={[pierX + ox, deckTopY - 0.46, mainCenterZ]}
        >
          <NoiseMaterial kind="bark" color="#5c3c24" repeat={[1, 10]} roughness={0.9} />
        </RBox>
      ))}

      {/* Widened Pier-End Lookout Platform */}
      <RBox args={[7.8, deckThick, 5.2]} radius={0.09} position={[pierX, deckCenterY, -27.5]}>
        <NoiseMaterial kind="wood" color="#8c5f3b" repeat={[4, 3]} roughness={0.84} bumpScale={0.1} />
      </RBox>
      {[-3.2, 3.2].map((ox) => (
        <group key={ox} position={[pierX + ox, 0, -29.2]}>
          <mesh position={[0, -1.1, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.28, 0.31, 6.2, 14]} />
            <NoiseMaterial kind="bark" color="#5e4028" repeat={[2, 4]} roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.58, 0]}>
            <cylinderGeometry args={[0.325, 0.325, 0.72, 12]} />
            <NoiseMaterial kind="bark" color="#2d3326" roughness={0.62} />
          </mesh>
        </group>
      ))}

      {/* Cylindrical wooden pilings & cross-beams descending into sand/seabed */}
      {pilingZList.map((pz, idx) => (
        <group key={idx}>
          <RBox
            args={[deckW + 0.35, 0.36, 0.36]}
            radius={0.08}
            position={[pierX, deckTopY - 0.56, pz]}
          >
            <NoiseMaterial kind="bark" color="#543620" repeat={[2, 1]} roughness={0.9} />
          </RBox>
          {[-2.35, 2.35].map((ox) => (
            <group key={ox} position={[pierX + ox, 0, pz]}>
              <mesh position={[0, -1.15, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.26, 0.29, 6.2, 14]} />
                <NoiseMaterial kind="bark" color="#634329" repeat={[2, 4]} roughness={0.9} />
              </mesh>
              {/* Wet dark tidal collar */}
              {pz < -7.5 && (
                <mesh position={[0, -0.56, 0]}>
                  <cylinderGeometry args={[0.305, 0.305, 0.76, 12]} />
                  <NoiseMaterial kind="bark" color="#2c3325" roughness={0.55} />
                </mesh>
              )}
              {/* Rounded cap sticking slightly above railing corner / deck */}
              <mesh position={[0, deckTopY + 0.2, 0]} castShadow>
                <cylinderGeometry args={[0.27, 0.28, 0.42, 14]} />
                <NoiseMaterial kind="bark" color="#785234" roughness={0.86} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Entry Wooden Steps from beach sand (z = 7.3, y = 0.0) up to pier (z = 4.5, y = 1.60) */}
      <group>
        {Array.from({length: 8}, (_, i) => {
          const stepH = 0.2;
          const stepY = (i + 1) * stepH;
          const stepZ = 7.12 - i * 0.36;
          return (
            <RBox
              key={i}
              args={[deckW - 1.0, stepY, 0.38]}
              radius={0.08}
              position={[pierX, stepY / 2, stepZ]}
            >
              <NoiseMaterial
                kind="wood"
                color={i % 2 === 0 ? '#966640' : '#8a5d39'}
                repeat={[2, 1]}
                roughness={0.84}
              />
            </RBox>
          );
        })}
        {/* Step side handrails */}
        {[-1, 1].map((side) => {
          const rx = pierX + side * (halfW - 0.34);
          return (
            <group key={side}>
              <RBox args={[0.22, 1.45, 0.22]} radius={0.08} position={[rx, 0.72, 7.15]}>
                <NoiseMaterial kind="wood" color="#744b2d" roughness={0.84} />
              </RBox>
              <RBox
                args={[0.2, 0.2, 3.25]}
                radius={0.08}
                position={[rx, 2.02, 5.75]}
                rotation={[0.51, 0, 0]}
              >
                <NoiseMaterial kind="wood" color="#8c5f3a" roughness={0.82} />
              </RBox>
            </group>
          );
        })}
      </group>

      {/* Rounded Railing Posts, Wood Handrails & Catenary Nautical Rope Rails */}
      {[-1, 1].map((side) => {
        const rx = pierX + side * (halfW - 0.22);
        return (
          <group key={side}>
            {railZList.map((rz, idx) => (
              <group key={idx} position={[rx, deckTopY, rz]}>
                <RBox args={[0.22, 1.32, 0.22]} radius={0.08} position={[0, 0.66, 0]}>
                  <NoiseMaterial kind="wood" color="#754b2c" roughness={0.85} />
                </RBox>
                <mesh position={[0, 1.38, 0]} castShadow>
                  <sphereGeometry args={[0.13, 10, 10]} />
                  <NoiseMaterial kind="wood" color="#8f613d" roughness={0.82} />
                </mesh>
              </group>
            ))}
            {/* Continuous wooden top handrail */}
            <RBox
              args={[0.22, 0.18, mainLen - 0.3]}
              radius={0.08}
              position={[rx, deckTopY + 1.24, mainCenterZ]}
            >
              <NoiseMaterial kind="wood" color="#996842" repeat={[1, 12]} roughness={0.8} />
            </RBox>
            {/* Sagging catenary nautical rope mid-rails */}
            {railZList.slice(0, -1).map((rz, idx) => {
              const nextZ = railZList[idx + 1];
              return (
                <group key={idx}>
                  <CatenaryTube
                    start={[rx, deckTopY + 0.78, rz]}
                    end={[rx, deckTopY + 0.78, nextZ]}
                    sag={0.22}
                    tubeRadius={0.055}
                    color="#c7ab7e"
                  />
                  <CatenaryTube
                    start={[rx, deckTopY + 0.42, rz]}
                    end={[rx, deckTopY + 0.42, nextZ]}
                    sag={0.14}
                    tubeRadius={0.05}
                    color="#b99c70"
                  />
                </group>
              );
            })}
          </group>
        );
      })}

      {/* Pier-End Back Railing + Red/White Lifebuoy Ring + Benches */}
      <RBox args={[7.4, 0.2, 0.22]} radius={0.08} position={[pierX, deckTopY + 1.24, -29.85]}>
        <NoiseMaterial kind="wood" color="#996842" repeat={[4, 1]} roughness={0.8} />
      </RBox>
      {[-3.6, -1.2, 1.2, 3.6].map((ox) => (
        <RBox key={ox} args={[0.22, 1.32, 0.22]} radius={0.08} position={[pierX + ox, deckTopY + 0.66, -29.85]}>
          <NoiseMaterial kind="wood" color="#754b2c" roughness={0.85} />
        </RBox>
      ))}
      <CatenaryTube
        start={[pierX - 3.6, deckTopY + 0.72, -29.85]}
        end={[pierX + 3.6, deckTopY + 0.72, -29.85]}
        sag={0.24}
        tubeRadius={0.055}
        color="#c7ab7e"
      />
      {/* Lifebuoy ring on pier-end railing */}
      <group position={[pierX - 1.2, deckTopY + 0.85, -29.68]}>
        <mesh rotation={[0, 0, 0]} castShadow>
          <torusGeometry args={[0.38, 0.11, 10, 22]} />
          <NoiseMaterial kind="fabric" color="#f3efe6" roughness={0.78} />
        </mesh>
        {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((ang, i) => (
          <mesh
            key={i}
            position={[Math.cos(ang) * 0.38, Math.sin(ang) * 0.38, 0]}
            rotation={[0, 0, ang]}
          >
            <cylinderGeometry args={[0.118, 0.118, 0.16, 10]} />
            <NoiseMaterial kind="fabric" color="#d9483b" roughness={0.78} />
          </mesh>
        ))}
      </group>
      {/* Pier-end wooden bench */}
      <group position={[pierX + 1.8, deckTopY, -28.4]} rotation={[0, -0.25, 0]}>
        <RBox args={[2.2, 0.18, 0.72]} radius={0.08} position={[0, 0.62, 0]}>
          <NoiseMaterial kind="wood" color="#7c4f2e" roughness={0.84} />
        </RBox>
        <RBox args={[2.2, 0.68, 0.18]} radius={0.08} position={[0, 1.04, -0.3]}>
          <NoiseMaterial kind="wood" color="#7c4f2e" roughness={0.84} />
        </RBox>
        {[-0.86, 0.86].map((lx) => (
          <RBox key={lx} args={[0.18, 0.62, 0.62]} radius={0.08} position={[lx, 0.31, 0]}>
            <NoiseMaterial kind="metal" color="#364152" metalness={0.55} roughness={0.42} />
          </RBox>
        ))}
      </group>

      {/* Overhead String Light Posts, Draped Cables & Glowing Warm Bulbs */}
      {lampZList.map((lz, idx) => (
        <group key={idx}>
          {[-1, 1].map((side) => {
            const px = pierX + side * (halfW - 0.22);
            return (
              <group key={side} position={[px, deckTopY, lz]}>
                <mesh position={[0, 2.35, 0]} castShadow>
                  <cylinderGeometry args={[0.11, 0.135, 4.7, 12]} />
                  <NoiseMaterial kind="wood" color="#5b3a22" roughness={0.86} />
                </mesh>
                <mesh position={[0, 4.72, 0]}>
                  <sphereGeometry args={[0.14, 10, 10]} />
                  <NoiseMaterial kind="metal" color="#c9963e" metalness={0.72} roughness={0.3} />
                </mesh>
              </group>
            );
          })}
          {/* Cross-pier string light cable + bulbs (high clearance y >= 5.65 above pier deck 1.60) */}
          <CatenaryTube
            start={[pierX - (halfW - 0.22), deckTopY + 4.55, lz]}
            end={[pierX + (halfW - 0.22), deckTopY + 4.55, lz]}
            sag={0.5}
            tubeRadius={0.025}
            color="#22252b"
            roughness={0.65}
          />
          {[-1.85, -0.92, 0, 0.92, 1.85].map((ox, bi) => {
            const t = (ox + (halfW - 0.22)) / (2 * (halfW - 0.22));
            const drop = 4 * t * (1 - t) * 0.5;
            return (
              <mesh key={bi} position={[pierX + ox, deckTopY + 4.44 - drop, lz]}>
                <sphereGeometry args={[0.11, 10, 10]} />
                <meshStandardMaterial
                  color="#fff6d6"
                  emissive="#ffbd59"
                  emissiveIntensity={isLit ? 2.4 : 0.45}
                />
              </mesh>
            );
          })}
        </group>
      ))}
      {/* Longitudinal side string-light cables connecting posts */}
      {lampZList.slice(0, -1).map((lz, idx) => {
        const nz = lampZList[idx + 1];
        return [-1, 1].map((side) => {
          const px = pierX + side * (halfW - 0.22);
          return (
            <group key={`${idx}-${side}`}>
              <CatenaryTube
                start={[px, deckTopY + 4.55, lz]}
                end={[px, deckTopY + 4.55, nz]}
                sag={0.44}
                tubeRadius={0.025}
                color="#22252b"
                roughness={0.65}
              />
              {[0.25, 0.5, 0.75].map((t, bi) => {
                const bz = THREE.MathUtils.lerp(lz, nz, t);
                const drop = 4 * t * (1 - t) * 0.44;
                return (
                  <mesh key={bi} position={[px, deckTopY + 4.44 - drop, bz]}>
                    <sphereGeometry args={[0.095, 10, 10]} />
                    <meshStandardMaterial
                      color="#fff6d6"
                      emissive="#ffbd59"
                      emissiveIntensity={isLit ? 2.2 : 0.4}
                    />
                  </mesh>
                );
              })}
            </group>
          );
        });
      })}

      {/* Gentle warm practical light pools along the pier at sunset/night */}
      {isLit && (
        <>
          <pointLight
            position={[pierX, deckTopY + 3.8, -1.5]}
            color="#ffba66"
            intensity={mood === 'night' ? 18 : 11}
            distance={14}
            decay={2}
          />
          <pointLight
            position={[pierX, deckTopY + 3.8, -16.0]}
            color="#ffba66"
            intensity={mood === 'night' ? 20 : 12}
            distance={16}
            decay={2}
          />
        </>
      )}
    </group>
  );
};

/** Iconic wooden beach lifeguard tower with splayed stilts, wraparound deck, angled ladder & pitched roof. */
const LifeguardTower: React.FC<{position: [number, number, number]; rotationY?: number}> = ({
  position,
  rotationY = 0,
}) => {
  const deckY = 2.55;
  const legs: {top: [number, number]; bot: [number, number]}[] = [
    {top: [-1.15, -1.15], bot: [-1.42, -1.42]},
    {top: [1.15, -1.15], bot: [1.42, -1.42]},
    {top: [-1.15, 1.15], bot: [-1.42, 1.42]},
    {top: [1.15, 1.15], bot: [1.42, 1.42]},
  ];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Splayed sturdy legs + sand footing pads */}
      {legs.map((leg, i) => {
        const dx = leg.top[0] - leg.bot[0];
        const dz = leg.top[1] - leg.bot[1];
        const midX = (leg.top[0] + leg.bot[0]) / 2;
        const midZ = (leg.top[1] + leg.bot[1]) / 2;
        const len = Math.sqrt(dx * dx + deckY * deckY + dz * dz);
        return (
          <group key={i}>
            <RBox args={[0.56, 0.24, 0.56]} radius={0.08} position={[leg.bot[0], 0.04, leg.bot[1]]}>
              <NoiseMaterial kind="concrete" color="#b6ab9c" roughness={0.92} />
            </RBox>
            <RBox
              args={[0.26, len, 0.26]}
              radius={0.08}
              position={[midX, deckY / 2, midZ]}
              rotation={[-dz / deckY, 0, -dx / deckY]}
            >
              <NoiseMaterial kind="wood" color="#966a45" roughness={0.86} />
            </RBox>
          </group>
        );
      })}

      {/* Cross braces */}
      {[-1.26, 1.26].map((zOff, i) => (
        <RBox key={i} args={[2.7, 0.2, 0.18]} radius={0.08} position={[0, 1.28, zOff]}>
          <NoiseMaterial kind="wood" color="#825a3a" roughness={0.88} />
        </RBox>
      ))}
      {[-1.26, 1.26].map((xOff, i) => (
        <RBox key={i} args={[0.18, 0.2, 2.7]} radius={0.08} position={[xOff, 1.28, 0]}>
          <NoiseMaterial kind="wood" color="#825a3a" roughness={0.88} />
        </RBox>
      ))}

      {/* Raised lookout deck */}
      <RBox args={[3.9, 0.28, 3.9]} radius={0.09} position={[0, deckY - 0.08, 0]}>
        <NoiseMaterial kind="wood" color="#a17650" repeat={[3, 3]} roughness={0.84} />
      </RBox>

      {/* Deck railings (front center left open for angled ladder!) */}
      <RBox args={[3.72, 0.18, 0.18]} radius={0.08} position={[0, deckY + 1.02, -1.78]}>
        <NoiseMaterial kind="wood" color="#f0ece3" roughness={0.8} />
      </RBox>
      {[-1.78, 1.78].map((rx) => (
        <RBox key={rx} args={[0.18, 0.18, 3.72]} radius={0.08} position={[rx, deckY + 1.02, 0]}>
          <NoiseMaterial kind="wood" color="#f0ece3" roughness={0.8} />
        </RBox>
      ))}
      {[-1.2, 1.2].map((fx) => (
        <RBox key={fx} args={[1.32, 0.18, 0.18]} radius={0.08} position={[fx, deckY + 1.02, 1.78]}>
          <NoiseMaterial kind="wood" color="#f0ece3" roughness={0.8} />
        </RBox>
      ))}
      {[
        [-1.78, -1.78],
        [1.78, -1.78],
        [-1.78, 1.78],
        [1.78, 1.78],
        [-0.58, 1.78],
        [0.58, 1.78],
      ].map(([px, pz], i) => (
        <RBox key={i} args={[0.2, 1.08, 0.2]} radius={0.08} position={[px, deckY + 0.54, pz]}>
          <NoiseMaterial kind="wood" color="#f0ece3" roughness={0.8} />
        </RBox>
      ))}

      {/* Classic red & cream lifeguard booth cabin */}
      <RBox args={[2.35, 1.08, 2.35]} radius={0.09} position={[0, deckY + 0.56, -0.15]}>
        <NoiseMaterial kind="wood" color="#ece8de" repeat={[2, 1]} roughness={0.82} />
      </RBox>
      {/* Crisp coastal red stripe band */}
      <RBox args={[2.44, 0.34, 2.44]} radius={0.08} position={[0, deckY + 0.88, -0.15]}>
        <NoiseMaterial kind="wood" color="#cc443f" repeat={[2, 1]} roughness={0.78} />
      </RBox>
      {/* Shaded interior core */}
      <RBox args={[1.92, 1.12, 1.92]} radius={0.08} position={[0, deckY + 1.62, -0.15]} castShadow={false}>
        <meshStandardMaterial color="#1f252e" roughness={0.92} />
      </RBox>
      {/* Window corner posts */}
      {[
        [-1.04, -1.19],
        [1.04, -1.19],
        [-1.04, 0.89],
        [1.04, 0.89],
      ].map(([px, pz], i) => (
        <RBox key={i} args={[0.22, 1.24, 0.22]} radius={0.08} position={[px, deckY + 1.68, pz]}>
          <NoiseMaterial kind="wood" color="#f2efe8" roughness={0.78} />
        </RBox>
      ))}

      {/* Pitched Coastal Red Roof with generous eaves */}
      <RBox
        args={[3.5, 0.24, 2.25]}
        radius={0.09}
        position={[0, deckY + 2.6, -1.0]}
        rotation={[-0.36, 0, 0]}
      >
        <NoiseMaterial kind="roof" color="#b8423a" repeat={[3, 2]} roughness={0.8} />
      </RBox>
      <RBox
        args={[3.5, 0.24, 2.25]}
        radius={0.09}
        position={[0, deckY + 2.6, 0.7]}
        rotation={[0.36, 0, 0]}
      >
        <NoiseMaterial kind="roof" color="#b8423a" repeat={[3, 2]} roughness={0.8} />
      </RBox>
      <RBox args={[3.58, 0.26, 0.28]} radius={0.09} position={[0, deckY + 2.98, -0.15]}>
        <NoiseMaterial kind="wood" color="#f2efe8" roughness={0.78} />
      </RBox>

      {/* Angled Wooden Ladder reaching cleanly from sand (y=0) to front deck opening */}
      <group position={[0, 1.28, 2.58]} rotation={[-0.44, 0, 0]}>
        {[-0.44, 0.44].map((lx) => (
          <RBox key={lx} args={[0.18, 3.05, 0.2]} radius={0.08} position={[lx, 0, 0]}>
            <NoiseMaterial kind="wood" color="#91643f" roughness={0.85} />
          </RBox>
        ))}
        {Array.from({length: 7}, (_, i) => (
          <RBox
            key={i}
            args={[0.88, 0.16, 0.16]}
            radius={0.08}
            position={[0, -1.1 + i * 0.37, 0]}
          >
            <NoiseMaterial kind="wood" color="#a87a52" roughness={0.82} />
          </RBox>
        ))}
      </group>

      {/* Red Rescue Buoy + Lifebuoy Ring accents */}
      <mesh position={[1.25, deckY + 0.65, 1.9]} rotation={[0, 0, 0.2]} castShadow>
        <capsuleGeometry args={[0.13, 0.56, 8, 12]} />
        <NoiseMaterial kind="fabric" color="#e04338" roughness={0.5} />
      </mesh>
      <mesh position={[-1.92, deckY + 0.62, 0.2]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <torusGeometry args={[0.36, 0.1, 10, 20]} />
        <NoiseMaterial kind="fabric" color="#f3efe6" roughness={0.75} />
      </mesh>
    </group>
  );
};

/** Striped coastal beach umbrella with curved wedge canopy + wood pole + finial. */
const BeachUmbrella: React.FC<{
  position: [number, number, number];
  stripeA: string;
  stripeB?: string;
  tilt?: [number, number, number];
  scale?: number;
}> = ({position, stripeA, stripeB = '#f4eee2', tilt = [0.16, 0, -0.1], scale = 1}) => {
  const wedges = useMemo(() => Array.from({length: 8}, (_, i) => i), []);
  return (
    <group position={position} rotation={tilt} scale={scale}>
      {/* Sand base collar */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[0.24, 0.36, 0.22, 12]} />
        <NoiseMaterial kind="stucco" color="#d4ab7a" roughness={0.94} />
      </mesh>
      {/* Timber pole rising cleanly into canopy peak */}
      <mesh position={[0, 1.72, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.085, 3.48, 12]} />
        <NoiseMaterial kind="wood" color="#91633c" roughness={0.82} />
      </mesh>
      {/* Alternating scalloped striped dome wedges + inner ceiling shell so underside reads solid */}
      <group position={[0, 2.38, 0]} scale={[1, 0.48, 1]}>
        {wedges.map((idx) => (
          <mesh key={idx} castShadow receiveShadow>
            <sphereGeometry
              args={[
                2.05,
                6,
                10,
                idx * (Math.PI / 4),
                Math.PI / 4 + 0.015,
                0,
                Math.PI * 0.37,
              ]}
            />
            <NoiseMaterial
              kind="fabric"
              color={idx % 2 === 0 ? stripeA : stripeB}
              repeat={[1, 1]}
              roughness={0.88}
            />
          </mesh>
        ))}
        {/* Underside solid cream liner so upward camera shots never cull inside canopy */}
        <mesh scale={[-0.985, 0.985, 0.985]}>
          <sphereGeometry args={[2.05, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.37]} />
          <NoiseMaterial kind="fabric" color="#e8dfd0" roughness={0.92} />
        </mesh>
      </group>
      {/* Rounded timber finial crowning canopy peak */}
      <mesh position={[0, 3.42, 0]}>
        <sphereGeometry args={[0.14, 10, 10]} />
        <NoiseMaterial kind="wood" color="#785032" roughness={0.8} />
      </mesh>
    </group>
  );
};

/** Rounded wooden beach lounge chair with striped towel cushion. */
const BeachLoungeChair: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  towelColor: string;
}> = ({position, rotationY = 0, towelColor}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Grounded sled legs */}
    {[-0.46, 0.46].map((lx) => (
      <RBox key={lx} args={[0.18, 0.36, 2.1]} radius={0.08} position={[lx, 0.18, 0]}>
        <NoiseMaterial kind="wood" color="#9b6e46" roughness={0.84} />
      </RBox>
    ))}
    {/* Seat frame */}
    <RBox args={[1.18, 0.18, 1.5]} radius={0.08} position={[0, 0.42, -0.32]}>
      <NoiseMaterial kind="wood" color="#aa7a50" roughness={0.82} />
    </RBox>
    {/* Reclined backrest */}
    <RBox
      args={[1.18, 0.18, 1.08]}
      radius={0.08}
      position={[0, 0.78, 0.72]}
      rotation={[0.62, 0, 0]}
    >
      <NoiseMaterial kind="wood" color="#aa7a50" roughness={0.82} />
    </RBox>
    {/* Striped fabric cushion & towel accent */}
    <RBox args={[1.02, 0.16, 1.4]} radius={0.08} position={[0, 0.54, -0.32]}>
      <NoiseMaterial kind="fabric" color={towelColor} repeat={[2, 2]} roughness={0.9} />
    </RBox>
    <RBox
      args={[1.02, 0.16, 0.96]}
      radius={0.08}
      position={[0, 0.88, 0.66]}
      rotation={[0.62, 0, 0]}
    >
      <NoiseMaterial kind="fabric" color={towelColor} repeat={[2, 1]} roughness={0.9} />
    </RBox>
    <RBox
      args={[1.04, 0.18, 0.28]}
      radius={0.08}
      position={[0, 0.56, -0.52]}
      castShadow={false}
    >
      <NoiseMaterial kind="fabric" color="#f5efe2" roughness={0.9} />
    </RBox>
    {/* Rolled head pillow */}
    <mesh position={[0, 1.18, 0.96]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.13, 0.13, 0.84, 12]} />
      <NoiseMaterial kind="fabric" color="#f5efe2" roughness={0.9} />
    </mesh>
  </group>
);

/** Retro rounded insulated beach cooler. */
const BeachCooler: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  bodyColor: string;
}> = ({position, rotationY = 0, bodyColor}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <RBox args={[1.18, 0.68, 0.74]} radius={0.11} position={[0, 0.34, 0]}>
      <NoiseMaterial kind="metal" color={bodyColor} roughness={0.38} metalness={0.08} />
    </RBox>
    <RBox args={[1.24, 0.22, 0.8]} radius={0.09} position={[0, 0.74, 0]}>
      <NoiseMaterial kind="stucco" color="#f4f2ec" roughness={0.36} metalness={0.04} />
    </RBox>
    {/* Metal front latch */}
    <RBox args={[0.18, 0.2, 0.16]} radius={0.08} position={[0, 0.58, 0.36]}>
      <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.82} roughness={0.28} />
    </RBox>
    {/* Side handles */}
    {[-0.63, 0.63].map((hx) => (
      <RBox key={hx} args={[0.16, 0.18, 0.34]} radius={0.08} position={[hx, 0.5, 0]}>
        <NoiseMaterial kind="stucco" color="#eef2f6" roughness={0.44} />
      </RBox>
    ))}
  </group>
);

/** Curved ringed palm tree with rounded arching bevelled frond clusters and gentle sea-breeze sway. */
const CurvedPalmTree: React.FC<{
  position: [number, number, number];
  height: number;
  leanX: number;
  leanZ: number;
  phase: number;
  timeSec: number;
}> = ({position, height, leanX, leanZ, phase, timeSec}) => {
  const segments = 11;
  const {trunkNodes, crownPos, frondGeo} = useMemo(() => {
    const nodes: {pos: [number, number, number]; rot: [number, number, number]; rBot: number; rTop: number; h: number}[] = [];
    let cx = 0;
    let cy = 0;
    let cz = 0;
    const segH = height / segments;

    for (let i = 0; i < segments; i++) {
      const t = i / segments;
      const curveFactor = Math.pow(t, 1.35);
      const dx = leanX * (0.35 + curveFactor * 1.15);
      const dz = leanZ * (0.35 + curveFactor * 1.15);
      const dy = segH * 0.96;
      const rBot = THREE.MathUtils.lerp(0.42, 0.18, t);
      const rTop = THREE.MathUtils.lerp(0.39, 0.16, (i + 1) / segments);
      nodes.push({
        pos: [cx + dx * 0.5, cy + dy * 0.5, cz + dz * 0.5],
        rot: [Math.atan2(dz, dy), 0, -Math.atan2(dx, dy)],
        rBot,
        rTop,
        h: Math.sqrt(dx * dx + dy * dy + dz * dz) * 1.16,
      });
      cx += dx;
      cy += dy;
      cz += dz;
    }

    // Smooth curved rounded palm frond blade via ExtrudeGeometry with bevels.
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.85, 0.62, 1.9, 0.54);
    shape.quadraticCurveTo(2.95, 0.42, 3.65, 0.0);
    shape.quadraticCurveTo(2.95, -0.42, 1.9, -0.54);
    shape.quadraticCurveTo(0.85, -0.62, 0, 0);

    const extruded = new THREE.ExtrudeGeometry(shape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.06,
      bevelThickness: 0.06,
    });
    extruded.rotateX(Math.PI / 2);
    // Gentle downward arch along frond length (+X).
    const pos = extruded.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const fx = pos.getX(i);
      const fy = pos.getY(i);
      const droop = -0.145 * fx * fx + 0.36 * fx;
      pos.setY(i, fy + droop);
    }
    extruded.computeVertexNormals();

    return {trunkNodes: nodes, crownPos: [cx, cy, cz] as [number, number, number], frondGeo: extruded};
  }, [height, leanX, leanZ]);

  useEffect(() => () => frondGeo.dispose(), [frondGeo]);

  const swayZ = Math.sin(timeSec * 1.05 + phase) * 0.032;
  const swayX = Math.cos(timeSec * 0.8 + phase * 1.3) * 0.024;
  const frondSpecs = [
    {yaw: 0.0, pitch: -0.22, s: 1.05, c: '#367c3c'},
    {yaw: 0.82, pitch: -0.05, s: 0.98, c: '#3f8c45'},
    {yaw: 1.65, pitch: -0.28, s: 1.08, c: '#2f6d36'},
    {yaw: 2.48, pitch: -0.08, s: 0.95, c: '#449449'},
    {yaw: 3.32, pitch: -0.24, s: 1.04, c: '#337639'},
    {yaw: 4.15, pitch: -0.04, s: 0.96, c: '#3f8b44'},
    {yaw: 4.98, pitch: -0.26, s: 1.06, c: '#2f6f35'},
    {yaw: 5.72, pitch: 0.14, s: 0.82, c: '#4a9f4e'},
    {yaw: 2.1, pitch: 0.24, s: 0.72, c: '#51a655'},
  ];

  return (
    <group position={position}>
      {/* Sand root mound */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <sphereGeometry args={[0.92, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <NoiseMaterial kind="stucco" color="#d4aa77" roughness={0.94} />
      </mesh>
      {trunkNodes.map((n, i) => (
        <mesh key={i} position={n.pos} rotation={n.rot} castShadow receiveShadow>
          <cylinderGeometry args={[n.rTop, n.rBot, n.h, 12]} />
          <NoiseMaterial
            kind="bark"
            color={i % 2 === 0 ? '#7d5a3e' : '#6e4e35'}
            repeat={[2, 1]}
            roughness={0.9}
          />
        </mesh>
      ))}
      <group position={crownPos} rotation={[swayX, 0, swayZ]}>
        {/* Coconuts cluster */}
        {[
          [0.24, -0.14, 0.16],
          [-0.22, -0.16, 0.18],
          [0.05, -0.18, -0.24],
        ].map(([cx, cy, cz], i) => (
          <mesh key={i} position={[cx, cy, cz]} castShadow>
            <sphereGeometry args={[0.19, 10, 10]} />
            <NoiseMaterial kind="bark" color="#5c3b20" roughness={0.86} />
          </mesh>
        ))}
        {/* Rounded lush fronds */}
        {frondSpecs.map((f, i) => (
          <mesh
            key={i}
            geometry={frondGeo}
            rotation={[0, f.yaw, f.pitch + Math.sin(timeSec * 1.4 + phase + i) * 0.025]}
            scale={f.s}
            castShadow
            receiveShadow
          >
            <NoiseMaterial kind="foliage" color={f.c} repeat={[2, 1]} roughness={0.82} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** Wooden beach surfboard rack holding four smooth extruded surfboards. */
const SurfboardRack: React.FC<{position: [number, number, number]; rotationY?: number}> = ({
  position,
  rotationY = 0,
}) => {
  const boardGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 1.55);
    s.quadraticCurveTo(0.42, 1.15, 0.44, 0.2);
    s.quadraticCurveTo(0.42, -0.95, 0.26, -1.45);
    s.quadraticCurveTo(0, -1.55, -0.26, -1.45);
    s.quadraticCurveTo(-0.42, -0.95, -0.44, 0.2);
    s.quadraticCurveTo(-0.42, 1.15, 0, 1.55);

    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.1,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.045,
      bevelThickness: 0.04,
    });
    g.center();
    return g;
  }, []);

  useEffect(() => () => boardGeo.dispose(), [boardGeo]);

  const boards = [
    {x: -1.12, c: '#2fa89c', stripe: '#f5f0e6', tilt: -0.04},
    {x: -0.38, c: '#eb6c4e', stripe: '#ffe5ad', tilt: 0.03},
    {x: 0.36, c: '#eab308', stripe: '#fff9e6', tilt: -0.02},
    {x: 1.1, c: '#2563eb', stripe: '#f4f6fb', tilt: 0.05},
  ];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Base sled rails slightly sunk (-0.08) so rack stays grounded on sloped sand */}
      {[-0.45, 0.45].map((rz) => (
        <RBox key={rz} args={[3.3, 0.22, 0.2]} radius={0.08} position={[0, 0.05, rz]}>
          <NoiseMaterial kind="wood" color="#7d5333" roughness={0.86} />
        </RBox>
      ))}
      {/* End A-frame posts */}
      {[-1.56, 1.56].map((px) => (
        <group key={px}>
          <RBox
            args={[0.2, 1.72, 0.2]}
            radius={0.08}
            position={[px, 0.88, 0.24]}
            rotation={[-0.22, 0, 0]}
          >
            <NoiseMaterial kind="wood" color="#8c5f3b" roughness={0.85} />
          </RBox>
          <RBox
            args={[0.2, 1.72, 0.2]}
            radius={0.08}
            position={[px, 0.88, -0.24]}
            rotation={[0.22, 0, 0]}
          >
            <NoiseMaterial kind="wood" color="#8c5f3b" roughness={0.85} />
          </RBox>
        </group>
      ))}
      {/* Padded horizontal crossbars */}
      <RBox args={[3.35, 0.18, 0.2]} radius={0.08} position={[0, 1.38, -0.08]}>
        <NoiseMaterial kind="fabric" color="#e8decb" roughness={0.88} />
      </RBox>
      <RBox args={[3.35, 0.18, 0.2]} radius={0.08} position={[0, 0.56, -0.08]}>
        <NoiseMaterial kind="fabric" color="#e8decb" roughness={0.88} />
      </RBox>

      {/* Four stylized retro surfboards */}
      {boards.map((b, i) => (
        <group key={i} position={[b.x, 1.56, 0.05]} rotation={[-0.14, 0, b.tilt]}>
          <mesh geometry={boardGeo} castShadow receiveShadow>
            <meshStandardMaterial color={b.c} roughness={0.28} metalness={0.08} />
          </mesh>
          {/* Center racing stripe */}
          <RBox args={[0.16, 2.7, 0.22]} radius={0.08} position={[0, 0.02, 0]} castShadow={false}>
            <meshStandardMaterial color={b.stripe} roughness={0.3} metalness={0.05} />
          </RBox>
        </group>
      ))}
    </group>
  );
};

/** Coastal wooden kiosk / snack stall silhouette with striped awning, warm counter & barstools. */
const BeachSnackKiosk: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  mood: 'sunset' | 'day' | 'night';
}> = ({position, rotationY = 0, mood}) => {
  const isLit = mood !== 'day';
  const stripes = Array.from({length: 6}, (_, i) => i);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Raised timber base deck */}
      <RBox args={[5.4, 0.24, 3.8]} radius={0.09} position={[0, 0.12, 0]}>
        <NoiseMaterial kind="wood" color="#8c5f3a" repeat={[3, 2]} roughness={0.84} />
      </RBox>

      {/* Lower counter walls */}
      <RBox args={[4.6, 1.24, 2.9]} radius={0.09} position={[0, 0.84, -0.15]}>
        <NoiseMaterial kind="wood" color="#3b7f82" repeat={[3, 1]} roughness={0.82} />
      </RBox>
      {/* Back upper wall & interior warm glow */}
      <RBox args={[4.6, 1.85, 0.34]} radius={0.09} position={[0, 2.38, -1.42]}>
        <NoiseMaterial kind="wood" color="#e8dcc6" repeat={[3, 1]} roughness={0.84} />
      </RBox>
      {[-2.14, 2.14].map((sx) => (
        <RBox key={sx} args={[0.34, 1.85, 2.9]} radius={0.09} position={[sx, 2.38, -0.15]}>
          <NoiseMaterial kind="wood" color="#e8dcc6" repeat={[2, 1]} roughness={0.84} />
        </RBox>
      ))}
      {/* Service counter top & front corner support posts */}
      <RBox args={[4.9, 0.22, 0.92]} radius={0.08} position={[0, 1.54, 1.15]}>
        <NoiseMaterial kind="wood" color="#b07c4f" repeat={[3, 1]} roughness={0.78} />
      </RBox>
      {[-2.14, 2.14].map((px) => (
        <RBox key={px} args={[0.24, 1.88, 0.24]} radius={0.08} position={[px, 2.48, 1.2]}>
          <NoiseMaterial kind="wood" color="#e8dcc6" roughness={0.82} />
        </RBox>
      ))}

      {/* Warm interior pendant glow */}
      {[-1.0, 1.0].map((lx) => (
        <mesh key={lx} position={[lx, 2.75, 0.2]}>
          <sphereGeometry args={[0.18, 10, 10]} />
          <meshStandardMaterial
            color="#fff4cc"
            emissive="#ffba55"
            emissiveIntensity={isLit ? 2.4 : 0.6}
          />
        </mesh>
      ))}
      {isLit && (
        <pointLight
          position={[0, 2.35, 0.8]}
          color="#ffba66"
          intensity={mood === 'night' ? 16 : 9}
          distance={10}
          decay={2}
        />
      )}

      {/* Abstract clean drink dispenser silhouette on counter */}
      <RBox args={[0.62, 0.68, 0.48]} radius={0.08} position={[-1.25, 1.98, 0.96]}>
        <NoiseMaterial kind="metal" color="#d97757" roughness={0.38} metalness={0.35} />
      </RBox>
      <mesh position={[1.1, 1.92, 0.92]} castShadow>
        <cylinderGeometry args={[0.24, 0.2, 0.56, 12]} />
        <NoiseMaterial kind="metal" color="#e2b45a" roughness={0.34} metalness={0.5} />
      </mesh>

      {/* Striped front awning */}
      <group position={[0, 2.98, 1.62]} rotation={[0.42, 0, 0]}>
        {stripes.map((s) => (
          <RBox
            key={s}
            args={[0.84, 0.18, 1.75]}
            radius={0.08}
            position={[-2.1 + s * 0.84, 0, 0]}
          >
            <NoiseMaterial
              kind="fabric"
              color={s % 2 === 0 ? '#dc5c46' : '#f4ecdc'}
              roughness={0.86}
            />
          </RBox>
        ))}
      </group>

      {/* Pitched shingled kiosk roof */}
      <RBox
        args={[5.6, 0.24, 2.4]}
        radius={0.09}
        position={[0, 3.65, -1.0]}
        rotation={[-0.28, 0, 0]}
      >
        <NoiseMaterial kind="roof" color="#6e4b34" repeat={[4, 2]} roughness={0.86} />
      </RBox>
      <RBox
        args={[5.6, 0.24, 2.4]}
        radius={0.09}
        position={[0, 3.65, 0.72]}
        rotation={[0.28, 0, 0]}
      >
        <NoiseMaterial kind="roof" color="#6e4b34" repeat={[4, 2]} roughness={0.86} />
      </RBox>
      <RBox args={[5.66, 0.24, 0.3]} radius={0.09} position={[0, 3.96, -0.14]}>
        <NoiseMaterial kind="wood" color="#5b3d29" roughness={0.86} />
      </RBox>

      {/* Two wooden counter barstools */}
      {[-1.05, 0.95].map((sx) => (
        <group key={sx} position={[sx, 0, 2.08]}>
          <mesh position={[0, 0.96, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.28, 0.16, 12]} />
            <NoiseMaterial kind="wood" color="#9e6d43" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.48, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.14, 0.92, 10]} />
            <NoiseMaterial kind="metal" color="#334155" metalness={0.65} roughness={0.38} />
          </mesh>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.26, 0.3, 0.12, 12]} />
            <NoiseMaterial kind="metal" color="#334155" metalness={0.65} roughness={0.38} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** Small tufts of coastal dune grass along onshore dunes & sand fences. */
const DuneGrassTuft: React.FC<{position: [number, number, number]; scale?: number}> = ({
  position,
  scale = 1,
}) => (
  <group position={position} scale={scale}>
    {[
      {r: [0.18, 0, 0.12], x: -0.14, h: 0.78},
      {r: [-0.14, 0.6, -0.22], x: 0.12, h: 0.68},
      {r: [0.1, 1.4, -0.16], x: 0.04, h: 0.85},
      {r: [-0.2, -0.5, 0.26], x: -0.05, h: 0.62},
    ].map((b, i) => (
      <mesh
        key={i}
        position={[b.x, b.h * 0.45, 0]}
        rotation={b.r as [number, number, number]}
      >
        <coneGeometry args={[0.09, b.h, 6]} />
        <NoiseMaterial kind="foliage" color={i % 2 === 0 ? '#6e8c54' : '#5e7a47'} roughness={0.9} />
      </mesh>
    ))}
  </group>
);

/** Distant atmospheric coastal headlands & tiny lighthouse silhouette on the horizon. */
const CoastalHeadlands: React.FC<{
  mood: 'sunset' | 'day' | 'night';
  timeSec: number;
}> = ({mood, timeSec}) => {
  const rockColA =
    mood === 'night' ? '#1c2438' : mood === 'day' ? '#6e8291' : '#5b4e63';
  const rockColB =
    mood === 'night' ? '#141a2b' : mood === 'day' ? '#5c6f80' : '#4a3f56';
  const capCol =
    mood === 'night' ? '#1c2b2c' : mood === 'day' ? '#517358' : '#4b4752';
  const beaconPulse = 0.55 + 0.45 * Math.sin(timeSec * 2.4);

  const mounds = [
    // Left coastal headland chain
    {pos: [-36, 0, -58] as [number, number, number], s: [18, 9.5, 11] as [number, number, number], c: rockColA},
    {pos: [-26, -0.5, -52] as [number, number, number], s: [10.5, 6.2, 8.2] as [number, number, number], c: rockColB},
    {pos: [-52, 0.5, -66] as [number, number, number], s: [22, 13.5, 13] as [number, number, number], c: rockColB},
    // Right coastal headland chain
    {pos: [34, 0, -56] as [number, number, number], s: [16, 8.8, 10] as [number, number, number], c: rockColA},
    {pos: [48, 0.5, -64] as [number, number, number], s: [22, 12.5, 14] as [number, number, number], c: rockColB},
    {pos: [24, -0.8, -50] as [number, number, number], s: [9.0, 4.4, 7.2] as [number, number, number], c: rockColA},
  ];

  return (
    <group>
      {mounds.map((m, i) => (
        <group key={i} position={m.pos}>
          <mesh scale={m.s} castShadow={false} receiveShadow={false}>
            <sphereGeometry args={[1, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <meshStandardMaterial color={m.c} roughness={0.94} />
          </mesh>
          <mesh
            position={[0, m.s[1] * 0.72, 0]}
            scale={[m.s[0] * 0.78, m.s[1] * 0.34, m.s[2] * 0.78]}
            castShadow={false}
          >
            <sphereGeometry args={[1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            <meshStandardMaterial color={capCol} roughness={0.95} />
          </mesh>
        </group>
      ))}

      {/* Distant headland lighthouse silhouette */}
      <group position={[-26.5, 5.65, -52.0]}>
        <mesh position={[0, 1.9, 0]}>
          <cylinderGeometry args={[0.52, 0.86, 4.2, 12]} />
          <meshStandardMaterial color="#f0e8dc" roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.6, 0]}>
          <cylinderGeometry args={[0.68, 0.74, 0.8, 12]} />
          <meshStandardMaterial color="#bd463d" roughness={0.85} />
        </mesh>
        <mesh position={[0, 4.35, 0]}>
          <sphereGeometry args={[0.48, 10, 10]} />
          <meshStandardMaterial
            color="#fff6d4"
            emissive="#ffcf6e"
            emissiveIntensity={mood === 'day' ? 0.5 : 1.8 * beaconPulse}
          />
        </mesh>
        <mesh position={[0, 4.85, 0]}>
          <coneGeometry args={[0.68, 0.75, 10]} />
          <meshStandardMaterial color="#3c2f3b" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Reusable cinematic 3D Sunset Beach & Boardwalk exterior (`src/locations/SunsetBeachBoardwalk.tsx`).
 * Features sculpted sandy terrain with a flat center stage (`y = 0`), animated layered ocean
 * water with shoreline foam & golden shimmer path, raised wooden boardwalk pier on cylindrical
 * pilings with rope railings & warm overhead string lights, lifeguard tower, snack kiosk,
 * striped beach umbrellas & lounge chairs, coolers, surfboard rack, swaying curved palm trees,
 * onshore sand fences, and distant coastal headland silhouettes.
 */
export const SunsetBeachBoardwalk: React.FC<SunsetBeachBoardwalkProps> = ({
  mood = 'sunset',
}) => {
  const frame = useCurrentFrame();
  const timeSec = frame / 30;

  const fencePostsLeft = [-15.5, -12.0, -8.5, -5.0];
  const fencePostsRight = [5.2, 8.8, 12.4, 15.8];

  const duneGrassCoords: [number, number, number][] = [
    [-11.5, 12.2, 1.0],
    [-9.2, 13.4, 1.15],
    [-4.8, 12.8, 0.92],
    [-1.4, 13.6, 1.08],
    [3.8, 13.2, 0.95],
    [9.4, 12.5, 1.12],
    [13.6, 12.2, 1.05],
    [16.8, 6.2, 0.9],
    [-16.4, 2.2, 0.96],
  ];

  const palmSpecs = [
    {x: -11.8, z: 1.6, h: 9.4, lx: 0.16, lz: -0.07, p: 0.2},
    {x: -7.2, z: 10.6, h: 8.8, lx: 0.1, lz: -0.11, p: 1.4},
    {x: -14.6, z: -5.2, h: 10.0, lx: 0.19, lz: -0.05, p: 2.3},
    {x: 12.8, z: -3.2, h: 9.6, lx: -0.16, lz: -0.09, p: 3.1},
    {x: 13.8, z: 6.8, h: 9.0, lx: -0.14, lz: -0.1, p: 4.2},
    {x: -2.6, z: 13.0, h: 8.6, lx: 0.08, lz: -0.12, p: 5.0},
    {x: 7.4, z: 12.8, h: 9.2, lx: -0.08, lz: -0.12, p: 5.8},
  ];

  return (
    <group>
      <RobloxSkybox mode={mood} driftSpeed={0.01} />

      {/* Sculpted beach ground + glistening wet shoreline */}
      <SculptedBeachSand mood={mood} />

      {/* Animated layered ocean water, sun glint path & foam waves */}
      <OceanWaterAndFoam mood={mood} timeSec={timeSec} />

      {/* Raised wooden boardwalk pier with pilings, rope rails & warm string lights */}
      <BoardwalkPier mood={mood} />

      {/* Iconic lifeguard tower (mid-left facing center ocean) */}
      <LifeguardTower
        position={[-8.6, getSandHeight(-8.6, -1.6), -1.6]}
        rotationY={0.42}
      />

      {/* Beach snack kiosk / stall silhouette (back-left onshore) */}
      <BeachSnackKiosk
        position={[-9.8, getSandHeight(-9.8, 7.4), 7.4]}
        rotationY={0.52}
        mood={mood}
      />

      {/* Wooden surfboard rack with 4 retro surfboards */}
      <SurfboardRack
        position={[-3.8, getSandHeight(-3.8, -5.8), -5.8]}
        rotationY={0.28}
      />

      {/* Beach Camp A (mid-left, well clear of center stage x in [-4.0, 3.6]) */}
      <BeachUmbrella
        position={[-6.4, getSandHeight(-6.4, 2.4), 2.4]}
        stripeA="#dc5c46"
        tilt={[0.14, 0.35, -0.12]}
      />
      <BeachLoungeChair
        position={[-7.0, getSandHeight(-7.0, 3.0), 3.0]}
        rotationY={0.22}
        towelColor="#2a9d8f"
      />
      <BeachLoungeChair
        position={[-5.5, getSandHeight(-5.5, 3.6), 3.6]}
        rotationY={0.14}
        towelColor="#e76f51"
      />
      <BeachCooler
        position={[-4.85, getSandHeight(-4.85, 2.1), 2.1]}
        rotationY={0.34}
        bodyColor="#2a9d8f"
      />

      {/* Beach Camp B (far-left flank) */}
      <BeachUmbrella
        position={[-12.6, getSandHeight(-12.6, -4.2), -4.2]}
        stripeA="#2f5f98"
        tilt={[0.12, -0.25, 0.14]}
        scale={0.95}
      />
      <BeachLoungeChair
        position={[-11.8, getSandHeight(-11.8, -3.5), -3.5]}
        rotationY={0.38}
        towelColor="#e9b44c"
      />

      {/* Beach Camp C (right flank beside pier) */}
      <BeachUmbrella
        position={[13.0, getSandHeight(13.0, 0.8), 0.8]}
        stripeA="#2a9d8f"
        tilt={[0.16, -0.35, 0.1]}
      />
      <BeachLoungeChair
        position={[12.5, getSandHeight(12.5, 1.8), 1.8]}
        rotationY={-0.18}
        towelColor="#e76f51"
      />
      <BeachLoungeChair
        position={[14.0, getSandHeight(14.0, 2.2), 2.2]}
        rotationY={-0.28}
        towelColor="#3a86b6"
      />
      <BeachCooler
        position={[11.6, getSandHeight(11.6, 1.1), 1.1]}
        rotationY={-0.24}
        bodyColor="#e0654a"
      />

      {/* Swaying curved ringed palm trees */}
      {palmSpecs.map((pt, i) => (
        <CurvedPalmTree
          key={i}
          position={[pt.x, getSandHeight(pt.x, pt.z), pt.z]}
          height={pt.h}
          leanX={pt.lx}
          leanZ={pt.lz}
          phase={pt.p}
          timeSec={timeSec}
        />
      ))}

      {/* Onshore wooden driftwood dune fence & grass tufts for reverse angles */}
      {[fencePostsLeft, fencePostsRight].map((row, ri) => (
        <group key={ri}>
          {row.map((fx, i) => {
            const fz = 11.4;
            const fy = getSandHeight(fx, fz);
            return (
              <RBox key={i} args={[0.2, 1.25, 0.2]} radius={0.08} position={[fx, fy + 0.56, fz]}>
                <NoiseMaterial kind="bark" color="#7b5c42" roughness={0.9} />
              </RBox>
            );
          })}
          {row.slice(0, -1).map((fx, i) => {
            const nx = row[i + 1];
            const fz = 11.4;
            return (
              <CatenaryTube
                key={i}
                start={[fx, getSandHeight(fx, fz) + 0.96, fz]}
                end={[nx, getSandHeight(nx, fz) + 0.96, fz]}
                sag={0.22}
                tubeRadius={0.045}
                color="#bfa278"
              />
            );
          })}
        </group>
      ))}
      {duneGrassCoords.map(([gx, gz, gs], i) => (
        <DuneGrassTuft key={i} position={[gx, getSandHeight(gx, gz), gz]} scale={gs} />
      ))}

      {/* Distant atmospheric coastal headland silhouettes + lighthouse */}
      <CoastalHeadlands mood={mood} timeSec={timeSec} />
    </group>
  );
};

export default SunsetBeachBoardwalk;
