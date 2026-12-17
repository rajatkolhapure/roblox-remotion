import React, {useMemo} from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import cuesData from '../data/floor-151-cues.json';
import {SinTowerStreet, InvertedAbyssBasement} from '../locations';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import {createCharacterFromSeed} from '../assets/catalog';
import {evaluateWalkPath, type PoseKeyframeSpec} from '../animation/poses';
import {
  CinematicCamera,
  ROOM_CAMERA_BOUNDS,
  clampCameraShot,
  interpolateShot,
  type CameraShot,
} from '../camera/shotSystem';

const HOLD_END_FRAMES = 15;
export const FLOOR151_DURATION = (Number(cuesData?.durationInFrames) || 1230) + HOLD_END_FRAMES;
const CAPTIONS = (cuesData?.captions ?? []) as CaptionCue[];

interface ShotDef {
  startFrame: number;
  endFrame: number;
  location: 'street' | 'basement';
  camStart: CameraShot;
  camEnd: CameraShot;
}

const SHOTS: ShotDef[] = [
  // 1. Hook: Tiny 1-story house vs looming sin skyscrapers
  {
    startFrame: 0,
    endFrame: 80,
    location: 'street',
    camStart: {pos: [1.6, 4.2, 9.5], lookAt: [-1.8, 3.0, -9.0], fov: 56},
    camEnd: {pos: [-0.8, 4.8, 8.8], lookAt: [-1.8, 4.2, -11.5], fov: 55},
  },
  // 2. Mayor's 80-story skyscraper disappearing into clouds
  {
    startFrame: 80,
    endFrame: 169,
    location: 'street',
    camStart: {pos: [-2.0, 3.6, 8.0], lookAt: [-3.5, 14.0, -24.0], fov: 58},
    camEnd: {pos: [1.5, 5.2, 7.2], lookAt: [-3.5, 22.0, -26.0], fov: 56},
  },
  // 3. Ethan outside his flat 1-story house
  {
    startFrame: 169,
    endFrame: 241,
    location: 'street',
    camStart: {pos: [0.4, 2.9, 3.2], lookAt: [-1.8, 2.1, -3.5], fov: 48},
    camEnd: {pos: [-1.0, 2.8, 2.8], lookAt: [-1.8, 2.1, -3.5], fov: 47},
  },
  // 4. Catching Dad slipping out of neighbor's garage
  {
    startFrame: 241,
    endFrame: 326,
    location: 'street',
    camStart: {pos: [2.2, 3.4, 4.8], lookAt: [7.6, 2.1, -3.6], fov: 50},
    camEnd: {pos: [3.8, 3.2, 3.4], lookAt: [7.6, 2.1, -3.6], fov: 48},
  },
  // 5. Dad wiping wire cutters beside leaking brake fluid
  {
    startFrame: 326,
    endFrame: 401,
    location: 'street',
    camStart: {pos: [4.5, 2.7, 2.0], lookAt: [7.8, 1.7, -3.4], fov: 44},
    camEnd: {pos: [5.2, 2.5, 1.4], lookAt: [8.0, 1.5, -3.4], fov: 42},
  },
  // 6. Midnight earthquake — Ethan bolts out the front door
  {
    startFrame: 401,
    endFrame: 453,
    location: 'street',
    camStart: {pos: [1.5, 3.4, 5.4], lookAt: [-1.8, 2.2, -5.0], fov: 54},
    camEnd: {pos: [-0.5, 3.2, 4.4], lookAt: [-1.8, 2.2, -3.6], fov: 52},
  },
  // 7. Staring up at the 1-story roof — nothing grew on top
  {
    startFrame: 453,
    endFrame: 525,
    location: 'street',
    camStart: {pos: [0.2, 2.5, 2.8], lookAt: [-1.8, 3.6, -10.5], fov: 54},
    camEnd: {pos: [-1.2, 2.6, 2.2], lookAt: [-1.8, 4.4, -10.5], fov: 52},
  },
  // 8. Shaking came from beneath his feet
  {
    startFrame: 525,
    endFrame: 600,
    location: 'street',
    camStart: {pos: [0.4, 2.9, 2.6], lookAt: [-1.8, 1.8, -3.5], fov: 48},
    camEnd: {pos: [-0.6, 2.2, 1.8], lookAt: [-1.8, 0.8, -3.5], fov: 46},
  },
  // 9. Prying open the rusted steel hatch at midnight
  {
    startFrame: 600,
    endFrame: 673,
    location: 'basement',
    camStart: {pos: [2.4, 3.4, 4.6], lookAt: [-2.2, 2.2, -2.8], fov: 54},
    camEnd: {pos: [1.4, 3.2, 3.4], lookAt: [-2.2, 2.0, -2.8], fov: 52},
  },
  // 10. Endless concrete stairwell plunging down
  {
    startFrame: 673,
    endFrame: 762,
    location: 'basement',
    camStart: {pos: [2.8, 4.2, 5.8], lookAt: [-1.8, 2.2, -3.5], fov: 56},
    camEnd: {pos: [1.2, 3.4, 4.6], lookAt: [-0.6, 2.0, -2.4], fov: 54},
  },
  // 11. Floor -40, Floor -80
  {
    startFrame: 762,
    endFrame: 849,
    location: 'basement',
    camStart: {pos: [-2.4, 3.1, 4.8], lookAt: [0.4, 2.0, -2.2], fov: 52},
    camEnd: {pos: [1.8, 3.0, 4.2], lookAt: [0.4, 2.0, -2.2], fov: 50},
  },
  // 12. Locked iron doors & shadow entities watching
  {
    startFrame: 849,
    endFrame: 938,
    location: 'basement',
    camStart: {pos: [-1.8, 3.2, 5.4], lookAt: [2.2, 2.2, -5.5], fov: 56},
    camEnd: {pos: [1.4, 3.0, 4.8], lookAt: [0.6, 2.1, -2.8], fov: 54},
  },
  // 13. Floor -150 — Ethan freezes as he spins around
  {
    startFrame: 938,
    endFrame: 1021,
    location: 'basement',
    camStart: {pos: [3.4, 3.0, 3.6], lookAt: [0.8, 2.1, -1.4], fov: 50},
    camEnd: {pos: [2.4, 2.9, 2.8], lookAt: [-0.8, 2.1, -2.2], fov: 48},
  },
  // 14. Dad blocking the stairs — "Petty sins grow toward the sky..."
  {
    startFrame: 1021,
    endFrame: 1131,
    location: 'basement',
    camStart: {pos: [1.2, 2.9, 3.2], lookAt: [-3.4, 2.1, -3.0], fov: 48},
    camEnd: {pos: [0.4, 2.8, 2.4], lookAt: [-3.4, 2.1, -3.0], fov: 46},
  },
  // 15. Finale push-in on Dad — "I really didn't want to build floor 151 tonight."
  {
    startFrame: 1131,
    endFrame: FLOOR151_DURATION,
    location: 'basement',
    camStart: {pos: [-0.2, 2.8, 2.2], lookAt: [-3.4, 2.2, -3.0], fov: 45},
    camEnd: {pos: [-1.1, 2.7, 1.0], lookAt: [-3.4, 2.2, -3.0], fov: 42},
  },
];

