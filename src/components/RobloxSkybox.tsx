import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {useThree} from '@react-three/fiber';
import {continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {
  FAST_CAST_SHADOWS,
  FAST_ENABLE_RIM,
  FAST_SHADOW_MAP_SIZE,
  IS_FAST_RENDER,
} from '../config/renderMode';

export type SkyMode = 'day' | 'night' | 'sunset' | 'alert';

const DEFAULT_SHADOW_EXTENT = 20;

interface SkyPreset {
  bg: string;
  fog: string;
  fogNear: number;
  fogFar: number;
  exposure: number;
  envIntensity: number;
  ambient: number;
  hemiSky: string;
  hemiGround: string;
  hemiInt: number;
  sunPos: [number, number, number];
  sunColor: string;
  sunInt: number;
  fillPos: [number, number, number];
  fillColor: string;
  fillInt: number;
  rimPos: [number, number, number];
  rimColor: string;
  rimInt: number;
  shaderRimColor: string;
  shaderRimStrength: number;
  domeTint: string;
}

/**
 * Mood lighting rigs inspired by test/engine/base.js:
 * lower flat ambient fill for readable shadow depth + punchier warm-key vs cool-rim contrast.
 */
const SKY_PRESETS: Record<SkyMode, SkyPreset> = {
  day: {
    bg: '#7cc4fa',
    fog: '#b8e0ff',
    fogNear: 44,
    fogFar: 130,
    exposure: 1.04,
    envIntensity: 0.42,
    ambient: 0.16,
    hemiSky: '#cfe9ff',
    hemiGround: '#4e6340',
    hemiInt: 0.42,
    sunPos: [22, 30, 18],
    sunColor: '#ffeed2',
    sunInt: 2.45,
    fillPos: [-18, 13, -12],
    fillColor: '#a8ccff',
    fillInt: 0.3,
    rimPos: [-16, 16, -22],
    rimColor: '#8ec5ff',
    rimInt: 1.05,
    shaderRimColor: '#9fd4ff',
    shaderRimStrength: 0.55,
    domeTint: '#ffffff',
  },
  night: {
    bg: '#081024',
    fog: '#101d3b',
    fogNear: 34,
    fogFar: 112,
    exposure: 1.08,
    envIntensity: 0.24,
    ambient: 0.12,
    hemiSky: '#4a6bb8',
    hemiGround: '#141d30',
    hemiInt: 0.3,
    sunPos: [-18, 28, 16],
    sunColor: '#a6caff',
    sunInt: 1.65,
    fillPos: [16, 10, -10],
    fillColor: '#364a6e',
    fillInt: 0.24,
    rimPos: [14, 14, -20],
    rimColor: '#7dd3fc',
    rimInt: 1.25,
    shaderRimColor: '#7dd3fc',
    shaderRimStrength: 0.85,
    domeTint: '#c8d8ff',
  },
  sunset: {
    bg: '#f4a261',
    fog: '#f8cfa4',
    fogNear: 42,
    fogFar: 126,
    exposure: 1.06,
    envIntensity: 0.44,
    ambient: 0.17,
    hemiSky: '#f5b895',
    hemiGround: '#443547',
    hemiInt: 0.4,
    sunPos: [-26, 14, 18],
    sunColor: '#ffbd73',
    sunInt: 2.75,
    fillPos: [20, 13, -14],
    fillColor: '#8b9be8',
    fillInt: 0.3,
    rimPos: [18, 12, -20],
    rimColor: '#c49cff',
    rimInt: 1.15,
    shaderRimColor: '#dba8ff',
    shaderRimStrength: 0.65,
    domeTint: '#fff5eb',
  },
  alert: {
    bg: '#1c2438',
    fog: '#242f48',
    fogNear: 34,
    fogFar: 110,
    exposure: 1.06,
    envIntensity: 0.26,
    ambient: 0.13,
    hemiSky: '#586c96',
    hemiGround: '#1f2533',
    hemiInt: 0.3,
    sunPos: [14, 22, 16],
    sunColor: '#d8e2ff',
    sunInt: 1.7,
    fillPos: [-16, 10, -10],
    fillColor: '#3d4c68',
    fillInt: 0.24,
    rimPos: [-14, 14, -20],
    rimColor: '#8ab8ff',
    rimInt: 1.15,
    shaderRimColor: '#ff7084',
    shaderRimStrength: 0.9,
    domeTint: '#9fb2d8',
  },
};

function isVec3Tuple(val: unknown): val is [number, number, number] {
  return (
    Array.isArray(val) &&
    val.length === 3 &&
    typeof val[0] === 'number' &&
    typeof val[1] === 'number' &&
    typeof val[2] === 'number' &&
    Number.isFinite(val[0]) &&
    Number.isFinite(val[1]) &&
    Number.isFinite(val[2])
  );
}

const SKYBOX_FILES: Record<SkyMode, string> = {
  day: 'assets/skyboxes/skybox-day.png',
  night: 'assets/skyboxes/skybox-night.png',
  sunset: 'assets/skyboxes/skybox-sunset.png',
  alert: 'assets/skyboxes/skybox-night.png',
};

const texLoader = new THREE.TextureLoader();
const skyTexCache = new Map<string, Promise<THREE.Texture>>();

function loadSkyTexture(url: string): Promise<THREE.Texture> {
  let p = skyTexCache.get(url);
  if (!p) {
    p = new Promise<THREE.Texture>((resolve, reject) => {
      texLoader.load(
        url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          tex.needsUpdate = true;
          resolve(tex);
        },
        undefined,
        reject,
      );
    });
    skyTexCache.set(url, p);
  }
  return p;
}

