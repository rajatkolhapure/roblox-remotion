import React, {useMemo} from 'react';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {
  STORY_PROP_REGISTRY,
  STORY_PROP_TYPES,
  StoryProp,
  type StoryPropType,
} from './StoryProps';
import {
  HeroHaystack,
  LavaCrackGround,
  LoreChalkboard,
  GiantSpoon,
  GlowingNeedle,
  PitchforkProp,
  SimplePiano,
  ShopStall,
  GrandVaultOven,
} from './HeroStoryObjects';
import {MoltenAnvilCore} from './MoltenAnvilCore';
import {PrismaticSingularityCore} from './PrismaticSingularityCore';
import {PlasmaBreakerCore} from './PlasmaBreakerCore';
import {ChronoVerdictRelic} from './ChronoVerdictRelic';
import {TitanVaultSafe} from './TitanVaultSafe';
import {GrandJukeboxVault} from './GrandJukeboxVault';
import {TitanPantryVault} from './TitanPantryVault';
import {TitaniumLaserCage} from './TitaniumLaserCage';
import {SkylineBeaconTower} from './SkylineBeaconTower';
import {TrailCampfire, IronTrailSafe, PrankSpeakerRig} from './ForestCampProps';
import {
  GoldSportsCar,
  GateCameraPole,
  ReplayScreenBoard,
} from './SportsCarEvidenceSetpieces';
import {
  GiantClawMachine,
  CheatButtonDesk,
  RedCheatWire,
  PrizeTicketPile,
  PrizeBikeStand,
} from './ArcadeClawSetpieces';
import {
  MuseumCrownCase,
  FakePlasticCrown,
  RealGoldCrown,
  InkStainedDuffel,
  BlueInkSplash,
  MuseumStatue,
  VelvetRopeBarrier,
  BrassMuseumKey,
  OpenBackpack,
  EvidenceReceipt,
} from './MuseumCrownSetpieces';
import {
  ProceduralStoryProp,
  type ProceduralPropPart,
} from './ProceduralStoryProp';

export type HeroModularPropType =
  | 'haystack_mountain'
  | 'lava_cracks'
  | 'lore_chalkboard'
  | 'giant_spoon'
  | 'glowing_needle'
  | 'pitchfork'
  | 'simple_piano'
  | 'shop_stall'
  | 'molten_anvil_core'
  | 'prismatic_singularity_core'
  | 'plasma_breaker_core'
  | 'chrono_verdict_core'
  | 'titan_vault_safe'
  | 'grand_jukebox_vault'
  | 'titan_pantry_vault'
  | 'titanium_laser_cage'
  | 'skyline_beacon_tower'
  | 'grand_vault_oven'
  | 'trail_campfire'
  | 'iron_trail_safe'
  | 'prank_speaker_rig'
  | 'gold_sports_car'
  | 'gate_camera_pole'
  | 'replay_screen_board'
  | 'giant_claw_machine'
  | 'cheat_button_desk'
  | 'red_cheat_wire'
  | 'prize_ticket_pile'
  | 'prize_bike_stand'
  | 'crown_display_case'
  | 'crown_case_empty'
  | 'crown_case_restored'
  | 'fake_plastic_crown'
  | 'real_gold_crown'
  | 'ink_stained_duffel'
  | 'blue_ink_splash'
  | 'museum_statue'
  | 'velvet_rope_barrier'
  | 'brass_museum_key'
  | 'open_backpack'
  | 'evidence_receipt';

export type ModularPropType =
  | StoryPropType
  | HeroModularPropType
  | 'containment_pod'
  | 'glowing_portal'
  | 'floating_monolith'
  | 'laser_grid'
  | 'golden_altar'
  | 'holo_terminal'
  | 'ritual_circle'
  | 'crystal_cluster'
  | 'street_lamp'
  | 'neon_sign'
  | 'trophy_pedestal'
  | 'vending_machine'
  | 'security_desk'
  | 'party_arch'
  | 'park_bench'
  | 'potted_plant'
  | 'cafe_table'
  | 'bulletin_board'
  | 'locker_bank'
  | 'trash_bin'
  | 'procedural_prop';

export interface ModularPropSpec {
  type: ModularPropType;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  size?: string;
  color?: string;
  activeBeats?: number[];
  label?: string;
  lines?: string[];
  showNeedle?: boolean;
  strawCount?: number;
  idleAnim?: 'none' | 'spin' | 'bob' | 'pulse';
  parts?: ProceduralPropPart[];
}

