import React, {useMemo} from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import cuesData from '../data/shadow-deal-cues.json';
import {
  MansionInterior,
  MayorsVault,
  RobloxTown,
  SchoolExterior,
  SchoolHallway,
  SpinningGoldCoin,
} from '../locations';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {CinematicPostProcessing} from '../components/CinematicPostProcessing';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import {
  BackpackProp,
  PottedPlantProp,
  SodaCanProp,
  TabletDeviceProp,
} from '../components/SmartboardProps';
import {createCharacterFromSeed, type FaceId} from '../assets/catalog';
import {
  createWalkToIdlePoses,
  evaluateWalkPath,
  type PoseKeyframeSpec,
} from '../animation/poses';
import {
  CinematicCamera,
  ROOM_CAMERA_BOUNDS,
  clampCameraShot,
  interpolateShot,
  type CameraBounds,
  type CameraShot,
} from '../camera/shotSystem';
import {NoiseMaterial} from '../materials/robloxMaterials';

const HOLD_END_FRAMES = 15;
export const SHADOW_DEAL_DURATION = cuesData.durationInFrames + HOLD_END_FRAMES;
const CAPTIONS = cuesData.captions as CaptionCue[];
const TIMINGS = cuesData.beatTimings;
const B = (i: number) => TIMINGS[Math.min(i, TIMINGS.length - 1)];

// Verified interior camera bounds with inward safety margin so walls never occlude frames
const HALLWAY_BOUNDS: CameraBounds = {
  ...ROOM_CAMERA_BOUNDS.SchoolHallway,
  margin: 0.45,
};
const MANSION_BOUNDS: CameraBounds = {
  ...ROOM_CAMERA_BOUNDS.MansionInterior,
  margin: 0.45,
};
const VAULT_BOUNDS: CameraBounds = {
  ...ROOM_CAMERA_BOUNDS.MayorsVault,
  margin: 0.45,
};

// Main cast appearances (distinct, clean outfits — never Casual_GreyHoodie)
const LEO_APPEARANCE = {
  outfit: 'Street_Hoodie_Green' as const,
  hair: 'Black_Messy_Anime' as const,
  skinColor: '#F2CCA8',
  outfitTrim: {collar: true, belt: true, cuffs: true, accentColor: '#22c55e'},
  details: {watch: true},
};

const JAX_APPEARANCE = {
  outfit: 'Office_RedTie' as const,
  hair: 'Brown_Floof' as const,
  skinColor: '#F5DEC9',
  outfitTrim: {collar: true, belt: true, cuffs: true, accentColor: '#ef4444'},
  details: {watch: true, pocketSquare: true},
};

const MAYA_APPEARANCE = {
  outfit: 'School_Blazer_Girl' as const,
  hair: 'Blonde_Bob' as const,
  hairOffset: [0, 0.05, -0.04] as [number, number, number],
  skinColor: '#F5DEC9',
  outfitTrim: {collar: true, cuffs: true, accentColor: '#38bdf8'},
};

const MAYOR_APPEARANCE = {
  outfit: 'Mayor_Tuxedo' as const,
  hair: 'Bacon_Brown' as const,
  hairOffset: [0, 0.05, -0.03] as [number, number, number],
  skinColor: '#E6B891',
  outfitTrim: {collar: true, belt: true, cuffs: true, accentColor: '#facc15'},
  details: {watch: true, pocketSquare: true},
};

// Seeded background characters (4 in SchoolExterior, 4 in Town, 5 in Hallway, 4 in Mansion, 3 in Vault)
const SCHOOL_BG_1 = createCharacterFromSeed(5101, {
  outfit: 'School_Cardigan',
  hair: 'Cute_Girl',
  face: 'neutral',
});
const SCHOOL_BG_2 = createCharacterFromSeed(5102, {
  outfit: 'Casual_Bacon_Jacket',
  hair: 'Black_Messy_Anime',
  face: 'ohMy',
});
const SCHOOL_BG_3 = createCharacterFromSeed(5103, {
  outfit: 'Waiter_Vest',
  hair: 'Brown_Floof',
  face: 'confused',
});
const SCHOOL_BG_4 = createCharacterFromSeed(5104, {
  outfit: 'Dark_Suit_Jacket',
  hair: 'Blonde',
  face: 'calmSmile',
});

const TOWN_BG_1 = createCharacterFromSeed(5201, {
  outfit: 'Dark_Suit_Jacket',
  hair: 'Brown_Floof',
  face: 'neutral',
});
const TOWN_BG_2 = createCharacterFromSeed(5202, {
  outfit: 'Casual_Bacon_Jacket',
  hair: 'Blonde_Bob',
  face: 'ohMy',
});
const TOWN_BG_3 = createCharacterFromSeed(5203, {
  outfit: 'Waiter_Vest',
  hair: 'Black_Messy_Anime',
  face: 'confused',
});
const TOWN_BG_4 = createCharacterFromSeed(5204, {
  outfit: 'School_Cardigan',
  hair: 'Cute_Girl',
  face: 'tired',
});

const HALL_PEER_1 = createCharacterFromSeed(5301, {
  outfit: 'School_Cardigan',
  hair: 'Cute_Girl',
  face: 'ohMy',
});
const HALL_PEER_2 = createCharacterFromSeed(5302, {
  outfit: 'Casual_Bacon_Jacket',
  hair: 'Black_Messy_Anime',
  face: 'shocked',
});
const HALL_PEER_3 = createCharacterFromSeed(5303, {
  outfit: 'Dark_Suit_Jacket',
  hair: 'Brown_Floof',
  face: 'confused',
});
const HALL_PEER_4 = createCharacterFromSeed(5304, {
  outfit: 'Waiter_Vest',
  hair: 'Blonde',
  face: 'neutral',
});
const HALL_PEER_5 = createCharacterFromSeed(5305, {
  outfit: 'Teacher_Suspenders',
  hair: 'Bacon_Brown',
  face: 'hmph',
});

