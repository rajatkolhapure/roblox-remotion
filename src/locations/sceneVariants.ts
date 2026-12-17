import type {ModularPropSpec} from '../components/ModularSceneProps';

export type SceneMood = 'day' | 'sunset' | 'night' | 'neon' | 'golden_hour' | 'stormy';

export type BaseLocationId =
  | 'RobloxTown'
  | 'MayorsVault'
  | 'SecretSleepBunker'
  | 'SecretAuraFarm'
  | 'IndoorLoungeCorner'
  | 'DanielBedroom'
  | 'MansionNeighborhood'
  | 'MansionInterior'
  | 'SchoolExterior'
  | 'SchoolHallway'
  | 'SchoolClassroom'
  | 'SchoolBasement'
  | 'BakeryInterior'
  | 'VIPLounge'
  | 'CelestialSanctuary'
  | 'CrystalAbyss'
  | 'SCPContainmentLab'
  | 'CyberNeonArena'
  | 'ShadowForest'
  | 'SinTowerStreet'
  | 'InvertedAbyssBasement';

export interface SceneVariant {
  id: string;
  baseLocation: BaseLocationId;
  label: string;
  mood: SceneMood;
  accentColor: string;
  fogTint: string;
  defaultProps: ModularPropSpec[];
}

interface VariantSeed {
  suffix: string;
  labelSuffix: string;
  mood: SceneMood;
  accentColor: string;
  fogTint: string;
  props: ModularPropSpec[];
}

const p = (
  type: ModularPropSpec['type'],
  position: [number, number, number],
  color: string,
  scale = 1,
  rotation?: [number, number, number],
): ModularPropSpec => ({type, position, color, scale, ...(rotation ? {rotation} : {})});