export const HERO_MODULAR_PROPS: HeroModularPropType[] = [
  'haystack_mountain',
  'lava_cracks',
  'lore_chalkboard',
  'giant_spoon',
  'glowing_needle',
  'pitchfork',
  'simple_piano',
  'shop_stall',
  'molten_anvil_core',
  'prismatic_singularity_core',
  'plasma_breaker_core',
  'chrono_verdict_core',
  'titan_vault_safe',
  'grand_jukebox_vault',
  'titan_pantry_vault',
  'titanium_laser_cage',
  'skyline_beacon_tower',
  'grand_vault_oven',
  'trail_campfire',
  'iron_trail_safe',
  'prank_speaker_rig',
  'gold_sports_car',
  'gate_camera_pole',
  'replay_screen_board',
  'giant_claw_machine',
  'cheat_button_desk',
  'red_cheat_wire',
  'prize_ticket_pile',
  'prize_bike_stand',
  'crown_display_case',
  'crown_case_empty',
  'crown_case_restored',
  'fake_plastic_crown',
  'real_gold_crown',
  'ink_stained_duffel',
  'blue_ink_splash',
  'museum_statue',
  'velvet_rope_barrier',
  'brass_museum_key',
  'open_backpack',
  'evidence_receipt',
];

export const VALID_MODULAR_PROPS: ModularPropType[] = [
  ...STORY_PROP_TYPES,
  ...HERO_MODULAR_PROPS,
  'containment_pod',
  'glowing_portal',
  'floating_monolith',
  'laser_grid',
  'golden_altar',
  'holo_terminal',
  'ritual_circle',
  'crystal_cluster',
  'street_lamp',
  'neon_sign',
  'trophy_pedestal',
  'vending_machine',
  'security_desk',
  'party_arch',
  'park_bench',
  'potted_plant',
  'cafe_table',
  'bulletin_board',
  'locker_bank',
  'trash_bin',
  'procedural_prop',
];

