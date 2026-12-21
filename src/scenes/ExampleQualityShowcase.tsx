import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {RobloxSkybox} from '../components/RobloxSkybox';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {CinematicPostProcessing} from '../components/CinematicPostProcessing';
import {CinderWorm, CalamityTitan} from '../components/CalamityMonsters';
import {
  AuraRibbonVFX,
  FireballVFX,
  FloatingEmbersVFX,
  LightningBoltVFX,
  MagicSigilVFX,
  RainStreaksVFX,
} from '../components/StoryVFX';
import {
  GiantSpoon,
  HeroHaystack,
  LavaCrackGround,
  LoreChalkboard,
  ShopStall,
} from '../components/HeroStoryObjects';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {CHARACTER_PRESETS} from '../assets/catalog';
import {
  CinematicCamera,
  interpolateShot,
  type CameraShot,
} from '../camera/shotSystem';
import {IS_FAST_RENDER} from '../config/renderMode';

export const EXAMPLE_QUALITY_SHOWCASE_DURATION = 120;

const BEAT_CAMERA_SHOTS: Array<{start: CameraShot; end: CameraShot}> = [
  // Beat 0 (0-29): Eye Color = Power Hero MC Showcase
  {
    start: {pos: [0.25, 2.75, 15.6], lookAt: [0, 2.7, -1.6], fov: 52},
    end: {pos: [-0.2, 2.6, 14.8], lookAt: [0, 2.65, -1.4], fov: 50},
  },
  // Beat 1 (30-59): Haystack Mountain Hero Object Showcase
  {
    start: {pos: [0.25, 3.6, 22.0], lookAt: [0, 3.1, -3.4], fov: 56},
    end: {pos: [-0.25, 3.3, 20.6], lookAt: [0, 3.0, -3.2], fov: 54},
  },
  // Beat 2 (60-89): Cinder Worm Calamity Showcase
  {
    start: {pos: [4.8, 3.8, 15.8], lookAt: [0, 3.5, -4.6], fov: 53},
    end: {pos: [3.2, 3.2, 14.2], lookAt: [0, 3.2, -4.4], fov: 51},
  },
  // Beat 3 (90-119): Calamity Titan + Magic VFX Showcase
  {
    start: {pos: [1.5, 2.6, 15.2], lookAt: [0, 4.6, -5.0], fov: 53},
    end: {pos: [0.6, 2.25, 13.8], lookAt: [0, 4.4, -4.8], fov: 51},
  },
];

