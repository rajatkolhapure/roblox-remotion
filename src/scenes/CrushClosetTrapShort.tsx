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
import cuesData from '../data/crush-closet-trap-cues.json';
import {IndoorLoungeCorner, SchoolHallway} from '../locations';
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
export const CRUSH_CLOSET_TRAP_DURATION =
  cuesData.durationInFrames + HOLD_END_FRAMES;
const CAPTIONS = cuesData.captions as CaptionCue[];

const TIMINGS = cuesData.beatTimings;
const B = (i: number) => TIMINGS[Math.min(i, TIMINGS.length - 1)];

// Verified interior camera bounds with inward safety margin so walls never occlude frames
const LOUNGE_BOUNDS: CameraBounds = {
  ...ROOM_CAMERA_BOUNDS.IndoorLoungeCorner,
  margin: 0.45,
};
const HALLWAY_BOUNDS: CameraBounds = {
  ...ROOM_CAMERA_BOUNDS.SchoolHallway,
  margin: 0.45,
};

// Main cast appearances (distinct, clean outfits — never Casual_GreyHoodie)
const KAI_APPEARANCE = {
  outfit: 'Street_Hoodie_Green' as const,
  hair: 'Black_Messy_Anime' as const,
  skinColor: '#F2CCA8',
};

const MAYA_APPEARANCE = {
  outfit: 'School_Blazer_Girl' as const,
  hair: 'Blonde_Bob' as const,
  hairOffset: [0, 0.05, -0.04] as [number, number, number],
  skinColor: '#F5DEC9',
};

const JAX_APPEARANCE = {
  outfit: 'Office_RedTie' as const,
  hair: 'Brown_Floof' as const,
  skinColor: '#F5DEC9',
};

const PRINCIPAL_APPEARANCE = {
  outfit: 'Mayor_Tuxedo' as const,
  hair: 'Bacon_Brown' as const,
  hairOffset: [0, 0.05, -0.03] as [number, number, number],
  skinColor: '#E6B891',
};

// Seeded background characters: 3 in Lounge, 5 in School Hallway
const LOUNGE_BG_1 = createCharacterFromSeed(4101, {
  outfit: 'Teacher_Suspenders',
  hair: 'Bacon_Brown',
  face: 'neutral',
});
const LOUNGE_BG_2 = createCharacterFromSeed(4102, {
  outfit: 'School_Cardigan',
  hair: 'Cute_Girl',
  face: 'calmSmile',
});
const LOUNGE_BG_3 = createCharacterFromSeed(4103, {
  outfit: 'Waiter_Vest',
  hair: 'Brown_Floof',
  face: 'neutral',
});

const HALL_PEER_1 = createCharacterFromSeed(4201, {
  outfit: 'School_Cardigan',
  hair: 'Cute_Girl',
  face: 'ohMy',
});
const HALL_PEER_2 = createCharacterFromSeed(4202, {
  outfit: 'Casual_Bacon_Jacket',
  hair: 'Black_Messy_Anime',
  face: 'shocked',
});
const HALL_PEER_3 = createCharacterFromSeed(4203, {
  outfit: 'Dark_Suit_Jacket',
  hair: 'Brown_Floof',
  face: 'confused',
});
const HALL_PEER_4 = createCharacterFromSeed(4204, {
  outfit: 'Waiter_Vest',
  hair: 'Blonde',
  face: 'happy',
});
const HALL_PEER_5 = createCharacterFromSeed(4205, {
  outfit: 'School_Cardigan',
  hair: 'Bacon_Brown',
  face: 'neutral',
});

// Lounge pose timelines (Beats 0..2)
const KAI_LOUNGE_POSES: PoseKeyframeSpec[] = [
  {atFrame: 0, pose: 'crossedArms', blendFrames: 0},
  {atFrame: B(2).startFrame, pose: 'talk', blendFrames: 10},
  {atFrame: B(2).endFrame - 10, pose: 'crossedArms', blendFrames: 10},
];

