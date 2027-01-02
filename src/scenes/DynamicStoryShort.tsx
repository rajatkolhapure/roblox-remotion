import React, {useLayoutEffect, useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import storyboardData from '../data/dynamic-storyboard.json';
import cuesData from '../data/dynamic-cues.json';
import {
  BakeryInterior,
  DanielBedroom,
  IndoorLoungeCorner,
  MansionInterior,
  RooftopSunset,
  CafeteriaInterior,
  SubwayTrainCar,
  PrincipalsOffice,
  CourtroomInterior,
  CyberNeonArena,
  RetroDiner,
  ArcadeHall,
  GrandMuseumHall,
  MansionNeighborhood,
  MayorsVault,
  RobloxTown,
  SchoolBasement,
  SchoolClassroom,
  SchoolExterior,
  SchoolHallway,
  SecretSleepBunker,
  ShadowForest,
  VIPLounge,
  SCENE_VARIANTS,
  resolveSceneVariant,
  type BaseLocationId,
  type MuseumMood,
  type SceneMood,
  type TownMood,
} from '../locations';
import {type SkyMode} from '../components/RobloxSkybox';
import {
  RobloxSeedCharacter,
  type FaceKeyframe,
  type RobloxSeedCharacterProps,
} from '../components/RobloxSeedCharacter';
import {ModularSceneProps, type ModularPropSpec} from '../components/ModularSceneProps';
import {CinderWorm, CalamityTitan} from '../components/CalamityMonsters';
import {
  ShadowMonster,
  type MonsterBodyType,
  type MonsterHornStyle,
  type MonsterRevealAnim,
} from '../components/ShadowMonster';
import {
  AuraRibbonVFX,
  FireballVFX,
  FloatingEmbersVFX,
  LightningBoltVFX,
  MagicSigilVFX,
  RainStreaksVFX,
} from '../components/StoryVFX';
import {CinematicPostProcessing} from '../components/CinematicPostProcessing';
import {type ArmCounterSpec, type CounterFormat} from '../components/ArmCounter';
import {ShortsHUD, type CaptionCue, type CaptionStyle} from '../components/ShortsHUD';
import {FAST_CAST_SHADOWS, IS_FAST_RENDER} from '../config/renderMode';
import {
  CHARACTER_PRESETS,
  FACE_EMOTIONS,
  HAIRSTYLES,
  OUTFITS,
  createCharacterFromSeed,
  getCharacterPreset,
  type FaceId,
  type HairId,
  type OutfitId,
} from '../assets/catalog';
import {POSE_IDS, evaluateWalkPath, type PoseKeyframeSpec, type PoseName} from '../animation/poses';
import {
  CinematicCamera,
  ROOM_CAMERA_BOUNDS,
  applyCameraImpact,
  clampCameraShot,
  interpolateShot,
  type CameraShot,
  type RoomCameraId,
} from '../camera/shotSystem';

const HOLD_END_FRAMES = 3;
const rawDuration = Number(cuesData?.durationInFrames);
export const DYNAMIC_STORY_DURATION =
  (Number.isFinite(rawDuration) && rawDuration > 0 ? rawDuration : 540) +
  HOLD_END_FRAMES;

const CAPTIONS = (Array.isArray(cuesData?.captions) ? cuesData.captions : []) as CaptionCue[];
const TIMINGS = Array.isArray(cuesData?.beatTimings) ? cuesData.beatTimings : [];

function toSkyMode(mood: string, fallback: SkyMode = 'day'): SkyMode {
  switch (mood) {
    case 'night':
      return 'night';
    case 'sunset':
    case 'golden_hour':
      return 'sunset';
    case 'alert':
    case 'stormy':
      return 'alert';
    case 'morning':
    case 'day':
      return 'day';
    default:
      return fallback;
  }
}

function toTownMood(mood: string): TownMood {
  switch (mood) {
    case 'night':
      return 'night';
    case 'sunset':
    case 'golden_hour':
      return 'golden';
    case 'alert':
    case 'stormy':
      return 'alert';
    default:
      return 'day';
  }
}

function toMuseumMood(mood: string): MuseumMood {
  switch (mood) {
    case 'morning':
      return 'morning';
    case 'golden_hour':
      return 'golden_hour';
    case 'sunset':
      return 'sunset';
    case 'night':
      return 'night';
    case 'stormy':
    case 'alert':
      return 'stormy';
    default:
      return 'day';
  }
}

const VALID_POSES = new Set<PoseName>(POSE_IDS);

const DEFAULT_CAMERA_SHOT: CameraShot = {
  pos: [0.8, 4.2, 7.6],
  lookAt: [0, 2.0, -2.0],
  fov: 54,
};

function sanitizeVec3(
  v: unknown,
  fallback: [number, number, number],
): [number, number, number] {
  if (
    Array.isArray(v) &&
    v.length === 3 &&
    v.every((n) => typeof n === 'number' && Number.isFinite(n))
  ) {
    return [v[0], v[1], v[2]];
  }
  return fallback;
}

function sanitizeCameraShot(shot: unknown, fallback: CameraShot): CameraShot {
  if (!shot || typeof shot !== 'object') return fallback;
  const s = shot as Partial<CameraShot>;
  return {
    pos: sanitizeVec3(s.pos, fallback.pos),
    lookAt: sanitizeVec3(s.lookAt, fallback.lookAt),
    fov:
      typeof s.fov === 'number' && Number.isFinite(s.fov) && s.fov > 10 && s.fov < 120
        ? s.fov
        : fallback.fov,
  };
}

function sanitizePose(pose: unknown): PoseName {
  return typeof pose === 'string' && VALID_POSES.has(pose as PoseName)
    ? (pose as PoseName)
    : 'idle';
}

function sanitizeFace(face: unknown): FaceId {
  return typeof face === 'string' && face in FACE_EMOTIONS
    ? (face as FaceId)
    : 'neutral';
}

function sanitizeOutfit(outfit: unknown): OutfitId {
  return typeof outfit === 'string' && outfit in OUTFITS
    ? (outfit as OutfitId)
    : 'Street_Hoodie_Green';
}

function sanitizeHair(hair: unknown): HairId {
  return typeof hair === 'string' && hair in HAIRSTYLES
    ? (hair as HairId)
    : 'Bacon_Brown';
}

interface CharacterDef {
  id: string;
  name: string;
  role?: string;
  presetId?: string;
  outfit?: OutfitId;
  hair?: HairId | null;
  hatPath?: string | null;
  skinColor?: string;
  archetype?: RobloxSeedCharacterProps['archetype'];
  customAnatomy?: RobloxSeedCharacterProps['customAnatomy'];
  heightScale?: number;
  emissiveEyes?: string;
  wearingShades?: boolean;
  outfitTrim?: RobloxSeedCharacterProps['outfitTrim'];
  details?: RobloxSeedCharacterProps['details'];
  curlyHair?: boolean;
  curlyHairColor?: string;
  accentColor?: string;
  bevelStyle?: RobloxSeedCharacterProps['bevelStyle'];
  heroUniform?: RobloxSeedCharacterProps['heroUniform'];
  eyeColorPower?: RobloxSeedCharacterProps['eyeColorPower'];
  heroAccessory?: RobloxSeedCharacterProps['heroAccessory'];
}

interface MonsterBeatSpec {
  type: 'cinder_worm' | 'calamity_titan' | 'shadow_monster';
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  segments?: number;
  speed?: number;
  color?: string;
  magmaColor?: string;
  coreColor?: string;
  armorColor?: string;
  crown?: boolean;
  seed?: number;
  bodyType?: MonsterBodyType;
  hornStyle?: MonsterHornStyle;
  paletteId?: string;
  rimColor?: string;
  eyeColor?: string;
  bodyColor?: string;
  eyeCount?: 2 | 3 | 4 | 6;
  revealAnim?: MonsterRevealAnim;
  jawOpen?: number;
  revealDurationFrames?: number;
}

interface VfxBeatSpec {
  type: 'fireball' | 'lightning' | 'rain' | 'aura_ribbon' | 'magic_sigil' | 'floating_embers';
  position?: [number, number, number];
  center?: [number, number, number];
  start?: [number, number, number];
  end?: [number, number, number];
  spread?: [number, number, number];
  scale?: number;
  radius?: number;
  height?: number;
  width?: number;
  depth?: number;
  count?: number;
  opacity?: number;
  strands?: number;
  intensity?: number;
  color?: string;
  coreColor?: string;
  glowColor?: string;
  active?: boolean;
  verticalBeam?: boolean;
}

interface ActorBeatState {
  pos: [number, number, number];
  rotY: number;
  pose: PoseName;
  face?: FaceId;
  expressions?: FaceKeyframe[];
  walkFrom?: [number, number, number];
  walkStartProgress?: number;
  walkEndProgress?: number;
  gloveColor?: string;
  headNumber?: string | number;
  headNumberLabel?: string;
  headNumberColor?: string;
  headNumberStart?: number;
  headNumberEnd?: number;
  headNumberFormat?: CounterFormat;
  armCounter?: ArmCounterSpec;
}

interface BeatSpec {
  id: string;
  location: string;
  mood?: SceneMood | 'alert';
  shotType?: string;
  cameraPreset?: string;
  speaker?: string;
  text?: string;
  camera: {
    start: CameraShot;
    end: CameraShot;
  };
  props?: ModularPropSpec[];
  sceneProps?: ModularPropSpec[];
  monsters?: MonsterBeatSpec[];
  vfx?: VfxBeatSpec[];
  actors: Record<string, ActorBeatState>;
}

const STORYBOARD = storyboardData as unknown as {
  title: string;
  description?: string;
  timeOfDay?: 'auto' | SceneMood | 'alert';
  captionStyle?: CaptionStyle;
  bgSeedBase?: number;
  sceneProps?: ModularPropSpec[];
  characters: CharacterDef[];
  beats: BeatSpec[];
};

const BG_SLOTS_BY_LOCATION: Record<
  string,
  Array<{pos: [number, number, number]; rotY: number; pose: PoseName; face: FaceId}>
> = {
  RobloxTown: [
    {pos: [-6.4, 0.02, -2.0], rotY: 0.5, pose: 'crossedArms', face: 'neutral'},
    {pos: [6.4, 0.02, -2.2], rotY: -0.6, pose: 'talk', face: 'happy'},
    {pos: [-4.6, 0.18, -6.4], rotY: 0.3, pose: 'idle', face: 'closedSmile'},
    {pos: [5.2, 0.18, -6.2], rotY: -0.3, pose: 'wave', face: 'happy'},
  ],
  SchoolExterior: [
    {pos: [-7.2, 0.02, -0.5], rotY: 0.5, pose: 'talk', face: 'happy'},
    {pos: [7.2, 0.02, -0.5], rotY: -0.5, pose: 'crossedArms', face: 'hmph'},
    {pos: [-6.4, 0.02, -3.2], rotY: 0.25, pose: 'idle', face: 'neutral'},
    {pos: [6.4, 0.02, -3.2], rotY: -0.25, pose: 'wave', face: 'closedSmile'},
  ],
  SchoolHallway: [
    {pos: [-2.8, 0, -10.5], rotY: 0.4, pose: 'talk', face: 'neutral'},
    {pos: [2.8, 0, -11.5], rotY: -0.4, pose: 'crossedArms', face: 'hmph'},
    {pos: [-2.6, 0, -16.5], rotY: 0.2, pose: 'idle', face: 'happy'},
    {pos: [2.4, 0, -17.5], rotY: -0.2, pose: 'wave', face: 'closedSmile'},
  ],
  SchoolClassroom: [
    {pos: [-5.8, 0, 2.2], rotY: 0.2, pose: 'sit', face: 'neutral'},
    {pos: [5.8, 0, 2.2], rotY: -0.2, pose: 'sit', face: 'ohMy'},
    {pos: [-5.8, 0, 5.8], rotY: 0.1, pose: 'sit', face: 'happy'},
    {pos: [5.8, 0, 5.8], rotY: -0.1, pose: 'sit', face: 'closedSmile'},
  ],
  DanielBedroom: [
    {pos: [-4.6, 0, -5.8], rotY: 0.4, pose: 'crossedArms', face: 'neutral'},
    {pos: [4.6, 0, -5.8], rotY: -0.5, pose: 'idle', face: 'hmph'},
    {pos: [4.2, 0, 1.8], rotY: -2.2, pose: 'shocked', face: 'ohMy'},
  ],
  MansionInterior: [
    {pos: [-6.4, 0, -4.2], rotY: 0.55, pose: 'crossedArms', face: 'neutral'},
    {pos: [6.4, 0, -4.2], rotY: -0.55, pose: 'idle', face: 'hmph'},
    {pos: [-5.8, 0, -1.2], rotY: 0.65, pose: 'talk', face: 'happy'},
    {pos: [5.8, 0, -1.2], rotY: -0.65, pose: 'wave', face: 'closedSmile'},
  ],
  VIPLounge: [
    {pos: [-6.5, 0, -3.5], rotY: 0.6, pose: 'wave', face: 'happy'},
    {pos: [6.5, 0, -3.5], rotY: -0.6, pose: 'laugh', face: 'bigSmile'},
    {pos: [-6.2, 0, 2.4], rotY: 1.0, pose: 'crossedArms', face: 'smug'},
    {pos: [6.2, 0, 2.4], rotY: -1.0, pose: 'idle', face: 'closedSmile'},
  ],
  MayorsVault: [
    {pos: [-6.4, 0, -3.5], rotY: 0.5, pose: 'crossedArms', face: 'neutral'},
    {pos: [6.4, 0, -3.5], rotY: -0.5, pose: 'crossedArms', face: 'hmph'},
    {pos: [-6.2, 0, 2.8], rotY: 0.9, pose: 'shocked', face: 'woah'},
  ],
  CelestialSanctuary: [
    {pos: [-6.4, 0.05, -2.5], rotY: 0.5, pose: 'crossedArms', face: 'calmSmile'},
    {pos: [6.4, 0.05, -2.5], rotY: -0.5, pose: 'idle', face: 'neutral'},
    {pos: [-5.0, 0.05, -6.2], rotY: 0.3, pose: 'think', face: 'hmph'},
    {pos: [5.0, 0.05, -6.2], rotY: -0.3, pose: 'wave', face: 'happy'},
  ],
  CrystalAbyss: [
    {pos: [-6.6, 0.02, -3.5], rotY: 0.5, pose: 'crossedArms', face: 'scared'},
    {pos: [6.6, 0.02, -3.5], rotY: -0.5, pose: 'idle', face: 'ohMy'},
    {pos: [-5.8, 0.02, 3.2], rotY: 0.9, pose: 'shocked', face: 'woah'},
  ],
  SCPContainmentLab: [
    {pos: [-6.4, 0.02, -3.2], rotY: 0.6, pose: 'crossedArms', face: 'neutral'},
    {pos: [6.4, 0.02, -3.2], rotY: -0.6, pose: 'talk', face: 'hmph'},
    {pos: [-6.0, 0.02, 3.0], rotY: 1.0, pose: 'shocked', face: 'ohMy'},
  ],
  CyberNeonArena: [
    {pos: [-6.5, 0.02, -2.6], rotY: 0.6, pose: 'crossedArms', face: 'smug'},
    {pos: [6.5, 0.02, -2.6], rotY: -0.6, pose: 'talk', face: 'neutral'},
    {pos: [-5.6, 0.02, 3.2], rotY: 0.9, pose: 'wave', face: 'happy'},
  ],
  ShadowForest: [
    {pos: [-6.4, 0.02, -2.0], rotY: 0.5, pose: 'scared', face: 'ohMy'},
    {pos: [6.4, 0.02, -2.0], rotY: -0.5, pose: 'crossedArms', face: 'neutral'},
    {pos: [-5.2, 0.02, 3.4], rotY: 0.8, pose: 'think', face: 'confused'},
  ],
  SchoolBasement: [
    {pos: [-6.2, 0.02, -3.5], rotY: 0.5, pose: 'scared', face: 'ohMy'},
    {pos: [6.2, 0.02, -3.5], rotY: -0.5, pose: 'crossedArms', face: 'neutral'},
    {pos: [-5.8, 0.02, 2.8], rotY: 0.9, pose: 'idle', face: 'hmph'},
  ],
  BakeryInterior: [
    {pos: [-5.6, 0.02, -2.5], rotY: 0.4, pose: 'talk', face: 'happy'},
    {pos: [5.6, 0.02, -2.5], rotY: -0.4, pose: 'crossedArms', face: 'closedSmile'},
    {pos: [-5.4, 0.02, 4.5], rotY: 0.8, pose: 'wave', face: 'bigSmile'},
  ],
  MansionNeighborhood: [
    {pos: [-6.4, 0.02, -1.8], rotY: 0.5, pose: 'crossedArms', face: 'smug'},
    {pos: [6.4, 0.02, -1.8], rotY: -0.5, pose: 'talk', face: 'happy'},
    {pos: [-5.2, 0.02, 3.8], rotY: 0.8, pose: 'wave', face: 'closedSmile'},
  ],
  SecretAuraFarm: [
    {pos: [-6.4, 0.02, -3.2], rotY: 0.5, pose: 'think', face: 'woah'},
    {pos: [6.4, 0.02, -3.2], rotY: -0.5, pose: 'crossedArms', face: 'smug'},
    {pos: [-6.0, 0.02, 2.8], rotY: 0.9, pose: 'idle', face: 'neutral'},
  ],
  SecretSleepBunker: [
    {pos: [-6.4, 0.02, -3.2], rotY: 0.5, pose: 'crossedArms', face: 'neutral'},
    {pos: [6.4, 0.02, -3.2], rotY: -0.5, pose: 'idle', face: 'hmph'},
    {pos: [-6.0, 0.02, 2.8], rotY: 0.9, pose: 'wave', face: 'happy'},
  ],
  IndoorLoungeCorner: [
    {pos: [-6.0, 0.02, -3.5], rotY: 0.5, pose: 'talk', face: 'happy'},
    {pos: [6.0, 0.02, -3.5], rotY: -0.5, pose: 'crossedArms', face: 'closedSmile'},
    {pos: [-5.6, 0.02, 2.8], rotY: 0.9, pose: 'idle', face: 'neutral'},
  ],
  RooftopSunset: [
    {pos: [-6.2, 0.08, -5.6], rotY: 0.5, pose: 'crossedArms', face: 'smug'},
    {pos: [6.2, 0.08, -5.6], rotY: -0.5, pose: 'talk', face: 'happy'},
    {pos: [-3.8, 0.08, -8.8], rotY: 0.25, pose: 'idle', face: 'calmSmile'},
    {pos: [3.8, 0.08, -8.8], rotY: -0.25, pose: 'wave', face: 'closedSmile'},
  ],
  CafeteriaInterior: [
    {pos: [-5.8, 0.0, -1.6], rotY: 0.35, pose: 'talk', face: 'happy'},
    {pos: [5.8, 0.0, -1.6], rotY: -0.35, pose: 'crossedArms', face: 'neutral'},
    {pos: [-5.8, 0.0, 4.4], rotY: 0.55, pose: 'idle', face: 'ohMy'},
    {pos: [5.8, 0.0, 4.4], rotY: -0.55, pose: 'wave', face: 'closedSmile'},
  ],
  SinTowerStreet: [
    {pos: [-6.4, 0.02, -2.0], rotY: 0.5, pose: 'crossedArms', face: 'neutral'},
    {pos: [6.4, 0.02, -2.2], rotY: -0.6, pose: 'talk', face: 'happy'},
    {pos: [-5.0, 0.02, -5.8], rotY: 0.3, pose: 'idle', face: 'hmph'},
  ],
  InvertedAbyssBasement: [
    {pos: [-6.0, 0.02, -3.2], rotY: 0.5, pose: 'scared', face: 'ohMy'},
    {pos: [6.0, 0.02, -3.2], rotY: -0.5, pose: 'crossedArms', face: 'neutral'},
    {pos: [-5.6, 0.02, 2.8], rotY: 0.9, pose: 'idle', face: 'hmph'},
  ],
  SubwayTrainCar: [
    {pos: [-2.0, 0.02, -8.8], rotY: 0.35, pose: 'crossedArms', face: 'neutral'},
    {pos: [2.0, 0.02, -8.8], rotY: -0.35, pose: 'idle', face: 'hmph'},
    {pos: [-1.9, 0.02, -11.8], rotY: 0.25, pose: 'think', face: 'ohMy'},
    {pos: [1.9, 0.02, -11.8], rotY: -0.25, pose: 'talk', face: 'closedSmile'},
  ],
  PrincipalsOffice: [
    {pos: [-6.4, 0.02, -2.2], rotY: 0.5, pose: 'crossedArms', face: 'neutral'},
    {pos: [6.4, 0.02, -2.2], rotY: -0.5, pose: 'idle', face: 'hmph'},
    {pos: [-6.0, 0.02, 3.8], rotY: 0.85, pose: 'talk', face: 'ohMy'},
  ],
  CourtroomInterior: [
    {pos: [-5.2, 0.02, 4.1], rotY: 0.25, pose: 'idle', face: 'neutral'},
    {pos: [5.2, 0.02, 4.1], rotY: -0.25, pose: 'crossedArms', face: 'ohMy'},
    {pos: [-8.4, 0.02, -1.6], rotY: 0.55, pose: 'talk', face: 'hmph'},
    {pos: [8.4, 0.02, -1.6], rotY: -0.55, pose: 'idle', face: 'closedSmile'},
  ],
  RetroDiner: [
    {pos: [-4.4, 0.02, -8.3], rotY: 0.15, pose: 'wave', face: 'happy'},
    {pos: [4.4, 0.02, -8.3], rotY: -0.15, pose: 'talk', face: 'closedSmile'},
    {pos: [-4.8, 0.02, 4.4], rotY: 0.8, pose: 'crossedArms', face: 'smug'},
    {pos: [4.8, 0.02, 4.4], rotY: -0.8, pose: 'idle', face: 'happy'},
  ],
  ArcadeHall: [
    {pos: [-8.0, 0.02, -3.2], rotY: -Math.PI / 2, pose: 'talk', face: 'happy'},
    {pos: [8.0, 0.02, -2.8], rotY: Math.PI / 2, pose: 'idle', face: 'calmSmile'},
    {pos: [-8.2, 0.02, 2.8], rotY: 1.05, pose: 'wave', face: 'bigSmile'},
    {pos: [8.0, 0.02, 2.4], rotY: -1.05, pose: 'crossedArms', face: 'neutral'},
  ],
  GrandMuseumHall: [
    {pos: [-7.8, 0.02, -8.2], rotY: 0.45, pose: 'talk', face: 'calmSmile'},
    {pos: [7.8, 0.02, -8.2], rotY: -0.45, pose: 'crossedArms', face: 'neutral'},
    {pos: [-8.8, 0.02, 3.0], rotY: 1.05, pose: 'idle', face: 'happy'},
    {pos: [8.8, 0.02, 3.0], rotY: -1.05, pose: 'think', face: 'closedSmile'},
  ],
};

const SEED_BASE =
  typeof STORYBOARD?.bgSeedBase === 'number' && Number.isFinite(STORYBOARD.bgSeedBase)
    ? STORYBOARD.bgSeedBase
    : 7001;

const BG_PEERS = [
  createCharacterFromSeed(SEED_BASE),
  createCharacterFromSeed(SEED_BASE + 1),
  createCharacterFromSeed(SEED_BASE + 2),
  createCharacterFromSeed(SEED_BASE + 3),
  createCharacterFromSeed(SEED_BASE + 4),
];

const INTERIOR_BOUNDS_KEYS: Partial<Record<BaseLocationId, RoomCameraId>> = {
  SchoolHallway: 'SchoolHallway',
  SchoolClassroom: 'SchoolClassroom',
  DanielBedroom: 'DanielBedroom',
  MansionInterior: 'MansionInterior',
  VIPLounge: 'VIPLounge',
  MayorsVault: 'MayorsVault',
  SchoolBasement: 'SchoolBasement',
  BakeryInterior: 'BakeryInterior',
  SecretSleepBunker: 'SecretSleepBunker',
  IndoorLoungeCorner: 'IndoorLoungeCorner',
  CafeteriaInterior: 'CafeteriaInterior',
  SubwayTrainCar: 'SubwayTrainCar',
  PrincipalsOffice: 'PrincipalsOffice',
  CourtroomInterior: 'CourtroomInterior',
  RetroDiner: 'RetroDiner',
  ArcadeHall: 'ArcadeHall',
  GrandMuseumHall: 'GrandMuseumHall',
};

const ShadowFrustumController: React.FC<{
  lookAt: [number, number, number];
  camPos: [number, number, number];
  shotType?: string;
}> = ({lookAt, camPos, shotType}) => {
  const {scene} = useThree();
  useLayoutEffect(() => {
    const st = (shotType ?? '').toLowerCase();
    let extent = 20;
    if (
      st.includes('closeup') ||
      st.includes('close_up') ||
      st === 'medium' ||
      st === 'overshoulder' ||
      st === 'reactionpunch'
    ) {
      extent = 14;
    } else if (
      st.includes('wide') ||
      st.includes('establishing') ||
      st === 'toweringreveal'
    ) {
      extent = 28;
    } else if (st.includes('full')) {
      extent = 20;
    } else {
      const dist = Math.hypot(
        camPos[0] - lookAt[0],
        camPos[1] - lookAt[1],
        camPos[2] - lookAt[2],
      );
      extent = dist < 6.5 ? 14 : dist < 11.5 ? 20 : 28;
    }
    scene.userData.__shadowCenter = [lookAt[0], lookAt[1], lookAt[2]];
    scene.userData.__shadowExtent = extent;
  }, [scene, lookAt[0], lookAt[1], lookAt[2], camPos[0], camPos[1], camPos[2], shotType]);
  return null;
};

function resolveActiveSpeakerId(
  characters: CharacterDef[],
  timingSpeaker: unknown,
  beatSpeaker: unknown,
): string | null {
  if (characters.length === 0) return null;
  const matchExact = (raw: unknown): string | null => {
    if (typeof raw !== 'string') return null;
    const s = raw.trim().toLowerCase();
    if (!s || s === 'none' || s === 'sfx') return null;
    const byId = characters.find((c) => c?.id?.toLowerCase() === s);
    if (byId) return byId.id;
    const byRole = characters.find((c) => c?.role?.toLowerCase() === s);
    if (byRole) return byRole.id;
    const byName = characters.find((c) => {
      const n = (c?.name ?? '').toLowerCase();
      return n !== '' && (n === s || n.split(/\s+/).includes(s));
    });
    if (byName) return byName.id;
    return null;
  };
  const matchAlias = (raw: unknown): string | null => {
    if (typeof raw !== 'string') return null;
    const s = raw.trim().toLowerCase();
    if (!s || s === 'none' || s === 'sfx') return null;
    if (s === 'mc' || s === 'hero' || s === 'protagonist' || s === 'narrator') {
      const hero = characters.find((c) => c?.presetId?.startsWith('Hero_'));
      return hero?.id ?? characters[0]?.id ?? null;
    }
    if (s === 'rival' || s === 'bully' || s === 'antagonist' || s === 'villain') {
      const rival = characters.find((c) => {
        const p = `${c?.presetId ?? ''} ${c?.name ?? ''}`.toLowerCase();
        return p.includes('rival') || p.includes('bully') || p.includes('broker');
      });
      return rival?.id ?? characters[1]?.id ?? characters[0]?.id ?? null;
    }
    if (s === 'ally' || s === 'friend' || s === 'sidekick') {
      return characters[2]?.id ?? characters[1]?.id ?? characters[0]?.id ?? null;
    }
    if (
      s === 'guard' ||
      s === 'officer' ||
      s === 'police' ||
      s === 'principal' ||
      s === 'judge' ||
      s === 'boss' ||
      s === 'authority' ||
      s === 'teacher'
    ) {
      const auth = characters.find((c) => {
        const meta = `${c?.name ?? ''} ${c?.presetId ?? ''} ${c?.outfit ?? ''}`.toLowerCase();
        return (
          meta.includes(s) ||
          meta.includes('officer') ||
          meta.includes('police') ||
          meta.includes('guard') ||
          meta.includes('principal') ||
          meta.includes('judge')
        );
      });
      return auth?.id ?? characters[3]?.id ?? characters[characters.length - 1]?.id ?? null;
    }
    return null;
  };
  return (
    matchExact(timingSpeaker) ??
    matchExact(beatSpeaker) ??
    matchAlias(timingSpeaker) ??
    matchAlias(beatSpeaker) ??
    null
  );
}

export const DynamicStoryShort: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const beats = Array.isArray(STORYBOARD?.beats) ? STORYBOARD.beats : [];
  const characters = Array.isArray(STORYBOARD?.characters) ? STORYBOARD.characters : [];

  // Build smooth pose timelines per character across all beats
  const poseTimelines = useMemo(() => {
    const map: Record<string, PoseKeyframeSpec[]> = {};
    for (const char of characters) {
      if (!char?.id) continue;
      const keyframes: PoseKeyframeSpec[] = [];
      beats.forEach((b, idx) => {
        const actor = b?.actors?.[char.id];
        if (!actor) return;
        const rawStart = TIMINGS[idx]?.startFrame;
        const startFrame =
          typeof rawStart === 'number' && Number.isFinite(rawStart) ? rawStart : idx * 90;
        keyframes.push({
          atFrame: idx === 0 ? 0 : startFrame,
          pose: sanitizePose(actor.pose),
          blendFrames: idx === 0 ? 0 : 12,
        });
      });
      map[char.id] = keyframes.length > 0 ? keyframes : [{atFrame: 0, pose: 'idle', blendFrames: 0}];
    }
    return map;
  }, [beats, characters]);

  const captionStyle: CaptionStyle = STORYBOARD?.captionStyle ?? 'classic_pop';

  if (beats.length === 0) {
    return (
      <AbsoluteFill style={{backgroundColor: '#000000'}}>
        <Audio src={staticFile('audio/dynamic-story.wav')} />
        <ShortsHUD captions={CAPTIONS} captionStyle={captionStyle} />
      </AbsoluteFill>
    );
  }

  // Determine active beat index from audio beatTimings
  let beatIdx = 0;
  for (let i = 0; i < TIMINGS.length; i++) {
    const t = TIMINGS[i];
    if (t && typeof t.startFrame === 'number' && Number.isFinite(t.startFrame) && frame >= t.startFrame) {
      beatIdx = i;
    }
  }
  const safeBeatIdx = Math.max(0, Math.min(beatIdx, beats.length - 1));
  const beat = beats[safeBeatIdx] ?? beats[0];
  const timing = TIMINGS[safeBeatIdx];
  const startFrame =
    timing && typeof timing.startFrame === 'number' && Number.isFinite(timing.startFrame)
      ? timing.startFrame
      : safeBeatIdx * 90;
  const endFrame =
    timing && typeof timing.endFrame === 'number' && Number.isFinite(timing.endFrame)
      ? timing.endFrame
      : startFrame + 90;
  const beatDuration = Math.max(1, endFrame - startFrame);
  const progress = Math.max(0, Math.min(1, (frame - startFrame) / beatDuration));

  // Smoothly interpolate camera & clamp interior rooms to prevent wall occlusion
  const camStart = sanitizeCameraShot(beat.camera?.start, DEFAULT_CAMERA_SHOT);
  const camEnd = sanitizeCameraShot(beat.camera?.end, camStart);
  let cam = interpolateShot(camStart, camEnd, progress, {
    easing: 'smootherstep',
  });
  // Subtle handheld micro-drift (0ms CPU cost — gentle, non-distracting film breath)
  const driftX = Math.sin(frame * 0.036) * 0.014;
  const driftY = Math.cos(frame * 0.028) * 0.009;
  cam = {
    ...cam,
    pos: [cam.pos[0] + driftX, cam.pos[1] + driftY, cam.pos[2]],
  };
  // Deterministic subtle punch-zoom + gentle impact shake (toned down so it never feels jarring)
  const localBeatFrame = Math.max(0, frame - startFrame);
  const beatSfx = String(
    (beat as {sfx?: string}).sfx ?? (timing as {sfx?: string} | undefined)?.sfx ?? '',
  ).toLowerCase();
  const beatScene = String((beat as {scene?: string}).scene ?? timing?.scene ?? '').toLowerCase();
  const isHeavyImpact =
    beatSfx === 'boom' ||
    beatSfx === 'thud' ||
    beatSfx === 'gavel' ||
    beatSfx === 'alarm' ||
    beatSfx === 'alarm_mayor' ||
    beatSfx === 'siren_full' ||
    beatSfx === 'cuffs';
  const isTwistReveal = beatScene === 'twist' || beatScene === 'climax';
  if (isHeavyImpact || isTwistReveal || safeBeatIdx === 0) {
    cam = applyCameraImpact(cam, localBeatFrame, {
      shakeStrength: isHeavyImpact ? 0.055 : isTwistReveal ? 0.035 : 0.018,
      punchFov: isTwistReveal ? 1.6 : isHeavyImpact ? 1.1 : 0.7,
      decayFrames: isHeavyImpact ? 9 : 10,
      seed: safeBeatIdx * 7 + 1,
    });
  }
  // Pull camera 30% farther back along lookAt -> pos so framing breathes and shows the environment
  {
    const PULLBACK = 1.3;
    const vx = cam.pos[0] - cam.lookAt[0];
    const vy = cam.pos[1] - cam.lookAt[1];
    const vz = cam.pos[2] - cam.lookAt[2];
    cam = {
      ...cam,
      pos: [
        cam.lookAt[0] + vx * PULLBACK,
        cam.lookAt[1] + vy * PULLBACK,
        cam.lookAt[2] + vz * PULLBACK,
      ],
    };
  }
  const variant = SCENE_VARIANTS[beat.location] ?? resolveSceneVariant(beat.location);
  const location: BaseLocationId = variant.baseLocation;
  const boundsKey = INTERIOR_BOUNDS_KEYS[location];
  if (boundsKey) {
    cam = clampCameraShot(cam, {...ROOM_CAMERA_BOUNDS[boundsKey], margin: 0.45});
  }

  const rawBgSlots = BG_SLOTS_BY_LOCATION[location] ?? BG_SLOTS_BY_LOCATION.RobloxTown;
  const bgSlots = IS_FAST_RENDER ? rawBgSlots.slice(0, 2) : rawBgSlots;
  const storyboardTimeOfDay = STORYBOARD?.timeOfDay;
  const mood: string =
    storyboardTimeOfDay && storyboardTimeOfDay !== 'auto'
      ? storyboardTimeOfDay
      : beat.mood ?? variant.mood;
  const skyMode = toSkyMode(mood);
  const isAlert = mood === 'alert' || mood === 'stormy';
  const mergedProps: ModularPropSpec[] = [
    ...variant.defaultProps,
    ...(beat.props ?? beat.sceneProps ?? STORYBOARD?.sceneProps ?? []),
  ];

  const cssGrade =
    mood === 'sunset'
      ? 'contrast(1.12) saturate(1.16) sepia(0.08) brightness(0.91)'
      : mood === 'night' || isAlert
        ? 'contrast(1.14) saturate(1.14) brightness(0.88)'
        : 'contrast(1.12) saturate(1.14) brightness(0.89)';

  const activeTimingSpeaker = (timing as {speaker?: string} | undefined)?.speaker;
  const activeSpeakerId = resolveActiveSpeakerId(
    characters,
    activeTimingSpeaker,
    beat.speaker,
  );
  const timingSpeakerLower = String(activeTimingSpeaker ?? beat.speaker ?? '').toLowerCase();
  const beatText = String((timing as {text?: string} | undefined)?.text ?? beat.text ?? '');
  const isShoutBeat = beatText.includes('!') || /\b[A-Z]{4,}\b/.test(beatText);
  const isSpeakingWindow = frame >= startFrame && frame <= endFrame;
  const speakFadeIn = Math.max(0, Math.min(1, (frame - startFrame + 1) / 4));
  const speakFadeOut = Math.max(0, Math.min(1, (endFrame - frame + 1) / 5));
  const speakFade = Math.min(speakFadeIn, speakFadeOut);
  const speakEnvelope = isSpeakingWindow
    ? speakFade * speakFade * (3 - 2 * speakFade) * (isShoutBeat ? 1.2 : 1.0)
    : 0;

  const isInkImpact =
    (beatScene === 'twist' || beatSfx === 'boom' || beatSfx === 'alarm_mayor') &&
    localBeatFrame < 2;
  const activeFilter = isInkImpact
    ? localBeatFrame === 0
      ? 'grayscale(1) contrast(1.85) brightness(1.06)'
      : 'grayscale(0.6) contrast(1.35) brightness(1.02)'
    : cssGrade;
  const previewGrade =
    typeof process !== 'undefined' && process.env?.REMOTION_PREVIEW_GRADE === '1';
  const showCssVignette = !IS_FAST_RENDER || previewGrade;
  const activeShotType = beat.shotType ?? beat.cameraPreset;

  // Deterministic actor states: real walk interpolation + 4-pass actor/prop collision resolver
  interface SolidObstacle {
    x: number;
    z: number;
    r: number;
  }
  const obstacles: SolidObstacle[] = [];
  for (const p of mergedProps) {
    const pt = String(p?.type ?? '');
    const pos = sanitizeVec3(p?.position, [0, 0, 0]);
    const sc = typeof p?.scale === 'number' && Number.isFinite(p.scale) ? p.scale : 1;
    if (pt.startsWith('crown_case') || pt === 'crown_display_case') {
      obstacles.push({x: pos[0], z: pos[2], r: 1.95 * sc});
    } else if (pt === 'museum_statue') {
      obstacles.push({x: pos[0], z: pos[2], r: 1.2 * sc});
    } else if (pt === 'open_backpack' || pt === 'ink_stained_duffel') {
      obstacles.push({x: pos[0], z: pos[2], r: 0.72 * sc});
    }
  }

  const resolvedActors = characters
    .map((char, charIdx) => {
      if (!char?.id) return null;
      const actor = beat.actors?.[char.id];
      if (!actor) return null;
      const targetPos = sanitizeVec3(actor.pos, [0, 0, 0]);
      const targetRotY =
        typeof actor.rotY === 'number' && Number.isFinite(actor.rotY) ? actor.rotY : 0;

      const prevActor = safeBeatIdx > 0 ? beats[safeBeatIdx - 1]?.actors?.[char.id] : undefined;
      const rawPose = sanitizePose(actor.pose);
      const hasExplicitWalkFrom =
        Array.isArray(actor.walkFrom) && actor.walkFrom.length === 3;
      let walkFromPos: [number, number, number] | null = hasExplicitWalkFrom
        ? sanitizeVec3(actor.walkFrom, targetPos)
        : null;
      if (!walkFromPos && prevActor?.pos) {
        const prevPos = sanitizeVec3(prevActor.pos, targetPos);
        const jumpDist = Math.hypot(targetPos[0] - prevPos[0], targetPos[2] - prevPos[2]);
        if (jumpDist > 0.35 && jumpDist < 12) {
          walkFromPos = prevPos;
        }
      }
      if (!walkFromPos && (rawPose === 'walk' || rawPose === 'run')) {
        const distBack = rawPose === 'run' ? 3.2 : 2.3;
        walkFromPos = [
          targetPos[0] - Math.sin(targetRotY) * distBack,
          targetPos[1],
          targetPos[2] - Math.cos(targetRotY) * distBack,
        ];
      }

      let safePos: [number, number, number] = [...targetPos];
      let safeRotY = targetRotY;
      let activeWalkPose: PoseName | null = null;
      if (walkFromPos) {
        const moveDist = Math.hypot(
          targetPos[0] - walkFromPos[0],
          targetPos[2] - walkFromPos[2],
        );
        if (moveDist > 0.2) {
          const wStart =
            typeof actor.walkStartProgress === 'number'
              ? Math.max(0, Math.min(0.8, actor.walkStartProgress))
              : 0;
          const wEnd =
            typeof actor.walkEndProgress === 'number'
              ? Math.max(wStart + 0.1, Math.min(1, actor.walkEndProgress))
              : rawPose === 'walk' || rawPose === 'run'
                ? 0.96
                : 0.72;
          const walkT = Math.max(
            0,
            Math.min(1, (progress - wStart) / Math.max(0.05, wEnd - wStart)),
          );
          const walkState = evaluateWalkPath(walkFromPos, targetPos, walkT, {
            fromRotY:
              typeof prevActor?.rotY === 'number' && Number.isFinite(prevActor.rotY)
                ? prevActor.rotY
                : undefined,
            endRotY: targetRotY,
            fallbackRotY: targetRotY,
            movePose: rawPose === 'run' ? 'run' : 'walk',
            startPose: rawPose === 'walk' || rawPose === 'run' ? 'idle' : rawPose,
            endPose: rawPose === 'walk' || rawPose === 'run' ? 'idle' : rawPose,
          });
          safePos = [...walkState.position];
          safeRotY = walkState.rotY;
          if (walkState.isMoving) {
            activeWalkPose = walkState.suggestedPose;
          }
        }
      }

      return {char, charIdx, actor, rawPose, activeWalkPose, safePos, safeRotY};
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const ACTOR_MIN_DIST = 2.65;
  const ACTOR_RADIUS = 0.65;
  for (let iter = 0; iter < 4; iter++) {
    for (let i = 0; i < resolvedActors.length; i++) {
      for (let j = i + 1; j < resolvedActors.length; j++) {
        const a = resolvedActors[i];
        const b = resolvedActors[j];
        const dx = b.safePos[0] - a.safePos[0];
        const dz = b.safePos[2] - a.safePos[2];
        const dist = Math.hypot(dx, dz);
        if (dist < ACTOR_MIN_DIST) {
          const nx = dist > 1e-4 ? dx / dist : i % 2 === 0 ? 1 : -1;
          const nz = dist > 1e-4 ? dz / dist : 0.25;
          const push = ACTOR_MIN_DIST - dist;
          const aMoving = a.activeWalkPose !== null;
          const bMoving = b.activeWalkPose !== null;
          const wa = aMoving && !bMoving ? 0.85 : !aMoving && bMoving ? 0.15 : 0.5;
          const wb = 1 - wa;
          a.safePos[0] -= nx * push * wa;
          a.safePos[2] -= nz * push * wa;
          b.safePos[0] += nx * push * wb;
          b.safePos[2] += nz * push * wb;
        }
      }
    }
    for (const item of resolvedActors) {
      for (const ob of obstacles) {
        const minR = ob.r + ACTOR_RADIUS;
        const dx = item.safePos[0] - ob.x;
        const dz = item.safePos[2] - ob.z;
        const dist = Math.hypot(dx, dz);
        if (dist < minR) {
          const nx = dist > 1e-4 ? dx / dist : -1;
          const nz = dist > 1e-4 ? dz / dist : 0.35;
          item.safePos[0] = ob.x + nx * minR;
          item.safePos[2] = ob.z + nz * minR;
        }
      }
    }
  }

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <Audio src={staticFile('audio/dynamic-story.wav')} />

      <div style={{width: '100%', height: '100%', filter: activeFilter}}>
      <ThreeCanvas
        width={width}
        height={height}
        dpr={1}
        shadows={!IS_FAST_RENDER || FAST_CAST_SHADOWS ? 'percentage' : false}
        gl={{antialias: false, powerPreference: 'high-performance'}}
      >
        <CinematicCamera {...cam} />
        <ShadowFrustumController
          lookAt={cam.lookAt}
          camPos={cam.pos}
          shotType={activeShotType}
        />

        {/* === ACTIVE 3D LOCATION === */}
        {location === 'RobloxTown' && <RobloxTown mood={toTownMood(mood)} hideSigns />}
        {location === 'SchoolExterior' && <SchoolExterior mood={skyMode === 'sunset' ? 'sunset' : 'day'} />}
        {location === 'SchoolHallway' && <SchoolHallway tense={isAlert || skyMode === 'night'} />}
        {location === 'SchoolClassroom' && <SchoolClassroom dimmed={skyMode === 'night' || isAlert} />}
        {location === 'DanielBedroom' && <DanielBedroom clockTime="12:04" phoneLit windowTownLightsOn={skyMode !== 'night'} />}
        {location === 'MansionInterior' && <MansionInterior lightsOn={mood !== 'stormy'} showNoteOnTable />}
        {location === 'VIPLounge' && <VIPLounge alertLights={isAlert} />}
        {location === 'MayorsVault' && <MayorsVault alertLights={isAlert} />}
        {location === 'SchoolBasement' && <SchoolBasement uvFloodlights={isAlert} />}
        {location === 'BakeryInterior' && <BakeryInterior />}
        {location === 'MansionNeighborhood' && <MansionNeighborhood gateOpen mansionLightsOn={skyMode !== 'day'} />}
        {location === 'SecretSleepBunker' && <SecretSleepBunker alertLights={isAlert} />}
        {location === 'ShadowForest' && <ShadowForest mood={toSkyMode(mood, 'night')} runeColor={variant.accentColor} />}
        {location === 'IndoorLoungeCorner' && <IndoorLoungeCorner alertLights={isAlert} />}
        {location === 'RooftopSunset' && <RooftopSunset mood={skyMode === 'night' ? 'night' : skyMode === 'day' ? 'day' : 'sunset'} />}
        {location === 'CafeteriaInterior' && <CafeteriaInterior dimmed={skyMode === 'night' || isAlert} />}
        {location === 'SubwayTrainCar' && <SubwayTrainCar alertLights={isAlert} moving={mood !== 'morning'} />}
        {location === 'PrincipalsOffice' && <PrincipalsOffice dimmed={skyMode === 'night' || skyMode === 'sunset' || isAlert} />}
        {location === 'CourtroomInterior' && <CourtroomInterior dramatic={isAlert || skyMode === 'night'} />}
        {location === 'CyberNeonArena' && <CyberNeonArena mood={skyMode === 'sunset' ? 'sunset' : skyMode === 'day' ? 'day' : 'night'} />}
        {location === 'RetroDiner' && <RetroDiner night={skyMode === 'night'} hideDefaultJukebox={true} />}
        {location === 'ArcadeHall' && <ArcadeHall mood={skyMode === 'night' ? 'night' : skyMode === 'sunset' ? 'sunset' : 'day'} />}
        {location === 'GrandMuseumHall' && <GrandMuseumHall mood={toMuseumMood(mood)} />}

        {/* === AI MODULAR SCENE PROPS === */}
        <ModularSceneProps props={mergedProps} currentBeatIndex={safeBeatIdx} />

        {/* === BEAT-LEVEL MONSTERS === */}
        {Array.isArray(beat.monsters) &&
          beat.monsters.map((m, mIdx) => {
            if (!m || !m.type) return null;
            if (m.type === 'cinder_worm') {
              return (
                <CinderWorm
                  key={`monster-${safeBeatIdx}-${mIdx}`}
                  position={sanitizeVec3(m.position, [0, 0, -6])}
                  rotation={sanitizeVec3(m.rotation, [0, 0, 0])}
                  scale={m.scale ?? 1}
                  segments={m.segments ?? 20}
                  speed={m.speed ?? 1}
                  color={m.color ?? '#1c1917'}
                  magmaColor={m.magmaColor ?? '#ff5a1f'}
                />
              );
            }
            if (m.type === 'calamity_titan') {
              return (
                <CalamityTitan
                  key={`monster-${safeBeatIdx}-${mIdx}`}
                  position={sanitizeVec3(m.position, [0, 0, -8])}
                  rotation={sanitizeVec3(m.rotation, [0, 0, 0])}
                  scale={m.scale ?? 1}
                  coreColor={m.coreColor ?? m.color ?? '#38bdf8'}
                  armorColor={m.armorColor ?? '#1e293b'}
                  crown={m.crown ?? true}
                />
              );
            }
            if (m.type === 'shadow_monster') {
              return (
                <ShadowMonster
                  key={`monster-${safeBeatIdx}-${mIdx}`}
                  seed={m.seed ?? 101 + safeBeatIdx * 17 + mIdx * 31}
                  bodyType={m.bodyType}
                  hornStyle={m.hornStyle}
                  paletteId={m.paletteId}
                  rimColor={m.rimColor}
                  eyeColor={m.eyeColor ?? m.color}
                  bodyColor={m.bodyColor}
                  eyeCount={m.eyeCount}
                  revealAnim={m.revealAnim}
                  position={sanitizeVec3(m.position, [0, 0, -4.5])}
                  rotation={sanitizeVec3(m.rotation, [0, 0, 0])}
                  scale={m.scale ?? 0.9}
                  jawOpen={m.jawOpen ?? 0.85}
                  revealStartFrame={startFrame}
                  revealDurationFrames={m.revealDurationFrames ?? 22}
                />
              );
            }
            return null;
          })}

        {/* === BEAT-LEVEL VFX === */}
        {Array.isArray(beat.vfx) &&
          beat.vfx.map((v, vIdx) => {
            if (!v || !v.type) return null;
            const key = `vfx-${safeBeatIdx}-${vIdx}`;
            switch (v.type) {
              case 'fireball':
                return (
                  <FireballVFX
                    key={key}
                    position={sanitizeVec3(v.position ?? v.center, [0, 3, -3])}
                    scale={v.scale ?? 1}
                    color={v.color ?? '#ff6a00'}
                    coreColor={v.coreColor ?? '#fef08a'}
                    intensity={v.intensity ?? 1}
                  />
                );
              case 'lightning':
                return (
                  <LightningBoltVFX
                    key={key}
                    start={sanitizeVec3(v.start, [0, 18, -4])}
                    end={sanitizeVec3(v.end ?? v.position, [0, 0, -4])}
                    color={v.color ?? '#e0f2fe'}
                    glowColor={v.glowColor ?? '#38bdf8'}
                    active={v.active ?? true}
                  />
                );
              case 'rain':
                return (
                  <RainStreaksVFX
                    key={key}
                    center={sanitizeVec3(v.center ?? v.position, [0, 6, 0])}
                    width={v.width ?? 18}
                    height={v.height ?? 14}
                    depth={v.depth ?? 12}
                    count={v.count ?? 140}
                    opacity={v.opacity ?? 0.45}
                  />
                );
              case 'aura_ribbon':
                return (
                  <AuraRibbonVFX
                    key={key}
                    position={sanitizeVec3(v.position ?? v.center, [0, 1.5, 0])}
                    radius={v.radius ?? 1.6}
                    color={v.color ?? '#a855f7'}
                    strands={v.strands ?? 3}
                    height={v.height ?? 3.2}
                  />
                );
              case 'magic_sigil':
                return (
                  <MagicSigilVFX
                    key={key}
                    position={sanitizeVec3(v.position ?? v.center, [0, 0.08, 0])}
                    radius={v.radius ?? 3.2}
                    color={v.color ?? '#facc15'}
                    verticalBeam={v.verticalBeam ?? true}
                  />
                );
              case 'floating_embers':
                return (
                  <FloatingEmbersVFX
                    key={key}
                    center={sanitizeVec3(v.center ?? v.position, [0, 2, 0])}
                    spread={sanitizeVec3(v.spread, [18, 12, 18])}
                    count={v.count ?? 90}
                    color={v.color ?? '#ff7a18'}
                  />
                );
              default:
                return null;
            }
          })}

        {/* === SEEDED BACKGROUND CHARACTERS (3-5 per scene) === */}
        {bgSlots.map((slot, idx) => {
          const peer = BG_PEERS[idx % BG_PEERS.length];
          const bgHeight = 0.94 + ((idx * 3) % 5) * 0.025;
          return (
            <RobloxSeedCharacter
              key={`bg-${location}-${idx}`}
              {...peer}
              heightScale={bgHeight}
              poses={[{atFrame: 0, pose: slot.pose, blendFrames: 0}]}
              face={slot.face}
              phaseOffset={idx * 1.37}
              position={slot.pos}
              rotation={[0, slot.rotY, 0]}
              bevelSegments={IS_FAST_RENDER ? 2 : 5}
              rimLight={false}
            />
          );
        })}

        {/* === MAIN CAST === */}
        {resolvedActors.map(({char, charIdx, actor, rawPose, activeWalkPose, safePos, safeRotY}) => {
          const preset = char.presetId
            ? (CHARACTER_PRESETS[char.presetId] ?? getCharacterPreset(char.presetId))
            : undefined;
          const resolvedOutfit = char.outfit
            ? sanitizeOutfit(char.outfit)
            : preset
              ? preset.outfit
              : 'Street_Hoodie_Green';
          const resolvedHair =
            char.hair !== undefined
              ? char.hair === null
                ? null
                : sanitizeHair(char.hair)
              : (preset?.hair ?? 'Bacon_Brown');
          const resolvedHat =
            char.hatPath !== undefined ? char.hatPath : (preset?.hatPath ?? null);
          const resolvedSkin = char.skinColor ?? preset?.skinColor ?? '#F5DEC9';
          const resolvedFace = sanitizeFace(actor.face ?? preset?.face);
          const resolvedExpressions =
            Array.isArray(actor.expressions) && actor.expressions.length > 0
              ? actor.expressions
                  .filter(
                    (kf) =>
                      kf &&
                      typeof kf.atFrame === 'number' &&
                      Number.isFinite(kf.atFrame),
                  )
                  .map((kf) => ({
                    atFrame: kf.atFrame,
                    face: sanitizeFace(kf.face),
                  }))
              : undefined;
          const charHeightMult = char.heightScale ?? 1.0;
          const isSpeaking = activeSpeakerId === char.id && isSpeakingWindow;
          const isHeroChar =
            Boolean(char.presetId?.startsWith('Hero_')) ||
            char.role?.toLowerCase() === 'mc' ||
            char.id?.toLowerCase() === 'mc' ||
            charIdx === 0;
          const isIntenseContext =
            resolvedFace === 'angry' ||
            (isSpeaking &&
              (isShoutBeat ||
                timingSpeakerLower === 'rival' ||
                timingSpeakerLower === 'bully' ||
                timingSpeakerLower === 'guard' ||
                beatScene === 'twist'));
          const faceStyle: 'hero' | 'standard' | 'intense' = isIntenseContext
            ? isHeroChar && resolvedFace !== 'angry' && !isShoutBeat
              ? 'hero'
              : 'intense'
            : isHeroChar
              ? 'hero'
              : 'standard';
          const resolvedFaceMode: 'procedural' | 'png' =
            (char.archetype ?? 'human') === 'human' ? 'procedural' : 'png';
          return (
            <React.Fragment key={char.id}>
              <RobloxSeedCharacter
                outfit={resolvedOutfit}
                hair={resolvedHair}
                hatPath={resolvedHat}
                skinColor={resolvedSkin}
                archetype={char.archetype ?? 'human'}
                customAnatomy={char.customAnatomy}
                heightScale={charHeightMult}
                emissiveEyes={char.emissiveEyes}
                wearingShades={char.wearingShades ?? false}
                outfitTrim={char.outfitTrim !== undefined ? char.outfitTrim : preset?.outfitTrim}
                details={char.details !== undefined ? char.details : preset?.details}
                accentColor={char.accentColor ?? preset?.accentColor}
                bevelStyle={char.bevelStyle ?? preset?.bevelStyle}
                heroUniform={char.heroUniform ?? preset?.heroUniform}
                eyeColorPower={char.eyeColorPower ?? preset?.eyeColorPower}
                heroAccessory={char.heroAccessory ?? preset?.heroAccessory}
                gloveColor={actor.gloveColor}
                pose={activeWalkPose ?? rawPose}
                poses={activeWalkPose ? undefined : poseTimelines[char.id]}
                face={resolvedFace}
                expressions={resolvedExpressions}
                faceMode={resolvedFaceMode}
                faceStyle={faceStyle}
                isSpeaking={isSpeaking}
                speakIntensity={isSpeaking ? speakEnvelope : 0}
                phaseOffset={charIdx * 1.73}
                position={safePos}
                rotation={[0, safeRotY, 0]}
                bevelSegments={IS_FAST_RENDER ? 5 : 6}
                curlyHair={char.curlyHair ?? false}
                curlyHairColor={char.curlyHairColor}
                armCounter={actor.armCounter}
                rimLight={false}
              />
            </React.Fragment>
          );
        })}

        {/* === CINEMATIC POST-PROCESSING (SSAO + Bloom + Bokeh DoF + Vignette) === */}
        <CinematicPostProcessing
          focusTarget={cam.lookAt}
          enabled={!IS_FAST_RENDER}
          bloomStrength={0.14}
          bloomThreshold={0.98}
          bloomRadius={0.28}
        />
      </ThreeCanvas>
      </div>

      {/* Subtle 2-frame B&W ink impact pop overlay (toned down so it's crisp, not blinding) */}
      {isInkImpact && localBeatFrame === 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            backgroundColor: '#ffffff',
            opacity: 0.08,
          }}
        />
      )}

      {/* Radial vignette (skipped in IS_FAST_RENDER unless REMOTION_PREVIEW_GRADE=1 because FFmpeg pFin applies final vignette) */}
      {showCssVignette && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: IS_FAST_RENDER
              ? 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.42) 100%)'
              : 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.28) 100%)',
          }}
        />
      )}

      <ShortsHUD captions={CAPTIONS} captionStyle={captionStyle} />
    </AbsoluteFill>
  );
};