const SingleModularProp: React.FC<{spec: ModularPropSpec; idx: number}> = ({spec, idx}) => {
  const frame = useCurrentFrame();
  const hover = Math.sin(frame * 0.06 + idx) * 0.22;
  const spin = frame * 0.025 + idx;
  const col = spec.color || '#38bdf8';
  const sc = typeof spec.scale === 'number' && Number.isFinite(spec.scale) ? spec.scale : 1;

  const monolithGeo = useMemo(() => new RoundedBoxGeometry(1.1, 3.2, 0.7, 4, 0.12), []);
  const altarGeo = useMemo(() => new RoundedBoxGeometry(1.8, 1.1, 1.4, 4, 0.1), []);
  const terminalGeo = useMemo(() => new RoundedBoxGeometry(1.4, 1.2, 0.8, 4, 0.08), []);

  // Shared rounded geometries for architectural & street/interior props
  const lampBaseGeo = useMemo(() => new RoundedBoxGeometry(0.65, 0.35, 0.65, 4, 0.07), []);
  const lampArmGeo = useMemo(() => new RoundedBoxGeometry(0.85, 0.14, 0.16, 4, 0.04), []);
  const lampHeadGeo = useMemo(() => new RoundedBoxGeometry(0.55, 0.24, 0.42, 4, 0.06), []);

  const signBackGeo = useMemo(() => new RoundedBoxGeometry(2.6, 1.15, 0.18, 4, 0.06), []);
  const signBarHGeo = useMemo(() => new RoundedBoxGeometry(2.35, 0.1, 0.12, 3, 0.03), []);
  const signBarVGeo = useMemo(() => new RoundedBoxGeometry(0.1, 0.9, 0.12, 3, 0.03), []);

  const pedBaseGeo = useMemo(() => new RoundedBoxGeometry(1.5, 0.35, 1.5, 4, 0.08), []);
  const pedColGeo = useMemo(() => new RoundedBoxGeometry(1.0, 1.1, 1.0, 4, 0.08), []);
  const pedTrimGeo = useMemo(() => new RoundedBoxGeometry(1.15, 0.14, 1.15, 4, 0.04), []);

  const vendBodyGeo = useMemo(() => new RoundedBoxGeometry(1.55, 2.7, 1.05, 4, 0.1), []);
  const vendGlassGeo = useMemo(() => new RoundedBoxGeometry(1.15, 1.35, 0.12, 4, 0.04), []);
  const vendChuteGeo = useMemo(() => new RoundedBoxGeometry(0.95, 0.38, 0.14, 3, 0.04), []);

  const deskMainGeo = useMemo(() => new RoundedBoxGeometry(2.9, 1.1, 1.05, 4, 0.08), []);
  const deskTopGeo = useMemo(() => new RoundedBoxGeometry(3.05, 0.12, 1.18, 4, 0.04), []);
  const deskMonitorGeo = useMemo(() => new RoundedBoxGeometry(0.75, 0.5, 0.08, 3, 0.02), []);

  const archBaseGeo = useMemo(() => new RoundedBoxGeometry(0.65, 0.45, 0.65, 4, 0.08), []);

  // Realistic everyday props
  const benchSeatGeo = useMemo(() => new RoundedBoxGeometry(2.2, 0.14, 0.65, 4, 0.04), []);
  const benchBackGeo = useMemo(() => new RoundedBoxGeometry(2.2, 0.52, 0.12, 4, 0.04), []);
  const benchLegGeo = useMemo(() => new RoundedBoxGeometry(0.14, 0.55, 0.58, 3, 0.03), []);
  const plantPotGeo = useMemo(() => new RoundedBoxGeometry(0.75, 0.68, 0.75, 4, 0.08), []);
  const tableTopGeo = useMemo(() => new RoundedBoxGeometry(1.35, 0.1, 1.35, 4, 0.04), []);
  const boardFrameGeo = useMemo(() => new RoundedBoxGeometry(2.3, 1.45, 0.16, 4, 0.05), []);
  const lockerBodyGeo = useMemo(() => new RoundedBoxGeometry(1.85, 2.75, 0.75, 4, 0.06), []);
  const trashBodyGeo = useMemo(() => new RoundedBoxGeometry(0.78, 1.15, 0.78, 4, 0.08), []);

  return (
    <group position={spec.position} rotation={spec.rotation ?? [0, 0, 0]} scale={sc}>
      {spec.type === 'containment_pod' && (
        <group>
          <mesh position={[0, 0.3, 0]} castShadow>
            <cylinderGeometry args={[0.9, 1.0, 0.6, 16]} />
            <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.75} />
          </mesh>
          <mesh position={[0, 2.2, 0]}>
            <cylinderGeometry args={[0.78, 0.78, 3.2, 16]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={0.85}
              transparent
              opacity={0.45}
            />
          </mesh>
          <mesh position={[0, 3.9, 0]} castShadow>
            <cylinderGeometry args={[0.95, 0.9, 0.4, 16]} />
            <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.75} />
          </mesh>
        </group>
      )}

      {spec.type === 'glowing_portal' && (
        <group position={[0, 2.4, 0]}>
          <mesh>
            <torusGeometry args={[1.9, 0.18, 12, 32]} />
            <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.7} />
          </mesh>
          <mesh rotation={[0, 0, spin]}>
            <torusGeometry args={[1.55, 0.08, 10, 28]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={2.5}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}

      {spec.type === 'floating_monolith' && (
        <group position={[0, 2.3 + hover, 0]} rotation={[0, spin * 0.4, 0]}>
          <mesh geometry={monolithGeo} castShadow>
            <meshStandardMaterial color="#1e1b4b" roughness={0.35} metalness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.37]}>
            <octahedronGeometry args={[0.3, 0]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={2.4}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}

      {spec.type === 'laser_grid' && (
        <group>
          {[-1.5, 1.5].map((x) => (
            <mesh key={x} position={[x, 1.6, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.12, 3.2, 10]} />
              <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.8} />
            </mesh>
          ))}
          {[0.8, 1.6, 2.4].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[0, 0, Math.PI * 0.5]}>
              <cylinderGeometry args={[0.035, 0.035, 3.0, 8]} />
              <meshStandardMaterial
                color={col}
                emissive={col}
                emissiveIntensity={2.8}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
      )}

      {spec.type === 'golden_altar' && (
        <group>
          <mesh geometry={altarGeo} position={[0, 0.55, 0]} castShadow>
            <meshStandardMaterial color="#eab308" roughness={0.28} metalness={0.78} />
          </mesh>
          <mesh position={[0, 1.55 + hover * 0.5, 0]} rotation={[0, spin, 0]}>
            <octahedronGeometry args={[0.35, 0]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={2.3}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}

      {spec.type === 'holo_terminal' && (
        <group>
          <mesh geometry={terminalGeo} position={[0, 0.6, 0]} castShadow>
            <meshStandardMaterial color="#1e293b" roughness={0.42} metalness={0.68} />
          </mesh>
          <mesh position={[0, 1.6, 0]} rotation={[-0.25, 0, 0]}>
            <planeGeometry args={[1.3, 0.8]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={1.9}
              transparent
              opacity={0.75}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}

      {spec.type === 'ritual_circle' && (
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI * 0.5, 0, spin * 0.3]}>
          <ringGeometry args={[1.6, 1.85, 32]} />
          <meshStandardMaterial
            color={col}
            emissive={col}
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>
      )}

      {spec.type === 'crystal_cluster' && (
        <group>
          <mesh position={[0, 1.1, 0]} castShadow>
            <coneGeometry args={[0.42, 2.2, 6]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.6} roughness={0.18} />
          </mesh>
          <mesh position={[-0.45, 0.75, 0.2]} rotation={[0.2, 0, 0.35]} castShadow>
            <coneGeometry args={[0.28, 1.5, 6]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.4} roughness={0.18} />
          </mesh>
        </group>
      )}

      {spec.type === 'street_lamp' && (
        <group>
          <mesh geometry={lampBaseGeo} position={[0, 0.175, 0]} castShadow receiveShadow>
            <NoiseMaterial kind="concrete" color="#334155" roughness={0.75} metalness={0.25} />
          </mesh>
          <mesh position={[0, 2.1, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.13, 3.6, 12]} />
            <NoiseMaterial kind="metal" color="#1e293b" roughness={0.42} metalness={0.72} />
          </mesh>
          <mesh geometry={lampArmGeo} position={[0.36, 3.85, 0]} castShadow>
            <NoiseMaterial kind="metal" color="#1e293b" roughness={0.42} metalness={0.72} />
          </mesh>
          <mesh geometry={lampHeadGeo} position={[0.72, 3.74, 0]} castShadow>
            <NoiseMaterial kind="metal" color="#0f172a" roughness={0.38} metalness={0.78} />
          </mesh>
          <mesh position={[0.72, 3.58, 0]}>
            <sphereGeometry args={[0.18, 12, 12]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={2.6}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}

      {spec.type === 'neon_sign' && (
        <group position={[0, 2.3, 0]}>
          <mesh geometry={signBackGeo} castShadow receiveShadow>
            <NoiseMaterial kind="metal" color="#0f172a" roughness={0.45} metalness={0.65} />
          </mesh>
          <mesh geometry={signBarHGeo} position={[0, 0.46, 0.08]}>
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={2.5} toneMapped={false} />
          </mesh>
          <mesh geometry={signBarHGeo} position={[0, -0.46, 0.08]}>
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={2.5} toneMapped={false} />
          </mesh>
          <mesh geometry={signBarVGeo} position={[-1.12, 0, 0.08]}>
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={2.5} toneMapped={false} />
          </mesh>
          <mesh geometry={signBarVGeo} position={[1.12, 0, 0.08]}>
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={2.5} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0, 0.1]} rotation={[0, 0, spin * 0.5]}>
            <octahedronGeometry args={[0.26, 0]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={2.8} toneMapped={false} />
          </mesh>
          {[-0.8, 0.8].map((px) => (
            <mesh key={px} position={[px, -1.4, 0]} castShadow>
              <cylinderGeometry args={[0.06, 0.07, 1.8, 10]} />
              <NoiseMaterial kind="metal" color="#1e293b" roughness={0.45} metalness={0.7} />
            </mesh>
          ))}
        </group>
      )}

      {spec.type === 'trophy_pedestal' && (
        <group>
          <mesh geometry={pedBaseGeo} position={[0, 0.175, 0]} castShadow receiveShadow>
            <NoiseMaterial kind="stucco" color="#e2e8f0" roughness={0.35} metalness={0.08} />
          </mesh>
          <mesh geometry={pedColGeo} position={[0, 0.9, 0]} castShadow receiveShadow>
            <NoiseMaterial kind="stucco" color="#cbd5e1" roughness={0.38} metalness={0.08} />
          </mesh>
          <mesh geometry={pedTrimGeo} position={[0, 1.48, 0]} castShadow>
            <meshStandardMaterial color="#eab308" roughness={0.28} metalness={0.82} />
          </mesh>
          <group position={[0, 2.02 + hover * 0.45, 0]} rotation={[0, spin, 0]}>
            <mesh position={[0, -0.22, 0]} castShadow>
              <cylinderGeometry args={[0.16, 0.24, 0.2, 14]} />
              <meshStandardMaterial color="#facc15" roughness={0.24} metalness={0.85} />
            </mesh>
            <mesh position={[0, 0.08, 0]} castShadow>
              <cylinderGeometry args={[0.34, 0.18, 0.44, 16]} />
              <meshStandardMaterial color="#fde047" roughness={0.22} metalness={0.86} />
            </mesh>
            <mesh position={[0, 0.34, 0]}>
              <octahedronGeometry args={[0.16, 0]} />
              <meshStandardMaterial color={col} emissive={col} emissiveIntensity={2.2} toneMapped={false} />
            </mesh>
          </group>
        </group>
      )}

      {spec.type === 'vending_machine' && (
        <group>
          <mesh geometry={vendBodyGeo} position={[0, 1.35, 0]} castShadow receiveShadow>
            <NoiseMaterial kind="metal" color="#1e293b" roughness={0.4} metalness={0.62} />
          </mesh>
          <mesh geometry={vendGlassGeo} position={[-0.1, 1.65, 0.5]}>
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={1.2}
              roughness={0.2}
              toneMapped={false}
            />
          </mesh>
          {[-0.25, 0.0, 0.25].map((sy, i) => (
            <mesh key={i} position={[-0.1, 1.65 + sy * 1.4, 0.56]}>
              <boxGeometry args={[0.92, 0.08, 0.04]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} />
            </mesh>
          ))}
          <mesh geometry={vendChuteGeo} position={[-0.1, 0.52, 0.5]}>
            <meshStandardMaterial color="#090d16" roughness={0.5} metalness={0.4} />
          </mesh>
          <mesh position={[0.58, 1.55, 0.53]}>
            <boxGeometry args={[0.16, 0.42, 0.04]} />
            <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={1.4} />
          </mesh>
        </group>
      )}

      {spec.type === 'security_desk' && (
        <group>
          <mesh geometry={deskMainGeo} position={[0, 0.55, 0]} castShadow receiveShadow>
            <NoiseMaterial kind="wood" color="#334155" roughness={0.68} metalness={0.18} />
          </mesh>
          <mesh geometry={deskTopGeo} position={[0, 1.14, 0]} castShadow receiveShadow>
            <NoiseMaterial kind="stucco" color="#0f172a" roughness={0.35} metalness={0.25} />
          </mesh>
          {[-0.55, 0.55].map((mx, i) => (
            <group key={i} position={[mx, 1.5, -0.15]} rotation={[0, i === 0 ? 0.16 : -0.16, 0]}>
              <mesh geometry={deskMonitorGeo} castShadow>
                <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.65} />
              </mesh>
              <mesh position={[0, 0, 0.045]}>
                <planeGeometry args={[0.64, 0.38]} />
                <meshStandardMaterial
                  color={col}
                  emissive={col}
                  emissiveIntensity={1.8}
                  toneMapped={false}
                />
              </mesh>
            </group>
          ))}
          <mesh position={[1.25, 1.28, 0.35]}>
            <cylinderGeometry args={[0.09, 0.11, 0.16, 12]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={2.4} toneMapped={false} />
          </mesh>
        </group>
      )}

      {spec.type === 'party_arch' && (
        <group>
          {[-1.75, 1.75].map((bx) => (
            <mesh key={bx} geometry={archBaseGeo} position={[bx, 0.225, 0]} castShadow receiveShadow>
              <NoiseMaterial kind="studs" color="#f8fafc" roughness={0.42} metalness={0.05} />
            </mesh>
          ))}
          <mesh position={[0, 1.85, 0]} castShadow>
            <torusGeometry args={[1.75, 0.16, 12, 32, Math.PI]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.35} roughness={0.3} />
          </mesh>
          {[0.25, 0.75, 1.25, 1.57, 1.9, 2.4, 2.89].map((angle, i) => {
            const x = Math.cos(angle) * 1.75;
            const y = 1.85 + Math.sin(angle) * 1.75;
            const palette = ['#f43f5e', '#facc15', '#38bdf8', '#a855f7'];
            const bCol = palette[i % palette.length];
            return (
              <mesh key={i} position={[x, y, 0]} castShadow>
                <sphereGeometry args={[0.24, 12, 12]} />
                <meshStandardMaterial color={bCol} roughness={0.25} metalness={0.1} />
              </mesh>
            );
          })}
        </group>
      )}

      {spec.type === 'park_bench' && (
        <group>
          <mesh geometry={benchSeatGeo} position={[0, 0.56, 0.04]} castShadow receiveShadow>
            <NoiseMaterial kind="wood" color={col || '#92400e'} roughness={0.78} metalness={0.05} />
          </mesh>
          <mesh geometry={benchBackGeo} position={[0, 0.96, -0.24]} rotation={[-0.14, 0, 0]} castShadow receiveShadow>
            <NoiseMaterial kind="wood" color={col || '#92400e'} roughness={0.78} metalness={0.05} />
          </mesh>
          {[-0.85, 0.85].map((lx) => (
            <mesh key={lx} geometry={benchLegGeo} position={[lx, 0.275, 0]} castShadow receiveShadow>
              <NoiseMaterial kind="metal" color="#1e293b" roughness={0.5} metalness={0.65} />
            </mesh>
          ))}
        </group>
      )}

      {spec.type === 'potted_plant' && (
        <group>
          <mesh geometry={plantPotGeo} position={[0, 0.34, 0]} castShadow receiveShadow>
            <NoiseMaterial kind="stucco" color="#b45309" roughness={0.72} metalness={0.04} />
          </mesh>
          <mesh position={[0, 0.95, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.12, 0.65, 10]} />
            <NoiseMaterial kind="wood" color="#78350f" roughness={0.85} metalness={0.02} />
          </mesh>
          <mesh position={[0, 1.48, 0]} castShadow>
            <sphereGeometry args={[0.56, 14, 14]} />
            <NoiseMaterial kind="foliage" color={col || '#15803d'} roughness={0.84} metalness={0.02} />
          </mesh>
          <mesh position={[-0.28, 1.32, 0.18]} castShadow>
            <sphereGeometry args={[0.34, 12, 12]} />
            <NoiseMaterial kind="foliage" color="#16a34a" roughness={0.84} metalness={0.02} />
          </mesh>
        </group>
      )}

      {spec.type === 'cafe_table' && (
        <group>
          <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.45, 0.5, 0.16, 14]} />
            <NoiseMaterial kind="metal" color="#1e293b" roughness={0.45} metalness={0.6} />
          </mesh>
          <mesh position={[0, 0.6, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.09, 0.95, 12]} />
            <NoiseMaterial kind="metal" color="#334155" roughness={0.45} metalness={0.65} />
          </mesh>
          <mesh geometry={tableTopGeo} position={[0, 1.12, 0]} castShadow receiveShadow>
            <NoiseMaterial kind="wood" color={col || '#d97706'} roughness={0.55} metalness={0.06} />
          </mesh>
        </group>
      )}

      {spec.type === 'bulletin_board' && (
        <group position={[0, 1.9, 0]}>
          <mesh geometry={boardFrameGeo} castShadow receiveShadow>
            <NoiseMaterial kind="wood" color="#78350f" roughness={0.72} metalness={0.05} />
          </mesh>
          <mesh position={[0, 0, 0.06]}>
            <boxGeometry args={[2.05, 1.2, 0.06]} />
            <NoiseMaterial kind="stucco" color="#d97706" roughness={0.88} metalness={0.02} />
          </mesh>
          {[-0.6, 0, 0.6].map((px, i) => (
            <mesh key={px} position={[px, i === 1 ? -0.15 : 0.2, 0.1]}>
              <boxGeometry args={[0.42, 0.52, 0.02]} />
              <meshStandardMaterial color={i === 0 ? '#fef3c7' : i === 1 ? col || '#dbeafe' : '#fee2e2'} roughness={0.8} />
            </mesh>
          ))}
          {[-0.85, 0.85].map((px) => (
            <mesh key={px} position={[px, -1.15, 0]} castShadow>
              <cylinderGeometry args={[0.06, 0.07, 1.5, 10]} />
              <NoiseMaterial kind="metal" color="#334155" roughness={0.45} metalness={0.65} />
            </mesh>
          ))}
        </group>
      )}

      {spec.type === 'locker_bank' && (
        <group>
          <mesh geometry={lockerBodyGeo} position={[0, 1.375, 0]} castShadow receiveShadow>
            <NoiseMaterial kind="metal" color={col || '#475569'} roughness={0.5} metalness={0.45} />
          </mesh>
          {[-0.6, 0, 0.6].map((lx) => (
            <mesh key={lx} position={[lx, 1.4, 0.39]}>
              <boxGeometry args={[0.04, 0.38, 0.03]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.8} />
            </mesh>
          ))}
        </group>
      )}

      {spec.type === 'trash_bin' && (
        <group>
          <mesh geometry={trashBodyGeo} position={[0, 0.575, 0]} castShadow receiveShadow>
            <NoiseMaterial kind="metal" color={col || '#334155'} roughness={0.55} metalness={0.55} />
          </mesh>
          <mesh position={[0, 1.2, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.46, 0.14, 14]} />
            <NoiseMaterial kind="metal" color="#1e293b" roughness={0.45} metalness={0.65} />
          </mesh>
        </group>
      )}
    </group>
  );
};

