import type {ModularPropSpec} from '../components/ModularSceneProps';

export type SceneMood = 'day' | 'sunset' | 'night' | 'morning' | 'golden_hour' | 'stormy';

export type BaseLocationId =
  | 'RobloxTown'
  | 'SchoolExterior'
  | 'SchoolHallway'
  | 'SchoolClassroom'
  | 'SchoolBasement'
  | 'DanielBedroom'
  | 'MansionNeighborhood'
  | 'MansionInterior'
  | 'MayorsVault'
  | 'VIPLounge'
  | 'BakeryInterior'
  | 'SecretSleepBunker'
  | 'IndoorLoungeCorner'
  | 'ShadowForest'
  | 'RooftopSunset'
  | 'CafeteriaInterior'
  | 'SubwayTrainCar'
  | 'PrincipalsOffice'
  | 'CourtroomInterior'
  | 'CyberNeonArena'
  | 'RetroDiner'
  | 'ArcadeHall'
  | 'GrandMuseumHall';

export interface SceneVariant {
  id: string;
  baseLocation: BaseLocationId;
  label: string;
  mood: SceneMood;
  accentColor: string;
  fogTint: string;
  defaultProps: ModularPropSpec[];
}

const p = (
  type: ModularPropSpec['type'],
  position: [number, number, number],
  color: string,
  scale = 1,
  rotation?: [number, number, number],
): ModularPropSpec => ({type, position, color, scale, ...(rotation ? {rotation} : {})});

const REALISTIC_BASE_LOCATIONS: Record<
  BaseLocationId,
  {title: string; isExterior: boolean; primaryColor: string}
> = {
  RobloxTown: {title: 'Suburban Town Street', isExterior: true, primaryColor: '#3b82f6'},
  SchoolExterior: {title: 'Oakwood High Courtyard', isExterior: true, primaryColor: '#2563eb'},
  SchoolHallway: {title: 'High School Locker Hallway', isExterior: false, primaryColor: '#475569'},
  SchoolClassroom: {title: 'High School Classroom', isExterior: false, primaryColor: '#0284c7'},
  SchoolBasement: {title: 'School Boiler Basement', isExterior: false, primaryColor: '#64748b'},
  DanielBedroom: {title: 'Teen Bedroom', isExterior: false, primaryColor: '#4f46e5'},
  MansionNeighborhood: {title: 'Luxury Mansion Cul-de-Sac', isExterior: true, primaryColor: '#ca8a04'},
  MansionInterior: {title: 'Mansion Grand Foyer', isExterior: false, primaryColor: '#b45309'},
  MayorsVault: {title: 'City Hall Bank Vault', isExterior: false, primaryColor: '#d97706'},
  VIPLounge: {title: 'Upscale Velvet Lounge', isExterior: false, primaryColor: '#9333ea'},
  BakeryInterior: {title: 'Downtown Corner Bakery', isExterior: false, primaryColor: '#ea580c'},
  SecretSleepBunker: {title: 'Underground Storm Shelter', isExterior: false, primaryColor: '#475569'},
  IndoorLoungeCorner: {title: 'Cozy Living Room Corner', isExterior: false, primaryColor: '#0f766e'},
  ShadowForest: {title: 'Pinewood Trail & Clearing', isExterior: true, primaryColor: '#15803d'},
  RooftopSunset: {title: 'Golden-Hour City Rooftop', isExterior: true, primaryColor: '#f59e0b'},
  CafeteriaInterior: {title: 'Oakwood High Cafeteria', isExterior: false, primaryColor: '#1d4ed8'},
  SubwayTrainCar: {title: 'Night Express Subway Car', isExterior: false, primaryColor: '#2563eb'},
  PrincipalsOffice: {title: "Principal's Executive Office", isExterior: false, primaryColor: '#92400e'},
  CourtroomInterior: {title: 'Municipal Courtroom', isExterior: false, primaryColor: '#78350f'},
  CyberNeonArena: {title: 'Cyberpunk Neon Arena', isExterior: true, primaryColor: '#06b6d4'},
  RetroDiner: {title: 'Starlight Retro Diner', isExterior: false, primaryColor: '#e11d48'},
  ArcadeHall: {title: 'Sunny Retro Arcade Hall', isExterior: false, primaryColor: '#ef4444'},
  GrandMuseumHall: {title: 'Grand City Museum Hall', isExterior: false, primaryColor: '#d4af37'},
};