const BASE_VARIANT_TEMPLATES: Record<BaseLocationId, {title: string; variants: VariantSeed[]}> = {
  RobloxTown: {
    title: 'Suburban Roblox Town',
    variants: [
      {
        suffix: 'Day',
        labelSuffix: 'Sunny Afternoon Street',
        mood: 'day',
        accentColor: '#38bdf8',
        fogTint: '#bae6fd',
        props: [p('street_lamp', [-5.2, 0, -4.5], '#fef08a'), p('vending_machine', [5.4, 0, -4.8], '#38bdf8')],
      },
      {
        suffix: 'SunsetBlockParty',
        labelSuffix: 'Sunset Block Party',
        mood: 'sunset',
        accentColor: '#fb7185',
        fogTint: '#fdba74',
        props: [p('party_arch', [0, 0, -6.2], '#fb7185', 1.1), p('street_lamp', [-5.4, 0, -4.2], '#fde047')],
      },
      {
        suffix: 'MidnightPatrol',
        labelSuffix: 'Midnight Patrol',
        mood: 'night',
        accentColor: '#3b82f6',
        fogTint: '#0f172a',
        props: [p('street_lamp', [-5.2, 0, -4.4], '#60a5fa'), p('security_desk', [5.2, 0, -4.6], '#3b82f6')],
      },
      {
        suffix: 'NeonFestival',
        labelSuffix: 'Neon Street Festival',
        mood: 'neon',
        accentColor: '#e879f9',
        fogTint: '#1e1b4b',
        props: [p('neon_sign', [4.8, 0, -5.2], '#e879f9'), p('party_arch', [-4.6, 0, -5.5], '#22d3ee')],
      },
      {
        suffix: 'GoldenHourCruise',
        labelSuffix: 'Golden Hour Cruise',
        mood: 'golden_hour',
        accentColor: '#f59e0b',
        fogTint: '#fde68a',
        props: [p('trophy_pedestal', [4.8, 0, -4.8], '#f59e0b'), p('street_lamp', [-5.2, 0, -4.5], '#fcd34d')],
      },
      {
        suffix: 'StormyShowdown',
        labelSuffix: 'Stormy Showdown',
        mood: 'stormy',
        accentColor: '#6366f1',
        fogTint: '#1e293b',
        props: [p('street_lamp', [-5.2, 0, -4.4], '#93c5fd'), p('holo_terminal', [4.9, 0, -4.8], '#6366f1')],
      },
    ],
  },

  SchoolExterior: {
    title: 'Oakwood High Courtyard',
    variants: [
      {
        suffix: 'MorningRush',
        labelSuffix: 'Morning Bell Rush',
        mood: 'day',
        accentColor: '#38bdf8',
        fogTint: '#e0f2fe',
        props: [p('vending_machine', [-5.4, 0, -3.8], '#38bdf8'), p('street_lamp', [5.5, 0, -3.8], '#fef08a')],
      },
      {
        suffix: 'PepRally',
        labelSuffix: 'Golden Pep Rally',
        mood: 'golden_hour',
        accentColor: '#facc15',
        fogTint: '#fef3c7',
        props: [p('party_arch', [0, 0, -5.2], '#facc15', 1.1), p('trophy_pedestal', [4.8, 0, -4.0], '#f59e0b')],
      },
      {
        suffix: 'SunsetDismissal',
        labelSuffix: 'Sunset Dismissal',
        mood: 'sunset',
        accentColor: '#f97316',
        fogTint: '#fed7aa',
        props: [p('street_lamp', [-5.4, 0, -3.8], '#fb923c'), p('vending_machine', [5.4, 0, -3.8], '#f97316')],
      },
      {
        suffix: 'AfterHoursLockdown',
        labelSuffix: 'After-Hours Lockdown',
        mood: 'night',
        accentColor: '#ef4444',
        fogTint: '#0f172a',
        props: [p('security_desk', [4.8, 0, -4.0], '#ef4444'), p('street_lamp', [-5.4, 0, -3.8], '#93c5fd')],
      },
      {
        suffix: 'NeonPromNight',
        labelSuffix: 'Neon Prom Night',
        mood: 'neon',
        accentColor: '#ec4899',
        fogTint: '#1e1b4b',
        props: [p('party_arch', [0, 0, -5.4], '#ec4899', 1.1), p('neon_sign', [-5.0, 0, -4.2], '#22d3ee')],
      },
      {
        suffix: 'StormyDetention',
        labelSuffix: 'Stormy Detention',
        mood: 'stormy',
        accentColor: '#64748b',
        fogTint: '#1e293b',
        props: [p('street_lamp', [-5.4, 0, -3.8], '#cbd5e1'), p('laser_grid', [4.9, 0, -4.4], '#ef4444', 0.85)],
      },
    ],
  },

  SchoolHallway: {
    title: 'High School Hallway',
    variants: [
      {
        suffix: 'MorningRush',
        labelSuffix: 'Morning Locker Rush',
        mood: 'day',
        accentColor: '#38bdf8',
        fogTint: '#e2e8f0',
        props: [p('vending_machine', [-3.8, 0, -7.2], '#38bdf8'), p('trophy_pedestal', [3.8, 0, -7.2], '#facc15')],
      },
      {
        suffix: 'AfterHours',
        labelSuffix: 'After-Hours Detention',
        mood: 'night',
        accentColor: '#60a5fa',
        fogTint: '#0f172a',
        props: [p('security_desk', [3.4, 0, -7.5], '#60a5fa'), p('vending_machine', [-3.8, 0, -7.2], '#3b82f6')],
      },
      {
        suffix: 'GoldenTrophyDay',
        labelSuffix: 'Championship Trophy Day',
        mood: 'golden_hour',
        accentColor: '#eab308',
        fogTint: '#fef08a',
        props: [p('trophy_pedestal', [-3.4, 0, -7.4], '#eab308'), p('party_arch', [0, 0, -10.5], '#facc15', 0.95)],
      },
      {
        suffix: 'NeonPepWalk',
        labelSuffix: 'Neon Pep Walk',
        mood: 'neon',
        accentColor: '#a855f7',
        fogTint: '#1e1b4b',
        props: [p('neon_sign', [-3.6, 0, -7.2], '#a855f7'), p('vending_machine', [3.8, 0, -7.2], '#22d3ee')],
      },
      {
        suffix: 'SunsetPractice',
        labelSuffix: 'Sunset Club Practice',
        mood: 'sunset',
        accentColor: '#fb7185',
        fogTint: '#fdba74',
        props: [p('trophy_pedestal', [3.5, 0, -7.4], '#fb7185'), p('vending_machine', [-3.8, 0, -7.2], '#f97316')],
      },
      {
        suffix: 'StormyBlackout',
        labelSuffix: 'Stormy Power Flicker',
        mood: 'stormy',
        accentColor: '#ef4444',
        fogTint: '#090d16',
        props: [p('laser_grid', [0, 0, -11.5], '#ef4444', 0.9), p('holo_terminal', [-3.4, 0, -7.2], '#38bdf8')],
      },
    ],
  },

  SchoolClassroom: {
    title: 'Smartboard Classroom',
    variants: [
      {
        suffix: 'PopQuiz',
        labelSuffix: 'Pop Quiz Morning',
        mood: 'day',
        accentColor: '#38bdf8',
        fogTint: '#f1f5f9',
        props: [p('holo_terminal', [5.2, 0, -5.8], '#38bdf8'), p('trophy_pedestal', [-5.2, 0, -5.8], '#facc15')],
      },
      {
        suffix: 'GoldenHonorRoll',
        labelSuffix: 'Honor Roll Ceremony',
        mood: 'golden_hour',
        accentColor: '#f59e0b',
        fogTint: '#fef3c7',
        props: [p('trophy_pedestal', [5.0, 0, -5.8], '#f59e0b'), p('party_arch', [0, 0, -7.5], '#eab308', 0.95)],
      },
      {
        suffix: 'SunsetStudyHall',
        labelSuffix: 'Sunset Study Hall',
        mood: 'sunset',
        accentColor: '#fb923c',
        fogTint: '#fed7aa',
        props: [p('vending_machine', [-5.4, 0, -5.8], '#fb923c'), p('holo_terminal', [5.2, 0, -5.8], '#f97316')],
      },
      {
        suffix: 'MidnightHackLab',
        labelSuffix: 'Midnight Hacker Club',
        mood: 'night',
        accentColor: '#22d3ee',
        fogTint: '#0f172a',
        props: [p('holo_terminal', [-5.0, 0, -5.8], '#22d3ee'), p('security_desk', [5.0, 0, -5.8], '#3b82f6')],
      },
      {
        suffix: 'NeonEsportsClass',
        labelSuffix: 'Neon Esports Tryouts',
        mood: 'neon',
        accentColor: '#c084fc',
        fogTint: '#1e1b4b',
        props: [p('neon_sign', [-5.0, 0, -5.8], '#c084fc'), p('holo_terminal', [5.0, 0, -5.8], '#22d3ee')],
      },
      {
        suffix: 'StormyLockdown',
        labelSuffix: 'Stormy Lockdown Drill',
        mood: 'stormy',
        accentColor: '#ef4444',
        fogTint: '#1e293b',
        props: [p('security_desk', [4.8, 0, -5.8], '#ef4444'), p('holo_terminal', [-5.0, 0, -5.8], '#94a3b8')],
      },
    ],
  },

  SchoolBasement: {
    title: 'School Basement',
    variants: [
      {
        suffix: 'JanitorStash',
        labelSuffix: 'Secret Janitor Stash',
        mood: 'night',
        accentColor: '#f59e0b',
        fogTint: '#0f172a',
        props: [p('vending_machine', [-5.2, 0, -4.8], '#f59e0b'), p('security_desk', [5.0, 0, -4.8], '#64748b')],
      },
      {
        suffix: 'NeonUnderground',
        labelSuffix: 'Underground Club',
        mood: 'neon',
        accentColor: '#e879f9',
        fogTint: '#1e1b4b',
        props: [p('neon_sign', [-4.8, 0, -4.8], '#e879f9'), p('party_arch', [0, 0, -6.2], '#22d3ee', 0.95)],
      },
      {
        suffix: 'ContainmentBreach',
        labelSuffix: 'Containment Breach',
        mood: 'stormy',
        accentColor: '#ef4444',
        fogTint: '#18181b',
        props: [p('containment_pod', [-5.0, 0, -4.6], '#ef4444'), p('laser_grid', [4.8, 0, -4.8], '#ef4444', 0.85)],
      },
      {
        suffix: 'DaylightInspection',
        labelSuffix: 'Principal Inspection',
        mood: 'day',
        accentColor: '#38bdf8',
        fogTint: '#334155',
        props: [p('security_desk', [4.8, 0, -4.8], '#38bdf8'), p('trophy_pedestal', [-4.8, 0, -4.8], '#facc15')],
      },
      {
        suffix: 'SunsetRitual',
        labelSuffix: 'Secret Society Meeting',
        mood: 'sunset',
        accentColor: '#f97316',
        fogTint: '#292524',
        props: [p('ritual_circle', [0, 0, -0.2], '#f97316', 1.1), p('golden_altar', [4.8, 0, -4.8], '#f59e0b')],
      },
      {
        suffix: 'GoldenVaultRoom',
        labelSuffix: 'Hidden Trophy Vault',
        mood: 'golden_hour',
        accentColor: '#facc15',
        fogTint: '#27272a',
        props: [p('trophy_pedestal', [-4.8, 0, -4.8], '#facc15'), p('golden_altar', [4.8, 0, -4.8], '#fde047')],
      },
    ],
  },

  DanielBedroom: {
    title: 'Teen Bedroom',
    variants: [
      {
        suffix: 'NightGaming',
        labelSuffix: 'Late-Night Gaming',
        mood: 'night',
        accentColor: '#38bdf8',
        fogTint: '#0f172a',
        props: [p('holo_terminal', [-4.6, 0, -4.4], '#38bdf8'), p('neon_sign', [4.4, 0, -4.6], '#a855f7', 0.8)],
      },
      {
        suffix: 'MorningWakeup',
        labelSuffix: 'Sunny Morning Wakeup',
        mood: 'day',
        accentColor: '#facc15',
        fogTint: '#fef9c3',
        props: [p('trophy_pedestal', [4.4, 0, -4.5], '#facc15'), p('vending_machine', [-4.6, 0, -4.5], '#38bdf8', 0.85)],
      },
      {
        suffix: 'SunsetChill',
        labelSuffix: 'Sunset Chill Session',
        mood: 'sunset',
        accentColor: '#fb7185',
        fogTint: '#fed7aa',
        props: [p('neon_sign', [-4.4, 0, -4.5], '#fb7185', 0.8), p('trophy_pedestal', [4.4, 0, -4.5], '#fb923c')],
      },
      {
        suffix: 'NeonStreamer',
        labelSuffix: 'Neon Streamer Setup',
        mood: 'neon',
        accentColor: '#c084fc',
        fogTint: '#1e1b4b',
        props: [p('neon_sign', [4.4, 0, -4.5], '#c084fc', 0.85), p('holo_terminal', [-4.4, 0, -4.5], '#22d3ee')],
      },
      {
        suffix: 'GoldenVictory',
        labelSuffix: 'Golden Victory Flex',
        mood: 'golden_hour',
        accentColor: '#f59e0b',
        fogTint: '#fde68a',
        props: [p('trophy_pedestal', [4.4, 0, -4.5], '#f59e0b'), p('party_arch', [0, 0, -5.8], '#facc15', 0.85)],
      },
      {
        suffix: 'StormyMidnight',
        labelSuffix: 'Stormy Midnight Mystery',
        mood: 'stormy',
        accentColor: '#6366f1',
        fogTint: '#090d16',
        props: [p('holo_terminal', [-4.4, 0, -4.5], '#6366f1'), p('floating_monolith', [4.5, 0, -4.6], '#818cf8', 0.75)],
      },
    ],
  },

  IndoorLoungeCorner: {
    title: 'Cozy Cafe & Lounge',
    variants: [
      {
        suffix: 'WarmCafe',
        labelSuffix: 'Warm Afternoon Cafe',
        mood: 'day',
        accentColor: '#f59e0b',
        fogTint: '#fef3c7',
        props: [p('vending_machine', [-5.6, 0, -4.5], '#f59e0b'), p('trophy_pedestal', [5.6, 0, -4.2], '#eab308')],
      },
      {
        suffix: 'SunsetJazz',
        labelSuffix: 'Sunset Lounge Vibe',
        mood: 'sunset',
        accentColor: '#fb7185',
        fogTint: '#fed7aa',
        props: [p('neon_sign', [-5.4, 0, -4.5], '#fb7185', 0.9), p('party_arch', [0, 0, -6.2], '#fb923c', 0.95)],
      },
      {
        suffix: 'MidnightBistro',
        labelSuffix: 'Midnight Bistro',
        mood: 'night',
        accentColor: '#38bdf8',
        fogTint: '#0f172a',
        props: [p('security_desk', [5.2, 0, -4.2], '#38bdf8'), p('neon_sign', [-5.2, 0, -4.5], '#60a5fa', 0.9)],
      },
      {
        suffix: 'NeonSpeakeasy',
        labelSuffix: 'Neon Speakeasy',
        mood: 'neon',
        accentColor: '#e879f9',
        fogTint: '#1e1b4b',
        props: [p('neon_sign', [-5.2, 0, -4.5], '#e879f9', 0.9), p('vending_machine', [5.4, 0, -4.2], '#22d3ee')],
      },
      {
        suffix: 'GoldenVIPBrunch',
        labelSuffix: 'Golden VIP Brunch',
        mood: 'golden_hour',
        accentColor: '#facc15',
        fogTint: '#fde68a',
        props: [p('trophy_pedestal', [5.4, 0, -4.2], '#facc15'), p('party_arch', [0, 0, -6.2], '#f59e0b', 0.95)],
      },
      {
        suffix: 'StormyHideout',
        labelSuffix: 'Rainy Night Hideout',
        mood: 'stormy',
        accentColor: '#64748b',
        fogTint: '#1e293b',
        props: [p('holo_terminal', [-5.2, 0, -4.5], '#38bdf8'), p('security_desk', [5.2, 0, -4.2], '#94a3b8')],
      },
    ],
  },

  BakeryInterior: {
    title: 'Cozy Midnight Bakery',
    variants: [
      {
        suffix: 'MorningBake',
        labelSuffix: 'Fresh Morning Bake',
        mood: 'day',
        accentColor: '#f59e0b',
        fogTint: '#fef3c7',
        props: [p('vending_machine', [-5.2, 0, -2.5], '#f59e0b'), p('trophy_pedestal', [5.2, 0, -2.5], '#eab308')],
      },
      {
        suffix: 'MidnightSecret',
        labelSuffix: 'Midnight Secret Recipe',
        mood: 'night',
        accentColor: '#60a5fa',
        fogTint: '#0f172a',
        props: [p('security_desk', [5.0, 0, -2.5], '#60a5fa'), p('holo_terminal', [-5.0, 0, -2.5], '#38bdf8')],
      },
      {
        suffix: 'SunsetPastryRush',
        labelSuffix: 'Sunset Pastry Rush',
        mood: 'sunset',
        accentColor: '#fb7185',
        fogTint: '#fed7aa',
        props: [p('party_arch', [0, 0, -4.2], '#fb7185', 0.95), p('neon_sign', [-5.0, 0, -2.5], '#fb923c', 0.85)],
      },
      {
        suffix: 'NeonDessertBar',
        labelSuffix: 'Neon Dessert Bar',
        mood: 'neon',
        accentColor: '#ec4899',
        fogTint: '#1e1b4b',
        props: [p('neon_sign', [5.0, 0, -2.5], '#ec4899', 0.85), p('vending_machine', [-5.0, 0, -2.5], '#22d3ee')],
      },
      {
        suffix: 'GoldenGrandOpening',
        labelSuffix: 'Golden Grand Opening',
        mood: 'golden_hour',
        accentColor: '#facc15',
        fogTint: '#fde68a',
        props: [p('party_arch', [0, 0, -4.2], '#facc15', 1.0), p('trophy_pedestal', [5.0, 0, -2.5], '#f59e0b')],
      },
      {
        suffix: 'StormyHeist',
        labelSuffix: 'Stormy Bun Heist',
        mood: 'stormy',
        accentColor: '#ef4444',
        fogTint: '#1e293b',
        props: [p('laser_grid', [0, 0, -4.5], '#ef4444', 0.85), p('security_desk', [-5.0, 0, -2.5], '#ef4444')],
      },
    ],
  },

  MansionNeighborhood: {
    title: 'Luxury Mansion Gates',
    variants: [
      {
        suffix: 'SunnyEstate',
        labelSuffix: 'Sunny Billionaire Estate',
        mood: 'day',
        accentColor: '#38bdf8',
        fogTint: '#e0f2fe',
        props: [p('street_lamp', [-5.4, 0, -3.5], '#fef08a'), p('security_desk', [5.2, 0, -3.5], '#38bdf8')],
      },
      {
        suffix: 'GoldenFlex',
        labelSuffix: 'Golden Hour Supercar Flex',
        mood: 'golden_hour',
        accentColor: '#facc15',
        fogTint: '#fde68a',
        props: [p('trophy_pedestal', [5.0, 0, -3.5], '#facc15'), p('street_lamp', [-5.4, 0, -3.5], '#fcd34d')],
      },
      {
        suffix: 'SunsetGala',
        labelSuffix: 'Sunset Red-Carpet Gala',
        mood: 'sunset',
        accentColor: '#fb7185',
        fogTint: '#fdba74',
        props: [p('party_arch', [0, 0, -5.2], '#fb7185', 1.1), p('street_lamp', [-5.4, 0, -3.5], '#fb923c')],
      },
      {
        suffix: 'MidnightSecurity',
        labelSuffix: 'Midnight Gate Security',
        mood: 'night',
        accentColor: '#3b82f6',
        fogTint: '#0f172a',
        props: [p('security_desk', [5.0, 0, -3.5], '#3b82f6'), p('laser_grid', [-5.0, 0, -3.8], '#ef4444', 0.85)],
      },
      {
        suffix: 'NeonVIPArrival',
        labelSuffix: 'Neon VIP Arrival',
        mood: 'neon',
        accentColor: '#a855f7',
        fogTint: '#1e1b4b',
        props: [p('neon_sign', [5.0, 0, -3.5], '#a855f7'), p('party_arch', [0, 0, -5.2], '#22d3ee', 1.1)],
      },
      {
        suffix: 'StormyIntruder',
        labelSuffix: 'Stormy Gate Intruder',
        mood: 'stormy',
        accentColor: '#ef4444',
        fogTint: '#18181b',
        props: [p('street_lamp', [-5.4, 0, -3.5], '#93c5fd'), p('security_desk', [5.0, 0, -3.5], '#ef4444')],
      },
    ],
  },

  MansionInterior: {
    title: 'Mansion Grand Hall',
    variants: [
      {
        suffix: 'DaytimeTour',
        labelSuffix: 'Daytime Mansion Tour',
        mood: 'day',
        accentColor: '#f59e0b',
        fogTint: '#f8fafc',
        props: [p('trophy_pedestal', [-5.4, 0, -4.2], '#f59e0b'), p('security_desk', [5.4, 0, -4.2], '#64748b')],
      },
      {
        suffix: 'GoldenAuction',
        labelSuffix: 'Golden VIP Auction',
        mood: 'golden_hour',
        accentColor: '#facc15',
        fogTint: '#fef3c7',
        props: [p('golden_altar', [5.4, 0, -4.2], '#facc15'), p('trophy_pedestal', [-5.4, 0, -4.2], '#fde047')],
      },
      {
        suffix: 'SunsetBall',
        labelSuffix: 'Sunset Masquerade',
        mood: 'sunset',
        accentColor: '#fb7185',
        fogTint: '#fed7aa',
        props: [p('party_arch', [0, 0, -6.0], '#fb7185', 1.1), p('trophy_pedestal', [-5.4, 0, -4.2], '#fb923c')],
      },
      {
        suffix: 'MidnightHeist',
        labelSuffix: 'Midnight Mansion Heist',
        mood: 'night',
        accentColor: '#ef4444',
        fogTint: '#090d16',
        props: [p('laser_grid', [5.2, 0, -4.2], '#ef4444', 0.9), p('holo_terminal', [-5.2, 0, -4.2], '#38bdf8')],
      },
      {
        suffix: 'NeonAfterparty',
        labelSuffix: 'Neon Penthouse Afterparty',
        mood: 'neon',
        accentColor: '#e879f9',
        fogTint: '#1e1b4b',
        props: [p('neon_sign', [-5.2, 0, -4.2], '#e879f9'), p('party_arch', [0, 0, -6.0], '#22d3ee', 1.1)],
      },
      {
        suffix: 'StormyBetrayal',
        labelSuffix: 'Stormy Manor Betrayal',
        mood: 'stormy',
        accentColor: '#6366f1',
        fogTint: '#1e293b',
        props: [p('security_desk', [5.2, 0, -4.2], '#6366f1'), p('trophy_pedestal', [-5.2, 0, -4.2], '#94a3b8')],
      },
    ],
  },

  VIPLounge: {
    title: 'VIP Arcade & Lounge',
    variants: [
      {
        suffix: 'NeonParty',
        labelSuffix: 'Neon VIP Party',
        mood: 'neon',
        accentColor: '#e879f9',
        fogTint: '#1e1b4b',
        props: [p('neon_sign', [-5.2, 0, -4.2], '#e879f9'), p('vending_machine', [5.2, 0, -4.2], '#22d3ee')],
      },
      {
        suffix: 'GoldenHighRoller',
        labelSuffix: 'Golden High-Roller Room',
        mood: 'golden_hour',
        accentColor: '#facc15',
        fogTint: '#27272a',
        props: [p('trophy_pedestal', [5.2, 0, -4.2], '#facc15'), p('party_arch', [0, 0, -6.0], '#f59e0b', 1.05)],
      },
      {
        suffix: 'MidnightBouncer',
        labelSuffix: 'Midnight Velvet Rope',
        mood: 'night',
        accentColor: '#3b82f6',
        fogTint: '#090d16',
        props: [p('security_desk', [-5.0, 0, -4.2], '#3b82f6'), p('laser_grid', [5.0, 0, -4.2], '#38bdf8', 0.85)],
      },
      {
        suffix: 'DaytimeSetup',
        labelSuffix: 'Daytime VIP Prep',
        mood: 'day',
        accentColor: '#38bdf8',
        fogTint: '#1e293b',
        props: [p('vending_machine', [5.2, 0, -4.2], '#38bdf8'), p('holo_terminal', [-5.2, 0, -4.2], '#60a5fa')],
      },
      {
        suffix: 'SunsetRooftopVibe',
        labelSuffix: 'Sunset Cocktail Vibe',
        mood: 'sunset',
        accentColor: '#fb7185',
        fogTint: '#3b0764',
        props: [p('party_arch', [0, 0, -6.0], '#fb7185', 1.05), p('neon_sign', [5.2, 0, -4.2], '#fb923c')],
      },
      {
        suffix: 'StormyLockout',
        labelSuffix: 'Stormy VIP Lockout',
        mood: 'stormy',
        accentColor: '#ef4444',
        fogTint: '#0f172a',
        props: [p('security_desk', [5.0, 0, -4.2], '#ef4444'), p('holo_terminal', [-5.0, 0, -4.2], '#ef4444')],
      },
    ],
  },

  MayorsVault: {
    title: 'Secret Gold Vault',
    variants: [
      {
        suffix: 'GoldenJackpot',
        labelSuffix: 'Golden Jackpot Vault',
        mood: 'golden_hour',
        accentColor: '#facc15',
        fogTint: '#1c1917',
        props: [p('golden_altar', [-5.2, 0, -4.2], '#facc15'), p('trophy_pedestal', [5.2, 0, -4.2], '#fde047')],
      },
      {
        suffix: 'LaserHeist',
        labelSuffix: 'High-Security Laser Heist',
        mood: 'night',
        accentColor: '#ef4444',
        fogTint: '#090d16',
        props: [p('laser_grid', [0, 0, -6.0], '#ef4444', 1.0), p('security_desk', [-5.2, 0, -4.2], '#ef4444')],
      },
      {
        suffix: 'NeonCryptoVault',
        labelSuffix: 'Neon Cyber Vault',
        mood: 'neon',
        accentColor: '#22d3ee',
        fogTint: '#0f172a',
        props: [p('holo_terminal', [5.2, 0, -4.2], '#22d3ee'), p('neon_sign', [-5.2, 0, -4.2], '#a855f7')],
      },
      {
        suffix: 'DayAudit',
        labelSuffix: 'Daytime Treasury Audit',
        mood: 'day',
        accentColor: '#38bdf8',
        fogTint: '#1e293b',
        props: [p('security_desk', [5.2, 0, -4.2], '#38bdf8'), p('trophy_pedestal', [-5.2, 0, -4.2], '#facc15')],
      },
      {
        suffix: 'SunsetBreakIn',
        labelSuffix: 'Sunset Vault Break-In',
        mood: 'sunset',
        accentColor: '#f97316',
        fogTint: '#292524',
        props: [p('laser_grid', [-5.0, 0, -4.2], '#f97316', 0.85), p('golden_altar', [5.0, 0, -4.2], '#fbbf24')],
      },
      {
        suffix: 'StormyLockdown',
        labelSuffix: 'Stormy Emergency Seal',
        mood: 'stormy',
        accentColor: '#dc2626',
        fogTint: '#090d16',
        props: [p('containment_pod', [-5.2, 0, -4.2], '#dc2626'), p('laser_grid', [5.0, 0, -4.2], '#ef4444', 0.85)],
      },
    ],
  },

  CelestialSanctuary: {
    title: 'Celestial Marble Sanctuary',
    variants: [
      {
        suffix: 'RadiantDay',
        labelSuffix: 'Radiant Sky Sanctuary',
        mood: 'day',
        accentColor: '#38bdf8',
        fogTint: '#e0f2fe',
        props: [p('golden_altar', [5.2, 0, -4.2], '#fde047'), p('trophy_pedestal', [-5.2, 0, -4.2], '#38bdf8')],
      },
      {
        suffix: 'GoldenAscension',
        labelSuffix: 'Golden Hour Ascension',
        mood: 'golden_hour',
        accentColor: '#facc15',
        fogTint: '#fef3c7',
        props: [p('glowing_portal', [0, 0, -6.5], '#facc15', 1.05), p('golden_altar', [5.2, 0, -4.2], '#f59e0b')],
      },
      {
        suffix: 'SunsetOlympus',
        labelSuffix: 'Sunset Sky Temple',
        mood: 'sunset',
        accentColor: '#fb7185',
        fogTint: '#fdba74',
        props: [p('floating_monolith', [-5.2, 0, -4.2], '#fb7185'), p('golden_altar', [5.2, 0, -4.2], '#fb923c')],
      },
      {
        suffix: 'StarlightNight',
        labelSuffix: 'Starlight Astral Court',
        mood: 'night',
        accentColor: '#818cf8',
        fogTint: '#0f172a',
        props: [p('ritual_circle', [0, 0, 0.4], '#818cf8', 1.15), p('crystal_cluster', [-5.2, 0, -4.2], '#60a5fa')],
      },
      {
        suffix: 'NeonPrism',
        labelSuffix: 'Neon Prism Citadel',
        mood: 'neon',
        accentColor: '#22d3ee',
        fogTint: '#1e1b4b',
        props: [p('glowing_portal', [0, 0, -6.5], '#22d3ee', 1.05), p('floating_monolith', [5.2, 0, -4.2], '#e879f9')],
      },
      {
        suffix: 'StormyTempest',
        labelSuffix: 'Stormy Sky Tempest',
        mood: 'stormy',
        accentColor: '#6366f1',
        fogTint: '#1e293b',
        props: [p('floating_monolith', [-5.2, 0, -4.2], '#6366f1'), p('crystal_cluster', [5.2, 0, -4.2], '#93c5fd')],
      },
    ],
  },

  CrystalAbyss: {
    title: 'Obsidian Crystal Abyss',
    variants: [
      {
        suffix: 'NeonCrystal',
        labelSuffix: 'Neon Crystal Cavern',
        mood: 'neon',
        accentColor: '#22d3ee',
        fogTint: '#090d16',
        props: [p('crystal_cluster', [-5.4, 0, -4.4], '#22d3ee'), p('glowing_portal', [0, 0, -6.8], '#a855f7', 1.05)],
      },
      {
        suffix: 'MidnightRift',
        labelSuffix: 'Midnight Abyssal Rift',
        mood: 'night',
        accentColor: '#818cf8',
        fogTint: '#05070d',
        props: [p('floating_monolith', [5.4, 0, -4.4], '#818cf8'), p('ritual_circle', [0, 0, 0.4], '#6366f1', 1.15)],
      },
      {
        suffix: 'GoldenGeode',
        labelSuffix: 'Golden Geode Chamber',
        mood: 'golden_hour',
        accentColor: '#facc15',
        fogTint: '#1c1917',
        props: [p('golden_altar', [5.2, 0, -4.4], '#facc15'), p('crystal_cluster', [-5.4, 0, -4.4], '#fbbf24')],
      },
      {
        suffix: 'DaylightEcho',
        labelSuffix: 'Daylight Echo Grotto',
        mood: 'day',
        accentColor: '#38bdf8',
        fogTint: '#1e293b',
        props: [p('crystal_cluster', [-5.4, 0, -4.4], '#38bdf8'), p('trophy_pedestal', [5.2, 0, -4.4], '#38bdf8')],
      },
      {
        suffix: 'SunsetMagma',
        labelSuffix: 'Sunset Magma Vein',
        mood: 'sunset',
        accentColor: '#fb7185',
        fogTint: '#292524',
        props: [p('crystal_cluster', [5.4, 0, -4.4], '#fb7185'), p('floating_monolith', [-5.4, 0, -4.4], '#f97316')],
      },
      {
        suffix: 'StormySurge',
        labelSuffix: 'Stormy Void Surge',
        mood: 'stormy',
        accentColor: '#c084fc',
        fogTint: '#090d16',
        props: [p('laser_grid', [5.0, 0, -4.4], '#c084fc', 0.9), p('crystal_cluster', [-5.4, 0, -4.4], '#818cf8')],
      },
    ],
  },

  SCPContainmentLab: {
    title: 'SCP Containment Lab',
    variants: [
      {
        suffix: 'AlertRed',
        labelSuffix: 'Code Red Containment',
        mood: 'stormy',
        accentColor: '#ef4444',
        fogTint: '#0f172a',
        props: [p('containment_pod', [-5.2, 0, -4.2], '#ef4444'), p('laser_grid', [5.0, 0, -4.2], '#ef4444', 0.88)],
      },
      {
        suffix: 'NeonBioLab',
        labelSuffix: 'Neon Bio-Research',
        mood: 'neon',
        accentColor: '#22d3ee',
        fogTint: '#0f172a',
        props: [p('holo_terminal', [5.2, 0, -4.2], '#22d3ee'), p('containment_pod', [-5.2, 0, -4.2], '#10b981')],
      },
      {
        suffix: 'MidnightBlackout',
        labelSuffix: 'Midnight Facility Blackout',
        mood: 'night',
        accentColor: '#3b82f6',
        fogTint: '#05070d',
        props: [p('security_desk', [5.0, 0, -4.2], '#3b82f6'), p('containment_pod', [-5.2, 0, -4.2], '#60a5fa')],
      },
      {
        suffix: 'DayInspection',
        labelSuffix: 'Daytime Sector Inspection',
        mood: 'day',
        accentColor: '#38bdf8',
        fogTint: '#1e293b',
        props: [p('security_desk', [-5.0, 0, -4.2], '#38bdf8'), p('holo_terminal', [5.2, 0, -4.2], '#38bdf8')],
      },
      {
        suffix: 'SunsetLockdown',
        labelSuffix: 'Sunset Sector Lockdown',
        mood: 'sunset',
        accentColor: '#f97316',
        fogTint: '#1c1917',
        props: [p('laser_grid', [5.0, 0, -4.2], '#f97316', 0.88), p('containment_pod', [-5.2, 0, -4.2], '#fb923c')],
      },
      {
        suffix: 'GoldenCoreTest',
        labelSuffix: 'Golden Core Experiment',
        mood: 'golden_hour',
        accentColor: '#facc15',
        fogTint: '#18181b',
        props: [p('floating_monolith', [-5.2, 0, -4.2], '#facc15'), p('holo_terminal', [5.2, 0, -4.2], '#fde047')],
      },
    ],
  },

  CyberNeonArena: {
    title: 'Cyber Neon Rooftop',
    variants: [
      {
        suffix: 'NeonShowdown',
        labelSuffix: 'Neon Cyber Showdown',
        mood: 'neon',
        accentColor: '#e879f9',
        fogTint: '#1e1b4b',
        props: [p('neon_sign', [-5.2, 0, -4.2], '#e879f9'), p('holo_terminal', [5.2, 0, -4.2], '#22d3ee')],
      },
      {
        suffix: 'MidnightGrid',
        labelSuffix: 'Midnight Laser Grid',
        mood: 'night',
        accentColor: '#38bdf8',
        fogTint: '#090d16',
        props: [p('laser_grid', [0, 0, -6.2], '#38bdf8', 1.05), p('street_lamp', [-5.4, 0, -4.2], '#60a5fa')],
      },
      {
        suffix: 'SunsetSynthwave',
        labelSuffix: 'Sunset Synthwave',
        mood: 'sunset',
        accentColor: '#fb7185',
        fogTint: '#4c1d95',
        props: [p('party_arch', [0, 0, -6.2], '#fb7185', 1.05), p('neon_sign', [5.2, 0, -4.2], '#fb923c')],
      },
      {
        suffix: 'GoldenChampionship',
        labelSuffix: 'Golden Esports Finals',
        mood: 'golden_hour',
        accentColor: '#facc15',
        fogTint: '#27272a',
        props: [p('trophy_pedestal', [5.2, 0, -4.2], '#facc15'), p('neon_sign', [-5.2, 0, -4.2], '#fde047')],
      },
      {
        suffix: 'DaylightSkyline',
        labelSuffix: 'Daylight Rooftop Deck',
        mood: 'day',
        accentColor: '#38bdf8',
        fogTint: '#bae6fd',
        props: [p('vending_machine', [-5.4, 0, -4.2], '#38bdf8'), p('security_desk', [5.2, 0, -4.2], '#64748b')],
      },
      {
        suffix: 'StormyOverdrive',
        labelSuffix: 'Stormy Overdrive',
        mood: 'stormy',
        accentColor: '#6366f1',
        fogTint: '#0f172a',
        props: [p('floating_monolith', [-5.2, 0, -4.2], '#6366f1'), p('laser_grid', [5.2, 0, -4.2], '#ef4444', 0.9)],
      },
    ],
  },

  ShadowForest: {
    title: 'Runic Shadow Forest',
    variants: [
      {
        suffix: 'MidnightFog',
        labelSuffix: 'Midnight Runic Fog',
        mood: 'night',
        accentColor: '#818cf8',
        fogTint: '#05070d',
        props: [p('ritual_circle', [0, 0, 0.4], '#818cf8', 1.1), p('floating_monolith', [-5.2, 0, -4.2], '#6366f1')],
      },
      {
        suffix: 'StormyHaunt',
        labelSuffix: 'Stormy Haunted Woods',
        mood: 'stormy',
        accentColor: '#ef4444',
        fogTint: '#0f172a',
        props: [p('street_lamp', [-5.2, 0, -4.2], '#fca5a5'), p('crystal_cluster', [5.2, 0, -4.2], '#ef4444')],
      },
      {
        suffix: 'NeonFireflies',
        labelSuffix: 'Neon Biolume Clearing',
        mood: 'neon',
        accentColor: '#22d3ee',
        fogTint: '#0f172a',
        props: [p('crystal_cluster', [-5.2, 0, -4.2], '#22d3ee'), p('glowing_portal', [0, 0, -6.2], '#a855f7')],
      },
      {
        suffix: 'DaylightTrail',
        labelSuffix: 'Daylight Forest Trail',
        mood: 'day',
        accentColor: '#10b981',
        fogTint: '#d1fae5',
        props: [p('street_lamp', [-5.2, 0, -4.2], '#fde047'), p('trophy_pedestal', [5.2, 0, -4.2], '#10b981')],
      },
      {
        suffix: 'SunsetCampfire',
        labelSuffix: 'Sunset Clearing',
        mood: 'sunset',
        accentColor: '#f97316',
        fogTint: '#fed7aa',
        props: [p('golden_altar', [5.2, 0, -4.2], '#f97316'), p('street_lamp', [-5.2, 0, -4.2], '#fb923c')],
      },
      {
        suffix: 'GoldenGrove',
        labelSuffix: 'Golden Autumn Grove',
        mood: 'golden_hour',
        accentColor: '#facc15',
        fogTint: '#fef3c7',
        props: [p('golden_altar', [-5.2, 0, -4.2], '#facc15'), p('trophy_pedestal', [5.2, 0, -4.2], '#f59e0b')],
      },
    ],
  },

  SecretAuraFarm: {
    title: 'Secret Aura Farm',
    variants: [
      {
        suffix: 'NeonAura',
        labelSuffix: 'Neon Aura Chamber',
        mood: 'neon',
        accentColor: '#a855f7',
        fogTint: '#1e1b4b',
        props: [p('floating_monolith', [-5.2, 0, -4.2], '#a855f7'), p('ritual_circle', [0, 0, 0.2], '#22d3ee', 1.15)],
      },
      {
        suffix: 'GoldenOverload',
        labelSuffix: 'Golden Aura Overload',
        mood: 'golden_hour',
        accentColor: '#facc15',
        fogTint: '#1c1917',
        props: [p('golden_altar', [5.2, 0, -4.2], '#facc15'), p('trophy_pedestal', [-5.2, 0, -4.2], '#fde047')],
      },
      {
        suffix: 'MidnightGrind',
        labelSuffix: 'Midnight Aura Grind',
        mood: 'night',
        accentColor: '#38bdf8',
        fogTint: '#090d16',
        props: [p('holo_terminal', [-5.2, 0, -4.2], '#38bdf8'), p('crystal_cluster', [5.2, 0, -4.2], '#60a5fa')],
      },
      {
        suffix: 'DaylightLab',
        labelSuffix: 'Daylight Aura Lab',
        mood: 'day',
        accentColor: '#10b981',
        fogTint: '#1e293b',
        props: [p('containment_pod', [-5.2, 0, -4.2], '#10b981'), p('holo_terminal', [5.2, 0, -4.2], '#38bdf8')],
      },
      {
        suffix: 'SunsetRitual',
        labelSuffix: 'Sunset Aura Ritual',
        mood: 'sunset',
        accentColor: '#fb7185',
        fogTint: '#292524',
        props: [p('glowing_portal', [0, 0, -6.2], '#fb7185'), p('crystal_cluster', [5.2, 0, -4.2], '#fb923c')],
      },
      {
        suffix: 'StormySurge',
        labelSuffix: 'Stormy Aura Surge',
        mood: 'stormy',
        accentColor: '#ef4444',
        fogTint: '#090d16',
        props: [p('laser_grid', [5.0, 0, -4.2], '#ef4444', 0.88), p('floating_monolith', [-5.2, 0, -4.2], '#ef4444')],
      },
    ],
  },

  SecretSleepBunker: {
    title: 'Secret Underground Bunker',
    variants: [
      {
        suffix: 'MidnightLockdown',
        labelSuffix: 'Midnight Bunker Lockdown',
        mood: 'night',
        accentColor: '#38bdf8',
        fogTint: '#090d16',
        props: [p('security_desk', [5.2, 0, -4.2], '#38bdf8'), p('vending_machine', [-5.2, 0, -4.2], '#60a5fa')],
      },
      {
        suffix: 'StormyAlert',
        labelSuffix: 'Stormy Red Alert',
        mood: 'stormy',
        accentColor: '#ef4444',
        fogTint: '#18181b',
        props: [p('laser_grid', [5.0, 0, -4.2], '#ef4444', 0.88), p('holo_terminal', [-5.2, 0, -4.2], '#ef4444')],
      },
      {
        suffix: 'NeonHideout',
        labelSuffix: 'Neon Gamer Bunker',
        mood: 'neon',
        accentColor: '#c084fc',
        fogTint: '#1e1b4b',
        props: [p('neon_sign', [-5.2, 0, -4.2], '#c084fc'), p('vending_machine', [5.2, 0, -4.2], '#22d3ee')],
      },
      {
        suffix: 'DaylightSupplies',
        labelSuffix: 'Daylight Supply Check',
        mood: 'day',
        accentColor: '#10b981',
        fogTint: '#1e293b',
        props: [p('vending_machine', [-5.2, 0, -4.2], '#10b981'), p('security_desk', [5.2, 0, -4.2], '#38bdf8')],
      },
      {
        suffix: 'SunsetChill',
        labelSuffix: 'Sunset Bunker Chill',
        mood: 'sunset',
        accentColor: '#f59e0b',
        fogTint: '#292524',
        props: [p('party_arch', [0, 0, -6.0], '#f59e0b', 0.95), p('holo_terminal', [5.2, 0, -4.2], '#fb923c')],
      },
      {
        suffix: 'GoldenStash',
        labelSuffix: 'Golden Emergency Stash',
        mood: 'golden_hour',
        accentColor: '#facc15',
        fogTint: '#1c1917',
        props: [p('golden_altar', [-5.2, 0, -4.2], '#facc15'), p('trophy_pedestal', [5.2, 0, -4.2], '#fde047')],
      },
    ],
  },

  SinTowerStreet: {
    title: 'Sin Tower Skyscraper Street',
    variants: [
      {
        suffix: 'Day',
        labelSuffix: 'Daytime Tower Shadow',
        mood: 'day',
        accentColor: '#38bdf8',
        fogTint: '#bae6fd',
        props: [p('street_lamp', [-5.2, 0, -4.2], '#fef08a'), p('security_desk', [5.2, 0, -4.2], '#38bdf8')],
      },
      {
        suffix: 'Night',
        labelSuffix: 'Midnight Tower Glow',
        mood: 'night',
        accentColor: '#60a5fa',
        fogTint: '#090e1c',
        props: [p('street_lamp', [-5.2, 0, -4.2], '#93c5fd'), p('neon_sign', [5.2, 0, -4.2], '#3b82f6')],
      },
      {
        suffix: 'Sunset',
        labelSuffix: 'Sunset Skyline',
        mood: 'sunset',
        accentColor: '#fb7185',
        fogTint: '#fdba74',
        props: [p('street_lamp', [-5.2, 0, -4.2], '#fb923c'), p('vending_machine', [5.2, 0, -4.2], '#fb7185')],
      },
      {
        suffix: 'NeonDistrict',
        labelSuffix: 'Neon Tower District',
        mood: 'neon',
        accentColor: '#e879f9',
        fogTint: '#1e1b4b',
        props: [p('neon_sign', [-5.2, 0, -4.2], '#e879f9'), p('party_arch', [5.2, 0, -4.5], '#22d3ee', 0.9)],
      },
      {
        suffix: 'GoldenHour',
        labelSuffix: 'Golden Hour Penthouse View',
        mood: 'golden_hour',
        accentColor: '#facc15',
        fogTint: '#fde68a',
        props: [p('trophy_pedestal', [5.2, 0, -4.2], '#facc15'), p('street_lamp', [-5.2, 0, -4.2], '#fcd34d')],
      },
      {
        suffix: 'StormyQuake',
        labelSuffix: 'Stormy Tremor Alert',
        mood: 'stormy',
        accentColor: '#ef4444',
        fogTint: '#0f172a',
        props: [p('street_lamp', [-5.2, 0, -4.2], '#fca5a5'), p('laser_grid', [5.0, 0, -4.2], '#ef4444', 0.85)],
      },
    ],
  },

  InvertedAbyssBasement: {
    title: 'Inverted Abyss Basement',
    variants: [
      {
        suffix: 'Floor150',
        labelSuffix: 'Floor -150 Abyssal Cell',
        mood: 'night',
        accentColor: '#ef4444',
        fogTint: '#05070d',
        props: [p('laser_grid', [5.0, 0, -4.4], '#ef4444', 0.88), p('floating_monolith', [-5.0, 0, -4.4], '#38bdf8')],
      },
      {
        suffix: 'StormyFlicker',
        labelSuffix: 'Stormy Stairwell Flicker',
        mood: 'stormy',
        accentColor: '#dc2626',
        fogTint: '#05070d',
        props: [p('containment_pod', [-5.0, 0, -4.4], '#dc2626'), p('security_desk', [5.0, 0, -4.4], '#64748b')],
      },
      {
        suffix: 'NeonAnomaly',
        labelSuffix: 'Neon Anomaly Chamber',
        mood: 'neon',
        accentColor: '#22d3ee',
        fogTint: '#0f172a',
        props: [p('glowing_portal', [0, 0, -6.2], '#22d3ee'), p('crystal_cluster', [5.0, 0, -4.4], '#a855f7')],
      },
      {
        suffix: 'DaylightBreach',
        labelSuffix: 'Floodlit Hatch Breach',
        mood: 'day',
        accentColor: '#38bdf8',
        fogTint: '#1e293b',
        props: [p('security_desk', [5.0, 0, -4.4], '#38bdf8'), p('holo_terminal', [-5.0, 0, -4.4], '#60a5fa')],
      },
      {
        suffix: 'SunsetRitual',
        labelSuffix: 'Crimson Ritual Depth',
        mood: 'sunset',
        accentColor: '#f97316',
        fogTint: '#1c1917',
        props: [p('ritual_circle', [0, 0, 0.2], '#f97316', 1.1), p('golden_altar', [5.0, 0, -4.4], '#f59e0b')],
      },
      {
        suffix: 'GoldenRelic',
        labelSuffix: 'Golden Relic Vault -150',
        mood: 'golden_hour',
        accentColor: '#facc15',
        fogTint: '#18181b',
        props: [p('golden_altar', [-5.0, 0, -4.4], '#facc15'), p('trophy_pedestal', [5.0, 0, -4.4], '#fde047')],
      },
    ],
  },
};

export const SCENE_VARIANTS: Record<string, SceneVariant> = Object.fromEntries(
  (Object.keys(BASE_VARIANT_TEMPLATES) as BaseLocationId[]).flatMap((baseLocation) => {
    const {title, variants} = BASE_VARIANT_TEMPLATES[baseLocation];
    return variants.map((v) => {
      const id = `${baseLocation}_${v.suffix}`;
      const entry: SceneVariant = {
        id,
        baseLocation,
        label: `${title} — ${v.labelSuffix}`,
        mood: v.mood,
        accentColor: v.accentColor,
        fogTint: v.fogTint,
        defaultProps: v.props,
      };
      return [id, entry] as const;
    });
  }),
);

export const SCENE_VARIANT_IDS: string[] = Object.keys(SCENE_VARIANTS);

export function resolveSceneVariant(id: string): SceneVariant {
  if (id && SCENE_VARIANTS[id]) {
    return SCENE_VARIANTS[id];
  }
  if (id) {
    const byBase = SCENE_VARIANT_IDS.find((vid) => SCENE_VARIANTS[vid].baseLocation === id);
    if (byBase) {
      return SCENE_VARIANTS[byBase];
    }
  }
  return SCENE_VARIANTS.RobloxTown_Day;
}
