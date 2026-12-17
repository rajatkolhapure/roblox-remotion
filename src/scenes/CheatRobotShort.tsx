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
import cuesData from '../data/cheat-robot-cues.json';
import {
  DanielBedroom,
  SchoolClassroom,
  SchoolExterior,
  SchoolHallway,
  VIPLounge,
  VIPScannerPodium,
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
export const CHEAT_ROBOT_DURATION = cuesData.durationInFrames + HOLD_END_FRAMES;
const CAPTIONS = cuesData.captions as CaptionCue[];
const TIMINGS = cuesData.beatTimings;
const B = (i: number) => TIMINGS[Math.min(i, TIMINGS.length - 1)];

// Verified interior camera bounds with inward safety margin
const CLASSROOM_BOUNDS: CameraBounds = {
  ...ROOM_CAMERA_BOUNDS.SchoolClassroom,
  margin: 0.45,
};
const BEDROOM_BOUNDS: CameraBounds = {
  ...ROOM_CAMERA_BOUNDS.DanielBedroom,
  margin: 0.45,
};
const HALLWAY_BOUNDS: CameraBounds = {
  ...ROOM_CAMERA_BOUNDS.SchoolHallway,
  margin: 0.45,
};
const VIP_BOUNDS: CameraBounds = {
  ...ROOM_CAMERA_BOUNDS.VIPLounge,
  margin: 0.45,
};

// Main cast appearances (distinct, clean outfits)
const LEO_APPEARANCE = {
  outfit: 'Casual_Bacon_Jacket' as const,
  hair: 'Black_Messy_Anime' as const,
  skinColor: '#F2CCA8',
  outfitTrim: {collar: true, belt: true, cuffs: true, accentColor: '#38bdf8'},
  details: {watch: true},
};

const TRENT_APPEARANCE = {
  outfit: 'Office_RedTie' as const,
  hair: 'Blonde' as const,
  hairOffset: [0, 0.04, -0.02] as [number, number, number],
  skinColor: '#F5DEC9',
  outfitTrim: {collar: true, belt: true, cuffs: true, accentColor: '#ef4444'},
  details: {watch: true, pocketSquare: true},
};

const MAYA_APPEARANCE = {
  outfit: 'School_Blazer_Girl' as const,
  hair: 'Blonde_Bob' as const,
  hairOffset: [0, 0.05, -0.04] as [number, number, number],
  skinColor: '#F5DEC9',
  outfitTrim: {collar: true, cuffs: true, accentColor: '#22c55e'},
};

const PRINCIPAL_APPEARANCE = {
  outfit: 'Mayor_Tuxedo' as const,
  hair: 'Bacon_Brown' as const,
  hairOffset: [0, 0.05, -0.03] as [number, number, number],
  skinColor: '#E6B891',
  outfitTrim: {collar: true, belt: true, cuffs: true, accentColor: '#facc15'},
  details: {watch: true, pocketSquare: true},
};

// Seeded background characters across scenes
const CLASS_BG_1 = createCharacterFromSeed(6101, {
  outfit: 'School_Cardigan',
  hair: 'Cute_Girl',
  face: 'ohMy',
});
const CLASS_BG_2 = createCharacterFromSeed(6102, {
  outfit: 'Street_Hoodie_Green',
  hair: 'Brown_Floof',
  face: 'shocked',
});
const CLASS_BG_3 = createCharacterFromSeed(6103, {
  outfit: 'Waiter_Vest',
  hair: 'Black_Messy_Anime',
  face: 'confused',
});
const CLASS_BG_4 = createCharacterFromSeed(6104, {
  outfit: 'Teacher_Suspenders',
  hair: 'Bacon_Brown',
  face: 'hmph',
});

const ROOM_BG_1 = createCharacterFromSeed(6201, {
  outfit: 'Street_Hoodie_Green',
  hair: 'Brown_Floof',
  face: 'happy',
});
const ROOM_BG_2 = createCharacterFromSeed(6202, {
  outfit: 'School_Cardigan',
  hair: 'Cute_Girl',
  face: 'calmSmile',
});
const ROOM_BG_3 = createCharacterFromSeed(6203, {
  outfit: 'Waiter_Vest',
  hair: 'Black_Messy_Anime',
  face: 'neutral',
});

const HALL_BG_1 = createCharacterFromSeed(6301, {
  outfit: 'School_Cardigan',
  hair: 'Cute_Girl',
  face: 'shocked',
});
const HALL_BG_2 = createCharacterFromSeed(6302, {
  outfit: 'Dark_Suit_Jacket',
  hair: 'Brown_Floof',
  face: 'ohMy',
});
const HALL_BG_3 = createCharacterFromSeed(6303, {
  outfit: 'Street_Hoodie_Green',
  hair: 'Black_Messy_Anime',
  face: 'happy',
});
const HALL_BG_4 = createCharacterFromSeed(6304, {
  outfit: 'Waiter_Vest',
  hair: 'Blonde',
  face: 'confused',
});
const HALL_BG_5 = createCharacterFromSeed(6305, {
  outfit: 'Teacher_Suspenders',
  hair: 'Bacon_Brown',
  face: 'hmph',
});

const VIP_BG_1 = createCharacterFromSeed(6401, {
  outfit: 'Security_Guard',
  hair: 'Bacon_Brown',
  face: 'shocked',
});
const VIP_BG_2 = createCharacterFromSeed(6402, {
  outfit: 'Security_Guard',
  hair: 'Brown_Floof',
  face: 'ohMy',
});
const VIP_BG_3 = createCharacterFromSeed(6403, {
  outfit: 'Dark_Suit_Jacket',
  hair: 'Black_Messy_Anime',
  face: 'confused',
});

const EXT_BG_1 = createCharacterFromSeed(6501, {
  outfit: 'School_Cardigan',
  hair: 'Cute_Girl',
  face: 'happy',
});
const EXT_BG_2 = createCharacterFromSeed(6502, {
  outfit: 'Street_Hoodie_Green',
  hair: 'Brown_Floof',
  face: 'yeah',
});
const EXT_BG_3 = createCharacterFromSeed(6503, {
  outfit: 'Waiter_Vest',
  hair: 'Black_Messy_Anime',
  face: 'laugh',
});
const EXT_BG_4 = createCharacterFromSeed(6504, {
  outfit: 'Dark_Suit_Jacket',
  hair: 'Blonde',
  face: 'bigSmile',
});

/** Rounded 3D Gold Trophy prop */
const TrophyProp: React.FC<{
  position: [number, number, number];
  scale?: number;
}> = ({position, scale = 1}) => {
  const baseGeo = useMemo(() => new RoundedBoxGeometry(0.45, 0.18, 0.45, 3, 0.04), []);
  const cupGeo = useMemo(() => new RoundedBoxGeometry(0.38, 0.46, 0.38, 4, 0.08), []);
  return (
    <group position={position} scale={scale}>
      <mesh geometry={baseGeo} position={[0, 0.09, 0]} castShadow>
        <NoiseMaterial kind="wood" color="#1e293b" roughness={0.75} repeat={[1, 1]} />
      </mesh>
      <mesh position={[0, 0.28, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.11, 0.24, 12]} />
        <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.22} emissive="#ca8a04" emissiveIntensity={0.4} />
      </mesh>
      <mesh geometry={cupGeo} position={[0, 0.6, 0]} castShadow>
        <meshStandardMaterial color="#fde047" metalness={0.88} roughness={0.18} emissive="#eab308" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
};

/** Rounded Science Fair Project Box prop */
const ProjectBoxProp: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
}> = ({position, rotation = [0, 0, 0]}) => {
  const boxGeo = useMemo(() => new RoundedBoxGeometry(0.7, 0.45, 0.55, 3, 0.05), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={boxGeo} position={[0, 0.225, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="metal" color="#0284c7" roughness={0.45} metalness={0.35} repeat={[1, 1]} />
      </mesh>
      <mesh position={[0, 0.48, 0]} castShadow>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={2.2} roughness={0.2} />
      </mesh>
    </group>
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

export interface CheatRobotShortProps {
  fastMode?: boolean;
}

export const CheatRobotShort: React.FC<CheatRobotShortProps> = ({
  fastMode = false,
}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const S1_END = B(5).endFrame; // 420 (Classroom)
  const S2_END = B(12).endFrame; // 844 (Bedroom)
  const S3_END = B(20).endFrame; // 1363 (Hallway)
  const S4_END = B(31).endFrame; // 2151 (VIP Lounge)

  const isClassroom = frame <= S1_END;
  const isBedroom = frame > S1_END && frame <= S2_END;
  const isHallway = frame > S2_END && frame <= S3_END;
  const isVip = frame > S3_END && frame <= S4_END;
  const isSchoolExt = frame > S4_END;

  const cam: CameraShot = useMemo(() => {
    // --- SCENE 1: SCHOOL CLASSROOM (0..420), CLAMPED ---
    if (frame <= B(0).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [4.2, 4.2, 8.2], lookAt: [0.0, 1.8, -1.8], fov: 46},
          {pos: [2.2, 3.1, 6.2], lookAt: [-0.2, 1.8, -1.8], fov: 44},
          frame,
          B(0).startFrame,
          B(0).endFrame,
        ),
        CLASSROOM_BOUNDS,
      );
    }
    if (frame <= B(1).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [-0.4, 2.55, 4.8], lookAt: [2.2, 1.85, -1.4], fov: 42},
          {pos: [0.0, 2.5, 4.2], lookAt: [2.2, 1.85, -1.4], fov: 41},
          frame,
          B(1).startFrame,
          B(1).endFrame,
        ),
        CLASSROOM_BOUNDS,
      );
    }
    if (frame <= B(2).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [0.6, 2.55, 4.8], lookAt: [-2.0, 1.85, -1.6], fov: 42},
          {pos: [0.2, 2.45, 4.2], lookAt: [-2.0, 1.85, -1.6], fov: 41},
          frame,
          B(2).startFrame,
          B(2).endFrame,
        ),
        CLASSROOM_BOUNDS,
      );
    }
    if (frame <= B(3).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [1.2, 3.2, 6.4], lookAt: [2.6, 1.85, -1.2], fov: 45},
          {pos: [3.6, 3.4, 7.2], lookAt: [5.6, 1.85, -1.2], fov: 45},
          frame,
          B(3).startFrame,
          B(3).endFrame,
        ),
        CLASSROOM_BOUNDS,
      );
    }
    if (frame <= B(4).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [-1.0, 2.55, 5.2], lookAt: [-4.8, 1.85, -1.2], fov: 42},
          {pos: [-1.4, 2.5, 4.6], lookAt: [-4.8, 1.85, -1.2], fov: 41},
          frame,
          B(4).startFrame,
          B(4).endFrame,
        ),
        CLASSROOM_BOUNDS,
      );
    }
    if (frame <= S1_END) {
      return clampCameraShot(
        panShot(
          {pos: [-0.6, 2.5, 4.4], lookAt: [-2.0, 1.85, -1.6], fov: 42},
          {pos: [-0.2, 2.45, 3.8], lookAt: [-2.0, 1.85, -1.6], fov: 40},
          frame,
          B(5).startFrame,
          B(5).endFrame,
        ),
        CLASSROOM_BOUNDS,
      );
    }

    // --- SCENE 2: DANIEL BEDROOM (421..844), CLAMPED ---
    if (frame <= B(6).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [3.8, 3.8, 6.8], lookAt: [0.0, 1.8, -2.0], fov: 46},
          {pos: [2.2, 3.0, 5.6], lookAt: [-0.4, 1.8, -1.8], fov: 44},
          frame,
          B(6).startFrame,
          B(6).endFrame,
        ),
        BEDROOM_BOUNDS,
      );
    }
    if (frame <= B(7).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [-1.2, 2.8, 4.8], lookAt: [1.6, 1.9, -1.8], fov: 44},
          {pos: [-0.8, 2.7, 3.8], lookAt: [1.6, 1.9, -1.8], fov: 42},
          frame,
          B(7).startFrame,
          B(7).endFrame,
        ),
        BEDROOM_BOUNDS,
      );
    }
    if (frame <= B(8).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [-0.6, 2.6, 3.6], lookAt: [1.6, 1.9, -1.8], fov: 42},
          {pos: [-0.4, 2.55, 3.0], lookAt: [1.6, 1.9, -1.8], fov: 41},
          frame,
          B(8).startFrame,
          B(8).endFrame,
        ),
        BEDROOM_BOUNDS,
      );
    }
    if (frame <= B(9).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [0.6, 2.55, 3.8], lookAt: [-1.8, 1.85, -1.6], fov: 42},
          {pos: [0.2, 2.5, 3.2], lookAt: [-1.8, 1.85, -1.6], fov: 41},
          frame,
          B(9).startFrame,
          B(9).endFrame,
        ),
        BEDROOM_BOUNDS,
      );
    }
    if (frame <= B(10).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [-0.8, 2.6, 3.4], lookAt: [1.6, 1.9, -1.8], fov: 42},
          {pos: [-0.5, 2.55, 2.8], lookAt: [1.6, 1.9, -1.8], fov: 41},
          frame,
          B(10).startFrame,
          B(10).endFrame,
        ),
        BEDROOM_BOUNDS,
      );
    }
    if (frame <= B(11).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [-0.4, 2.65, 3.2], lookAt: [1.6, 1.9, -1.8], fov: 42},
          {pos: [-0.2, 2.6, 2.6], lookAt: [1.6, 1.9, -1.8], fov: 41},
          frame,
          B(11).startFrame,
          B(11).endFrame,
        ),
        BEDROOM_BOUNDS,
      );
    }
    if (frame <= S2_END) {
      return clampCameraShot(
        panShot(
          {pos: [0.4, 2.55, 3.6], lookAt: [-1.8, 1.85, -1.6], fov: 42},
          {pos: [0.0, 2.45, 3.0], lookAt: [-1.8, 1.85, -1.6], fov: 40},
          frame,
          B(12).startFrame,
          B(12).endFrame,
        ),
        BEDROOM_BOUNDS,
      );
    }

    // --- SCENE 3: SCHOOL HALLWAY (845..1363), CLAMPED ---
    if (frame <= B(13).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [2.2, 3.8, 10.2], lookAt: [0.0, 1.9, -3.5], fov: 46},
          {pos: [1.2, 3.0, 6.8], lookAt: [0.0, 1.9, -3.2], fov: 44},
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
          {pos: [-0.4, 2.55, 4.2], lookAt: [0.6, 1.85, -3.2], fov: 42},
          {pos: [0.0, 2.5, 3.6], lookAt: [0.6, 1.85, -3.2], fov: 41},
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
          {pos: [-1.8, 2.9, -1.2], lookAt: [0.0, 2.0, -8.5], fov: 45},
          {pos: [-1.6, 2.75, -1.8], lookAt: [0.0, 2.0, -7.8], fov: 43},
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
          {pos: [-0.6, 2.55, 4.2], lookAt: [-2.6, 1.85, -3.0], fov: 42},
          {pos: [-0.8, 2.5, 3.6], lookAt: [-2.6, 1.85, -3.0], fov: 41},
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
          {pos: [-1.8, 2.75, -1.2], lookAt: [0.0, 2.0, -7.2], fov: 44},
          {pos: [-1.6, 2.7, -1.8], lookAt: [0.0, 2.0, -7.2], fov: 43},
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
          {pos: [-1.0, 2.55, 3.6], lookAt: [0.6, 1.85, -3.2], fov: 42},
          {pos: [-0.6, 2.5, 3.0], lookAt: [0.6, 1.85, -3.2], fov: 41},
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
          {pos: [2.4, 3.4, 7.2], lookAt: [0.0, 1.9, -4.2], fov: 46},
          {pos: [-2.0, 3.4, 7.0], lookAt: [0.0, 1.9, -4.2], fov: 46},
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

    // --- SCENE 4: VIP LOUNGE (1364..2151), CLAMPED ---
    if (frame <= B(21).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [5.0, 4.2, 8.2], lookAt: [0.0, 2.0, -2.0], fov: 46},
          {pos: [2.8, 3.2, 6.4], lookAt: [0.0, 1.9, -1.8], fov: 44},
          frame,
          B(21).startFrame,
          B(21).endFrame,
        ),
        VIP_BOUNDS,
      );
    }
    if (frame <= B(22).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [0.4, 2.55, 5.2], lookAt: [-2.0, 1.85, -1.0], fov: 42},
          {pos: [0.0, 2.5, 4.6], lookAt: [-2.0, 1.85, -1.0], fov: 41},
          frame,
          B(22).startFrame,
          B(22).endFrame,
        ),
        VIP_BOUNDS,
      );
    }
    if (frame <= B(23).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [-0.4, 2.6, 5.2], lookAt: [2.0, 1.9, -1.0], fov: 42},
          {pos: [0.0, 2.55, 4.6], lookAt: [2.0, 1.9, -1.0], fov: 41},
          frame,
          B(23).startFrame,
          B(23).endFrame,
        ),
        VIP_BOUNDS,
      );
    }
    if (frame <= B(24).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [2.4, 3.5, 7.0], lookAt: [0.0, 2.4, -4.6], fov: 46},
          {pos: [1.0, 3.1, 5.4], lookAt: [0.0, 2.2, -4.6], fov: 45},
          frame,
          B(24).startFrame,
          B(24).endFrame,
        ),
        VIP_BOUNDS,
      );
    }
    if (frame <= B(25).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [0.2, 2.65, 1.6], lookAt: [2.4, 2.0, -4.4], fov: 42},
          {pos: [0.4, 2.6, 1.0], lookAt: [2.4, 2.0, -4.4], fov: 41},
          frame,
          B(25).startFrame,
          B(25).endFrame,
        ),
        VIP_BOUNDS,
      );
    }
    if (frame <= B(26).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [0.0, 3.2, 6.2], lookAt: [0.0, 2.2, -4.2], fov: 46},
          {pos: [-1.2, 3.2, 6.2], lookAt: [0.0, 2.2, -4.2], fov: 46},
          frame,
          B(26).startFrame,
          B(26).endFrame,
        ),
        VIP_BOUNDS,
      );
    }
    if (frame <= B(27).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [0.4, 2.55, 5.0], lookAt: [-2.0, 1.85, -1.0], fov: 42},
          {pos: [0.0, 2.5, 4.4], lookAt: [-2.0, 1.85, -1.0], fov: 41},
          frame,
          B(27).startFrame,
          B(27).endFrame,
        ),
        VIP_BOUNDS,
      );
    }
    if (frame <= B(28).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [-0.4, 2.6, 5.0], lookAt: [2.0, 1.9, -1.0], fov: 42},
          {pos: [0.0, 2.55, 4.4], lookAt: [2.0, 1.9, -1.0], fov: 41},
          frame,
          B(28).startFrame,
          B(28).endFrame,
        ),
        VIP_BOUNDS,
      );
    }
    if (frame <= B(29).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [-0.2, 2.6, 1.4], lookAt: [-0.6, 1.85, -4.2], fov: 42},
          {pos: [0.0, 2.55, 0.8], lookAt: [-0.6, 1.85, -4.2], fov: 41},
          frame,
          B(29).startFrame,
          B(29).endFrame,
        ),
        VIP_BOUNDS,
      );
    }
    if (frame <= B(30).endFrame) {
      return clampCameraShot(
        panShot(
          {pos: [0.4, 2.55, 4.8], lookAt: [-2.0, 1.85, -1.0], fov: 42},
          {pos: [0.0, 2.5, 4.2], lookAt: [-2.0, 1.85, -1.0], fov: 41},
          frame,
          B(30).startFrame,
          B(30).endFrame,
        ),
        VIP_BOUNDS,
      );
    }
    if (frame <= S4_END) {
      return clampCameraShot(
        panShot(
          {pos: [-0.4, 2.6, 4.8], lookAt: [2.0, 1.9, -1.0], fov: 42},
          {pos: [0.0, 2.55, 4.2], lookAt: [2.0, 1.9, -1.0], fov: 41},
          frame,
          B(31).startFrame,
          B(31).endFrame,
        ),
        VIP_BOUNDS,
      );
    }

    // --- SCENE 5: SCHOOL EXTERIOR FINALE (2152..2498) ---
    if (frame <= B(32).endFrame) {
      return panShot(
        {pos: [4.2, 4.2, 9.5], lookAt: [2.0, 1.85, -1.4], fov: 46},
        {pos: [5.4, 3.8, 8.6], lookAt: [4.8, 1.85, -1.4], fov: 45},
        frame,
        B(32).startFrame,
        B(32).endFrame,
      );
    }
    if (frame <= B(33).endFrame) {
      return panShot(
        {pos: [3.2, 2.8, 5.4], lookAt: [5.4, 1.85, -1.4], fov: 42},
        {pos: [3.6, 2.7, 4.8], lookAt: [5.4, 1.85, -1.4], fov: 41},
        frame,
        B(33).startFrame,
        B(33).endFrame,
      );
    }
    if (frame <= B(34).endFrame) {
      return panShot(
        {pos: [-1.0, 2.6, 5.2], lookAt: [-4.6, 1.85, -1.4], fov: 42},
        {pos: [-1.4, 2.5, 4.6], lookAt: [-4.6, 1.85, -1.4], fov: 41},
        frame,
        B(34).startFrame,
        B(34).endFrame,
      );
    }
    if (frame <= B(35).endFrame) {
      return panShot(
        {pos: [-0.8, 2.75, 4.6], lookAt: [0.8, 2.0, -1.8], fov: 42},
        {pos: [-0.4, 2.7, 4.0], lookAt: [0.8, 2.0, -1.8], fov: 41},
        frame,
        B(35).startFrame,
        B(35).endFrame,
      );
    }
    return panShot(
      {pos: [-0.4, 2.6, 4.4], lookAt: [-1.4, 1.9, -1.6], fov: 42},
      {pos: [1.6, 3.8, 8.8], lookAt: [-0.4, 1.9, -1.6], fov: 46},
      frame,
      B(36).startFrame,
      B(36).endFrame + HOLD_END_FRAMES,
    );
  }, [frame, S1_END, S2_END, S3_END, S4_END]);

  // --- SCENE 1: CLASSROOM TIMELINES ---
  const s1TrentPos = walkSeg(
    [2.2, 0.0, -1.4],
    [7.4, 0.0, -1.4],
    frame,
    B(3).startFrame,
    B(3).endFrame,
    -1.1,
    1.5,
  );
  const s1MayaPos = walkSeg(
    [-7.0, 0.0, -1.6],
    [-4.8, 0.0, -1.2],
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
  const s1TrentPoses: PoseKeyframeSpec[] = [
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

  // --- SCENE 2: BEDROOM TIMELINES ---
  const s2RobotPoses: PoseKeyframeSpec[] = [
    {atFrame: S1_END + 1, pose: 'idle'},
    {atFrame: B(8).startFrame, pose: 'wave', blendFrames: 10},
    {atFrame: B(10).startFrame, pose: 'talk', blendFrames: 10},
    {atFrame: B(11).startFrame, pose: 'point', blendFrames: 10},
  ];
  const s2LeoPoses: PoseKeyframeSpec[] = [
    {atFrame: S1_END + 1, pose: 'crossedArms'},
    {atFrame: B(9).startFrame, pose: 'talk', blendFrames: 10},
    {atFrame: B(10).startFrame, pose: 'crossedArms', blendFrames: 10},
    {atFrame: B(12).startFrame, pose: 'talk', blendFrames: 10},
  ];

  // --- SCENE 3: HALLWAY TIMELINES ---
  const s3TrentPos = walkSeg(
    [0.6, 0.0, -8.5],
    [0.6, 0.0, -3.2],
    frame,
    S2_END + 1,
    B(14).startFrame,
    0.1,
    frame >= B(17).startFrame ? -3.0 : -0.5,
  );
  const s3RobotPos = walkSeg(
    [0.0, 0.0, -14.5],
    [0.0, 0.0, -7.2],
    frame,
    B(15).startFrame,
    B(17).startFrame,
    0.05,
    0.05,
  );

  // --- SCENE 4: VIP LOUNGE TIMELINES ---
  const s4TrentPos = walkSeg(
    [-2.0, 0.0, 5.2],
    [-2.0, 0.0, -1.0],
    frame,
    S3_END + 1,
    B(22).startFrame,
    3.1,
    1.1,
  );
  const s4PrincipalPos = walkSeg(
    [2.0, 0.0, 5.6],
    [2.0, 0.0, -1.0],
    frame,
    S3_END + 1,
    B(22).startFrame,
    3.1,
    -1.1,
  );

  // --- SCENE 5: SCHOOL EXTERIOR FINALE ---
  const s5TrentPos = walkSeg(
    [1.8, 0.2, -1.4],
    [6.4, 0.2, -1.4],
    frame,
    S4_END + 1,
    B(33).startFrame,
    1.5,
    -1.2,
  );

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        dpr={[1, 2]}
        gl={{antialias: true, powerPreference: 'high-performance'}}>
        <CinematicCamera {...cam} />

        {/* SCENE 1: SCHOOL CLASSROOM */}
        {isClassroom && (
          <>
            <SchoolClassroom />
            {/* Foreground & Midground Props */}
            <ProjectBoxProp position={[-1.4, 0.0, -0.6]} rotation={[0, 0.3, 0]} />
            <TrophyProp position={[2.8, 0.0, -0.6]} />
            <BackpackProp position={[-2.6, 0.0, -0.8]} color="#3b82f6" />
            <SodaCanProp position={[0.4, 0.0, -0.5]} color="#ef4444" />

            <RobloxSeedCharacter
              {...LEO_APPEARANCE}
              face="calmSmile"
              expressions={[
                {atFrame: B(2).startFrame, face: 'smug' as FaceId},
                {atFrame: B(5).startFrame, face: 'yeah' as FaceId},
              ]}
              poses={s1LeoPoses}
              position={[-2.0, 0.0, -1.6]}
              rotation={[0, 1.1, 0]}
            />
            <RobloxSeedCharacter
              {...TRENT_APPEARANCE}
              face="smug"
              expressions={[{atFrame: B(1).startFrame, face: 'angry' as FaceId}]}
              poses={s1TrentPoses}
              position={s1TrentPos.position}
              rotation={[0, s1TrentPos.rotY, 0]}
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

            {/* 4 Seeded Classmates */}
            <RobloxSeedCharacter
              {...CLASS_BG_1}
              poses={[{atFrame: 0, pose: 'shocked'}]}
              position={[-6.8, 0.0, -5.2]}
              rotation={[0, 0.5, 0]}
            />
            <RobloxSeedCharacter
              {...CLASS_BG_2}
              poses={[{atFrame: 0, pose: 'idle'}]}
              position={[6.2, 0.0, -5.4]}
              rotation={[0, -0.5, 0]}
            />
            <RobloxSeedCharacter
              {...CLASS_BG_3}
              poses={[{atFrame: 0, pose: 'think'}]}
              position={[-3.4, 0.0, -6.2]}
              rotation={[0, 0.2, 0]}
            />
            <RobloxSeedCharacter
              {...CLASS_BG_4}
              poses={[{atFrame: 0, pose: 'crossedArms'}]}
              position={[3.2, 0.0, -6.4]}
              rotation={[0, -0.2, 0]}
            />
          </>
        )}

        {/* SCENE 2: DANIEL BEDROOM (ROBOT BUILD) */}
        {isBedroom && (
          <>
            <DanielBedroom clockTime="11:42" phoneLit={true} />
            <ProjectBoxProp position={[-0.2, 0.0, -1.0]} />
            <BackpackProp position={[-3.2, 0.0, -0.8]} color="#22c55e" />
            <TabletDeviceProp position={[0.4, 0.52, -1.0]} />

            <RobloxSeedCharacter
              {...LEO_APPEARANCE}
              face="calmSmile"
              expressions={[{atFrame: B(9).startFrame, face: 'smug' as FaceId}]}
              poses={s2LeoPoses}
              position={[-1.8, 0.0, -1.6]}
              rotation={[0, 1.0, 0]}
            />
            <RobloxSeedCharacter
              outfit="Dark_Suit_Jacket"
              hair={null}
              face="happy"
              archetype="robot"
              customAnatomy={{
                heightScale: 1.08,
                visor: true,
                surfaceLines: true,
              }}
              emissiveEyes="#38bdf8"
              rimLight={true}
              poses={s2RobotPoses}
              position={[1.6, 0.0, -1.8]}
              rotation={[0, -1.0, 0]}
            />

            {/* 3 Seeded Friends watching in room */}
            <RobloxSeedCharacter
              {...ROOM_BG_1}
              poses={[{atFrame: S1_END + 1, pose: 'crossedArms'}]}
              position={[-4.6, 0.0, -4.4]}
              rotation={[0, 0.7, 0]}
            />
            <RobloxSeedCharacter
              {...ROOM_BG_2}
              poses={[{atFrame: S1_END + 1, pose: 'wave'}]}
              position={[4.6, 0.0, -4.2]}
              rotation={[0, -0.7, 0]}
            />
            <RobloxSeedCharacter
              {...ROOM_BG_3}
              poses={[{atFrame: S1_END + 1, pose: 'think'}]}
              position={[0.0, 0.0, -5.2]}
              rotation={[0, 0.1, 0]}
            />
          </>
        )}

        {/* SCENE 3: SCHOOL HALLWAY */}
        {isHallway && (
          <>
            <SchoolHallway />
            <TrophyProp position={[1.4, 0.0, -2.6]} />
            <BackpackProp position={[-3.6, 0.0, -2.0]} color="#f59e0b" />
            <BackpackProp position={[3.6, 0.0, -4.5]} color="#3b82f6" />
            <SodaCanProp position={[-3.4, 0.0, -5.5]} color="#22c55e" />

            <RobloxSeedCharacter
              {...TRENT_APPEARANCE}
              face="yeah"
              expressions={[
                {atFrame: B(17).startFrame, face: 'shocked' as FaceId},
                {atFrame: B(18).startFrame, face: 'angry' as FaceId},
              ]}
              poses={[
                ...createWalkToIdlePoses({
                  startFrame: S2_END + 1,
                  endFrame: B(14).startFrame,
                  endPose: 'laugh',
                  settleFrames: 10,
                }),
                {atFrame: B(17).startFrame, pose: 'shocked', blendFrames: 10},
                {atFrame: B(18).startFrame, pose: 'angry', blendFrames: 10},
              ]}
              position={s3TrentPos.position}
              rotation={[0, s3TrentPos.rotY, 0]}
            />
            <RobloxSeedCharacter
              {...MAYA_APPEARANCE}
              face="ohMy"
              poses={[
                {atFrame: S2_END + 1, pose: 'idle'},
                {atFrame: B(16).startFrame, pose: 'point', blendFrames: 10},
              ]}
              position={[-2.6, 0.0, -3.0]}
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

            {/* Robot BEEP-9 walking down the hall */}
            {frame >= B(15).startFrame && (
              <RobloxSeedCharacter
                outfit="Dark_Suit_Jacket"
                hair={null}
                face="neutral"
                archetype="robot"
                customAnatomy={{
                  heightScale: 1.08,
                  visor: true,
                  surfaceLines: true,
                }}
                emissiveEyes="#38bdf8"
                rimLight={true}
                poses={[
                  ...createWalkToIdlePoses({
                    startFrame: B(15).startFrame,
                    endFrame: B(17).startFrame,
                    endPose: 'point',
                    settleFrames: 10,
                  }),
                ]}
                position={s3RobotPos.position}
                rotation={[0, s3RobotPos.rotY, 0]}
              />
            )}

            {/* 5 Seeded Hallway Peers */}
            <RobloxSeedCharacter
              {...HALL_BG_1}
              poses={[{atFrame: S2_END + 1, pose: 'shocked'}]}
              position={[-3.4, 0.0, -7.2]}
              rotation={[0, 0.8, 0]}
            />
            <RobloxSeedCharacter
              {...HALL_BG_2}
              poses={[{atFrame: S2_END + 1, pose: 'idle'}]}
              position={[3.4, 0.0, -7.4]}
              rotation={[0, -0.8, 0]}
            />
            <RobloxSeedCharacter
              {...HALL_BG_3}
              poses={[{atFrame: S2_END + 1, pose: 'laugh'}]}
              position={[-3.4, 0.0, -11.4]}
              rotation={[0, 0.5, 0]}
            />
            <RobloxSeedCharacter
              {...HALL_BG_4}
              poses={[{atFrame: S2_END + 1, pose: 'crossedArms'}]}
              position={[3.4, 0.0, -11.8]}
              rotation={[0, -0.6, 0]}
            />
            <RobloxSeedCharacter
              {...HALL_BG_5}
              poses={[{atFrame: S2_END + 1, pose: 'idle'}]}
              position={[-3.4, 0.0, 1.2]}
              rotation={[0, 0.9, 0]}
            />
          </>
        )}

        {/* SCENE 4: VIP LOUNGE */}
        {isVip && (
          <>
            <VIPLounge screenMode={frame >= B(24).startFrame ? 'busted' : 'private_event'} />
            <VIPScannerPodium
              position={[-4.5, 0.0, -3.5]}
              status={frame >= B(24).startFrame ? 'busted' : 'ready'}
            />
            <TrophyProp position={[-1.4, 0.0, -1.6]} />
            <PottedPlantProp position={[5.6, 0.0, -4.6]} />

            <RobloxSeedCharacter
              {...TRENT_APPEARANCE}
              face="scared"
              expressions={[{atFrame: B(30).startFrame, face: 'crying' as FaceId}]}
              poses={[
                ...createWalkToIdlePoses({
                  startFrame: S3_END + 1,
                  endFrame: B(22).startFrame,
                  endPose: 'scared',
                  settleFrames: 10,
                  movePose: 'run',
                }),
                {atFrame: B(27).startFrame, pose: 'shocked', blendFrames: 10},
                {atFrame: B(30).startFrame, pose: 'scared', blendFrames: 10},
              ]}
              position={s4TrentPos.position}
              rotation={[0, s4TrentPos.rotY, 0]}
            />
            <RobloxSeedCharacter
              {...PRINCIPAL_APPEARANCE}
              face="calmSmile"
              expressions={[
                {atFrame: B(28).startFrame, face: 'angry' as FaceId},
              ]}
              poses={[
                ...createWalkToIdlePoses({
                  startFrame: S3_END + 1,
                  endFrame: B(22).startFrame,
                  endPose: 'crossedArms',
                  settleFrames: 10,
                }),
                {atFrame: B(23).startFrame, pose: 'talk', blendFrames: 10},
                {atFrame: B(28).startFrame, pose: 'angry', blendFrames: 10},
                {atFrame: B(31).startFrame, pose: 'point', blendFrames: 10},
              ]}
              position={s4PrincipalPos.position}
              rotation={[0, s4PrincipalPos.rotY, 0]}
            />
            <RobloxSeedCharacter
              {...LEO_APPEARANCE}
              face="smug"
              poses={[
                {atFrame: S3_END + 1, pose: 'crossedArms'},
                {atFrame: B(29).startFrame, pose: 'talk', blendFrames: 10},
              ]}
              position={[-0.6, 0.0, -4.2]}
              rotation={[0, 0.1, 0]}
            />
            <RobloxSeedCharacter
              outfit="Dark_Suit_Jacket"
              hair={null}
              face="happy"
              archetype="robot"
              customAnatomy={{
                heightScale: 1.08,
                visor: true,
                surfaceLines: true,
              }}
              emissiveEyes="#38bdf8"
              rimLight={true}
              poses={[
                {atFrame: S3_END + 1, pose: 'idle'},
                {atFrame: B(25).startFrame, pose: 'point', blendFrames: 10},
              ]}
              position={[2.4, 0.0, -4.4]}
              rotation={[0, -0.35, 0]}
            />

            {/* 3 Seeded VIP Guards */}
            <RobloxSeedCharacter
              {...VIP_BG_1}
              poses={[{atFrame: S3_END + 1, pose: 'shocked'}]}
              position={[-6.4, 0.0, -1.6]}
              rotation={[0, 0.8, 0]}
            />
            <RobloxSeedCharacter
              {...VIP_BG_2}
              poses={[{atFrame: S3_END + 1, pose: 'crossedArms'}]}
              position={[6.4, 0.0, -1.6]}
              rotation={[0, -0.8, 0]}
            />
            <RobloxSeedCharacter
              {...VIP_BG_3}
              poses={[{atFrame: S3_END + 1, pose: 'idle'}]}
              position={[-5.8, 0.0, -6.2]}
              rotation={[0, 0.4, 0]}
            />
          </>
        )}

        {/* SCENE 5: SCHOOL EXTERIOR FINALE */}
        {isSchoolExt && (
          <>
            <SchoolExterior />
            <TrophyProp position={[-0.4, 0.0, -0.6]} scale={1.25} />
            <BackpackProp position={[-2.4, 0.0, -1.0]} color="#3b82f6" />
            <PottedPlantProp position={[-4.2, 0.0, -5.2]} />
            <PottedPlantProp position={[4.2, 0.0, -5.2]} />

            <RobloxSeedCharacter
              {...LEO_APPEARANCE}
              face="yeah"
              expressions={[{atFrame: B(36).startFrame, face: 'smug' as FaceId}]}
              poses={[
                {atFrame: S4_END + 1, pose: 'crossedArms'},
                {atFrame: B(36).startFrame, pose: 'wave', blendFrames: 10},
              ]}
              position={[-1.4, 0.2, -1.6]}
              rotation={[0, 0.3, 0]}
            />
            <RobloxSeedCharacter
              outfit="Dark_Suit_Jacket"
              hair={null}
              face="happy"
              archetype="robot"
              customAnatomy={{
                heightScale: 1.08,
                visor: true,
                surfaceLines: true,
              }}
              emissiveEyes="#38bdf8"
              rimLight={true}
              poses={[
                {atFrame: S4_END + 1, pose: 'idle'},
                {atFrame: B(35).startFrame, pose: 'wave', blendFrames: 10},
              ]}
              position={[1.4, 0.2, -1.8]}
              rotation={[0, -0.3, 0]}
            />
            <RobloxSeedCharacter
              {...TRENT_APPEARANCE}
              face="crying"
              poses={[
                ...createWalkToIdlePoses({
                  startFrame: S4_END + 1,
                  endFrame: B(33).startFrame,
                  endPose: 'angry',
                  settleFrames: 10,
                }),
              ]}
              position={s5TrentPos.position}
              rotation={[0, s5TrentPos.rotY, 0]}
            />
            <RobloxSeedCharacter
              {...MAYA_APPEARANCE}
              face="bigSmile"
              poses={[
                {atFrame: S4_END + 1, pose: 'laugh'},
                {atFrame: B(34).startFrame, pose: 'talk', blendFrames: 10},
              ]}
              position={[-4.6, 0.2, -1.4]}
              rotation={[0, 1.0, 0]}
            />

            {/* 4 Seeded Cheering Students */}
            <RobloxSeedCharacter
              {...EXT_BG_1}
              poses={[{atFrame: S4_END + 1, pose: 'wave'}]}
              position={[-7.6, 0.2, -4.6]}
              rotation={[0, 0.7, 0]}
            />
            <RobloxSeedCharacter
              {...EXT_BG_2}
              poses={[{atFrame: S4_END + 1, pose: 'laugh'}]}
              position={[6.4, 0.2, -4.8]}
              rotation={[0, -0.6, 0]}
            />
            <RobloxSeedCharacter
              {...EXT_BG_3}
              poses={[{atFrame: S4_END + 1, pose: 'wave'}]}
              position={[-4.4, 0.2, -5.8]}
              rotation={[0, 0.2, 0]}
            />
            <RobloxSeedCharacter
              {...EXT_BG_4}
              poses={[{atFrame: S4_END + 1, pose: 'crossedArms'}]}
              position={[3.4, 0.2, -6.2]}
              rotation={[0, -0.3, 0]}
            />
          </>
        )}

        <CinematicPostProcessing focusTarget={cam.lookAt} enabled={!fastMode} />
      </ThreeCanvas>

      <ShortsHUD captions={CAPTIONS} />
      <Audio src={staticFile('audio/cheat-robot.wav')} />
    </AbsoluteFill>
  );
};