const MAYA_LOUNGE_POSES: PoseKeyframeSpec[] = [
  {atFrame: 0, pose: 'wave', blendFrames: 0},
  {atFrame: B(1).startFrame, pose: 'talk', blendFrames: 10},
  {atFrame: B(2).startFrame, pose: 'crossedArms', blendFrames: 12},
];

// Hallway pose timelines (Beats 3..13)
const JAX_HALL_POSES: PoseKeyframeSpec[] = [
  {atFrame: B(3).startFrame, pose: 'point', blendFrames: 0},
  {atFrame: B(4).startFrame, pose: 'angry', blendFrames: 10},
  {atFrame: B(7).startFrame, pose: 'talk', blendFrames: 10},
  {atFrame: B(8).startFrame, pose: 'shocked', blendFrames: 10},
  {atFrame: B(11).startFrame, pose: 'scared', blendFrames: 12},
  {atFrame: B(12).startFrame, pose: 'sad', blendFrames: 14},
];

const PRINCIPAL_HALL_POSES: PoseKeyframeSpec[] = [
  {atFrame: B(3).startFrame, pose: 'crossedArms', blendFrames: 0},
  {atFrame: B(4).startFrame, pose: 'talk', blendFrames: 10},
  {atFrame: B(5).startFrame, pose: 'think', blendFrames: 12},
  {atFrame: B(10).startFrame, pose: 'angry', blendFrames: 10},
  {atFrame: B(12).startFrame, pose: 'crossedArms', blendFrames: 12},
];

const KAI_HALL_POSES: PoseKeyframeSpec[] = [
  ...createWalkToIdlePoses({
    startFrame: B(8).startFrame,
    endFrame: B(9).startFrame + 18,
    endPose: 'crossedArms',
  }),
  {atFrame: B(9).startFrame + 20, pose: 'talk', blendFrames: 10},
  {atFrame: B(10).startFrame, pose: 'crossedArms', blendFrames: 12},
  {atFrame: B(13).startFrame, pose: 'talk', blendFrames: 10},
];

const MAYA_HALL_POSES: PoseKeyframeSpec[] = [
  ...createWalkToIdlePoses({
    startFrame: B(8).startFrame + 6,
    endFrame: B(9).startFrame + 24,
    endPose: 'crossedArms',
  }),
  {atFrame: B(12).startFrame, pose: 'talk', blendFrames: 10},
  {atFrame: B(13).startFrame, pose: 'laugh', blendFrames: 12},
];

// Facial expression timelines
const KAI_EXPRESSIONS: {atFrame: number; face: FaceId}[] = [
  {atFrame: 0, face: 'happy'},
  {atFrame: B(2).startFrame, face: 'yeah'},
  {atFrame: B(9).startFrame, face: 'yeah'},
  {atFrame: B(13).startFrame, face: 'bigSmile'},
];

const MAYA_EXPRESSIONS: {atFrame: number; face: FaceId}[] = [
  {atFrame: 0, face: 'happy'},
  {atFrame: B(1).startFrame, face: 'yeah'},
  {atFrame: B(9).startFrame, face: 'happy'},
  {atFrame: B(12).startFrame, face: 'yeah'},
];

const JAX_EXPRESSIONS: {atFrame: number; face: FaceId}[] = [
  {atFrame: B(3).startFrame, face: 'angry'},
  {atFrame: B(6).startFrame, face: 'smug'},
  {atFrame: B(7).startFrame, face: 'confused'},
  {atFrame: B(8).startFrame, face: 'shocked'},
  {atFrame: B(11).startFrame, face: 'scared'},
];

const PRINCIPAL_EXPRESSIONS: {atFrame: number; face: FaceId}[] = [
  {atFrame: B(3).startFrame, face: 'hmph'},
  {atFrame: B(4).startFrame, face: 'angry'},
  {atFrame: B(7).startFrame, face: 'confused'},
  {atFrame: B(10).startFrame, face: 'angry'},
  {atFrame: B(12).startFrame, face: 'calmSmile'},
];