const MANSION_GUARD_1 = createCharacterFromSeed(5401, {
  outfit: 'Security_Guard',
  hair: 'Bacon_Brown',
  face: 'hmph',
});
const MANSION_GUARD_2 = createCharacterFromSeed(5402, {
  outfit: 'Security_Guard',
  hair: 'Black_Messy_Anime',
  face: 'shocked',
});
const MANSION_STAFF_1 = createCharacterFromSeed(5403, {
  outfit: 'Waiter_Vest',
  hair: 'Cute_Girl',
  face: 'ohMy',
});
const MANSION_STAFF_2 = createCharacterFromSeed(5404, {
  outfit: 'Dark_Suit_Jacket',
  hair: 'Brown_Floof',
  face: 'confused',
});

const VAULT_GUARD_1 = createCharacterFromSeed(5501, {
  outfit: 'Security_Guard',
  hair: 'Bacon_Brown',
  face: 'shocked',
});
const VAULT_GUARD_2 = createCharacterFromSeed(5502, {
  outfit: 'Security_Guard',
  hair: 'Brown_Floof',
  face: 'ohMy',
});
const VAULT_GUARD_3 = createCharacterFromSeed(5503, {
  outfit: 'Dark_Suit_Jacket',
  hair: 'Black_Messy_Anime',
  face: 'confused',
});

/** Rounded 3D bicycle prop using RoundedBoxGeometry + Torus wheels */
const BikeProp: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  frameColor?: string;
}> = ({position, rotation = [0, 0, 0], frameColor = '#22c55e'}) => {
  const frameGeo = useMemo(() => new RoundedBoxGeometry(1.15, 0.12, 0.12, 4, 0.04), []);
  const postGeo = useMemo(() => new RoundedBoxGeometry(0.11, 0.72, 0.11, 4, 0.04), []);
  const handleGeo = useMemo(() => new RoundedBoxGeometry(0.1, 0.1, 0.62, 4, 0.03), []);
  const seatGeo = useMemo(() => new RoundedBoxGeometry(0.32, 0.1, 0.18, 4, 0.04), []);

  return (
    <group position={position} rotation={rotation}>
      {/* Rear & front wheels */}
      <mesh position={[-0.65, 0.42, 0]} castShadow>
        <torusGeometry args={[0.38, 0.07, 10, 24]} />
        <NoiseMaterial kind="metal" color="#1e293b" roughness={0.65} repeat={[2, 1]} />
      </mesh>
      <mesh position={[0.65, 0.42, 0]} castShadow>
        <torusGeometry args={[0.38, 0.07, 10, 24]} />
        <NoiseMaterial kind="metal" color="#1e293b" roughness={0.65} repeat={[2, 1]} />
      </mesh>
      {/* Frame */}
      <mesh geometry={frameGeo} position={[0, 0.68, 0]} rotation={[0, 0, 0.14]} castShadow>
        <NoiseMaterial kind="metal" color={frameColor} roughness={0.35} metalness={0.45} repeat={[1, 1]} />
      </mesh>
      <mesh geometry={postGeo} position={[-0.42, 0.72, 0]} rotation={[0, 0, 0.2]} castShadow>
        <NoiseMaterial kind="metal" color={frameColor} roughness={0.35} metalness={0.45} repeat={[1, 1]} />
      </mesh>
      <mesh geometry={postGeo} position={[0.48, 0.76, 0]} rotation={[0, 0, -0.18]} castShadow>
        <NoiseMaterial kind="metal" color={frameColor} roughness={0.35} metalness={0.45} repeat={[1, 1]} />
      </mesh>
      {/* Seat & handlebars */}
      <mesh geometry={seatGeo} position={[-0.5, 1.1, 0]} castShadow>
        <NoiseMaterial kind="wood" color="#0f172a" roughness={0.8} repeat={[1, 1]} />
      </mesh>
      <mesh geometry={handleGeo} position={[0.42, 1.14, 0]} castShadow>
        <NoiseMaterial kind="metal" color="#cbd5e1" roughness={0.3} metalness={0.7} repeat={[1, 1]} />
      </mesh>
    </group>
  );
};

/** Rounded crate prop */
const PropCrate: React.FC<{
  position: [number, number, number];
  size?: [number, number, number];
  color?: string;
}> = ({position, size = [1.1, 0.9, 1.1], color = '#8a5a36'}) => {
  const geo = useMemo(
    () => new RoundedBoxGeometry(size[0], size[1], size[2], 4, 0.09),
    [size],
  );
  return (
    <mesh geometry={geo} position={[position[0], position[1] + size[1] / 2, position[2]]} castShadow receiveShadow>
      <NoiseMaterial kind="wood" color={color} roughness={0.8} repeat={[2, 2]} />
    </mesh>
  );
};

const panShot = (
  a: CameraShot,
  b: CameraShot,
  frame: number,
  start: number,
  end: number,
): CameraShot => {
  const t = Math.max(0, Math.min(1, (frame - start) / Math.max(1, end - start)));
  return interpolateShot(a, b, t);
};

const walkSeg = (
  from: [number, number, number],
  to: [number, number, number],
  frame: number,
  start: number,
  end: number,
  fromRotY?: number,
  endRotY?: number,
) => {
  const t = Math.max(0, Math.min(1, (frame - start) / Math.max(1, end - start)));
  return evaluateWalkPath(from, to, t, {fromRotY, endRotY});
};

export interface ShadowDealShortProps {
  fastMode?: boolean;
}