export const ExampleQualityShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const beatIdx = Math.max(0, Math.min(3, Math.floor(frame / 30)));
  const beatStart = beatIdx * 30;
  const progress = Math.max(0, Math.min(1, (frame - beatStart) / 29));
  const shotPair = BEAT_CAMERA_SHOTS[beatIdx];
  const cam = interpolateShot(shotPair.start, shotPair.end, progress, {
    easing: 'smootherstep',
  });

  const mcBlindfold = CHARACTER_PRESETS.Hero_Blindfold_Academy;
  const mcBlue = CHARACTER_PRESETS.Hero_BlueEye_Academy;
  const mcGold = CHARACTER_PRESETS.Hero_GoldEye_Prodigy;
  const allyGreen = CHARACTER_PRESETS.Hero_GreenEye_Ally;
  const rivalCrimson = CHARACTER_PRESETS.Hero_Crimson_Rival;

  return (
    <AbsoluteFill style={{backgroundColor: '#05070d'}}>
      <ThreeCanvas
        width={width}
        height={height}
        dpr={1}
        shadows={false}
        gl={{antialias: true, powerPreference: 'high-performance'}}
      >
        <CinematicCamera {...cam} />

        {/* === BEAT 0 (0-29): EYE COLOR = POWER HERO MC SHOWCASE === */}
        {beatIdx === 0 && (
          <group>
            <RobloxSkybox mode="alert" />
            {/* Warm/cool key & rim contrast tailored to make crisp navy blazer + blindfold + glowing iris halos pop */}
            <ambientLight intensity={0.48} color="#93c5fd" />
            <directionalLight position={[6, 10, 8]} intensity={1.6} color="#fff1d6" />
            <directionalLight position={[-7, 6, -4]} intensity={1.0} color="#38bdf8" />
            <pointLight position={[0, 4.2, 2.8]} intensity={1.1} distance={14} color="#fde68a" />

            {/* Grounded wet courtyard floor */}
            <mesh position={[0, -0.05, 0]} receiveShadow>
              <boxGeometry args={[36, 0.1, 36]} />
              <NoiseMaterial kind="concrete" color="#334155" roughness={0.62} metalness={0.08} />
            </mesh>
            <mesh position={[0, 0.01, -4.8]}>
              <boxGeometry args={[28, 0.08, 2.6]} />
              <NoiseMaterial kind="concrete" color="#1e293b" roughness={0.55} metalness={0.1} />
            </mesh>

            {/* Lore Chalkboard raised cleanly above the hero trio so no text is occluded */}
            <LoreChalkboard
              position={[0, 4.9, -4.2]}
              rotation={[0, 0, 0]}
              title="EYE POWERS"
              lines={['GOLD: COMMAND', 'GREEN: SIGHT', 'RED: FLAME']}
              accentColor="#4ade80"
              width={6.6}
              height={3.4}
            />

            {/* Crisp micro-bevel navy academy blazer MC with white blindfold (open pose shows tie & emblem) */}
            <RobloxSeedCharacter
              {...mcBlindfold}
              position={[0, 0, 0.25]}
              rotation={[0, 0.04, 0]}
              poses={[{atFrame: 0, pose: 'handsOnHips', blendFrames: 0}]}
              face="smug"
              bevelStyle="crisp"
              rimLight={false}
            />

            {/* Glowing green-eyed ally */}
            <RobloxSeedCharacter
              {...allyGreen}
              position={[-2.6, 0, -0.35]}
              rotation={[0, 0.22, 0]}
              poses={[{atFrame: 0, pose: 'idle', blendFrames: 0}]}
              face="calmSmile"
              bevelStyle="crisp"
              rimLight={false}
            />

            {/* Glowing red-eyed rival */}
            <RobloxSeedCharacter
              {...rivalCrimson}
              position={[2.6, 0, -0.35]}
              rotation={[0, -0.22, 0]}
              poses={[{atFrame: 0, pose: 'point', blendFrames: 0}]}
              face="angry"
              bevelStyle="crisp"
              rimLight={false}
            />

            <RainStreaksVFX
              center={[0, 6.2, 0]}
              width={16}
              height={14}
              depth={12}
              count={140}
              opacity={0.42}
            />
          </group>
        )}

        {/* === BEAT 1 (30-59): HAYSTACK MOUNTAIN HERO OBJECT SHOWCASE === */}
        {beatIdx === 1 && (
          <group>
            <RobloxSkybox mode="day" />
            <ambientLight intensity={0.62} color="#e0f2fe" />
            <directionalLight position={[10, 14, 10]} intensity={1.7} color="#fff7e0" />
            <directionalLight position={[-8, 6, -5]} intensity={0.65} color="#bae6fd" />

            {/* Sunny meadow ground */}
            <mesh position={[0, -0.05, 0]} receiveShadow>
              <boxGeometry args={[64, 0.1, 64]} />
              <NoiseMaterial kind="grass" color="#4d9a3e" roughness={0.9} metalness={0.0} />
            </mesh>
            {/* Dirt farm path */}
            <mesh position={[0, 0.01, 2.2]}>
              <boxGeometry args={[6.5, 0.04, 16]} />
              <NoiseMaterial kind="concrete" color="#b08968" roughness={0.92} metalness={0.0} />
            </mesh>

            {/* Towering golden HeroHaystack with glowing needle */}
            <HeroHaystack
              position={[0, 0, -6.8]}
              scale={1.12}
              strawCount={950}
              showNeedle={true}
            />

            {/* Hay Shop Stall nudged cleanly inside left margin */}
            <ShopStall
              position={[-3.75, 0, -2.1]}
              rotation={[0, 0.3, 0]}
              scale={0.85}
              title="HAY SHOP"
              accentColor="#f59e0b"
            />

            {/* Literal oversized GiantSpoon nudged cleanly inside right margin */}
            <GiantSpoon
              position={[3.2, 0, -1.3]}
              rotation={[0.08, -0.32, -0.18]}
              scale={0.95}
            />

            {/* Expressive foreground characters */}
            <RobloxSeedCharacter
              {...mcBlue}
              position={[-0.35, 0, 1.8]}
              rotation={[0, 0.1, 0]}
              poses={[{atFrame: 0, pose: 'handsOnHips', blendFrames: 0}]}
              face="bigSmile"
              bevelStyle="crisp"
              rimLight={false}
            />
            <RobloxSeedCharacter
              {...allyGreen}
              position={[2.55, 0, 1.1]}
              rotation={[0, -0.32, 0]}
              poses={[{atFrame: 0, pose: 'shocked', blendFrames: 0}]}
              face="woah"
              rimLight={false}
            />
          </group>
        )}

        {/* === BEAT 2 (60-89): CINDER WORM CALAMITY SHOWCASE === */}
        {beatIdx === 2 && (
          <group>
            <RobloxSkybox mode="night" />
            <ambientLight intensity={0.34} color="#7c2d12" />
            <directionalLight position={[8, 12, 8]} intensity={1.15} color="#fed7aa" />
            <directionalLight position={[-8, 6, -6]} intensity={0.9} color="#fb923c" />

            {/* Dark volcanic plain surrounding lava crack disc */}
            <mesh position={[0, -0.08, -2]} receiveShadow>
              <boxGeometry args={[80, 0.1, 80]} />
              <NoiseMaterial kind="concrete" color="#181214" roughness={0.92} metalness={0.08} />
            </mesh>

            <LavaCrackGround
              position={[0, 0.03, -2]}
              radius={20}
              crackCount={16}
              lavaColor="#ff5500"
            />

            <CinderWorm
              position={[0, 0.35, -6.5]}
              rotation={[0, 0.18, 0]}
              scale={1.15}
              segments={20}
              speed={1}
              color="#1c1917"
              magmaColor="#ff5a1f"
            />

            <FireballVFX
              position={[-3.6, 4.8, -2.2]}
              scale={1.2}
              color="#ff6a00"
              coreColor="#fef08a"
              intensity={1.15}
            />

            <FloatingEmbersVFX
              center={[0, 3.0, -3.0]}
              spread={[20, 14, 18]}
              count={110}
              color="#ff7a18"
            />

            {/* Hero MC facing the calamity worm */}
            <RobloxSeedCharacter
              {...mcGold}
              position={[2.4, 0, 4.6]}
              rotation={[0, Math.PI - 0.3, 0]}
              poses={[{atFrame: 0, pose: 'crossedArms', blendFrames: 0}]}
              face="smug"
              bevelStyle="crisp"
              rimLight={false}
            />
          </group>
        )}

        {/* === BEAT 3 (90-119): CALAMITY TITAN + MAGIC VFX SHOWCASE === */}
        {beatIdx === 3 && (
          <group>
            <RobloxSkybox mode="night" />
            <ambientLight intensity={0.36} color="#1e3a8a" />
            <directionalLight position={[6, 12, 10]} intensity={1.2} color="#dbeafe" />
            <directionalLight position={[-6, 8, -8]} intensity={1.1} color="#a855f7" />

            {/* Obsidian arena floor */}
            <mesh position={[0, -0.05, -2]} receiveShadow>
              <boxGeometry args={[80, 0.1, 80]} />
              <NoiseMaterial kind="concrete" color="#111827" roughness={0.7} metalness={0.22} />
            </mesh>

            {/* Sacred sigil circle + vertical golden beam */}
            <MagicSigilVFX
              position={[0, 0.08, -6.4]}
              radius={5.2}
              color="#facc15"
              verticalBeam={true}
            />

            {/* Towering Calamity Titan */}
            <CalamityTitan
              position={[0, 0, -6.8]}
              rotation={[0, 0.08, 0]}
              scale={1.08}
              coreColor="#38bdf8"
              armorColor="#1e293b"
              crown={true}
            />

            {/* Twin lightning bolts flanking the titan */}
            <LightningBoltVFX
              start={[-4.5, 18, -5.2]}
              end={[-3.4, 0.1, -4.4]}
              color="#e0f2fe"
              glowColor="#38bdf8"
              active={true}
            />
            <LightningBoltVFX
              start={[4.6, 18, -5.8]}
              end={[3.8, 0.1, -4.8]}
              color="#f3e8ff"
              glowColor="#a855f7"
              active={true}
            />

            {/* Glowing-eye Hero MC with orbiting AuraRibbonVFX (open pose shows tie & emblem) */}
            <RobloxSeedCharacter
              {...mcGold}
              position={[0, 0, 2.8]}
              rotation={[0, 0.12, 0]}
              poses={[{atFrame: 0, pose: 'handsOnHips', blendFrames: 0}]}
              face="smug"
              bevelStyle="crisp"
              rimLight={false}
            />
            <AuraRibbonVFX
              position={[0, 1.5, 2.8]}
              radius={1.45}
              color="#facc15"
              strands={3}
              height={3.1}
            />
          </group>
        )}

        <CinematicPostProcessing focusTarget={cam.lookAt} enabled={!IS_FAST_RENDER} />
      </ThreeCanvas>

      {/* Soft edge vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: IS_FAST_RENDER
            ? 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 46%, rgba(0,0,0,0.58) 100%)'
            : 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.24) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