const TOWN_PEERS = [
  {
    ...createCharacterFromSeed(9101, {
      outfit: 'Mayor_Tuxedo',
      hatPath: 'assets/accessories/hats/Fedora_Of_The_Future_26.glb',
    }),
    pos: [3.2, 0.02, -5.2] as [number, number, number],
    rotY: -0.45,
    pose: 'crossedArms' as const,
    face: 'smug' as const,
    height: 1.04,
  },
  {
    ...createCharacterFromSeed(9102, {
      outfit: 'Businessman_Suit',
      hatPath: 'assets/accessories/hats/Dominus_Of_The_Galaxy_29.glb',
    }),
    pos: [-7.2, 0.02, -3.2] as [number, number, number],
    rotY: 0.65,
    pose: 'talk' as const,
    face: 'happy' as const,
    height: 1.02,
  },
  {
    ...createCharacterFromSeed(9103, {outfit: 'School_Blazer_Girl'}),
    pos: [-10.5, 0.02, -4.8] as [number, number, number],
    rotY: 0.4,
    pose: 'wave' as const,
    face: 'closedSmile' as const,
    height: 0.95,
  },
  {
    ...createCharacterFromSeed(9104, {outfit: 'Police_Blue'}),
    pos: [12.6, 0.02, -2.5] as [number, number, number],
    rotY: -0.6,
    pose: 'idle' as const,
    face: 'neutral' as const,
    height: 1.0,
  },
];

/**
 * Local High-Quality Render Composition: "Why My Family's House Has Zero Upper Floors"
 */