export interface RobloxSkyboxProps {
  mode?: SkyMode;
  /** Optional cloud drift speed in radians per second */
  driftSpeed?: number;
  /** Optional shadow frustum center (falls back to scene.userData.__shadowCenter or [0, 0, 0]) */
  shadowCenter?: [number, number, number];
  /** Optional shadow frustum half-extent (falls back to scene.userData.__shadowExtent or 20) */
  shadowExtent?: number;
}

/**
 * 360° panoramic cloud Skybox + atmospheric lighting rig for Remotion ThreeCanvas.
 * Uses delayRender + gl.render() so skybox textures are guaranteed ready on frame 0.
 */
export const RobloxSkybox: React.FC<RobloxSkyboxProps> = ({
  mode = 'day',
  driftSpeed = 0.012,
  shadowCenter,
  shadowExtent,
}) => {
  const frame = useCurrentFrame();
  const {gl, scene, camera} = useThree();
  const url = staticFile(SKYBOX_FILES[mode]);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);

  const preset = SKY_PRESETS[mode];
  const alertFlash = mode === 'alert' && Math.floor(frame / 4) % 2 === 0;
  const propCx = shadowCenter?.[0];
  const propCy = shadowCenter?.[1];
  const propCz = shadowCenter?.[2];
  const initialExtent =
    typeof shadowExtent === 'number' && Number.isFinite(shadowExtent) && shadowExtent > 0
      ? shadowExtent
      : DEFAULT_SHADOW_EXTENT;

  const [initHandle] = useState(() => delayRender(`Load Skybox(${mode})`));
  const pendingRef = useRef<number | null>(initHandle);
  const [skyTex, setSkyTex] = useState<{url: string; tex: THREE.Texture} | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (pendingRef.current === null) {
      pendingRef.current = delayRender(`Switch Skybox(${mode})`);
    }
    loadSkyTexture(url)
      .then((tex) => {
        if (!cancelled) {
          setSkyTex({url, tex});
        }
      })
      .catch((err) => {
        console.error('Skybox load failed:', err);
        if (pendingRef.current !== null) {
          const h = pendingRef.current;
          pendingRef.current = null;
          continueRender(h);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [url, mode]);

  useEffect(() => {
    if (IS_FAST_RENDER) {
      scene.environment = null;
      return;
    }
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();
    return () => {
      scene.environment = null;
      envRT.dispose();
    };
  }, [gl, scene]);

  useEffect(() => {
    return () => {
      const light = keyLightRef.current;
      if (light && light.target.parent === scene) {
        scene.remove(light.target);
      }
    };
  }, [scene]);

  useLayoutEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = preset.exposure;
    scene.environmentIntensity = preset.envIntensity;

    // Publish mood-matched Fresnel rim uniforms for character shaders (reuse Color instance).
    const activeRimColor =
      mode === 'alert'
        ? alertFlash
          ? '#ff5e6c'
          : '#5ea8ff'
        : preset.shaderRimColor;
    if (scene.userData.__rimColor instanceof THREE.Color) {
      scene.userData.__rimColor.set(activeRimColor);
    } else {
      scene.userData.__rimColor = new THREE.Color(activeRimColor);
    }
    scene.userData.__rimStrength = FAST_ENABLE_RIM ? preset.shaderRimStrength : 0;

    // Align tight key-light shadow frustum to active shot target (props or scene.userData fallback).
    const light = keyLightRef.current;
    if (light) {
      if (light.target.parent !== scene) {
        scene.add(light.target);
      }
      const userCenter = scene.userData.__shadowCenter;
      const cx =
        propCx !== undefined && Number.isFinite(propCx)
          ? propCx
          : isVec3Tuple(userCenter)
            ? userCenter[0]
            : 0;
      const cy =
        propCy !== undefined && Number.isFinite(propCy)
          ? propCy
          : isVec3Tuple(userCenter)
            ? userCenter[1]
            : 0;
      const cz =
        propCz !== undefined && Number.isFinite(propCz)
          ? propCz
          : isVec3Tuple(userCenter)
            ? userCenter[2]
            : 0;
      const userExt = scene.userData.__shadowExtent;
      const ext =
        typeof shadowExtent === 'number' && Number.isFinite(shadowExtent) && shadowExtent > 0
          ? shadowExtent
          : typeof userExt === 'number' && Number.isFinite(userExt) && userExt > 0
            ? userExt
            : DEFAULT_SHADOW_EXTENT;

      light.target.position.set(cx, cy, cz);
      light.target.updateMatrixWorld();
      light.position.set(
        cx + preset.sunPos[0],
        cy + preset.sunPos[1],
        cz + preset.sunPos[2],
      );
      light.updateMatrixWorld();

      const shadowCam = light.shadow.camera;
      const sunDist = Math.hypot(
        preset.sunPos[0],
        preset.sunPos[1],
        preset.sunPos[2],
      );
      const far = Math.max(90, Math.ceil(sunDist + ext + 25));
      if (
        shadowCam.left !== -ext ||
        shadowCam.right !== ext ||
        shadowCam.top !== ext ||
        shadowCam.bottom !== -ext ||
        shadowCam.near !== 1 ||
        shadowCam.far !== far
      ) {
        shadowCam.left = -ext;
        shadowCam.right = ext;
        shadowCam.top = ext;
        shadowCam.bottom = -ext;
        shadowCam.near = 1;
        shadowCam.far = far;
        shadowCam.updateProjectionMatrix();
      }
      light.shadow.needsUpdate = true;
    }

    if (skyTex && skyTex.url === url) {
      const renderFn = scene.userData.__renderPostProcessing as (() => void) | undefined;
      if (renderFn) {
        renderFn();
      } else {
        gl.render(scene, camera);
      }
      if (pendingRef.current !== null) {
        const h = pendingRef.current;
        pendingRef.current = null;
        continueRender(h);
      }
    }
  }, [
    skyTex,
    url,
    mode,
    preset,
    alertFlash,
    propCx,
    propCy,
    propCz,
    shadowExtent,
    frame,
    gl,
    scene,
    camera,
  ]);

  const rotY = (frame / 30) * driftSpeed;

  return (
    <group>
      <color attach="background" args={[preset.bg]} />
      <fog attach="fog" args={[preset.fog, preset.fogNear, preset.fogFar]} />

      {/* Panoramic 360 Sky Dome */}
      {skyTex && (
        <mesh rotation={[0, rotY, 0]} scale={[-1, 1, 1]}>
          <sphereGeometry args={[120, 40, 24]} />
          <meshBasicMaterial
            map={skyTex.tex}
            color={preset.domeTint}
            side={THREE.BackSide}
            depthWrite={false}
            fog={false}
          />
        </mesh>
      )}

      <ambientLight intensity={preset.ambient} />
      <hemisphereLight args={[preset.hemiSky, preset.hemiGround, preset.hemiInt]} />
      <directionalLight
        ref={keyLightRef}
        position={preset.sunPos}
        intensity={preset.sunInt}
        color={preset.sunColor}
        castShadow={IS_FAST_RENDER ? FAST_CAST_SHADOWS : true}
        shadow-mapSize={FAST_SHADOW_MAP_SIZE}
        shadow-camera-left={-initialExtent}
        shadow-camera-right={initialExtent}
        shadow-camera-top={initialExtent}
        shadow-camera-bottom={-initialExtent}
        shadow-camera-near={1}
        shadow-camera-far={95}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      />
      {/* Cool/warm bounce fill light so shadowed surfaces retain detail */}
      <directionalLight
        position={preset.fillPos}
        intensity={preset.fillInt}
        color={preset.fillColor}
      />
      {/* Dedicated rim light for silhouette separation */}
      <directionalLight
        position={preset.rimPos}
        intensity={preset.rimInt}
        color={preset.rimColor}
      />

      {mode === 'alert' && (
        <>
          <pointLight
            position={[-6, 6, -4]}
            color="#ff2222"
            intensity={alertFlash ? 42 : 4}
            distance={32}
          />
          <pointLight
            position={[6, 6, -4]}
            color="#2266ff"
            intensity={!alertFlash ? 42 : 4}
            distance={32}
          />
        </>
      )}
    </group>
  );
};