const isHeroModularProp = (t: ModularPropType): t is HeroModularPropType =>
  (HERO_MODULAR_PROPS as string[]).includes(t);

const renderHeroModularProp = (
  spec: ModularPropSpec,
  key: string,
  currentBeatIndex?: number,
) => {
  const sc = typeof spec.scale === 'number' && Number.isFinite(spec.scale) ? spec.scale : 1;
  const rot = spec.rotation ?? [0, 0, 0];
  switch (spec.type) {
    case 'haystack_mountain':
      return (
        <HeroHaystack
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          strawCount={spec.strawCount}
          showNeedle={spec.showNeedle}
        />
      );
    case 'lava_cracks':
      return (
        <LavaCrackGround
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          lavaColor={spec.color || '#ff5500'}
        />
      );
    case 'lore_chalkboard':
      return (
        <LoreChalkboard
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          title={spec.label || 'EYE POWERS'}
          lines={spec.lines}
          accentColor={spec.color || '#4ade80'}
        />
      );
    case 'giant_spoon':
      return (
        <GiantSpoon
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          color={spec.color}
        />
      );
    case 'glowing_needle':
      return (
        <GlowingNeedle
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          color={spec.color}
        />
      );
    case 'pitchfork':
      return (
        <PitchforkProp
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          color={spec.color}
        />
      );
    case 'simple_piano':
      return (
        <SimplePiano
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          color={spec.color}
        />
      );
    case 'shop_stall':
      return (
        <ShopStall
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          title={spec.label || 'HAY SHOP'}
          accentColor={spec.color || '#f59e0b'}
        />
      );
    case 'molten_anvil_core':
      return (
        <MoltenAnvilCore
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          coreColor={spec.color || '#ff4500'}
          plasmaGlow={spec.label || '#facc15'}
        />
      );
    case 'prismatic_singularity_core':
      return (
        <PrismaticSingularityCore
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          coreColor={spec.color || '#38bdf8'}
          neonCyan={spec.color || '#22d3ee'}
          neonMagenta="#d946ef"
          neonGold="#facc15"
          goldenMode={spec.label === 'golden' || (typeof currentBeatIndex === 'number' && currentBeatIndex >= 28)}
        />
      );
    case 'plasma_breaker_core':
      return (
        <PlasmaBreakerCore
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          coreColor={spec.color || '#06b6d4'}
          plasmaGlow={spec.label || '#38bdf8'}
          overload={spec.label === 'overload' || (typeof currentBeatIndex === 'number' && currentBeatIndex >= 20)}
        />
      );
    case 'chrono_verdict_core':
      return (
        <ChronoVerdictRelic
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          coreColor={spec.color || '#facc15'}
          glowColor={spec.label || '#38bdf8'}
          overload={spec.label === 'overload' || (typeof currentBeatIndex === 'number' && currentBeatIndex >= 24)}
        />
      );
    case 'titan_vault_safe':
      return (
        <TitanVaultSafe
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          coreColor={spec.color || '#334155'}
          glowColor={spec.label || '#38bdf8'}
          unlocked={spec.label === 'unlocked' || spec.label === 'open' || (typeof currentBeatIndex === 'number' && currentBeatIndex >= 22)}
          showWatch={true}
        />
      );
    case 'grand_jukebox_vault':
      return (
        <GrandJukeboxVault
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          coreColor={spec.color || '#7c2d12'}
          glowColor={spec.label || '#f43f5e'}
          unlocked={spec.label === 'unlocked' || spec.label === 'open' || (typeof currentBeatIndex === 'number' && currentBeatIndex >= 24)}
        />
      );
    case 'titan_pantry_vault':
      return (
        <TitanPantryVault
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          coreColor={spec.color || '#334155'}
          glowColor={spec.label || '#facc15'}
          unlocked={spec.label === 'unlocked' || spec.label === 'open' || (typeof currentBeatIndex === 'number' && currentBeatIndex >= 19)}
        />
      );
    case 'titanium_laser_cage':
      return (
        <TitaniumLaserCage
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          cageColor={spec.color || '#1e293b'}
          laserColor={spec.label || '#ef4444'}
          unlocked={spec.label === 'unlocked' || spec.label === 'open' || (typeof currentBeatIndex === 'number' && currentBeatIndex >= 31)}
        />
      );
    case 'skyline_beacon_tower':
      return (
        <SkylineBeaconTower
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          coreColor={spec.color || '#0f172a'}
          glowColor={spec.label || '#38bdf8'}
          active={spec.label === 'active' || (typeof currentBeatIndex === 'number' && currentBeatIndex >= 22)}
        />
      );
    case 'grand_vault_oven':
      return (
        <GrandVaultOven
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          accentColor={spec.color || '#d97706'}
          glowColor={spec.label || '#f59e0b'}
          unlocked={spec.label === 'unlocked' || spec.label === 'open' || (typeof currentBeatIndex === 'number' && currentBeatIndex >= 16)}
        />
      );
    case 'trail_campfire':
      return (
        <TrailCampfire
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          color={spec.color}
        />
      );
    case 'iron_trail_safe':
      return (
        <IronTrailSafe
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          color={spec.color || '#334155'}
          open={spec.label === 'open' || spec.label === 'unlocked'}
          currentBeatIndex={currentBeatIndex}
        />
      );
    case 'prank_speaker_rig':
      return (
        <PrankSpeakerRig
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          color={spec.color}
        />
      );
    case 'gold_sports_car':
      return (
        <GoldSportsCar
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          color={spec.color}
          currentBeatIndex={currentBeatIndex}
        />
      );
    case 'gate_camera_pole':
      return (
        <GateCameraPole
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          currentBeatIndex={currentBeatIndex}
        />
      );
    case 'replay_screen_board':
      return (
        <ReplayScreenBoard
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          currentBeatIndex={currentBeatIndex}
        />
      );
    case 'giant_claw_machine':
      return (
        <GiantClawMachine
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          color={spec.color}
          currentBeatIndex={currentBeatIndex}
        />
      );
    case 'cheat_button_desk':
      return (
        <CheatButtonDesk
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          currentBeatIndex={currentBeatIndex}
        />
      );
    case 'red_cheat_wire':
      return (
        <RedCheatWire
          key={key}
          position={spec.position}
          scale={sc}
          currentBeatIndex={currentBeatIndex}
        />
      );
    case 'prize_ticket_pile':
      return (
        <PrizeTicketPile
          key={key}
          position={spec.position}
          scale={sc}
          currentBeatIndex={currentBeatIndex}
        />
      );
    case 'prize_bike_stand':
      return (
        <PrizeBikeStand
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
        />
      );
    case 'crown_display_case':
      return (
        <MuseumCrownCase
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          variant="intact"
          label={spec.label}
        />
      );
    case 'crown_case_empty':
      return (
        <MuseumCrownCase
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          variant="empty"
          label={spec.label}
        />
      );
    case 'crown_case_restored':
      return (
        <MuseumCrownCase
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          variant="restored"
          label={spec.label}
        />
      );
    case 'fake_plastic_crown':
      return (
        <FakePlasticCrown
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          label={spec.label}
        />
      );
    case 'real_gold_crown':
      return (
        <RealGoldCrown
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          label={spec.label}
        />
      );
    case 'ink_stained_duffel':
      return (
        <InkStainedDuffel
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          label={spec.label}
        />
      );
    case 'blue_ink_splash':
      return (
        <BlueInkSplash
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
        />
      );
    case 'museum_statue':
      return (
        <MuseumStatue
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
        />
      );
    case 'velvet_rope_barrier':
      return (
        <VelvetRopeBarrier
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
        />
      );
    case 'brass_museum_key':
      return (
        <BrassMuseumKey
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
        />
      );
    case 'open_backpack':
      return (
        <OpenBackpack
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          color={spec.color}
        />
      );
    case 'evidence_receipt':
      return (
        <EvidenceReceipt
          key={key}
          position={spec.position}
          rotation={rot}
          scale={sc}
          label={spec.label}
        />
      );
    default:
      return null;
  }
};