export const Floor151Short: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const shotIdx = Math.max(
    0,
    SHOTS.findIndex((s) => frame >= s.startFrame && frame < s.endFrame),
  );
  const shot = SHOTS[shotIdx] ?? SHOTS[SHOTS.length - 1];
  const progress = Math.max(
    0,
    Math.min(1, (frame - shot.startFrame) / Math.max(1, shot.endFrame - shot.startFrame)),
  );

  let cam = interpolateShot(shot.camStart, shot.camEnd, progress, {
    easing: 'smootherstep',
  });
  if (shot.location === 'basement') {
    cam = clampCameraShot(cam, {...ROOM_CAMERA_BOUNDS.InvertedAbyssBasement, margin: 0.45});
  }

  // Ethan's street walk / bolt out of cottage during earthquake
  const ethanStreetPos: [number, number, number] =
    frame < 401
      ? [-1.8, 0.02, -3.5]
      : frame < 453
        ? evaluateWalkPath([-1.8, 0.02, -7.2], [-1.8, 0.02, -3.5], (frame - 401) / 47).position
        : [-1.8, 0.02, -3.5];

  // Ethan's basement descent
  const ethanBasementPos: [number, number, number] =
    frame < 673
      ? [-2.2, 0.02, -2.8]
      : frame < 762
        ? evaluateWalkPath([-2.2, 0.02, -2.8], [0.4, 0.02, -2.0], (frame - 673) / 82).position
        : [0.8, 0.02, -1.4];

  const ethanStreetPoses = useMemo<PoseKeyframeSpec[]>(
    () => [
      {atFrame: 0, pose: 'crossedArms', blendFrames: 0},
      {atFrame: 169, pose: 'idle', blendFrames: 12},
      {atFrame: 241, pose: 'shocked', blendFrames: 10},
      {atFrame: 401, pose: 'run', blendFrames: 6},
      {atFrame: 450, pose: 'scared', blendFrames: 10},
      {atFrame: 525, pose: 'think', blendFrames: 12},
    ],
    [],
  );

  const ethanBasementPoses = useMemo<PoseKeyframeSpec[]>(
    () => [
      {atFrame: 600, pose: 'think', blendFrames: 0},
      {atFrame: 673, pose: 'walk', blendFrames: 10},
      {atFrame: 762, pose: 'scared', blendFrames: 12},
      {atFrame: 938, pose: 'shocked', blendFrames: 10},
    ],
    [],
  );

  const dadPoses = useMemo<PoseKeyframeSpec[]>(
    () => [
      {atFrame: 0, pose: 'idle', blendFrames: 0},
      {atFrame: 241, pose: 'walk', blendFrames: 10},
      {atFrame: 326, pose: 'crossedArms', blendFrames: 12},
      {atFrame: 1021, pose: 'talk', blendFrames: 12},
      {atFrame: 1131, pose: 'point', blendFrames: 12},
    ],
    [],
  );

  const streetSkyMode = frame < 241 ? 'day' : frame < 401 ? 'sunset' : 'night';
  const basementDepth = frame < 673 ? 'hatch' : frame < 938 ? 'stairwell' : 'floor150';

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <Audio src={staticFile('audio/floor-151.wav')} />

      <ThreeCanvas
        width={width}
        height={height}
        dpr={1.5}
        shadows
        gl={{antialias: true, powerPreference: 'high-performance'}}
      >
        <CinematicCamera {...cam} />

        {shot.location === 'street' ? (
          <>
            <SinTowerStreet
              skyMode={streetSkyMode}
              shaking={frame >= 401 && frame < 453}
              showBrakePuddle
            />

            {/* Seeded Town Peers (Mayor & Rich Neighbors) */}
            {TOWN_PEERS.map((p, idx) => (
              <RobloxSeedCharacter
                key={`peer-${idx}`}
                outfit={p.outfit}
                hair={p.hair}
                hatPath={p.hatPath}
                skinColor={p.skinColor}
                heightScale={p.height}
                pose={p.pose}
                face={p.face}
                position={p.pos}
                rotation={[0, p.rotY, 0]}
                surfaceLines
                rimLight
              />
            ))}

            {/* Ethan (MC) */}
            <RobloxSeedCharacter
              outfit="Casual_Bacon_Jacket"
              hair="Brown_Floof"
              skinColor="#F5DEC9"
              heightScale={0.96}
              outfitTrim={{collar: true, belt: true, cuffs: true, accentColor: '#1e293b'}}
              details={{watch: true, headphones: true}}
              poses={ethanStreetPoses}
              expressions={[
                {atFrame: 0, face: 'calmSmile'},
                {atFrame: 241, face: 'ohMy'},
                {atFrame: 401, face: 'scared'},
                {atFrame: 525, face: 'confused'},
              ]}
              headRotOffset={
                frame >= 453 && frame < 525
                  ? [-0.38, 0, 0]
                  : frame >= 525
                    ? [0.42, 0, 0]
                    : [0, 0, 0]
              }
              position={ethanStreetPos}
              rotation={[0, frame >= 241 && frame < 401 ? -0.9 : 0.12, 0]}
              surfaceLines
              rimLight
            />

            {/* Dad leaving Neighbor's Garage with Wire Cutters */}
            {frame >= 241 && frame < 401 && (
              <group position={[7.6, 0.02, -3.6]}>
                <RobloxSeedCharacter
                  outfit="Dark_Suit_Jacket"
                  hair="Black_Messy_Anime"
                  skinColor="#E6B891"
                  heightScale={1.06}
                  outfitTrim={{collar: true, belt: true, cuffs: true, accentColor: '#7f1d1d'}}
                  details={{watch: true, pocketSquare: true}}
                  poses={dadPoses}
                  face="smug"
                  position={[0, 0, 0]}
                  rotation={[0, -0.55, 0]}
                  surfaceLines
                  rimLight
                />
                {/* 3D Wire Cutters Prop */}
                <mesh position={[-0.45, 1.32, 0.45]} rotation={[0.4, 0.2, 0.6]} castShadow>
                  <boxGeometry args={[0.14, 0.52, 0.08]} />
                  <meshStandardMaterial color="#dc2626" roughness={0.35} metalness={0.75} />
                </mesh>
              </group>
            )}
          </>
        ) : (
          <>
            <InvertedAbyssBasement floorDepth={basementDepth} />

            {/* Eerie Shadow Entities Behind Locked Iron Doors */}
            {frame >= 849 && (
              <>
                <RobloxSeedCharacter
                  outfit="Dark_Suit_Jacket"
                  archetype="shadow_entity"
                  emissiveEyes="#ef4444"
                  pose="idle"
                  position={[-6.2, 0.02, -6.4]}
                  rotation={[0, 0.4, 0]}
                  rimLight
                />
                <RobloxSeedCharacter
                  outfit="Dark_Suit_Jacket"
                  archetype="shadow_entity"
                  emissiveEyes="#f59e0b"
                  pose="crossedArms"
                  position={[6.2, 0.02, -6.2]}
                  rotation={[0, -0.4, 0]}
                  rimLight
                />
              </>
            )}

            {/* Ethan Descending & Spinning Around at Floor -150 */}
            <RobloxSeedCharacter
              outfit="Casual_Bacon_Jacket"
              hair="Brown_Floof"
              skinColor="#F5DEC9"
              heightScale={0.96}
              outfitTrim={{collar: true, belt: true, cuffs: true, accentColor: '#1e293b'}}
              details={{watch: true, headphones: true}}
              poses={ethanBasementPoses}
              expressions={[
                {atFrame: 600, face: 'confused'},
                {atFrame: 762, face: 'scared'},
                {atFrame: 938, face: 'shocked'},
              ]}
              position={ethanBasementPos}
              rotation={[0, frame >= 938 ? -2.2 : 0.2, 0]}
              surfaceLines
              rimLight
            />

            {/* Dad Blocking the Bottom of the Stairs at Floor -150 */}
            {frame >= 938 && (
              <group position={[-3.4, 0.02, -3.0]}>
                <RobloxSeedCharacter
                  outfit="Dark_Suit_Jacket"
                  hair="Black_Messy_Anime"
                  skinColor="#E6B891"
                  heightScale={1.06}
                  outfitTrim={{collar: true, belt: true, cuffs: true, accentColor: '#7f1d1d'}}
                  details={{watch: true, pocketSquare: true}}
                  poses={dadPoses}
                  expressions={[
                    {atFrame: 938, face: 'calmSmile'},
                    {atFrame: 1131, face: 'smug'},
                  ]}
                  position={[0, 0, 0]}
                  rotation={[0, 0.95, 0]}
                  surfaceLines
                  rimLight
                />
              </group>
            )}
          </>
        )}
      </ThreeCanvas>

      <ShortsHUD captions={CAPTIONS} />
    </AbsoluteFill>
  );
};