interface MoodPack {
  suffix: string;
  labelSuffix: string;
  mood: SceneMood;
  accentColor: string;
  fogTint: string;
  exteriorProps: (c: string) => ModularPropSpec[];
  interiorProps: (c: string) => ModularPropSpec[];
}

const MOOD_PACKS: MoodPack[] = [
  {
    suffix: 'Morning',
    labelSuffix: 'Crisp Morning',
    mood: 'morning',
    accentColor: '#38bdf8',
    fogTint: '#e0f2fe',
    exteriorProps: (c) => [p('park_bench', [-5.0, 0, -4.6], '#92400e'), p('potted_plant', [5.0, 0, -4.6], '#15803d'), p('trash_bin', [6.2, 0, -4.0], c)],
    interiorProps: (c) => [p('potted_plant', [-4.6, 0, -4.8], '#15803d'), p('bulletin_board', [4.5, 0, -5.2], c)],
  },
  {
    suffix: 'Day',
    labelSuffix: 'Sunny Afternoon',
    mood: 'day',
    accentColor: '#0ea5e9',
    fogTint: '#bae6fd',
    exteriorProps: (c) => [p('street_lamp', [-5.2, 0, -4.5], '#fef08a'), p('vending_machine', [5.4, 0, -4.8], c)],
    interiorProps: (c) => [p('vending_machine', [-4.8, 0, -5.0], c), p('potted_plant', [4.8, 0, -4.8], '#16a34a')],
  },
  {
    suffix: 'GoldenHour',
    labelSuffix: 'Golden Hour',
    mood: 'golden_hour',
    accentColor: '#f59e0b',
    fogTint: '#fde68a',
    exteriorProps: (c) => [p('cafe_table', [-4.8, 0, -4.4], '#b45309'), p('potted_plant', [4.8, 0, -4.6], '#15803d'), p('park_bench', [0, 0, -6.4], c)],
    interiorProps: (c) => [p('cafe_table', [-4.4, 0, -4.8], '#b45309'), p('trophy_pedestal', [4.6, 0, -5.0], c)],
  },
  {
    suffix: 'Sunset',
    labelSuffix: 'Warm Sunset',
    mood: 'sunset',
    accentColor: '#f97316',
    fogTint: '#fed7aa',
    exteriorProps: (c) => [p('party_arch', [0, 0, -5.8], c, 1.05), p('park_bench', [-5.2, 0, -4.4], '#78350f')],
    interiorProps: (c) => [p('party_arch', [0, 0, -5.8], c, 0.95), p('potted_plant', [-4.6, 0, -4.8], '#15803d')],
  },
  {
    suffix: 'EveningRush',
    labelSuffix: 'Busy Evening',
    mood: 'sunset',
    accentColor: '#eab308',
    fogTint: '#fef3c7',
    exteriorProps: (c) => [p('street_lamp', [-5.0, 0, -4.4], '#fde047'), p('street_lamp', [5.0, 0, -4.4], '#fde047'), p('trash_bin', [-6.1, 0, -4.0], c)],
    interiorProps: (c) => [p('security_desk', [-4.4, 0, -5.2], c), p('locker_bank', [4.6, 0, -5.2], '#475569')],
  },
  {
    suffix: 'Night',
    labelSuffix: 'Late Night',
    mood: 'night',
    accentColor: '#94a3b8',
    fogTint: '#1e293b',
    exteriorProps: (c) => [p('street_lamp', [-5.0, 0, -4.5], '#fef08a'), p('park_bench', [5.0, 0, -4.6], '#78350f')],
    interiorProps: (c) => [p('security_desk', [-4.5, 0, -5.2], '#334155'), p('vending_machine', [4.6, 0, -5.0], c)],
  },
  {
    suffix: 'RainyStorm',
    labelSuffix: 'Overcast & Stormy',
    mood: 'stormy',
    accentColor: '#64748b',
    fogTint: '#475569',
    exteriorProps: (c) => [p('street_lamp', [-5.2, 0, -4.5], '#fde68a'), p('trash_bin', [5.2, 0, -4.6], c)],
    interiorProps: (c) => [p('bulletin_board', [-4.6, 0, -5.2], c), p('locker_bank', [4.6, 0, -5.2], '#334155')],
  },
  {
    suffix: 'CampusEvent',
    labelSuffix: 'Award & Event Setup',
    mood: 'day',
    accentColor: '#dc2626',
    fogTint: '#e2e8f0',
    exteriorProps: (c) => [p('trophy_pedestal', [-4.8, 0, -4.8], '#facc15'), p('party_arch', [0, 0, -6.0], c, 1.05)],
    interiorProps: (c) => [p('trophy_pedestal', [-4.5, 0, -5.0], '#facc15'), p('bulletin_board', [4.5, 0, -5.2], c)],
  },
  {
    suffix: 'WeekendHangout',
    labelSuffix: 'Weekend Hangout',
    mood: 'golden_hour',
    accentColor: '#16a34a',
    fogTint: '#fef9c3',
    exteriorProps: (c) => [p('cafe_table', [-4.8, 0, -4.4], '#92400e'), p('vending_machine', [5.2, 0, -4.8], c), p('potted_plant', [-6.2, 0, -4.2], '#15803d')],
    interiorProps: (c) => [p('cafe_table', [-4.5, 0, -4.8], '#92400e'), p('potted_plant', [4.6, 0, -4.8], '#15803d')],
  },
];