export interface ModularScenePropsComponentProps {
  props?: ModularPropSpec[];
  currentBeatIndex?: number;
}

export const ModularSceneProps: React.FC<ModularScenePropsComponentProps> = ({
  props,
  currentBeatIndex,
}) => {
  if (!Array.isArray(props) || props.length === 0) return null;
  return (
    <group>
      {props.map((spec, idx) => {
        if (
          typeof currentBeatIndex === 'number' &&
          Array.isArray(spec.activeBeats) &&
          spec.activeBeats.length > 0 &&
          !spec.activeBeats.includes(currentBeatIndex)
        ) {
          return null;
        }
        const key = `${spec.type}-${idx}`;
        if (spec.type === 'procedural_prop') {
          return (
            <ProceduralStoryProp
              key={key}
              position={spec.position}
              rotation={spec.rotation}
              scale={spec.scale}
              idleAnim={spec.idleAnim}
              parts={spec.parts}
            />
          );
        }
        if (isHeroModularProp(spec.type)) {
          return renderHeroModularProp(spec, key, currentBeatIndex);
        }
        if (spec.type in STORY_PROP_REGISTRY) {
          return (
            <StoryProp
              key={key}
              type={spec.type as StoryPropType}
              position={spec.position}
              rotation={spec.rotation}
              scale={spec.scale}
              size={spec.size}
              color={spec.color}
            />
          );
        }
        return <SingleModularProp key={key} spec={spec} idx={idx} />;
      })}
    </group>
  );
};