export const ShadowDealShort: React.FC<ShadowDealShortProps> = ({
  fastMode = false,
}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  // Scene frame boundaries
  const S1_END = B(5).endFrame; // 386
  const S2_END = B(12).endFrame; // 859
  const S3_END = B(20).endFrame; // 1375
  const S4_END = B(26).endFrame; // 1780

  const isSchoolExt = frame <= S1_END;
  const isTownNight = frame > S1_END && frame <= S2_END;
  const isHallway = frame > S2_END && frame <= S3_END;
  const isMansion = frame > S3_END && frame <= S4_END;
  const isVault = frame > S4_END;

  // Dynamic camera shots with smootherstep + mandatory interior bounds clamping
  const cam: CameraShot = useMemo(() => {
    // --- SCENE 1: SCHOOL EXTERIOR (0..386) ---
    if (frame <= B(0).endFrame) {
      return panShot(
        {pos: [4.2, 4.8, 12.2], lookAt: [0.0, 2.0, -2.0], fov: 46},
        {pos: [1.6, 3.2, 7.6], lookAt: [-0.2, 1.9, -1.6], fov: 44},
        frame,
        B(0).startFrame,
        B(0).endFrame,
      );
    }
    if (frame <= B(1).endFrame) {
      return panShot(
        {pos: [-0.6, 2.7, 6.2], lookAt: [2.2, 1.85, -1.4], fov: 42},
        {pos: [-0.2, 2.55, 5.4], lookAt: [2.2, 1.85, -1.4], fov: 41},
        frame,
        B(1).startFrame,
        B(1).endFrame,
      );
    }
    if (frame <= B(2).endFrame) {
      return panShot(
        {pos: [0.4, 2.55, 5.2], lookAt: [-2.0, 1.85, -1.6], fov: 42},
        {pos: [0.0, 2.45, 4.8], lookAt: [-2.0, 1.85, -1.6], fov: 41},
        frame,
        B(2).startFrame,
        B(2).endFrame,
      );
    }
    if (frame <= B(3).endFrame) {
      return panShot(
        {pos: [2.6, 3.4, 7.4], lookAt: [3.2, 1.85, -1.5], fov: 45},
        {pos: [6.0, 3.8, 8.2], lookAt: [7.6, 1.85, -1.5], fov: 46},
        frame,
        B(3).startFrame,
        B(3).endFrame,
      );
    }
    if (frame <= B(4).endFrame) {
      return panShot(
        {pos: [-1.2, 2.6, 5.8], lookAt: [-5.2, 1.85, -1.2], fov: 42},
        {pos: [-1.6, 2.5, 5.2], lookAt: [-4.8, 1.85, -1.2], fov: 42},
        frame,
        B(4).startFrame,
        B(4).endFrame,
      );
    }
    if (frame <= S1_END) {
      return panShot(
        {pos: [-0.8, 2.55, 5.0], lookAt: [-2.0, 1.85, -1.6], fov: 42},
        {pos: [-0.4, 2.4, 4.4], lookAt: [-2.0, 1.85, -1.6], fov: 40},
        frame,
        B(5).startFrame,
        B(5).endFrame,
      );
    }

    // --- SCENE 2: ROBLOX TOWN NIGHT (387..859), north-looking z <= 8.2 ---
    if (frame <= B(6).endFrame) {
      return panShot(
        {pos: [5.5, 4.6, 8.0], lookAt: [0.0, 2.0, -5.0], fov: 46},
        {pos: [2.8, 3.3, 6.2], lookAt: [-0.4, 1.9, -4.5], fov: 44},
        frame,
        B(6).startFrame,
        B(6).endFrame,
      );
    }
    if (frame <= B(7).endFrame) {
      return panShot(
        {pos: [-1.6, 3.0, 5.2], lookAt: [1.8, 2.3, -4.8], fov: 44},
        {pos: [-1.2, 2.9, 3.8], lookAt: [1.8, 2.3, -4.8], fov: 42},
        frame,
        B(7).startFrame,
        B(7).endFrame,
      );
    }
    if (frame <= B(8).endFrame) {
      return panShot(
        {pos: [-1.0, 2.8, 2.2], lookAt: [1.8, 2.35, -4.8], fov: 42},
        {pos: [-0.8, 2.75, 1.5], lookAt: [1.8, 2.35, -4.8], fov: 41},
        frame,
        B(8).startFrame,
        B(8).endFrame,
      );
    }
    if (frame <= B(9).endFrame) {
      return panShot(
        {pos: [0.6, 2.55, 2.6], lookAt: [-2.2, 1.85, -4.4], fov: 42},
        {pos: [0.2, 2.5, 2.0], lookAt: [-2.2, 1.85, -4.4], fov: 41},
        frame,
        B(9).startFrame,
        B(9).endFrame,
      );
    }
    if (frame <= B(10).endFrame) {
      return panShot(
        {pos: [-0.8, 2.85, 2.0], lookAt: [1.8, 2.35, -4.8], fov: 42},
        {pos: [-0.5, 2.8, 1.4], lookAt: [1.8, 2.35, -4.8], fov: 41},
        frame,
        B(10).startFrame,
        B(10).endFrame,
      );
    }
    if (frame <= B(11).endFrame) {
      return panShot(
        {pos: [0.4, 2.5, 2.2], lookAt: [-2.2, 1.85, -4.4], fov: 42},
        {pos: [0.0, 2.45, 1.6], lookAt: [-2.2, 1.85, -4.4], fov: 40},
        frame,
        B(11).startFrame,
        B(11).endFrame,
      );
    }
    if (frame <= S2_END) {
      return panShot(
        {pos: [0.0, 3.4, 5.8], lookAt: [0.0, 2.1, -4.6], fov: 45},
        {pos: [1.2, 3.6, 6.4], lookAt: [0.0, 2.1, -4.6], fov: 46},
        frame,
        B(12).startFrame,
        B(12).endFrame,
      );
    }

    // --- SCENE 3: SCHOOL HALLWAY (860..1375), CLAMPED ---
    if (frame <= B(13).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [2.2, 3.8, 10.5], lookAt: [0.0, 1.9, -4.0], fov: 46},
          {pos: [1.2, 3.0, 6.8], lookAt: [0.0, 1.9, -3.6], fov: 44},
          frame,
          B(13).startFrame,
          B(13).endFrame,
        ),
        HALLWAY_BOUNDS,
      );
    }
    if (frame <= B(14).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [-0.6, 2.55, 4.4], lookAt: [-2.6, 1.85, -3.2], fov: 42},
          {pos: [-0.8, 2.5, 3.8], lookAt: [-2.6, 1.85, -3.2], fov: 41},
          frame,
          B(14).startFrame,
          B(14).endFrame,
        ),
        HALLWAY_BOUNDS,
      );
    }
    if (frame <= B(15).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [-0.4, 2.6, 4.2], lookAt: [0.6, 1.85, -3.4], fov: 42},
          {pos: [0.0, 2.55, 3.6], lookAt: [0.6, 1.85, -3.4], fov: 41},
          frame,
          B(15).startFrame,
          B(15).endFrame,
        ),
        HALLWAY_BOUNDS,
      );
    }
    if (frame <= B(16).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [2.6, 3.5, 7.2], lookAt: [0.0, 1.9, -4.2], fov: 46},
          {pos: [-2.2, 3.5, 7.0], lookAt: [0.0, 1.9, -4.2], fov: 46},
          frame,
          B(16).startFrame,
          B(16).endFrame,
        ),
        HALLWAY_BOUNDS,
      );
    }
    if (frame <= B(17).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [0.8, 3.2, 4.8], lookAt: [0.2, 2.2, -7.8], fov: 45},
          {pos: [0.2, 2.9, 2.8], lookAt: [0.2, 2.2, -7.8], fov: 43},
          frame,
          B(17).startFrame,
          B(17).endFrame,
        ),
        HALLWAY_BOUNDS,
      );
    }
    if (frame <= B(18).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [-1.8, 2.8, -1.2], lookAt: [0.2, 2.3, -7.8], fov: 44},
          {pos: [-1.6, 2.75, -1.8], lookAt: [0.2, 2.3, -7.8], fov: 43},
          frame,
          B(18).startFrame,
          B(18).endFrame,
        ),
        HALLWAY_BOUNDS,
      );
    }
    if (frame <= B(19).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [-1.2, 2.6, 3.6], lookAt: [0.6, 1.85, -3.2], fov: 42},
          {pos: [-0.8, 2.55, 3.0], lookAt: [0.6, 1.85, -3.2], fov: 41},
          frame,
          B(19).startFrame,
          B(19).endFrame,
        ),
        HALLWAY_BOUNDS,
      );
    }
    if (frame <= S3_END) {
      return clampCameraShot(
        panShot(
          {pos: [0.2, 2.55, 4.4], lookAt: [2.8, 1.85, -2.4], fov: 42},
          {pos: [0.6, 2.45, 3.8], lookAt: [2.8, 1.85, -2.4], fov: 40},
          frame,
          B(20).startFrame,
          B(20).endFrame,
        ),
        HALLWAY_BOUNDS,
      );
    }

    // --- SCENE 4: MANSION INTERIOR (1376..1780), CLAMPED ---
    if (frame <= B(21).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [4.8, 4.6, 8.8], lookAt: [0.0, 2.0, 1.0], fov: 46},
          {pos: [2.8, 3.4, 7.6], lookAt: [-0.4, 1.9, 1.5], fov: 44},
          frame,
          B(21).startFrame,
          B(21).endFrame,
        ),
        MANSION_BOUNDS,
      );
    }
    if (frame <= B(22).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [-3.4, 3.1, 8.2], lookAt: [-1.2, 1.9, 2.0], fov: 44},
          {pos: [-1.6, 2.9, 7.2], lookAt: [-1.6, 1.9, 2.0], fov: 43},
          frame,
          B(22).startFrame,
          B(22).endFrame,
        ),
        MANSION_BOUNDS,
      );
    }
    if (frame <= B(23).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [0.4, 2.6, 7.4], lookAt: [-1.8, 1.85, 2.0], fov: 42},
          {pos: [0.0, 2.55, 6.8], lookAt: [-1.8, 1.85, 2.0], fov: 41},
          frame,
          B(23).startFrame,
          B(23).endFrame,
        ),
        MANSION_BOUNDS,
      );
    }
    if (frame <= B(24).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [-0.6, 2.6, 7.4], lookAt: [1.8, 1.9, 2.0], fov: 42},
          {pos: [-0.2, 2.55, 6.8], lookAt: [1.8, 1.9, 2.0], fov: 41},
          frame,
          B(24).startFrame,
          B(24).endFrame,
        ),
        MANSION_BOUNDS,
      );
    }
    if (frame <= B(25).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [0.6, 2.55, 7.0], lookAt: [-1.8, 1.85, 2.0], fov: 42},
          {pos: [0.2, 2.5, 6.4], lookAt: [-1.8, 1.85, 2.0], fov: 41},
          frame,
          B(25).startFrame,
          B(25).endFrame,
        ),
        MANSION_BOUNDS,
      );
    }
    if (frame <= S4_END) {
      return clampCameraShot(
        panShot(
          {pos: [-0.4, 2.7, 7.4], lookAt: [1.8, 1.9, 2.0], fov: 43},
          {pos: [0.2, 2.9, 8.2], lookAt: [1.8, 1.9, 2.0], fov: 44},
          frame,
          B(26).startFrame,
          B(26).endFrame,
        ),
        MANSION_BOUNDS,
      );
    }

    // --- SCENE 5: MAYOR'S VAULT (1781..2550), CLAMPED ---
    if (frame <= B(27).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [5.4, 4.4, 9.2], lookAt: [0.0, 2.0, -2.0], fov: 46},
          {pos: [3.2, 3.2, 7.2], lookAt: [0.0, 1.9, -1.6], fov: 44},
          frame,
          B(27).startFrame,
          B(27).endFrame,
        ),
        VAULT_BOUNDS,
      );
    }
    if (frame <= B(28).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [0.2, 2.55, 5.4], lookAt: [-2.2, 1.85, -0.6], fov: 42},
          {pos: [-0.2, 2.5, 4.8], lookAt: [-2.2, 1.85, -0.6], fov: 41},
          frame,
          B(28).startFrame,
          B(28).endFrame,
        ),
        VAULT_BOUNDS,
      );
    }
    if (frame <= B(29).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [-0.4, 2.6, 5.4], lookAt: [2.2, 1.9, -0.6], fov: 42},
          {pos: [0.0, 2.55, 4.8], lookAt: [2.2, 1.9, -0.6], fov: 41},
          frame,
          B(29).startFrame,
          B(29).endFrame,
        ),
        VAULT_BOUNDS,
      );
    }
    if (frame <= B(30).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [2.8, 3.6, 7.6], lookAt: [0.0, 2.0, -4.4], fov: 46},
          {pos: [1.4, 3.0, 5.2], lookAt: [0.0, 2.0, -4.4], fov: 44},
          frame,
          B(30).startFrame,
          B(30).endFrame,
        ),
        VAULT_BOUNDS,
      );
    }
    if (frame <= B(31).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [-0.2, 2.6, 1.2], lookAt: [-0.4, 1.85, -4.2], fov: 42},
          {pos: [0.0, 2.5, 0.6], lookAt: [-0.4, 1.85, -4.2], fov: 40},
          frame,
          B(31).startFrame,
          B(31).endFrame,
        ),
        VAULT_BOUNDS,
      );
    }
    if (frame <= B(32).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [-0.4, 2.6, 5.2], lookAt: [2.2, 1.9, -0.6], fov: 42},
          {pos: [0.0, 2.55, 4.6], lookAt: [2.2, 1.9, -0.6], fov: 41},
          frame,
          B(32).startFrame,
          B(32).endFrame,
        ),
        VAULT_BOUNDS,
      );
    }
    if (frame <= B(33).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [-0.2, 2.6, 1.2], lookAt: [-0.4, 1.9, -4.2], fov: 42},
          {pos: [0.0, 2.55, 0.6], lookAt: [-0.4, 1.9, -4.2], fov: 41},
          frame,
          B(33).startFrame,
          B(33).endFrame,
        ),
        VAULT_BOUNDS,
      );
    }
    if (frame <= B(34).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [0.4, 2.85, 2.8], lookAt: [2.6, 2.3, -4.8], fov: 42},
          {pos: [0.8, 2.8, 2.0], lookAt: [2.6, 2.3, -4.8], fov: 41},
          frame,
          B(34).startFrame,
          B(34).endFrame,
        ),
        VAULT_BOUNDS,
      );
    }
    if (frame <= B(35).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [0.2, 2.55, 5.2], lookAt: [-2.2, 1.85, -0.6], fov: 42},
          {pos: [-0.2, 2.5, 4.6], lookAt: [-2.2, 1.85, -0.6], fov: 41},
          frame,
          B(35).startFrame,
          B(35).endFrame,
        ),
        VAULT_BOUNDS,
      );
    }
    if (frame <= B(36).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [-0.2, 2.55, 1.2], lookAt: [-0.4, 1.85, -4.2], fov: 42},
          {pos: [0.0, 2.5, 0.6], lookAt: [-0.4, 1.85, -4.2], fov: 40},
          frame,
          B(36).startFrame,
          B(36).endFrame,
        ),
        VAULT_BOUNDS,
      );
    }
    return clampCameraShot(
      panShot(
        {pos: [0.0, 2.9, 4.4], lookAt: [0.0, 2.0, -3.8], fov: 44},
        {pos: [2.4, 4.0, 8.6], lookAt: [0.0, 2.0, -3.8], fov: 46},
        frame,
        B(37).startFrame,
        B(37).endFrame + HOLD_END_FRAMES,
      ),
      VAULT_BOUNDS,
    );
  }, [frame, S1_END, S2_END, S3_END, S4_END]);

  // --- SCENE 1 CHARACTER TIMELINES ---
  const s1JaxPos = walkSeg(
    [2.2, 0.2, -1.4],
    [8.4, 0.2, -1.4],
    frame,
    B(3).startFrame,
    B(3).endFrame,
    -1.1,
    1.5,
  );
  const s1MayaPos = walkSeg(
    [-7.2, 0.2, -1.6],
    [-5.0, 0.2, -1.2],
    frame,
    0,
    B(3).endFrame,
    1.3,
    1.1,
  );
  const s1LeoPoses: PoseKeyframeSpec[] = [
    {atFrame: 0, pose: 'crossedArms'},
    {atFrame: B(2).startFrame, pose: 'talk', blendFrames: 10},
    {atFrame: B(3).startFrame, pose: 'crossedArms', blendFrames: 12},
    {atFrame: B(5).startFrame, pose: 'talk', blendFrames: 10},
  ];
  const s1JaxPoses: PoseKeyframeSpec[] = [
    {atFrame: 0, pose: 'crossedArms'},
    {atFrame: B(1).startFrame, pose: 'point', blendFrames: 10},
    {atFrame: B(2).startFrame, pose: 'laugh', blendFrames: 10},
    ...createWalkToIdlePoses({
      startFrame: B(3).startFrame,
      endFrame: B(3).endFrame,
      endPose: 'idle',
      settleFrames: 10,
    }),
  ];

  // --- SCENE 2 CHARACTER TIMELINES ---
  const s2LeoPos = walkSeg(
    [-5.4, 0.2, -4.4],
    [-2.2, 0.2, -4.4],
    frame,
    S1_END + 1,
    B(7).startFrame,
    1.25,
    1.1,
  );
  const s2LeoPoses: PoseKeyframeSpec[] = [
    ...createWalkToIdlePoses({
      startFrame: S1_END + 1,
      endFrame: B(7).startFrame,
      endPose: 'crossedArms',
      settleFrames: 12,
    }),
    {atFrame: B(9).startFrame, pose: 'talk', blendFrames: 10},
    {atFrame: B(10).startFrame, pose: 'crossedArms', blendFrames: 10},
    {atFrame: B(11).startFrame, pose: 'point', blendFrames: 10},
    {atFrame: B(12).startFrame, pose: 'crossedArms', blendFrames: 10},
  ];
  const s2DemonPoses: PoseKeyframeSpec[] = [
    {atFrame: S1_END + 1, pose: 'idle'},
    {atFrame: B(8).startFrame, pose: 'talk', blendFrames: 12},
    {atFrame: B(9).startFrame, pose: 'think', blendFrames: 12},
    {atFrame: B(10).startFrame, pose: 'talk', blendFrames: 10},
    {atFrame: B(12).startFrame, pose: 'point', blendFrames: 12},
  ];

  // --- SCENE 3 CHARACTER TIMELINES ---
  const s3JaxPos = walkSeg(
    [0.6, 0.0, -9.2],
    [0.6, 0.0, -3.4],
    frame,
    S2_END + 1,
    B(14).startFrame,
    0.1,
    frame >= B(18).startFrame ? -3.0 : -0.6,
  );
  const s3JaxPoses: PoseKeyframeSpec[] = [
    ...createWalkToIdlePoses({
      startFrame: S2_END + 1,
      endFrame: B(14).startFrame,
      endPose: 'crossedArms',
      settleFrames: 12,
    }),
    {atFrame: B(15).startFrame, pose: 'angry', blendFrames: 10},
    {atFrame: B(17).startFrame, pose: 'shocked', blendFrames: 10},
    {atFrame: B(19).startFrame, pose: 'scared', blendFrames: 10},
  ];
  const s3DemonPos = walkSeg(
    [0.2, 0.0, -14.0],
    [0.2, 0.0, -7.8],
    frame,
    B(17).startFrame,
    B(18).startFrame,
    0.05,
    0.05,
  );

  // --- SCENE 4 CHARACTER TIMELINES ---
  const s4JaxPos = walkSeg(
    [-2.2, 0.0, 7.0],
    [-1.8, 0.0, 2.0],
    frame,
    S3_END + 1,
    B(22).endFrame,
    3.1,
    1.0,
  );
  const s4JaxPoses: PoseKeyframeSpec[] = [
    ...createWalkToIdlePoses({
      startFrame: S3_END + 1,
      endFrame: B(22).endFrame,
      endPose: 'scared',
      settleFrames: 10,
      movePose: 'run',
    }),
    {atFrame: B(23).startFrame, pose: 'talk', blendFrames: 10},
    {atFrame: B(25).startFrame, pose: 'point', blendFrames: 10},
  ];
  const s4MayorPoses: PoseKeyframeSpec[] = [
    {atFrame: S3_END + 1, pose: 'crossedArms'},
    {atFrame: B(24).startFrame, pose: 'angry', blendFrames: 10},
    {atFrame: B(26).startFrame, pose: 'point', blendFrames: 10},
  ];

  // --- SCENE 5 CHARACTER TIMELINES ---
  const s5JaxPos = walkSeg(
    [-2.2, 0.0, 5.8],
    [-2.2, 0.0, -0.6],
    frame,
    S4_END + 1,
    B(28).startFrame,
    3.1,
    2.6,
  );
  const s5MayorPos = walkSeg(
    [2.2, 0.0, 6.4],
    [2.2, 0.0, -0.6],
    frame,
    S4_END + 1,
    B(28).startFrame,
    3.1,
    -2.6,
  );
  const s5JaxPoses: PoseKeyframeSpec[] = [
    ...createWalkToIdlePoses({
      startFrame: S4_END + 1,
      endFrame: B(28).startFrame,
      endPose: 'laugh',
      settleFrames: 10,
      movePose: 'run',
    }),
    {atFrame: B(30).startFrame, pose: 'shocked', blendFrames: 10},
    {atFrame: B(35).startFrame, pose: 'scared', blendFrames: 10},
  ];
  const s5MayorPoses: PoseKeyframeSpec[] = [
    ...createWalkToIdlePoses({
      startFrame: S4_END + 1,
      endFrame: B(28).startFrame,
      endPose: 'crossedArms',
      settleFrames: 10,
    }),
    {atFrame: B(29).startFrame, pose: 'talk', blendFrames: 10},
    {atFrame: B(32).startFrame, pose: 'shocked', blendFrames: 10},
  ];
  const s5LeoPoses: PoseKeyframeSpec[] = [
    {atFrame: S4_END + 1, pose: 'crossedArms'},
    {atFrame: B(31).startFrame, pose: 'wave', blendFrames: 10},
    {atFrame: B(33).startFrame, pose: 'point', blendFrames: 10},
    {atFrame: B(36).startFrame, pose: 'talk', blendFrames: 10},
    {atFrame: B(37).startFrame, pose: 'crossedArms', blendFrames: 12},
  ];

  const hallDimmed = isHallway && frame >= B(17).startFrame;

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        dpr={[1, 2]}
        gl={{antialias: true, powerPreference: 'high-performance'}}>
        <CinematicCamera {...cam} />

        {/* SCENE 1: SCHOOL EXTERIOR */}
        {isSchoolExt && (
          <>
            <SchoolExterior />
            {/* Foreground & Midground Props */}
            <BikeProp position={[2.2, 0.05, -0.2]} rotation={[0, -0.4, 0]} />
            <BackpackProp position={[-2.6, 0.0, -1.0]} color="#3b82f6" />
            <BackpackProp position={[-5.4, 0.0, -0.4]} color="#ec4899" />
            <PottedPlantProp position={[-4.2, 0.0, -5.2]} />
            <PottedPlantProp position={[4.2, 0.0, -5.2]} />
            <SodaCanProp position={[0.4, 0.0, -0.6]} color="#ef4444" />

            {/* Main Cast */}
            <RobloxSeedCharacter
              {...LEO_APPEARANCE}
              face="calmSmile"
              expressions={[
                {atFrame: B(2).startFrame, face: 'smug' as FaceId},
                {atFrame: B(5).startFrame, face: 'yeah' as FaceId},
              ]}
              poses={s1LeoPoses}
              position={[-2.0, 0.2, -1.6]}
              rotation={[0, 1.1, 0]}
            />
            <RobloxSeedCharacter
              {...JAX_APPEARANCE}
              face="smug"
              expressions={[{atFrame: B(1).startFrame, face: 'angry' as FaceId}]}
              poses={s1JaxPoses}
              position={s1JaxPos.position}
              rotation={[0, s1JaxPos.rotY, 0]}
            />
            <RobloxSeedCharacter
              {...MAYA_APPEARANCE}
              face="ohMy"
              expressions={[{atFrame: B(4).startFrame, face: 'confused' as FaceId}]}
              poses={[
                ...createWalkToIdlePoses({
                  startFrame: 0,
                  endFrame: B(3).endFrame,
                  endPose: 'idle',
                  settleFrames: 10,
                }),
                {atFrame: B(4).startFrame, pose: 'talk', blendFrames: 10},
              ]}
              position={s1MayaPos.position}
              rotation={[0, s1MayaPos.rotY, 0]}
            />

            {/* 4 Seeded Background Students (>= 3.0 units apart) */}
            <RobloxSeedCharacter
              {...SCHOOL_BG_1}
              poses={[{atFrame: 0, pose: 'talk'}]}
              position={[-7.8, 0.2, -4.6]}
              rotation={[0, 0.7, 0]}
            />
            <RobloxSeedCharacter
              {...SCHOOL_BG_2}
              poses={[{atFrame: 0, pose: 'crossedArms'}]}
              position={[6.2, 0.2, -4.8]}
              rotation={[0, -0.6, 0]}
            />
            <RobloxSeedCharacter
              {...SCHOOL_BG_3}
              poses={[{atFrame: 0, pose: 'idle'}]}
              position={[-4.6, 0.2, -5.8]}
              rotation={[0, 0.2, 0]}
            />
            <RobloxSeedCharacter
              {...SCHOOL_BG_4}
              poses={[{atFrame: 0, pose: 'wave'}]}
              position={[3.4, 0.2, -6.2]}
              rotation={[0, -0.3, 0]}
            />
          </>
        )}

        {/* SCENE 2: ROBLOX TOWN NIGHT */}
        {isTownNight && (
          <>
            <RobloxTown mood="night" hideSigns={true} />
            {/* Foreground & Midground Props */}
            <PropCrate position={[3.6, 0.0, -5.8]} color="#475569" />
            <PropCrate position={[-4.2, 0.0, -6.0]} size={[0.9, 0.75, 0.9]} color="#64748b" />
            <SodaCanProp position={[-3.9, 0.75, -5.9]} color="#38bdf8" />
            <SpinningGoldCoin position={[-0.2, 1.5, -4.4]} />

            {/* Main Cast: Leo + Custom Demon */}
            <RobloxSeedCharacter
              {...LEO_APPEARANCE}
              face="calmSmile"
              expressions={[{atFrame: B(9).startFrame, face: 'smug' as FaceId}]}
              poses={s2LeoPoses}
              position={s2LeoPos.position}
              rotation={[0, s2LeoPos.rotY, 0]}
              rimLight={true}
            />
            <RobloxSeedCharacter
              outfit="Dark_Suit_Jacket"
              hair={null}
              face="angry"
              archetype="demon"
              customAnatomy={{
                heightScale: 1.18,
                horns: true,
                claws: true,
                spines: true,
                surfaceLines: true,
              }}
              emissiveEyes="#ef4444"
              rimLight={true}
              poses={s2DemonPoses}
              position={[1.8, 0.2, -4.8]}
              rotation={[0, -1.1, 0]}
            />

            {/* 4 Seeded Night Townsfolk */}
            <RobloxSeedCharacter
              {...TOWN_BG_1}
              poses={[{atFrame: S1_END + 1, pose: 'walk'}]}
              position={[-7.8, 0.2, -6.4]}
              rotation={[0, 1.3, 0]}
            />
            <RobloxSeedCharacter
              {...TOWN_BG_2}
              poses={[{atFrame: S1_END + 1, pose: 'idle'}]}
              position={[7.6, 0.2, -5.6]}
              rotation={[0, -1.2, 0]}
            />
            <RobloxSeedCharacter
              {...TOWN_BG_3}
              poses={[{atFrame: S1_END + 1, pose: 'think'}]}
              position={[-6.4, 0.2, -10.2]}
              rotation={[0, 0.4, 0]}
            />
            <RobloxSeedCharacter
              {...TOWN_BG_4}
              poses={[{atFrame: S1_END + 1, pose: 'crossedArms'}]}
              position={[5.8, 0.2, -10.4]}
              rotation={[0, -0.5, 0]}
            />
          </>
        )}

        {/* SCENE 3: SCHOOL HALLWAY */}
        {isHallway && (
          <>
            <SchoolHallway />
            {hallDimmed && (
              <pointLight
                position={[0.2, 4.5, -5.0]}
                intensity={2.8}
                distance={18}
                color="#ef4444"
              />
            )}
            {/* Foreground & Midground Props */}
            <BackpackProp position={[-3.6, 0.0, -2.0]} color="#f59e0b" />
            <BackpackProp position={[3.6, 0.0, -4.5]} color="#3b82f6" />
            <TabletDeviceProp position={[3.2, 1.1, -2.4]} />
            <SodaCanProp position={[-3.4, 0.0, -5.5]} color="#22c55e" />

            {/* Main Cast */}
            <RobloxSeedCharacter
              {...JAX_APPEARANCE}
              face="smug"
              expressions={[
                {atFrame: B(15).startFrame, face: 'angry' as FaceId},
                {atFrame: B(17).startFrame, face: 'shocked' as FaceId},
                {atFrame: B(19).startFrame, face: 'scared' as FaceId},
              ]}
              poses={s3JaxPoses}
              position={s3JaxPos.position}
              rotation={[0, s3JaxPos.rotY, 0]}
            />
            <RobloxSeedCharacter
              {...MAYA_APPEARANCE}
              face="ohMy"
              poses={[
                {atFrame: S2_END + 1, pose: 'idle'},
                {atFrame: B(14).startFrame, pose: 'point', blendFrames: 10},
                {atFrame: B(17).startFrame, pose: 'shocked', blendFrames: 10},
              ]}
              position={[-2.6, 0.0, -3.2]}
              rotation={[0, 1.0, 0]}
            />
            <RobloxSeedCharacter
              {...LEO_APPEARANCE}
              face="smug"
              poses={[
                {atFrame: S2_END + 1, pose: 'crossedArms'},
                {atFrame: B(20).startFrame, pose: 'talk', blendFrames: 10},
              ]}
              position={[2.8, 0.0, -2.4]}
              rotation={[0, -0.9, 0]}
            />

            {/* Shadow Demon appears at B(17) */}
            {frame >= B(17).startFrame && (
              <RobloxSeedCharacter
                outfit="Dark_Suit_Jacket"
                hair={null}
                face="angry"
                archetype="demon"
                customAnatomy={{
                  heightScale: 1.18,
                  horns: true,
                  claws: true,
                  spines: true,
                  surfaceLines: true,
                }}
                emissiveEyes="#ef4444"
                rimLight={true}
                poses={[
                  {atFrame: B(17).startFrame, pose: 'walk'},
                  {atFrame: B(18).startFrame, pose: 'point', blendFrames: 10},
                ]}
                position={s3DemonPos.position}
                rotation={[0, s3DemonPos.rotY, 0]}
              />
            )}

            {/* 5 Seeded Hallway Peers (>= 3.0 units apart) */}
            <RobloxSeedCharacter
              {...HALL_PEER_1}
              poses={[{atFrame: S2_END + 1, pose: 'shocked'}]}
              position={[-3.4, 0.0, -7.2]}
              rotation={[0, 0.8, 0]}
            />
            <RobloxSeedCharacter
              {...HALL_PEER_2}
              poses={[{atFrame: S2_END + 1, pose: 'idle'}]}
              position={[3.4, 0.0, -7.4]}
              rotation={[0, -0.8, 0]}
            />
            <RobloxSeedCharacter
              {...HALL_PEER_3}
              poses={[{atFrame: S2_END + 1, pose: 'think'}]}
              position={[-3.4, 0.0, -11.4]}
              rotation={[0, 0.5, 0]}
            />
            <RobloxSeedCharacter
              {...HALL_PEER_4}
              poses={[{atFrame: S2_END + 1, pose: 'crossedArms'}]}
              position={[3.4, 0.0, -11.8]}
              rotation={[0, -0.6, 0]}
            />
            <RobloxSeedCharacter
              {...HALL_PEER_5}
              poses={[{atFrame: S2_END + 1, pose: 'idle'}]}
              position={[-3.4, 0.0, 1.2]}
              rotation={[0, 0.9, 0]}
            />
          </>
        )}

        {/* SCENE 4: MANSION INTERIOR */}
        {isMansion && (
          <>
            <MansionInterior />
            {/* Foreground & Midground Props */}
            <PottedPlantProp position={[-6.4, 0.0, -4.8]} />
            <PottedPlantProp position={[6.4, 0.0, -4.8]} />
            <TabletDeviceProp position={[2.2, 1.0, -4.2]} />

            {/* Main Cast */}
            <RobloxSeedCharacter
              {...JAX_APPEARANCE}
              face="scared"
              poses={s4JaxPoses}
              position={s4JaxPos.position}
              rotation={[0, s4JaxPos.rotY, 0]}
            />
            <RobloxSeedCharacter
              {...MAYOR_APPEARANCE}
              face="angry"
              expressions={[{atFrame: B(26).startFrame, face: 'smug' as FaceId}]}
              poses={s4MayorPoses}
              position={[1.8, 0.0, 2.0]}
              rotation={[0, -0.9, 0]}
            />

            {/* 4 Seeded Guards / Staff */}
            <RobloxSeedCharacter
              {...MANSION_GUARD_1}
              poses={[{atFrame: S3_END + 1, pose: 'point'}]}
              position={[-6.0, 0.0, 0.6]}
              rotation={[0, 1.0, 0]}
            />
            <RobloxSeedCharacter
              {...MANSION_GUARD_2}
              poses={[{atFrame: S3_END + 1, pose: 'crossedArms'}]}
              position={[6.0, 0.0, 0.6]}
              rotation={[0, -1.0, 0]}
            />
            <RobloxSeedCharacter
              {...MANSION_STAFF_1}
              poses={[{atFrame: S3_END + 1, pose: 'shocked'}]}
              position={[-5.4, 0.0, -7.2]}
              rotation={[0, 0.6, 0]}
            />
            <RobloxSeedCharacter
              {...MANSION_STAFF_2}
              poses={[{atFrame: S3_END + 1, pose: 'idle'}]}
              position={[5.4, 0.0, -7.2]}
              rotation={[0, -0.6, 0]}
            />
          </>
        )}

        {/* SCENE 5: MAYOR'S VAULT & FINALE */}
        {isVault && (
          <>
            <MayorsVault />
            {/* Foreground & Midground Props */}
            <BikeProp position={[-3.2, 0.0, -4.4]} rotation={[0, 0.4, 0]} />
            <SpinningGoldCoin position={[0.0, 2.2, -5.2]} />
            <SpinningGoldCoin position={[-1.4, 1.8, -4.8]} />
            <PropCrate position={[4.2, 0.0, -5.8]} color="#d97706" />

            {/* Main Cast */}
            <RobloxSeedCharacter
              {...JAX_APPEARANCE}
              face="yeah"
              expressions={[
                {atFrame: B(30).startFrame, face: 'shocked' as FaceId},
                {atFrame: B(35).startFrame, face: 'crying' as FaceId},
              ]}
              poses={s5JaxPoses}
              position={s5JaxPos.position}
              rotation={[0, s5JaxPos.rotY, 0]}
            />
            <RobloxSeedCharacter
              {...MAYOR_APPEARANCE}
              face="smug"
              expressions={[{atFrame: B(32).startFrame, face: 'shocked' as FaceId}]}
              poses={s5MayorPoses}
              position={s5MayorPos.position}
              rotation={[0, s5MayorPos.rotY, 0]}
            />
            <RobloxSeedCharacter
              {...LEO_APPEARANCE}
              face="smug"
              expressions={[{atFrame: B(36).startFrame, face: 'yeah' as FaceId}]}
              poses={s5LeoPoses}
              position={[-0.4, 0.0, -4.2]}
              rotation={[0, 0.1, 0]}
            />
            <RobloxSeedCharacter
              outfit="Dark_Suit_Jacket"
              hair={null}
              face="angry"
              archetype="demon"
              customAnatomy={{
                heightScale: 1.18,
                horns: true,
                claws: true,
                spines: true,
                surfaceLines: true,
              }}
              emissiveEyes="#ef4444"
              rimLight={true}
              poses={[
                {atFrame: S4_END + 1, pose: 'crossedArms'},
                {atFrame: B(34).startFrame, pose: 'point', blendFrames: 10},
              ]}
              position={[2.6, 0.0, -4.8]}
              rotation={[0, -0.35, 0]}
            />

            {/* 3 Seeded Vault Guards */}
            <RobloxSeedCharacter
              {...VAULT_GUARD_1}
              poses={[{atFrame: S4_END + 1, pose: 'shocked'}]}
              position={[-6.8, 0.0, -1.8]}
              rotation={[0, 0.8, 0]}
            />
            <RobloxSeedCharacter
              {...VAULT_GUARD_2}
              poses={[{atFrame: S4_END + 1, pose: 'idle'}]}
              position={[6.8, 0.0, -1.8]}
              rotation={[0, -0.8, 0]}
            />
            <RobloxSeedCharacter
              {...VAULT_GUARD_3}
              poses={[{atFrame: S4_END + 1, pose: 'crossedArms'}]}
              position={[-6.2, 0.0, -6.8]}
              rotation={[0, 0.5, 0]}
            />
          </>
        )}

        <CinematicPostProcessing focusTarget={cam.lookAt} enabled={!fastMode} />
      </ThreeCanvas>

      <ShortsHUD captions={CAPTIONS} />
      <Audio src={staticFile('audio/shadow-deal.wav')} />
    </AbsoluteFill>
  );
};