const entries: Array<[string, SceneVariant]> = [];
for (const baseId of Object.keys(REALISTIC_BASE_LOCATIONS) as BaseLocationId[]) {
  const meta = REALISTIC_BASE_LOCATIONS[baseId];
  for (const pack of MOOD_PACKS) {
    const id = `${baseId}_${pack.suffix}`;
    entries.push([
      id,
      {
        id,
        baseLocation: baseId,
        label: `${meta.title} — ${pack.labelSuffix}`,
        mood: pack.mood,
        accentColor: pack.accentColor,
        fogTint: pack.fogTint,
        defaultProps:
          baseId === 'ArcadeHall' || baseId === 'GrandMuseumHall'
            ? []
            : meta.isExterior
              ? pack.exteriorProps(meta.primaryColor)
              : pack.interiorProps(meta.primaryColor),
      },
    ]);
  }
}

export const SCENE_VARIANTS: Record<string, SceneVariant> = Object.fromEntries(entries);
export const SCENE_VARIANT_IDS: string[] = Object.keys(SCENE_VARIANTS);
export const BASE_LOCATION_LIST: BaseLocationId[] = Object.keys(
  REALISTIC_BASE_LOCATIONS,
) as BaseLocationId[];

const LEGACY_TO_REALISTIC: Record<string, BaseLocationId> = {
  CelestialSanctuary: 'MansionInterior',
  CrystalAbyss: 'ShadowForest',
  SCPContainmentLab: 'SchoolBasement',
  SecretAuraFarm: 'ShadowForest',
  SinTowerStreet: 'RobloxTown',
  InvertedAbyssBasement: 'SecretSleepBunker',
};

export function resolveSceneVariant(id: string): SceneVariant {
  if (SCENE_VARIANTS[id]) return SCENE_VARIANTS[id];

  const baseCandidate = (REALISTIC_BASE_LOCATIONS[id as BaseLocationId]
    ? id
    : LEGACY_TO_REALISTIC[id] || 'RobloxTown') as BaseLocationId;

  const defaultId = `${baseCandidate}_Day`;
  if (SCENE_VARIANTS[defaultId]) return SCENE_VARIANTS[defaultId];

  return SCENE_VARIANTS[SCENE_VARIANT_IDS[0]];
}