/** Small 3D Juice Box prop for the empty locker reveal */
const JuiceBoxProp: React.FC<{position: [number, number, number]}> = ({
  position,
}) => {
  const boxGeo = useMemo(
    () => new RoundedBoxGeometry(0.38, 0.62, 0.28, 3, 0.04),
    [],
  );
  return (
    <group position={position} rotation={[0, 0.35, 0]}>
      <mesh geometry={boxGeo} position={[0, 0.31, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="stucco" color="#f97316" repeat={[1, 1]} roughness={0.65} />
      </mesh>
      <mesh position={[0.07, 0.68, 0]} rotation={[0, 0, -0.25]}>
        <cylinderGeometry args={[0.03, 0.03, 0.26, 8]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>
    </group>
  );
};

/** Small rounded coffee table so the lounge tablet sits grounded */
const CoffeeTableProp: React.FC<{position: [number, number, number]}> = ({
  position,
}) => {
  const topGeo = useMemo(
    () => new RoundedBoxGeometry(2.2, 0.14, 1.3, 3, 0.04),
    [],
  );
  const legGeo = useMemo(
    () => new RoundedBoxGeometry(0.14, 0.85, 0.14, 2, 0.03),
    [],
  );
  return (
    <group position={position}>
      <mesh geometry={topGeo} position={[0, 0.88, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="wood" color="#5c3a21" repeat={[2, 1]} roughness={0.75} />
      </mesh>
      {[
        [-0.85, 0.425, -0.45],
        [0.85, 0.425, -0.45],
        [-0.85, 0.425, 0.45],
        [0.85, 0.425, 0.45],
      ].map((p, i) => (
        <mesh
          key={i}
          geometry={legGeo}
          position={p as [number, number, number]}
          castShadow
          receiveShadow
        >
          <NoiseMaterial kind="wood" color="#3e2716" repeat={[1, 2]} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
};

function shotBetween(
  from: CameraShot,
  to: CameraShot,
  frame: number,
  startFrame: number,
  endFrame: number,
  bounds: CameraBounds,
): CameraShot {
  const progress = (frame - startFrame) / Math.max(1, endFrame - startFrame);
  return interpolateShot(from, to, progress, {easing: 'smootherstep', bounds});
}

function getCameraForFrame(frame: number): CameraShot {
  // Beats 0..2: IndoorLoungeCorner (clamped to LOUNGE_BOUNDS, 11-12 studs = fullBody/medium)
  if (frame < B(3).startFrame) {
    // Beat 0: Hook two-shot in dim warm lounge
    if (frame < B(1).startFrame) {
      return shotBetween(
        {pos: [0.4, 2.9, 8.6], lookAt: [0.0, 2.0, -2.7], fov: 45},
        {pos: [0.1, 2.8, 7.6], lookAt: [0.0, 2.0, -2.7], fov: 44},
        frame,
        0,
        B(1).startFrame - 1,
        LOUNGE_BOUNDS,
      );
    }
    // Beat 1: Active speaker Maya with grounded tablet
    if (frame < B(2).startFrame) {
      return shotBetween(
        {pos: [1.6, 2.6, 6.8], lookAt: [-1.2, 2.0, -2.4], fov: 43},
        {pos: [1.2, 2.55, 6.0], lookAt: [-1.2, 2.0, -2.4], fov: 42},
        frame,
        B(1).startFrame,
        B(2).startFrame - 1,
        LOUNGE_BOUNDS,
      );
    }
    // Beat 2: Active speaker Kai (cool, confident MC)
    return shotBetween(
      {pos: [-1.6, 2.6, 6.8], lookAt: [1.2, 2.0, -2.4], fov: 43},
      {pos: [-1.2, 2.55, 6.0], lookAt: [1.2, 2.0, -2.4], fov: 42},
      frame,
      B(2).startFrame,
      B(3).startFrame - 1,
      LOUNGE_BOUNDS,
    );
  }

  // Beats 3..13: SchoolHallway (clamped to HALLWAY_BOUNDS, 11-16 studs = fullBody/medium)
  // Beat 3 (~9s, frame 245..315): Jax shouting at Principal Vance
  if (frame < B(4).startFrame) {
    return shotBetween(
      {pos: [1.6, 2.7, 9.2], lookAt: [-0.8, 2.0, -2.2], fov: 45},
      {pos: [1.3, 2.65, 8.0], lookAt: [-1.0, 2.0, -2.2], fov: 44},
      frame,
      B(3).startFrame,
      B(4).startFrame - 1,
      HALLWAY_BOUNDS,
    );
  }
  // Beat 4: Principal Vance demanding unlock
  if (frame < B(5).startFrame) {
    return shotBetween(
      {pos: [-1.6, 2.7, 8.6], lookAt: [1.8, 2.0, -2.5], fov: 44},
      {pos: [-1.3, 2.6, 7.4], lookAt: [1.8, 2.0, -2.5], fov: 43},
      frame,
      B(4).startFrame,
      B(5).startFrame - 1,
      HALLWAY_BOUNDS,
    );
  }
  // Beat 5: Crowd of hallway peers watching
  if (frame < B(6).startFrame) {
    return shotBetween(
      {pos: [0.0, 3.1, 12.2], lookAt: [0.0, 1.9, -2.5], fov: 46},
      {pos: [0.2, 3.0, 10.6], lookAt: [0.0, 1.9, -2.5], fov: 45},
      frame,
      B(5).startFrame,
      B(6).startFrame - 1,
      HALLWAY_BOUNDS,
    );
  }
  // Beat 6: Empty locker + juice box reveal
  if (frame < B(7).startFrame) {
    return shotBetween(
      {pos: [0.8, 2.2, 3.2], lookAt: [-1.5, 0.9, -4.2], fov: 44},
      {pos: [0.4, 2.0, 2.2], lookAt: [-1.5, 0.85, -4.2], fov: 43},
      frame,
      B(6).startFrame,
      B(7).startFrame - 1,
      HALLWAY_BOUNDS,
    );
  }
  // Beat 7: Jax accidentally confesses
  if (frame < B(8).startFrame) {
    return shotBetween(
      {pos: [1.6, 2.55, 7.6], lookAt: [-2.2, 2.0, -2.0], fov: 43},
      {pos: [1.3, 2.5, 6.6], lookAt: [-2.3, 2.0, -2.0], fov: 42},
      frame,
      B(7).startFrame,
      B(8).startFrame - 1,
      HALLWAY_BOUNDS,
    );
  }
  // Beat 8: Hallway freezes as Kai & Maya step out
  if (frame < B(9).startFrame) {
    return shotBetween(
      {pos: [0.0, 2.9, 6.4], lookAt: [0.0, 2.0, -6.5], fov: 46},
      {pos: [0.0, 2.8, 5.2], lookAt: [0.0, 2.0, -6.5], fov: 45},
      frame,
      B(8).startFrame,
      B(9).startFrame - 1,
      HALLWAY_BOUNDS,
    );
  }
  // Beat 9: Kai (MC) delivers the mic-drop twist
  if (frame < B(10).startFrame) {
    return shotBetween(
      {pos: [0.8, 2.6, 4.6], lookAt: [-1.4, 2.0, -6.2], fov: 43},
      {pos: [0.5, 2.55, 3.6], lookAt: [-1.4, 2.0, -6.2], fov: 42},
      frame,
      B(9).startFrame,
      B(10).startFrame - 1,
      HALLWAY_BOUNDS,
    );
  }
  // Beat 10: Principal Vance turns on Jax
  if (frame < B(11).startFrame) {
    return shotBetween(
      {pos: [-1.4, 2.6, 7.6], lookAt: [2.2, 2.0, -2.5], fov: 43},
      {pos: [-1.1, 2.55, 6.6], lookAt: [2.2, 2.0, -2.5], fov: 42},
      frame,
      B(10).startFrame,
      B(11).startFrame - 1,
      HALLWAY_BOUNDS,
    );
  }
  // Beat 11: Jax panicking
  if (frame < B(12).startFrame) {
    return shotBetween(
      {pos: [1.6, 2.55, 7.2], lookAt: [-2.4, 2.0, -2.0], fov: 43},
      {pos: [1.3, 2.5, 6.2], lookAt: [-2.4, 2.0, -2.0], fov: 42},
      frame,
      B(11).startFrame,
      B(12).startFrame - 1,
      HALLWAY_BOUNDS,
    );
  }
  // Beat 12: Maya's smug comeback
  if (frame < B(13).startFrame) {
    return shotBetween(
      {pos: [-0.8, 2.6, 4.4], lookAt: [1.4, 2.0, -6.7], fov: 43},
      {pos: [-0.5, 2.55, 3.4], lookAt: [1.4, 2.0, -6.7], fov: 42},
      frame,
      B(12).startFrame,
      B(13).startFrame - 1,
      HALLWAY_BOUNDS,
    );
  }
  // Beat 13: Finale two-shot of Kai & Maya owning the hallway
  return shotBetween(
    {pos: [0.0, 2.75, 4.8], lookAt: [0.0, 2.0, -6.4], fov: 45},
    {pos: [0.0, 2.8, 5.8], lookAt: [0.0, 2.0, -6.4], fov: 46},
    frame,
    B(13).startFrame,
    CRUSH_CLOSET_TRAP_DURATION - 1,
    HALLWAY_BOUNDS,
  );
}

export const CrushClosetTrapShort: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const inLounge = frame < B(3).startFrame;
  const cam = clampCameraShot(
    getCameraForFrame(frame),
    inLounge ? LOUNGE_BOUNDS : HALLWAY_BOUNDS,
  );

  // Smooth walk-in for Kai & Maya when stepping out into the hallway
  const kaiProgress =
    (frame - B(8).startFrame) /
    Math.max(1, B(9).startFrame + 18 - B(8).startFrame);
  const kaiWalk = evaluateWalkPath(
    [-3.4, 0, -8.2],
    [-1.5, 0, -6.2],
    kaiProgress,
    {endRotY: 0.15},
  );
  const mayaProgress =
    (frame - (B(8).startFrame + 6)) /
    Math.max(1, B(9).startFrame + 24 - (B(8).startFrame + 6));
  const mayaWalk = evaluateWalkPath(
    [2.8, 0, -8.2],
    [1.4, 0, -6.8],
    mayaProgress,
    {endRotY: -0.2},
  );

  const jaxRotY = frame >= B(8).startFrame ? 2.6 : 0.75;
  const principalRotY = frame >= B(10).startFrame ? -1.45 : -0.85;

  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      <Audio src={staticFile('audio/crush-closet-trap.wav')} />
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: cam.fov, near: 0.1, far: 160}}
        style={{width: '100%', height: '100%'}}
      >
        <CinematicCamera pos={cam.pos} lookAt={cam.lookAt} fov={cam.fov} />

        {inLounge ? (
          <>
            <IndoorLoungeCorner />

            {/* Foreground & Midground Props */}
            <CoffeeTableProp position={[0, 0, -1.4]} />
            <TabletDeviceProp
              position={[-0.2, 0.985, -1.4]}
              rotation={[-Math.PI / 2, 0, 0.22]}
              scale={0.95}
            />
            <PottedPlantProp position={[-6.8, 0, -6.8]} />
            <PottedPlantProp position={[6.8, 0, -2.5]} />
            <BackpackProp position={[3.6, 0, -5.0]} rotationY={-0.6} />
            <BackpackProp position={[-3.6, 0, -0.8]} rotationY={0.8} />
            <SodaCanProp position={[5.1, 2.22, -6.1]} />
            <SodaCanProp position={[5.7, 2.22, -6.5]} />

            {/* Kai (MC) */}
            <RobloxSeedCharacter
              {...KAI_APPEARANCE}
              poses={KAI_LOUNGE_POSES}
              expressions={KAI_EXPRESSIONS}
              outfitTrim={{collar: true, belt: true, cuffs: true}}
              details={{watch: true}}
              position={[1.5, 0, -2.6]}
              rotation={[0, -0.55, 0]}
              headRotOffset={[0, -0.2, 0]}
            />

            {/* Maya (Crush) */}
            <RobloxSeedCharacter
              {...MAYA_APPEARANCE}
              poses={MAYA_LOUNGE_POSES}
              expressions={MAYA_EXPRESSIONS}
              outfitTrim={{collar: true, cuffs: true}}
              position={[-1.6, 0, -2.8]}
              rotation={[0, 0.55, 0]}
              headRotOffset={[0, 0.2, 0]}
            />

            {/* 3 Seeded Lounge Background Characters (spaced >= 3.2 units) */}
            <RobloxSeedCharacter
              outfit={LOUNGE_BG_1.outfit}
              hair={LOUNGE_BG_1.hair}
              face={LOUNGE_BG_1.face}
              skinColor={LOUNGE_BG_1.skinColor}
              poses={[{atFrame: 0, pose: 'think', blendFrames: 0}]}
              position={[4.6, 0, -4.4]}
              rotation={[0, -0.9, 0]}
            />
            <RobloxSeedCharacter
              outfit={LOUNGE_BG_2.outfit}
              hair={LOUNGE_BG_2.hair}
              face={LOUNGE_BG_2.face}
              skinColor={LOUNGE_BG_2.skinColor}
              poses={[{atFrame: 0, pose: 'idle', blendFrames: 0}]}
              position={[-5.6, 0, -6.2]}
              rotation={[0, 0.4, 0]}
            />
            <RobloxSeedCharacter
              outfit={LOUNGE_BG_3.outfit}
              hair={LOUNGE_BG_3.hair}
              face={LOUNGE_BG_3.face}
              skinColor={LOUNGE_BG_3.skinColor}
              poses={[{atFrame: 0, pose: 'crossedArms', blendFrames: 0}]}
              position={[-5.2, 0, 1.8]}
              rotation={[0, 0.9, 0]}
            />
          </>
        ) : (
          <>
            <SchoolHallway tense={frame >= B(7).startFrame && frame < B(12).startFrame} />

            {/* Foreground & Midground Hallway Props */}
            <BackpackProp position={[-3.8, 0, -1.6]} rotationY={0.5} />
            <BackpackProp position={[3.8, 0, -1.4]} rotationY={-0.4} />
            <BackpackProp position={[-3.8, 0, 2.0]} rotationY={0.7} />
            <PottedPlantProp position={[-3.8, 0, -7.2]} />
            <PottedPlantProp position={[3.8, 0, -7.2]} />
            <SodaCanProp position={[-4.55, 0.9, 2.2]} />
            <SodaCanProp position={[4.55, 0.9, 12.0]} />
            <JuiceBoxProp position={[-1.5, 0, -4.2]} />

            {/* Jax (Rival) */}
            <RobloxSeedCharacter
              {...JAX_APPEARANCE}
              poses={JAX_HALL_POSES}
              expressions={JAX_EXPRESSIONS}
              outfitTrim={{collar: true, belt: true}}
              position={[-2.9, 0, -2.0]}
              rotation={[0, jaxRotY, 0]}
            />

            {/* Principal Vance */}
            <RobloxSeedCharacter
              {...PRINCIPAL_APPEARANCE}
              poses={PRINCIPAL_HALL_POSES}
              expressions={PRINCIPAL_EXPRESSIONS}
              outfitTrim={{collar: true, belt: true, cuffs: true}}
              details={{pocketSquare: true}}
              position={[2.9, 0, -2.5]}
              rotation={[0, principalRotY, 0]}
            />

            {/* Kai (MC) stepping out smoothly from lounge door */}
            {frame >= B(8).startFrame && (
              <RobloxSeedCharacter
                {...KAI_APPEARANCE}
                poses={KAI_HALL_POSES}
                expressions={KAI_EXPRESSIONS}
                outfitTrim={{collar: true, belt: true, cuffs: true}}
                details={{watch: true}}
                position={kaiWalk.position}
                rotation={[0, kaiWalk.rotY, 0]}
              />
            )}

            {/* Maya (Crush) */}
            {frame >= B(8).startFrame && (
              <RobloxSeedCharacter
                {...MAYA_APPEARANCE}
                poses={MAYA_HALL_POSES}
                expressions={MAYA_EXPRESSIONS}
                outfitTrim={{collar: true, cuffs: true}}
                position={mayaWalk.position}
                rotation={[0, mayaWalk.rotY, 0]}
              />
            )}

            {/* 5 Seeded Hallway Peers (spaced >= 2.8 units apart) */}
            <RobloxSeedCharacter
              outfit={HALL_PEER_1.outfit}
              hair={HALL_PEER_1.hair}
              face={HALL_PEER_1.face}
              skinColor={HALL_PEER_1.skinColor}
              poses={[
                {atFrame: B(3).startFrame, pose: 'idle', blendFrames: 0},
                {atFrame: B(7).startFrame, pose: 'shocked', blendFrames: 10},
              ]}
              position={[-2.8, 0, 1.5]}
              rotation={[0, 2.7, 0]}
            />
            <RobloxSeedCharacter
              outfit={HALL_PEER_2.outfit}
              hair={HALL_PEER_2.hair}
              face={HALL_PEER_2.face}
              skinColor={HALL_PEER_2.skinColor}
              poses={[
                {atFrame: B(3).startFrame, pose: 'talk', blendFrames: 0},
                {atFrame: B(8).startFrame, pose: 'wave', blendFrames: 12},
              ]}
              position={[2.7, 0, 1.2]}
              rotation={[0, -2.5, 0]}
            />
            <RobloxSeedCharacter
              outfit={HALL_PEER_3.outfit}
              hair={HALL_PEER_3.hair}
              face={HALL_PEER_3.face}
              skinColor={HALL_PEER_3.skinColor}
              poses={[{atFrame: B(3).startFrame, pose: 'think', blendFrames: 0}]}
              position={[-2.6, 0, -11.5]}
              rotation={[0, 0.4, 0]}
            />
            <RobloxSeedCharacter
              outfit={HALL_PEER_4.outfit}
              hair={HALL_PEER_4.hair}
              face={HALL_PEER_4.face}
              skinColor={HALL_PEER_4.skinColor}
              poses={[{atFrame: B(3).startFrame, pose: 'crossedArms', blendFrames: 0}]}
              position={[2.6, 0, -12.0]}
              rotation={[0, -0.5, 0]}
            />
            <RobloxSeedCharacter
              outfit={HALL_PEER_5.outfit}
              hair={HALL_PEER_5.hair}
              face={HALL_PEER_5.face}
              skinColor={HALL_PEER_5.skinColor}
              poses={[{atFrame: B(3).startFrame, pose: 'walk', blendFrames: 0}]}
              position={[0.0, 0, -16.5]}
              rotation={[0, 0.1, 0]}
            />
          </>
        )}

        <CinematicPostProcessing focusTarget={cam.lookAt} />
      </ThreeCanvas>

      <ShortsHUD captions={CAPTIONS} />
    </AbsoluteFill>
  );
};
