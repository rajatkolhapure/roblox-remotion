import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {LOCATION_PRESETS, LOCATION_IDS, BASE_LOCATION_IDS} from './location-presets.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const HISTORY_PATH = path.join(ROOT, 'stories', 'history.json');

function loadCharacterPresetsFromCatalog() {
  try {
    const src = fsSync.readFileSync(path.join(ROOT, 'src', 'assets', 'catalog.ts'), 'utf8');
    const hatsMatch = src.match(/export const HATS\s*=\s*(\{[\s\S]*?\})\s*as const;/);
    const skinMatch = src.match(/export const SKIN_TONES\s*=\s*(\[[\s\S]*?\])\s*as const;/);
    const presetsMatch = src.match(
      /export const CHARACTER_PRESETS(?:\s*:\s*[^=]+)?\s*=\s*(\{[\s\S]*?\n\});/,
    );
    if (!hatsMatch || !skinMatch || !presetsMatch) {
      return {};
    }
    const hatsObj = new Function(`return (${hatsMatch[1]});`)();
    const skinArr = new Function(`return (${skinMatch[1]});`)();
    const presetsObj = new Function(
      'HATS',
      'SKIN_TONES',
      `return (${presetsMatch[1]});`,
    )(hatsObj, skinArr);
    return presetsObj && typeof presetsObj === 'object' ? presetsObj : {};
  } catch (err) {
    console.warn(`Failed to load CHARACTER_PRESETS from catalog.ts: ${err?.message || err}`);
    return {};
  }
}

const CHARACTER_PRESETS = loadCharacterPresetsFromCatalog();
const CHARACTER_PRESET_IDS = Object.keys(CHARACTER_PRESETS);

const VALID_OUTFITS = [
  'Mayor_Tuxedo',
  'Businessman_Suit',
  'Dark_Suit_Jacket',
  'Office_RedTie',
  'Police_Blue',
  'Police_Dark',
  'Security_Guard',
  'Doctor_LabCoat',
  'Hospital_Patient',
  'Teacher_Suspenders',
  'School_Blazer_Girl',
  'School_Cardigan',
  'Street_Hoodie_Green',
  'Casual_Bacon_Jacket',
  'Waiter_Vest',
  'Chef_Checkered',
  'Worker_HiVis',
  'Mechanic_Coveralls',
  'Pilot_Captain',
];

const VALID_HAIRS = [
  'Black_Messy_Anime',
  'Brown_Floof',
  'Cute_Girl',
  'Blonde',
  'Bacon_Brown',
  'Blonde_Bob',
];

const VALID_HATS = [
  'assets/accessories/hats/Dominus_Of_The_Galaxy_29.glb',
  'assets/accessories/hats/Fedora_Of_A_Peacock_s_Tail_27.glb',
  'assets/accessories/hats/Fedora_Of_The_Future_26.glb',
  'assets/accessories/hats/PirateHat_11.glb',
  'assets/accessories/hats/Police_Hat_14.glb',
  'assets/accessories/hats/ShadowMaskGiver_20.glb',
  'assets/accessories/hats/The_All_See_rs_Glasses_30.glb',
  'assets/accessories/hats/Swirly_Rainbow_28.glb',
  'assets/accessories/hats/Sombrero_08.glb',
  'assets/accessories/hats/Plant_22.glb',
  'assets/accessories/hats/Cake_13.glb',
  'assets/accessories/hats/Hat_1028604_12.glb',
  'assets/accessories/hats/Hat_1029012_04.glb',
  'assets/accessories/hats/Hat_1031481_25.glb',
  'assets/accessories/hats/Hat_1033714_10.glb',
  'assets/accessories/hats/Hat_1037158_06.glb',
  'assets/accessories/hats/Hat_1043443_17.glb',
  'assets/accessories/hats/Hat_1080981_15.glb',
  'assets/accessories/hats/Hat_1082802_05.glb',
  'assets/accessories/hats/Hat_1090406_23.glb',
  'assets/accessories/hats/Hat_1090700_03.glb',
  'assets/accessories/hats/Hat_1223118_24.glb',
  'assets/accessories/hats/Hat_1278979_18.glb',
  'assets/accessories/hats/Hat_1376459_21.glb',
  'assets/accessories/hats/Hat_1376963_19.glb',
  'assets/accessories/hats/Hat_1396351_02.glb',
];

const VALID_ARCHETYPES = ['human'];
const BANNED_LOCATIONS = new Set(['CyberNeonArena', 'SCPContainmentLab']);

const HERO_MC_PRESET_IDS = [
  'Hero_Blindfold_Academy',
  'Hero_BlueEye_Academy',
  'Hero_GoldEye_Prodigy',
];

const VALID_HERO_UNIFORMS = [
  'academy_navy',
  'academy_crimson',
  'shadow_trench',
  'knight_white',
];

const VALID_MONSTER_TYPES = ['cinder_worm', 'calamity_titan', 'shadow_monster'];

const VALID_VFX_TYPES = [
  'fireball',
  'lightning',
  'rain',
  'aura_ribbon',
  'magic_sigil',
  'floating_embers',
];

const VALID_STORY_TONES = [
  'funny_savage',
  'dramatic_twist',
  'wholesome_karma',
  'creepy_mystery',
  'chaotic_school',
];

const VALID_DURATION_PRESETS = {
  standard_60s: {
    id: 'standard_60s',
    label: '60-80 seconds (strictly 1 min to 1 min 20 sec)',
    minBeatsPrompt: 18,
    maxBeatsPrompt: 22,
    minWordsPrompt: 245,
    maxWordsPrompt: 295,
    minBeatsHard: 13,
    maxBeatsHard: 24,
    minWordsHard: 185,
    maxWordsHard: 325,
  },
  extended_75s: {
    id: 'extended_75s',
    label: '65-80 seconds',
    minBeatsPrompt: 19,
    maxBeatsPrompt: 23,
    minWordsPrompt: 260,
    maxWordsPrompt: 310,
    minBeatsHard: 16,
    maxBeatsHard: 25,
    minWordsHard: 225,
    maxWordsHard: 340,
  },
  max_88s: {
    id: 'max_88s',
    label: '75-85 seconds',
    minBeatsPrompt: 20,
    maxBeatsPrompt: 24,
    minWordsPrompt: 280,
    maxWordsPrompt: 340,
    minBeatsHard: 17,
    maxBeatsHard: 26,
    minWordsHard: 240,
    maxWordsHard: 365,
  },
  cinematic_90s: {
    id: 'cinematic_90s',
    label: '90-105 seconds (~2.0-2.6s avg shot pace)',
    minBeatsPrompt: 26,
    maxBeatsPrompt: 34,
    minWordsPrompt: 220,
    maxWordsPrompt: 290,
    minBeatsHard: 20,
    maxBeatsHard: 36,
    minWordsHard: 180,
    maxWordsHard: 340,
  },
  epic_120s: {
    id: 'epic_120s',
    label: '110-135 seconds (~1.8-2.6s avg shot pace)',
    minBeatsPrompt: 32,
    maxBeatsPrompt: 44,
    minWordsPrompt: 280,
    maxWordsPrompt: 360,
    minBeatsHard: 24,
    maxBeatsHard: 46,
    minWordsHard: 220,
    maxWordsHard: 420,
  },
};

const VALID_CAPTION_STYLES = ['classic_pop', 'bold_yellow', 'crimson_punch', 'minimal_clean'];
const VALID_TIME_OF_DAY = ['auto', 'day', 'sunset', 'night', 'morning'];
const VALID_VOICE_STYLES = ['am_adam_helium'];

const HERO_PROP_DESCRIPTIONS = {
  gold_sports_car: 'luxury gold sports car (blame/dent/rich rival stories)',
  gate_camera_pole: 'security gate camera pole (CCTV/caught-on-tape twists)',
  replay_screen_board: 'large replay screen (video proof reveal)',
  giant_claw_machine: 'giant prize claw machine (arcade/rigged-game stories)',
  cheat_button_desk: 'hidden cheat button desk (secret rigging reveal)',
  red_cheat_wire: 'red cheat wire running across floor (sabotage clue)',
  prize_ticket_pile: 'huge pile of prize tickets (jackpot/payoff prop)',
  prize_bike_stand: 'shiny prize bike on a display stand (arcade/school prize)',
  crown_display_case: 'glass museum crown display case (intact crown)',
  crown_case_empty: 'empty broken museum crown display case (theft scene)',
  crown_case_restored: 'restored museum crown display case (ending payoff)',
  fake_plastic_crown: 'cheap fake plastic crown (swap/forgery twist)',
  real_gold_crown: 'real gleaming gold crown (true valuable object)',
  ink_stained_duffel: 'duffel bag stained with blue ink (caught-red-handed clue)',
  blue_ink_splash: 'blue ink splash puddle on the floor (tamper/trap clue)',
  museum_statue: 'tall marble museum statue (museum backdrop prop)',
  velvet_rope_barrier: 'gold stanchion velvet rope barrier (VIP/museum line)',
  brass_museum_key: 'ornate brass master key (access/locked-room twist)',
  open_backpack: 'unzipped backpack with visible evidence inside (school/heist clue)',
  evidence_receipt: 'printed receipt paper proof (gotcha/paper-trail reveal)',
  trail_campfire: 'warm glowing campfire with logs (woods/camp stories)',
  iron_trail_safe: 'heavy locked iron safe (hidden-stash/secret twist)',
  prank_speaker_rig: 'hidden prank speaker rig (fake-ghost/prank reveal)',
  titan_vault_safe: 'giant bank vault safe (heist/money stories)',
  grand_jukebox_vault: 'retro jukebox vault (diner/music secret)',
  titan_pantry_vault: 'giant locked pantry vault (bakery/cafeteria secret)',
  titanium_laser_cage: 'glowing laser security cage (trapped/high-stakes room)',
  skyline_beacon_tower: 'tall rooftop beacon tower (rooftop/city climax)',
  grand_vault_oven: 'huge commercial oven (bakery/kitchen twist)',
  haystack_mountain: 'massive golden haystack (needle-in-haystack/impossible bet)',
  lava_cracks: 'glowing cracked ground (dramatic stakes/floor danger)',
  lore_chalkboard: 'chalkboard with rules written on it (school/rule reveal)',
  giant_spoon: 'oversized shiny spoon (absurd/funny challenge prop)',
  glowing_needle: 'bright glowing needle (hidden-object payoff)',
  pitchfork: 'farm pitchfork (haystack/challenge prop)',
  simple_piano: 'upright piano (talent/school-stage/quiet moment)',
  shop_stall: 'colorful street shop stall (market/town deal)',
  molten_anvil_core: 'glowing forged anvil core (high-stakes craft/power)',
  prismatic_singularity_core: 'shimmering crystal core (mystery artifact)',
  plasma_breaker_core: 'glowing energy core prop (rare dramatic prop)',
  chrono_verdict_core: 'ornate golden clockwork relic (rare dramatic prop)',
  procedural_prop: 'custom JSON-built object from rounded parts (use for any unique story item not listed above!)',
};

const VALID_MODULAR_PROPS = [
  'street_lamp',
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
  'bicycle',
  'skateboard',
  'scooter',
  'traffic_cone',
  'sword',
  'katana',
  'shield',
  'crown',
  'magic_staff',
  'treasure_chest',
  'briefcase',
  'diamond',
  'trophy_cup',
  'gold_key',
  'boombox',
  'megaphone',
  'camera',
  'gift_box',
  'basketball',
  ...Object.keys(HERO_PROP_DESCRIPTIONS),
];

const TWIST_TYPES = [
  'hidden_camera_replay',
  'swapped_object',
  'receipt_paper_trail',
  'fake_prank_backfire',
  'borrowed_secret',
  'witness_reveal',
  'timer_bluff',
  'silent_trade',
  'rule_loophole',
  'wrong_blame_flip',
  'planted_clue_trap',
  'secret_owner_reveal',
];

const HOOK_PATTERNS = [
  'accused_in_public',
  'impossible_bet',
  'caught_holding_evidence',
  'locked_in_or_out',
  'stolen_prize_missing',
  'secret_rule_broken',
  'calm_comeback_tease',
  'countdown_deadline',
  'direct_dialogue_cold_open',
  'funny_mistake_reveal',
];

const OPENING_CLIP_PATTERNS = [
  {
    id: 'low_angle_push_in',
    label: 'Low-angle dramatic push-in',
    defaultCam: 'centerMedium',
    startOffset: [0.0, -0.75, 0.8],
    endOffset: [0.25, -0.55, -0.65],
    fovStartDelta: 2,
    fovEndDelta: -5,
    lookAtYDelta: 0.25,
  },
  {
    id: 'high_wide_drop',
    label: 'High wide crane-down into the scene',
    defaultCam: 'establishingWide',
    startOffset: [0.0, 1.35, 0.6],
    endOffset: [0.2, 0.15, -0.55],
    fovStartDelta: 6,
    fovEndDelta: -2,
    lookAtYDelta: -0.1,
  },
  {
    id: 'side_truck_left',
    label: 'Smooth sideways glide from left to right',
    defaultCam: 'establishingWide',
    startOffset: [-2.1, -0.15, -0.2],
    endOffset: [1.5, -0.15, -0.4],
    fovStartDelta: 1,
    fovEndDelta: -2,
    lookAtYDelta: 0.0,
  },
  {
    id: 'side_truck_right',
    label: 'Smooth sideways glide from right to left',
    defaultCam: 'establishingWide',
    startOffset: [2.1, -0.15, -0.2],
    endOffset: [-1.5, -0.15, -0.4],
    fovStartDelta: 1,
    fovEndDelta: -2,
    lookAtYDelta: 0.0,
  },
  {
    id: 'whip_focus_pull',
    label: 'Quick zoom-in punch on the action',
    defaultCam: 'centerMedium',
    startOffset: [-0.9, 0.15, 1.2],
    endOffset: [0.1, -0.05, -0.9],
    fovStartDelta: 9,
    fovEndDelta: -7,
    lookAtYDelta: 0.1,
  },
  {
    id: 'diagonal_orbit_left',
    label: 'Diagonal arc sweeping left around the cast',
    defaultCam: 'leftMedium',
    startOffset: [-1.7, 0.35, 0.55],
    endOffset: [0.95, 0.0, -0.35],
    fovStartDelta: 3,
    fovEndDelta: -3,
    lookAtYDelta: 0.05,
  },
  {
    id: 'diagonal_orbit_right',
    label: 'Diagonal arc sweeping right around the cast',
    defaultCam: 'rightMedium',
    startOffset: [1.7, 0.35, 0.55],
    endOffset: [-0.95, 0.0, -0.35],
    fovStartDelta: 3,
    fovEndDelta: -3,
    lookAtYDelta: 0.05,
  },
  {
    id: 'slow_pull_back_reveal',
    label: 'Close start that pulls back to show the room',
    defaultCam: 'centerMedium',
    startOffset: [0.35, -0.2, -1.25],
    endOffset: [-0.45, 0.75, 1.35],
    fovStartDelta: -6,
    fovEndDelta: 7,
    lookAtYDelta: 0.1,
  },
  {
    id: 'over_shoulder_angle',
    label: 'Off-angle peek beside one character',
    defaultCam: 'rightMedium',
    startOffset: [1.35, -0.1, 0.7],
    endOffset: [0.45, 0.0, -0.45],
    fovStartDelta: -1,
    fovEndDelta: -4,
    lookAtYDelta: 0.05,
  },
  {
    id: 'establishing_drift_in',
    label: 'Calm wide drift straight into the moment',
    defaultCam: 'establishingWide',
    startOffset: [-0.4, 0.25, 0.85],
    endOffset: [0.4, -0.1, -0.7],
    fovStartDelta: 4,
    fovEndDelta: -3,
    lookAtYDelta: 0.0,
  },
];

const OPENING_SFX_POOL = ['pop', 'thud', 'chime', 'tick', 'warn_beep', 'soft_drop', 'boom', 'gavel'];

const OPENING_HOOK_EXAMPLES = {
  accused_in_public: '"Hey! Why is my missing watch in your bag?"',
  impossible_bet: '"Bet you ten bucks you can not catch that drop."',
  caught_holding_evidence: '"Maya caught Leo holding the bright red marker."',
  locked_in_or_out: '"The gym door clicked shut right behind us."',
  stolen_prize_missing: '"The gold trophy was gone before lunch even started."',
  secret_rule_broken: '"Rule one: never press the big blue button."',
  calm_comeback_tease: '"Sure, blame me. Let us check the phone video."',
  countdown_deadline: '"Five minutes left, and the cake was still raw."',
  direct_dialogue_cold_open: '"Stop! That is not your bike, dude."',
  funny_mistake_reveal: '"He grabbed the salt bag instead of the sugar."',
};

const OPENING_BLOCKING_PRESETS = [
  {mcSlot: 'left', mcPose: 'point', mcFace: 'smug', rivalSlot: 'right', rivalPose: 'shocked', rivalFace: 'woah', allySlot: 'back', allyPose: 'idle', allyFace: 'ohMy'},
  {mcSlot: 'center', mcPose: 'idle', mcFace: 'calmSmile', rivalSlot: 'left', rivalPose: 'angry', rivalFace: 'angry', allySlot: 'right', allyPose: 'think', allyFace: 'confused'},
  {mcSlot: 'right', mcPose: 'talk', mcFace: 'bigSmile', rivalSlot: 'left', rivalPose: 'crossedArms', rivalFace: 'hmph', allySlot: 'back', allyPose: 'wave', allyFace: 'happy'},
  {mcSlot: 'left', mcPose: 'think', mcFace: 'neutral', rivalSlot: 'center', rivalPose: 'point', rivalFace: 'smug', allySlot: 'right', allyPose: 'shocked', allyFace: 'shocked'},
  {mcSlot: 'center', mcPose: 'wave', mcFace: 'yeah', rivalSlot: 'right', rivalPose: 'scared', rivalFace: 'scared', allySlot: 'left', allyPose: 'laugh', allyFace: 'laugh'},
  {mcSlot: 'right', mcPose: 'crossedArms', mcFace: 'smug', rivalSlot: 'left', rivalPose: 'talk', rivalFace: 'angry', allySlot: 'back', allyPose: 'nod', allyFace: 'closedSmile'},
];

const SIMPLE_STORY_PROP_BANLIST = new Set([
  'molten_anvil_core',
  'prismatic_singularity_core',
  'plasma_breaker_core',
  'chrono_verdict_core',
]);

function applyOpeningClipPattern(cam, patternId) {
  if (!cam || !cam.start || !cam.end) return cam;
  const pattern = OPENING_CLIP_PATTERNS.find((p) => p.id === patternId);
  if (!pattern) return cam;
  const addVec = (base, delta) => [
    Number((base[0] + delta[0]).toFixed(2)),
    Number(Math.max(1.1, base[1] + delta[1]).toFixed(2)),
    Number((base[2] + delta[2]).toFixed(2)),
  ];
  const clampFov = (v) => Math.max(38, Math.min(68, Number(v.toFixed(1))));
  return {
    start: {
      pos: addVec(cam.start.pos, pattern.startOffset),
      lookAt: [
        cam.start.lookAt[0],
        Number((cam.start.lookAt[1] + pattern.lookAtYDelta).toFixed(2)),
        cam.start.lookAt[2],
      ],
      fov: clampFov(cam.start.fov + pattern.fovStartDelta),
    },
    end: {
      pos: addVec(cam.end.pos, pattern.endOffset),
      lookAt: [
        cam.end.lookAt[0],
        Number((cam.end.lookAt[1] + pattern.lookAtYDelta * 0.4).toFixed(2)),
        cam.end.lookAt[2],
      ],
      fov: clampFov(cam.end.fov + pattern.fovEndDelta),
    },
  };
}

function selectOpeningSignature(history, options = {}) {
  const recent = history.slice(-6);
  const last = history[history.length - 1] || {};
  const recentPatterns = new Set(recent.slice(-4).map((h) => h.openingClipPattern).filter(Boolean));
  const recentHooks = new Set(recent.map((h) => h.hookPattern).filter(Boolean));
  const recentSpeakers = new Set(recent.slice(-2).map((h) => h.openingSpeaker).filter(Boolean));
  const recentSfx = new Set(recent.slice(-3).map((h) => h.openingSfx).filter(Boolean));

  const patternPool = OPENING_CLIP_PATTERNS.filter(
    (p) => p.id !== last.openingClipPattern && !recentPatterns.has(p.id),
  );
  const openingClipPattern = pickRandom(
    patternPool.length > 0
      ? patternPool
      : OPENING_CLIP_PATTERNS.filter((p) => p.id !== last.openingClipPattern),
  );

  const hookPool = HOOK_PATTERNS.filter(
    (h) => h !== last.hookPattern && !recentHooks.has(h),
  );
  const targetHook = pickRandom(
    hookPool.length > 0 ? hookPool : HOOK_PATTERNS.filter((h) => h !== last.hookPattern),
  );

  const speakerCandidates = options.characterCount >= 3
    ? ['narrator', 'mc', 'rival', 'ally']
    : ['narrator', 'mc', 'rival'];
  const speakerPool = speakerCandidates.filter(
    (s) => s !== last.openingSpeaker && !recentSpeakers.has(s),
  );
  const openingSpeaker = pickRandom(
    speakerPool.length > 0
      ? speakerPool
      : speakerCandidates.filter((s) => s !== last.openingSpeaker),
  );

  const sfxPool = OPENING_SFX_POOL.filter(
    (s) => s !== last.openingSfx && !recentSfx.has(s),
  );
  const openingSfx = pickRandom(
    sfxPool.length > 0 ? sfxPool : OPENING_SFX_POOL.filter((s) => s !== last.openingSfx),
  );

  const blocking = pickRandom(OPENING_BLOCKING_PRESETS);

  return {
    openingClipPattern,
    targetHook,
    openingSpeaker,
    openingSfx,
    blocking,
    startCamera:
      options.cameraStyle === 'wide'
        ? 'establishingWide'
        : openingClipPattern.defaultCam,
  };
}

function wordSet(str) {
  return new Set(
    String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !['the', 'and', 'for', 'with', 'that', 'this', 'his', 'her', 'but', 'not', 'was', 'were', 'from', 'into', 'out', 'she', 'they', 'them', 'you', 'your', 'our'].includes(w)),
  );
}

function jaccardSimilarity(a, b) {
  const sa = wordSet(a);
  const sb = wordSet(b);
  if (sa.size === 0 || sb.size === 0) return 0;
  let inter = 0;
  for (const w of sa) {
    if (sb.has(w)) inter++;
  }
  return inter / (sa.size + sb.size - inter);
}

function sanitizeProceduralParts(rawParts) {
  if (!Array.isArray(rawParts)) return [];
  const validShapes = new Set(['box', 'cylinder', 'sphere', 'cone', 'torus', 'label']);
  return rawParts
    .filter((pt) => pt && typeof pt === 'object' && validShapes.has(pt.shape))
    .slice(0, 16)
    .map((pt) => ({
      shape: pt.shape,
      pos: Array.isArray(pt.pos) && pt.pos.length === 3
        ? [clampNum(pt.pos[0], -4, 4, 0), clampNum(pt.pos[1], -2, 6, 0.5), clampNum(pt.pos[2], -4, 4, 0)]
        : [0, 0.5, 0],
      ...(Array.isArray(pt.rot) && pt.rot.length === 3
        ? {rot: [clampNum(pt.rot[0], -6.28, 6.28, 0), clampNum(pt.rot[1], -6.28, 6.28, 0), clampNum(pt.rot[2], -6.28, 6.28, 0)]}
        : {}),
      size: Array.isArray(pt.size) && pt.size.length === 3
        ? [clampNum(pt.size[0], 0.04, 4.0, 0.8), clampNum(pt.size[1], 0.04, 4.0, 0.8), clampNum(pt.size[2], 0.04, 4.0, 0.8)]
        : [0.8, 0.8, 0.8],
      color: resolvePropColor(pt.color, '#94a3b8'),
      ...(Number.isFinite(Number(pt.roughness)) ? {roughness: clampNum(pt.roughness, 0.08, 1.0, 0.65)} : {}),
      ...(Number.isFinite(Number(pt.metalness)) ? {metalness: clampNum(pt.metalness, 0.0, 1.0, 0.08)} : {}),
      ...(typeof pt.emissive === 'string' && pt.emissive.trim() ? {emissive: resolvePropColor(pt.emissive, '#38bdf8')} : {}),
      ...(Number.isFinite(Number(pt.emissiveIntensity)) ? {emissiveIntensity: clampNum(pt.emissiveIntensity, 0, 2.2, 0.7)} : {}),
      ...(typeof pt.text === 'string' && pt.text.trim() ? {text: sanitizeText(pt.text, '').slice(0, 28)} : {}),
      ...(typeof pt.textColor === 'string' && pt.textColor.trim() ? {textColor: resolvePropColor(pt.textColor, '#ffffff')} : {}),
    }));
}

const VALID_FACES = [
  'happy',
  'closedSmile',
  'bigSmile',
  'calmSmile',
  'neutral',
  'simple',
  'smug',
  'yeah',
  'angry',
  'hmph',
  'crying',
  'scared',
  'ohMy',
  'woah',
  'shocked',
  'confused',
  'tired',
  'disgusted',
  'laugh',
];

const VALID_POSES = [
  'idle',
  'walk',
  'run',
  'talk',
  'wave',
  'shocked',
  'point',
  'sit',
  'think',
  'scared',
  'laugh',
  'angry',
  'sad',
  'nod',
  'crossedArms',
];

const VALID_SFX = [
  'gavel',
  'thud',
  'boom',
  'tick',
  'pop',
  'chime',
  'scan',
  'warn_beep',
  'alarm',
  'siren_short',
  'siren_full',
  'cuffs',
  'soft_drop',
  'finale_swell',
];

const BANNED_FORMULA_PATTERNS = [
  {name: 'bought_but_forgot', regex: /\bbought\b[\s\S]{0,60}\bforgot\b/i},
  {name: 'locked_but_forgot', regex: /\blocked\b[\s\S]{0,60}\bforgot\b/i},
  {name: 'not_knowing_owned', regex: /\bnot knowing\b[\s\S]{0,40}\b(owned|bought|ran|built)\b/i},
  {name: 'billionaire_takeover', regex: /\bbillionaire\b[\s\S]{0,60}\b(bought|vault|safe|framed|cafeteria|diner|bakery)\b/i},
  {name: 'forgot_the_vault_or_safe', regex: /\bforgot\b[\s\S]{0,35}\b(vault|safe|core|key|breaker)\b/i},
  {name: 'framed_me_for', regex: /\bframed me for\b/i},
];

function getRecentOverusedTerms(history) {
  const recent = history.slice(-12);
  const counts = new Map();
  const skip = new Set(['the', 'and', 'for', 'with', 'that', 'this', 'his', 'her', 'but', 'not', 'was', 'were', 'from', 'into', 'out', 'she', 'they', 'them', 'you', 'your', 'our', 'until', 'just', 'who', 'what', 'when', 'how', 'one', 'all']);
  for (const h of recent) {
    const words = new Set(
      String(h.title || '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 4 && !skip.has(w)),
    );
    for (const w of words) {
      counts.set(w, (counts.get(w) || 0) + 1);
    }
  }
  return [...counts.entries()]
    .filter(([, c]) => c >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([w]) => w);
}

function findOverusedTitleFormula(title, history) {
  const recentTitles = history.slice(-12).map((h) => String(h.title || ''));
  for (const pat of BANNED_FORMULA_PATTERNS) {
    if (!pat.regex.test(title)) continue;
    const recentHits = recentTitles.filter((t) => pat.regex.test(t)).length;
    if (recentHits >= 1) {
      return `${pat.name} (already used ${recentHits}x in last 12 videos)`;
    }
  }
  return null;
}

const GENRE_CATALOG = [
  {
    id: 'weird_school_rules',
    label: 'Weird Simple School Rules & Instant Chaos',
    preferredLocations: ['SchoolHallway', 'SchoolClassroom', 'SchoolExterior', 'CafeteriaInterior', 'SchoolBasement'],
    themes: [
      'in this school, the second you tell a lie, your hair turns bright red — and the principal just walked in with fire-red hair',
      'in this school, every time someone talks behind your back, a glowing crown rises over their head — and the nicest kid just hit the ceiling',
      'in this hallway, the floor turns slippery like ice if you feel guilty — and the teacher who blamed me cannot even stand up',
      'in this class, every fake friend makes a loud beep whenever they smile — and the whole front row just sounded like a fire alarm',
    ],
  },
  {
    id: 'weird_town_rules',
    label: 'Weird Town Laws & Wild Karma',
    preferredLocations: ['RobloxTown', 'MansionNeighborhood', 'MansionInterior', 'CourtroomInterior', 'RetroDiner'],
    themes: [
      'in this town, you only get 100 spoken words a day — and my rival wasted 99 of them insulting me right before the judge asked one question',
      'in this town, every broken promise drops one brick off your roof — and my best friend’s whole house just turned to dust',
      'in this town, shadows always tell the truth — so when the bully smiled and blamed me, his shadow pointed straight at himself',
      'in this diner, you pay with one childhood memory instead of cash — and the richest bully just forgot his own name',
    ],
  },
  {
    id: 'weird_night_rules',
    label: 'Weird 3 AM Rules & Creepy Twists',
    preferredLocations: ['DanielBedroom', 'SecretSleepBunker', 'SchoolBasement', 'ShadowForest', 'SubwayTrainCar'],
    themes: [
      'in this house, nobody is allowed to whisper after 11 PM — until someone whispered my exact secret from inside my locked closet',
      'in this building, you never press the top elevator button after midnight — because the door opens to whoever you lied to most',
      'on this train, if the lights blink three times, never look at the empty seat — my friend looked and saw himself sitting there',
      'in this basement, whatever you say out loud happens one minute later — and my rival just yelled that he was trapped forever',
    ],
  },
  {
    id: 'weird_status_rules',
    label: 'Weird Money/Status Rules & Humbled Bullies',
    preferredLocations: ['CafeteriaInterior', 'VIPLounge', 'MansionInterior', 'MansionNeighborhood', 'GrandMuseumHall'],
    themes: [
      'in this cafeteria, whoever gets caught bragging has to swap bank accounts with the janitor — and the richest kid just grabbed the mic',
      'in this mall, everything you steal turns 10 times heavier every minute — and the bully can barely lift the ring he tried to blame on me',
      'in this house, every fake compliment adds $100 to the bill — and my jealous cousin just bankrupted his own party',
      'in this town, your backpack only opens if you tell your biggest secret — and the class snitch panicked before opening his own bag',
    ],
  },
  {
    id: 'weird_bet_rules',
    label: 'Weird Games, Bets & Double-Twist Traps',
    preferredLocations: ['ArcadeHall', 'SchoolClassroom', 'SchoolHallway', 'GrandMuseumHall', 'BakeryInterior'],
    themes: [
      'in this arcade, whoever cheats shrinks one inch every round — until the loud champ vanished straight inside the coin slot',
      'in this classroom, whoever speaks first during the test gets the whole class’s lowest grade — and the teacher’s pet just yelled at me',
      'in this museum, every time someone takes a picture of something stolen, the thief freezes like a statue — and the guard just snapped a selfie',
      'in this bakery, the cake tastes bitter to whoever has a secret grudge — and the smiling best friend just spit it across the table',
    ],
  },
  {
    id: 'weird_social_rules',
    label: 'Weird Friendship Rules & Brutal Karma',
    preferredLocations: ['SchoolHallway', 'DanielBedroom', 'RooftopSunset', 'CafeteriaInterior', 'RetroDiner'],
    themes: [
      'in this town, a floating number shows how many people actually trust you — and the most popular kid just dropped from 500 to 0 in one sentence',
      'in this school, if you read someone else’s diary, your voice switches with theirs — and my rival just confessed in my own voice over the speaker',
      'in this town, you have to live inside your own lie for 24 hours — so the guy who claimed he owned a mansion just got locked out of his own shed',
      'in this group chat, every deleted message prints out on the hallway bulletin board — and my fake friend forgot the printer was turned on',
    ],
  },
];

const SKIN_TONES = ['#F2CCA8', '#E6B891', '#F5DEC9', '#D9A077', '#C6865C', '#F8DFC8'];

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function stripEmojis(text) {
  return String(text ?? '')
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizeText(text, fallback = '') {
  const cleaned = stripEmojis(text).replace(/[<>]/g, '').trim();
  return cleaned || fallback;
}

function countWords(text) {
  const trimmed = String(text ?? '').trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function clampNum(v, min, max, fallback) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

function sanitizeHex(v, fallback) {
  return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v.trim()) ? v.trim() : fallback;
}

const PROP_COLORS = {
  red: '#ef4444',
  crimson: '#dc2626',
  blue: '#3b82f6',
  navy: '#1e3a8a',
  cyan: '#06b6d4',
  sky: '#38bdf8',
  green: '#22c55e',
  emerald: '#10b981',
  lime: '#84cc16',
  gold: '#facc15',
  yellow: '#fde047',
  amber: '#f59e0b',
  orange: '#f97316',
  purple: '#a855f7',
  violet: '#7c3aed',
  pink: '#ec4899',
  white: '#f8fafc',
  silver: '#cbd5e1',
  gray: '#64748b',
  black: '#18181b',
  brown: '#7c4a26',
};

const PROP_SIZES = {
  tiny: 0.5,
  small: 0.75,
  normal: 1.0,
  medium: 1.0,
  big: 1.35,
  large: 1.35,
  huge: 1.75,
  giant: 2.2,
};

function resolvePropColor(v, fallback = '#38bdf8') {
  if (typeof v !== 'string') return fallback;
  const trimmed = v.trim();
  const named = PROP_COLORS[trimmed.toLowerCase()];
  if (named) return named;
  return sanitizeHex(trimmed, fallback);
}

function resolvePropScale(scale, size, fallback = 1.0) {
  if (scale !== undefined && scale !== null && Number.isFinite(Number(scale))) {
    return clampNum(scale, 0.4, 2.5, fallback);
  }
  if (typeof size === 'string') {
    const named = PROP_SIZES[size.trim().toLowerCase()];
    if (named) return named;
  }
  return fallback;
}

function sanitizeSceneProps(rawProps) {
  if (!Array.isArray(rawProps)) return [];
  return rawProps
    .filter((p) => p && typeof p === 'object' && VALID_MODULAR_PROPS.includes(p.type))
    .slice(0, 6)
    .map((p, idx) => {
      const defaults = [
        [-4.8, 0, -5.4],
        [4.8, 0, -5.4],
        [0, 0, -7.2],
        [-3.2, 0, -6.8],
        [3.2, 0, -6.8],
        [0, 0, -5.6],
      ];
      const defaultPos = defaults[idx % defaults.length];
      const rawPos = Array.isArray(p.position) && p.position.length === 3 ? p.position : defaultPos;
      let px = clampNum(rawPos[0], -7.5, 7.5, defaultPos[0]);
      const py = clampNum(rawPos[1], 0, 2.5, 0);
      let pz = clampNum(rawPos[2], -8.5, 3.0, defaultPos[2]);
      if (Math.abs(px) < 2.4 && pz > -4.2) {
        px = px < 0 ? -4.5 : 4.5;
        pz = -5.2;
      }
      const cleanParts = p.type === 'procedural_prop' ? sanitizeProceduralParts(p.parts) : [];
      const idleAnim = ['none', 'spin', 'bob', 'pulse'].includes(p.idleAnim) ? p.idleAnim : 'none';
      return {
        type: p.type,
        position: [px, py, pz],
        scale: resolvePropScale(p.scale, p.size, 1.0),
        color: resolvePropColor(p.color, '#38bdf8'),
        ...(typeof p.label === 'string' && p.label.trim() ? {label: sanitizeText(p.label, '').slice(0, 48)} : {}),
        ...(Array.isArray(p.lines) ? {lines: p.lines.slice(0, 5).map((l) => sanitizeText(l, '').slice(0, 40)).filter(Boolean)} : {}),
        ...(typeof p.showNeedle === 'boolean' ? {showNeedle: p.showNeedle} : {}),
        ...(Number.isFinite(Number(p.strawCount)) ? {strawCount: Math.round(clampNum(p.strawCount, 120, 1400, 600))} : {}),
        ...(Array.isArray(p.activeBeats) ? {activeBeats: p.activeBeats.filter((n) => Number.isInteger(Number(n))).map(Number)} : {}),
        ...(p.type === 'procedural_prop' && cleanParts.length > 0 ? {idleAnim, parts: cleanParts} : {}),
      };
    });
}

function sanitizeMonsters(rawMonsters) {
  if (!Array.isArray(rawMonsters)) return [];
  return rawMonsters
    .filter((m) => m && typeof m === 'object' && VALID_MONSTER_TYPES.includes(m.type))
    .slice(0, 2)
    .map((m, idx) => {
      const defaults = [
        [0, 0, -9.5],
        [4.5, 0, -10.5],
      ];
      const defPos = defaults[idx % defaults.length];
      const rawPos = Array.isArray(m.position) && m.position.length === 3 ? m.position : defPos;
      const rawRot = Array.isArray(m.rotation) && m.rotation.length === 3 ? m.rotation : [0, 0, 0];
      return {
        type: m.type,
        position: [
          clampNum(rawPos[0], -14, 14, defPos[0]),
          clampNum(rawPos[1], -1, 8, defPos[1]),
          clampNum(rawPos[2], -20, 2, defPos[2]),
        ],
        rotation: [
          clampNum(rawRot[0], -Math.PI, Math.PI, 0),
          clampNum(rawRot[1], -Math.PI, Math.PI, 0),
          clampNum(rawRot[2], -Math.PI, Math.PI, 0),
        ],
        scale: clampNum(m.scale, 0.5, 2.5, 1.0),
        ...(m.color ? {color: resolvePropColor(m.color, '#1c1917')} : {}),
        ...(m.magmaColor ? {magmaColor: resolvePropColor(m.magmaColor, '#ff5a1f')} : {}),
        ...(m.coreColor ? {coreColor: resolvePropColor(m.coreColor, '#38bdf8')} : {}),
        ...(m.armorColor ? {armorColor: resolvePropColor(m.armorColor, '#1e293b')} : {}),
        ...(typeof m.crown === 'boolean' ? {crown: m.crown} : {}),
      };
    });
}

function sanitizeVfx(rawVfx) {
  if (!Array.isArray(rawVfx)) return [];
  return rawVfx
    .filter((v) => v && typeof v === 'object' && VALID_VFX_TYPES.includes(v.type))
    .slice(0, 4)
    .map((v) => {
      const out = {type: v.type};
      if (Array.isArray(v.position) && v.position.length === 3) {
        out.position = [
          clampNum(v.position[0], -14, 14, 0),
          clampNum(v.position[1], 0, 12, 1.5),
          clampNum(v.position[2], -20, 6, -5),
        ];
      }
      if (Array.isArray(v.start) && v.start.length === 3) {
        out.start = [
          clampNum(v.start[0], -14, 14, 0),
          clampNum(v.start[1], 2, 24, 18),
          clampNum(v.start[2], -20, 6, -6),
        ];
      }
      if (Array.isArray(v.end) && v.end.length === 3) {
        out.end = [
          clampNum(v.end[0], -14, 14, 0),
          clampNum(v.end[1], 0, 12, 0),
          clampNum(v.end[2], -20, 6, -6),
        ];
      }
      if (Array.isArray(v.center) && v.center.length === 3) {
        out.center = [
          clampNum(v.center[0], -14, 14, 0),
          clampNum(v.center[1], 0, 14, 4),
          clampNum(v.center[2], -20, 6, -5),
        ];
      }
      if (v.scale !== undefined) out.scale = clampNum(v.scale, 0.3, 3.0, 1.0);
      if (v.radius !== undefined) out.radius = clampNum(v.radius, 0.5, 8.0, 2.5);
      if (v.color) out.color = resolvePropColor(v.color, '#38bdf8');
      if (v.coreColor) out.coreColor = resolvePropColor(v.coreColor, '#fef08a');
      if (v.glowColor) out.glowColor = resolvePropColor(v.glowColor, '#38bdf8');
      if (typeof v.verticalBeam === 'boolean') out.verticalBeam = v.verticalBeam;
      return out;
    });
}

const KNOWN_FEMALE_NAMES = new Set([
  'nora', 'maya', 'chloe', 'zoe', 'aria', 'lily', 'mia', 'emma', 'ava', 'sofia',
  'clara', 'hana', 'elena', 'ruby', 'jade', 'iris', 'luna', 'bella', 'sarah', 'kira',
]);
const KNOWN_MALE_NAMES = new Set([
  'kael', 'vex', 'pierre', 'leo', 'daniel', 'zane', 'kai', 'marcus', 'noah', 'lucas',
  'ethan', 'liam', 'axel', 'dante', 'cole', 'ryan', 'blake', 'tyler', 'owen', 'jude',
]);

function inferGenderHint(char) {
  const nameLower = String(char?.name || char?.defaultName || '').trim().toLowerCase();
  const idLower = String(char?.id || char?.presetId || '').trim().toLowerCase();
  const hair = String(char?.hair || '');
  const outfit = String(char?.outfit || '');
  if (
    KNOWN_FEMALE_NAMES.has(nameLower) ||
    /ally|girl|female|sister|queen|princess/.test(idLower) ||
    outfit === 'School_Blazer_Girl' ||
    hair === 'Cute_Girl' ||
    hair === 'Blonde_Bob'
  ) {
    return 'female';
  }
  if (
    KNOWN_MALE_NAMES.has(nameLower) ||
    /blindfold|blueeye|goldeye|crimson_rival|mayor|businessman|police|security|brother|king|prince/.test(idLower)
  ) {
    return 'male';
  }
  return 'neutral';
}

const LITERAL_NOUN_RULES = [
  {regex: /\bhaystack\b/i, propTypes: ['haystack_mountain']},
  {regex: /\bneedle\b/i, propTypes: ['glowing_needle', 'haystack_mountain']},
  {regex: /\bpitchfork\b/i, propTypes: ['pitchfork']},
  {regex: /\bspoon\b/i, propTypes: ['giant_spoon']},
  {regex: /\bpiano\b/i, propTypes: ['simple_piano']},
  {regex: /\bchalkboard\b|\bblackboard\b/i, propTypes: ['lore_chalkboard']},
  {regex: /\bshop stall\b|\bhay shop\b|\bmarket stall\b/i, propTypes: ['shop_stall']},
  {regex: /\blava\b|\bmagma\b/i, propTypes: ['lava_cracks']},
  {regex: /\bcrown\b/i, propTypes: ['crown']},
  {regex: /\bsword\b|\bblade\b/i, propTypes: ['sword', 'katana']},
  {regex: /\bcinder worm\b|\bgiant worm\b|\bworm\b/i, monsterTypes: ['cinder_worm']},
  {regex: /\bcalamity titan\b|\btitan\b/i, monsterTypes: ['calamity_titan']},
  {regex: /\bfireball\b/i, vfxTypes: ['fireball']},
  {regex: /\blightning\b|\bthunderbolt\b/i, vfxTypes: ['lightning']},
  {regex: /\brainstorm\b|\bpouring rain\b/i, vfxTypes: ['rain']},
  {regex: /\bmagic sigil\b|\brune circle\b/i, vfxTypes: ['magic_sigil']},
];

function validateNarrativeClarity(title, characters, boundedBeats, topSceneProps, storyboardBeats) {
  const warnings = [];
  const beat1Text = String(boundedBeats[0]?._sanitizedText || '').trim();
  if (/^(he|she|they|it|him|her|them)\b/i.test(beat1Text)) {
    warnings.push(
      `Beat 1 starts with an orphan pronoun ("${beat1Text.slice(0, 60)}"). Prefer naming the character or noun directly.`,
    );
  }

  // Gender / pronoun consistency check
  for (const ch of characters) {
    const gender = inferGenderHint(ch);
    if (gender === 'neutral' || !ch.name) continue;
    const escaped = ch.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wrongRe =
      gender === 'male'
        ? new RegExp(`\\b${escaped}\\b[^.!?]{0,40}\\b(she|her|hers|herself)\\b`, 'i')
        : new RegExp(`\\b${escaped}\\b[^.!?]{0,40}\\b(he|him|his|himself)\\b`, 'i');
    for (let i = 0; i < boundedBeats.length; i++) {
      const txt = boundedBeats[i]._sanitizedText;
      if (wrongRe.test(txt)) {
        warnings.push(
          `Possible pronoun mismatch on beat_${i + 1} for ${ch.name} (${gender}): "${txt}"`,
        );
      }
    }
  }

  // Literal Show-What-You-Say check against title + beat text
  const usedProps = new Set(topSceneProps.map((p) => p.type));
  const usedMonsters = new Set();
  const usedVfx = new Set();
  for (const sb of storyboardBeats) {
    for (const p of sb.sceneProps || []) usedProps.add(p.type);
    for (const m of sb.monsters || []) usedMonsters.add(m.type);
    for (const v of sb.vfx || []) usedVfx.add(v.type);
  }
  const combinedText = `${title} ${boundedBeats.map((b) => b._sanitizedText).join(' ')}`;
  for (const rule of LITERAL_NOUN_RULES) {
    if (!rule.regex.test(combinedText)) continue;
    const propOk = rule.propTypes ? rule.propTypes.some((t) => usedProps.has(t)) : false;
    const monsterOk = rule.monsterTypes ? rule.monsterTypes.some((t) => usedMonsters.has(t)) : false;
    const vfxOk = rule.vfxTypes ? rule.vfxTypes.some((t) => usedVfx.has(t)) : false;
    if (!propOk && !monsterOk && !vfxOk) {
      const expected = [
        ...(rule.propTypes || []),
        ...(rule.monsterTypes || []),
        ...(rule.vfxTypes || []),
      ].join('/');
      warnings.push(
        `Literal object check: script mentions ${rule.regex} but no matching visual (${expected}) was placed.`,
      );
    }
  }

  return warnings;
}

function repairJsonText(text) {
  let normalized = String(text ?? '')
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'");

  // Escape unescaped control characters inside JSON string literals
  let out = '';
  let inString = false;
  let escaped = false;
  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    if (escaped) {
      out += ch;
      escaped = false;
      continue;
    }
    if (ch === '\\' && inString) {
      out += ch;
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      out += ch;
      continue;
    }
    if (inString) {
      const code = ch.charCodeAt(0);
      if (ch === '\n') {
        out += '\\n';
        continue;
      }
      if (ch === '\r') {
        out += '\\r';
        continue;
      }
      if (ch === '\t') {
        out += '\\t';
        continue;
      }
      if (code < 0x20) {
        out += `\\u${code.toString(16).padStart(4, '0')}`;
        continue;
      }
    }
    out += ch;
  }

  // Strip trailing commas before } or ]
  return out.replace(/,\s*([}\]])/g, '$1');
}

function parseGeminiJson(rawText) {
  const withoutFences = String(rawText ?? '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  const tryParse = (str) => {
    try {
      return JSON.parse(str);
    } catch {
      return JSON.parse(repairJsonText(str));
    }
  };

  let parsed;
  try {
    parsed = tryParse(withoutFences);
  } catch {
    const start = withoutFences.indexOf('{');
    const end = withoutFences.lastIndexOf('}');
    if (start !== -1 && end > start) {
      parsed = tryParse(withoutFences.slice(start, end + 1));
    } else {
      throw new Error('Gemini returned invalid JSON');
    }
  }
  if (Array.isArray(parsed)) parsed = parsed[0];
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    if (!parsed.beats && parsed.story && typeof parsed.story === 'object') parsed = parsed.story;
    if (!parsed.beats && parsed.data && typeof parsed.data === 'object') parsed = parsed.data;
  }
  return parsed;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function pick(val, allowed, fallback) {
  return allowed.includes(val) ? val : fallback;
}

async function loadHistory() {
  try {
    const raw = await fs.readFile(HISTORY_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function saveHistory(history, entry) {
  const next = [...history, entry].slice(-50);
  await fs.writeFile(HISTORY_PATH, JSON.stringify(next, null, 2), 'utf8');
}

function selectGenreAndStart(history) {
  const forceGenre = process.env.FORCE_GENRE?.trim();
  const forceLocation = process.env.FORCE_LOCATION?.trim();
  const recentGenres = new Set(history.slice(-5).map((h) => h.genre));
  const recentStarts = new Set(history.slice(-16).map((h) => h.startLocation));
  const lastBaseStart = String(history[history.length - 1]?.startLocation || '').split('_')[0];
  const recentBaseStarts = new Set(
    history.slice(-3).map((h) => String(h.startLocation || '').split('_')[0]).filter(Boolean),
  );
  const recentLocs = new Set(history.slice(-8).flatMap((h) => h.locationsUsed || []));

  const genrePool =
    forceGenre && GENRE_CATALOG.some((g) => g.id === forceGenre)
      ? GENRE_CATALOG.filter((g) => g.id === forceGenre)
      : GENRE_CATALOG.filter((g) => !recentGenres.has(g.id));
  const genre = pickRandom(genrePool.length > 0 ? genrePool : GENRE_CATALOG);

  const realisticLocations = LOCATION_IDS.filter((id) => !BANNED_LOCATIONS.has(id.split('_')[0]));
  let startLocation;
  if (forceLocation && realisticLocations.includes(forceLocation)) {
    startLocation = forceLocation;
  } else if (forceLocation && BASE_LOCATION_IDS.includes(forceLocation) && !BANNED_LOCATIONS.has(forceLocation)) {
    const matchingVariants = realisticLocations.filter((id) => id.startsWith(`${forceLocation}_`));
    const freshVariants = matchingVariants.filter((id) => !recentStarts.has(id));
    startLocation = pickRandom(freshVariants.length > 0 ? freshVariants : matchingVariants);
  } else {
    const preferredVariants = realisticLocations.filter((id) =>
      genre.preferredLocations.some((base) => id === base || id.startsWith(`${base}_`)),
    );
    const notLastBase = (id) => id.split('_')[0] !== lastBaseStart;
    const notRecentBase = (id) => !recentBaseStarts.has(id.split('_')[0]);
    const freshPreferredBase = preferredVariants.filter(
      (id) => !recentStarts.has(id) && !recentLocs.has(id) && notRecentBase(id),
    );
    const freshPreferred = preferredVariants.filter(
      (id) => !recentStarts.has(id) && !recentLocs.has(id) && notLastBase(id),
    );
    const freshAll = realisticLocations.filter(
      (id) => !recentStarts.has(id) && !recentLocs.has(id) && notRecentBase(id),
    );
    const diffBasePreferred = preferredVariants.filter(notLastBase);
    const pool =
      freshPreferredBase.length > 0
        ? freshPreferredBase
        : freshPreferred.length > 0
          ? freshPreferred
          : freshAll.length > 0
            ? freshAll
            : diffBasePreferred.length > 0
              ? diffBasePreferred
              : preferredVariants.length > 0
                ? preferredVariants
                : realisticLocations;
    startLocation = pickRandom(pool);
  }
  if (!LOCATION_PRESETS[startLocation]) {
    startLocation = pickRandom(realisticLocations);
  }

  return {genre, startLocation};
}

const NON_HUMAN_NAME_SUFFIXES = new Set([
  'academy', 'prodigy', 'rival', 'ally', 'mc', 'hero', 'blindfold',
  'blueeye', 'goldeye', 'greeneye', 'crimson', 'shadow', 'knight', 'preset',
]);
const FALLBACK_HERO_NAMES = ['Kael', 'Leo', 'Kai', 'Noah', 'Lucas', 'Milo', 'Ezra', 'Arlo', 'Jude', 'Owen'];

function pickDefaultNameFromPreset(presetId, presetCfg) {
  if (presetCfg?.name && typeof presetCfg.name === 'string' && presetCfg.name.trim()) {
    return presetCfg.name.trim();
  }
  const parts = String(presetId || '').split('_').filter(Boolean);
  const last = parts[parts.length - 1] || '';
  if (last && !NON_HUMAN_NAME_SUFFIXES.has(last.toLowerCase())) {
    return last;
  }
  return pickRandom(FALLBACK_HERO_NAMES);
}

function selectCharacterPresets(history, count) {
  if (CHARACTER_PRESET_IDS.length === 0) return [];
  const recentPresets = new Set(history.slice(-10).flatMap((h) => h.presetsUsed || []));
  const chosen = [];
  const used = new Set();

  // Distinct Character Coding: default MC to one of the crisp Hero_* presets when available.
  const availableHeroIds = HERO_MC_PRESET_IDS.filter((id) => CHARACTER_PRESETS[id]);
  if (availableHeroIds.length > 0 && count >= 1) {
    const freshHeroes = availableHeroIds.filter((id) => !recentPresets.has(id));
    const mcId = pickRandom(freshHeroes.length > 0 ? freshHeroes : availableHeroIds);
    const mcCfg = CHARACTER_PRESETS[mcId];
    const defaultName = pickDefaultNameFromPreset(mcId, mcCfg);
    chosen.push({
      id: mcId,
      defaultName,
      bevelStyle: 'crisp',
      ...mcCfg,
    });
    used.add(mcId);
  }

  let pool = CHARACTER_PRESET_IDS.filter(
    (id) => !recentPresets.has(id) && !used.has(id),
  );
  if (pool.length < count - chosen.length) {
    pool = CHARACTER_PRESET_IDS.filter((id) => !used.has(id));
  }
  while (chosen.length < count && used.size < CHARACTER_PRESET_IDS.length) {
    const id = pickRandom(pool);
    if (!id || used.has(id)) {
      if (pool.every((p) => used.has(p))) break;
      continue;
    }
    used.add(id);
    const cfg = CHARACTER_PRESETS[id];
    const defaultName = pickDefaultNameFromPreset(id, cfg);
    chosen.push({
      id,
      defaultName,
      ...cfg,
    });
  }
  return chosen;
}

function resolveRuntimeOptions() {
  let parsedOpts = {};
  const rawOpts = process.env.OPTIONS_JSON?.trim();
  if (rawOpts) {
    try {
      const parsed = JSON.parse(rawOpts);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        parsedOpts = parsed;
      }
    } catch (err) {
      console.warn(`Invalid OPTIONS_JSON ignored: ${err?.message || err}`);
    }
  }

  const rawTone = (process.env.STORY_TONE || 'auto').trim().toLowerCase();
  const storyTone = VALID_STORY_TONES.includes(rawTone)
    ? rawTone
    : pickRandom(VALID_STORY_TONES);

  const rawDuration = (process.env.DURATION_PRESET || 'auto').trim().toLowerCase();
  const normalizedDuration = rawDuration === 'long_60s' ? 'standard_60s' : rawDuration;
  const durationKey = VALID_DURATION_PRESETS[normalizedDuration]
    ? normalizedDuration
    : 'standard_60s';
  const durationConfig = VALID_DURATION_PRESETS[durationKey];

  const rawCaption = (process.env.CAPTION_STYLE || 'classic_pop').trim().toLowerCase();
  const normalizedCaption = rawCaption === 'neon_cyan' ? 'crimson_punch' : rawCaption;
  const captionStyle = VALID_CAPTION_STYLES.includes(normalizedCaption)
    ? normalizedCaption
    : 'classic_pop';

  const rawTime = (process.env.TIME_OF_DAY || 'auto').trim().toLowerCase();
  const normalizedTime = rawTime === 'neon_night' ? 'night' : rawTime;
  const timeOfDay = VALID_TIME_OF_DAY.includes(normalizedTime) ? normalizedTime : 'auto';

  const rawVoice = (process.env.VOICE_STYLE || 'am_adam_helium').trim().toLowerCase();
  const voiceStyle = VALID_VOICE_STYLES.includes(rawVoice)
    ? rawVoice
    : 'am_adam_helium';

  const rawCharCount = Number(parsedOpts.character_count);
  const characterCount = Number.isFinite(rawCharCount)
    ? Math.min(4, Math.max(2, Math.round(rawCharCount)))
    : 3;

  const rawCameraStyle = typeof parsedOpts.camera_style === 'string'
    ? parsedOpts.camera_style.trim().toLowerCase()
    : 'dynamic';
  const cameraStyle = rawCameraStyle || 'dynamic';

  const rawEndingStyle = typeof parsedOpts.ending_style === 'string'
    ? parsedOpts.ending_style.trim().toLowerCase()
    : 'twist';
  const endingStyle = rawEndingStyle || 'twist';

  return {
    storyTone,
    durationPreset: durationKey,
    durationConfig,
    captionStyle,
    timeOfDay,
    voiceStyle,
    characterCount,
    cameraStyle,
    endingStyle,
  };
}

async function callGemini(apiKey, topicHint, genre, startLocation, history, options) {
  const {
    storyTone,
    durationConfig,
    timeOfDay,
    characterCount,
    cameraStyle,
    endingStyle,
    chosenPresets = [],
  } = options;
  const openingSig = selectOpeningSignature(history, {characterCount, cameraStyle});
  const {
    openingClipPattern,
    targetHook,
    openingSpeaker,
    openingSfx,
    blocking: openBlock,
    startCamera,
  } = openingSig;
  const hookExample = OPENING_HOOK_EXAMPLES[targetHook] || '"Wait a second — why is that door already open?"';
  const recentProps = new Set(history.slice(-10).flatMap((h) => h.propsUsed || []));
  const recentNames = new Set(history.slice(-15).flatMap((h) => h.characterNames || []));
  const recentTwists = new Set(history.slice(-6).map((h) => h.twistType).filter(Boolean));
  const overusedTerms = getRecentOverusedTerms(history);

  const twistPool = TWIST_TYPES.filter((t) => !recentTwists.has(t));
  const targetTwist = pickRandom(twistPool.length > 0 ? twistPool : TWIST_TYPES);

  const freshHeroPropLines = Object.entries(HERO_PROP_DESCRIPTIONS)
    .filter(([id]) => id === 'procedural_prop' || (!SIMPLE_STORY_PROP_BANLIST.has(id) && !recentProps.has(id)))
    .map(([id, desc]) => `  - ${id}: ${desc}`)
    .join('\n');

  const recentSummary = history
    .slice(-12)
    .map(
      (h) =>
        `- "${h.title}" (genre: ${h.genre}, start: ${h.startLocation}, twist: ${h.twistType || '?'}, props: ${(h.propsUsed || []).join('/') || 'none'}, names: ${(h.characterNames || []).join('/') || 'n/a'})`,
    )
    .join('\n');

  const charIdsDesc =
    characterCount === 2
      ? '2 named human characters: "mc" and "rival"'
      : characterCount === 4
        ? '4 named human characters: "mc", "rival", "ally", and "extra"'
        : '3 named human characters: "mc", "rival", and "ally"';

  const castPresetHint = chosenPresets.length > 0
    ? `Suggested character presets (keep distinct styles, names, and matching pronouns!):\n` +
      chosenPresets
        .map((p, idx) => {
          const role = ['mc', 'rival', 'ally', 'extra'][idx] || 'extra';
          const gender = inferGenderHint(p);
          const pronouns = gender === 'female' ? 'she/her' : gender === 'male' ? 'he/him' : 'they/them';
          return `- ${role}: presetId="${p.id}", name="${p.defaultName}", gender="${gender}" (${pronouns}), outfit="${p.outfit}", hair="${p.hair}", archetype="${p.archetype || 'human'}", bevelStyle="${role === 'mc' ? 'crisp' : p.bevelStyle || 'rounded'}"`;
        })
        .join('\n')
    : '';

  const realisticLocIds = LOCATION_IDS.filter((id) => !BANNED_LOCATIONS.has(id.split('_')[0]));
  const preferredVariants = realisticLocIds.filter(
    (id) =>
      id === startLocation ||
      genre.preferredLocations.some((base) => id.startsWith(`${base}_`)),
  );
  const extraVariants = realisticLocIds.filter((id) => !preferredVariants.includes(id)).slice(0, 15);
  const availableLocations = [...new Set([startLocation, ...preferredVariants.slice(0, 20), ...extraVariants])];

  const moodRule =
    timeOfDay === 'auto'
      ? 'Choose beat "mood" from "day", "sunset", "night", or "alert" to match the scene.'
      : `Keep beat "mood" aligned with "${timeOfDay === 'morning' ? 'day' : timeOfDay}" (unless a brief "alert" moment fits).`;

  const prompt = `You are a creative viral 9:16 Roblox Shorts director for ages 13-18.
Genre: ${genre.label} (${genre.id})
Story tone: ${storyTone}
Ending style: ${endingStyle}
Camera style: ${cameraStyle}
Story premise: ${topicHint}
ARCHETYPES ALLOWED: "human" ONLY. STRICTLY GROUNDED REAL-WORLD HUMAN STORIES — NEVER cyborgs, robots, androids, drones, holograms, lasers, aliens, sci-fi arenas, or futuristic gadgets!
${castPresetHint}

DO NOT REPEAT THESE RECENT VIDEOS (plot, props, names, twist, locations, title pattern, and visual vibe MUST be completely different):
${recentSummary || '(none yet)'}
Banned recent character names: ${[...recentNames].join(', ') || '(none)'}
Overused title words to AVOID reusing: ${overusedTerms.join(', ') || '(none)'}
BANNED OVERUSED TITLE/PLOT FORMULAS (do NOT write any variation of these!):
- "[Rich guy/Billionaire] bought my [place] but forgot [vault/safe/key]"
- "[Boss/Rival] locked [place/object] but forgot my [secret item]"
- "[Name] did X, not knowing [MC] owned Y"
- "framed me for [crime/stealing]" (unless the specific twist is genuinely fresh)
Target twist type for THIS story: "${targetTwist}"
Target opening hook style for THIS story: "${targetHook}"
REQUIRED UNIQUE OPENING FOR THIS VIDEO (must be different from the previous reel!):
- First speaker on beat 1: "${openingSpeaker}"
- First camera motion style: "${openingClipPattern.id}" (${openingClipPattern.label})
- First sound effect: "${openingSfx}"
- Example vibe ONLY (invent your own fresh line!): ${hookExample}

FRESH HERO SETPIECES (pick 2-4 that genuinely fit the plot — do NOT reuse recently used props!):
${freshHeroPropLines}

Also include top-level JSON fields:
- "premiseSummary": 1 short sentence summarizing the unique plot & payoff
- "twistType": "${targetTwist}"
- "hookPattern": "${targetHook}"
- "thumbnailBeatIndex": integer index (NOT 0 unless beat 0 is a huge prop reveal) pointing to the single most visually dramatic hero-prop / reveal beat for the YouTube/Instagram cover!
- "thumbnailReason": short phrase explaining why that beat pops as a thumbnail

WEIRD SIMPLE RULES STORYTELLING (MOST IMPORTANT — HIGH STAKES, SIMPLE WORDS!):
- Write a **scroll-stopping "Weird Simple Rule" story**: one bizarre, instantly clear rule everyone obeys (e.g., "one lie turns your hair bright red", "you only get 100 words a day", "never whisper after 11 PM", "shadows always tell the truth").
- Keep the English SUPER SIMPLE (5th-7th grade everyday words — phone, hair, lie, door, shadow, rule, voice, brick, bed, bag, word, red, freeze, clock), **NEVER** tame elementary-school morals (NO lost puppies, warm cookies, science posters, or "they became best friends").
- **STAKES + FALSE TURN + DOUBLE TWIST:**
  1. Beat 1 (Hook, 0-2s): Drop the weird rule + live trouble right NOW (< 12 words).
  2. Escalate (2-7s): Someone arrogant breaks the rule or frames the MC — the crowd laughs or doors lock.
  3. **FALSE TURN (~50-60%)**: Make it genuinely look like the MC is SCREWED and the rival won!
  4. **REAL TWIST (~75-85%)**: The weird rule snaps back on the rival (or the authority figure!) in a shocking, visual way — **show it, don't lecture it**. NEVER write exposition lines like "Because I painted the fake handle with blue ink!"
  5. Punchline / Loop (final beat): One sharp, unforgettable line (or chilling cliffhanger / cheeky question) that loops cleanly back into Beat 1.
- AVOID boring recycled evidence plots (NO "check his bag", NO "receipt proves it", NO "blue ink stain", NO "framed me with a fake crown").

STRICT RULES:
1. Beat 1 ("hook_1") MUST be < 12 words, dropping straight into the weird rule + live conflict (e.g., "In this school, one lie turns your hair bright red." or "Never whisper after midnight—my closet just did."). Use speaker "${openingSpeaker}", sfx "${openingSfx}", location "${startLocation}", and cameraPreset "${startCamera}". NEVER start with slow background exposition or "[Name] did X, not knowing Y...".
2. ANTI-CLUNK NARRATIVE & SPEAKER IDENTITY:
   - NEVER open Beat 1 with an orphan pronoun ("she/he/they/it") without naming or showing who/what it refers to!
   - Use characters' natural first names ONLY (e.g., "Kevin", "Sora", "Tessa"). NEVER describe characters by their clothes, tie, jacket, cardigan, or hair color in dialogue or narration (e.g. NEVER write "Kevin with the red tie" or "Sora in the beige cardigan" — viewers can already see them on screen!).
   - GENDER / NAME CONSISTENCY: Match each character's pronouns ("she/her" vs "he/him") strictly to their name/preset gender across EVERY beat. Never call a male rival "she" or vice versa!
3. Main Character ("mc") MUST be confident, happy, clever, and expressive (smug, bigSmile, yeah, calmSmile, closedSmile, laugh). Give MC "bevelStyle": "crisp" (distinct silhouette from rounded side/background characters).
   - ALWAYS alternate speakers cleanly between "mc" and "rival" (or "ally") so viewers know who is talking, and include at least 3-4 "establishingWide" 2-shots so BOTH characters are clearly seen together!
   - Keep "wearingShades": false unless the story explicitly needs sunglasses so eyes stay expressive and readable.
4. SIMPLE, EVERYDAY REAL-WORLD ENGLISH ONLY (ZERO SCI-FI OR FANCY JARGON):
   - Write at a 4th-6th grade reading level. Every word must be instantly clear when read out loud fast.
   - BANNED WORDS (never use these): cyborg, robot, android, drone, hologram, laser, sci-fi, futuristic, neon, cyber, spaceship, microchip, teleport, portal, time machine, alien, mech, mecha, exosuit, bionic, forcefield, force field, energy core, chrono, quantum, plasma, vortex, conduit, gimbal, polarity, velocity, calibrate, calibrated, alloy, syndicate, arrestor, damping, chassis, electromagnetic, cybernetic, nanotech, fusion, reactor, override, protocol, credits, enforcer droid, tribunal, leverage, conspiracy, forgery, embezzle, extort, jurisdiction, mortgage, auditor, compliance, manifest, subpoena, gala, prestigious, meticulous, unbeknownst, catastrophic, bureaucratic, simultaneously, elaborate.
   - BAD: "I calibrated the plasma core to invert engine polarity."
   - BAD: "He used elaborate leverage to sabotage my reputation at the gala."
   - GOOD: "I grabbed my spare key, unlocked the back door, and turned off the lights."
   - GOOD: "He lied to the boss about the cake, so I showed the receipt."
5. CHARACTER DESIGN:
   - Define ${charIdsDesc}.
   - Every character MUST have "archetype" (${VALID_ARCHETYPES.join(', ')}), varied "outfit" (${VALID_OUTFITS.join(', ')}), "hair" (${VALID_HAIRS.join(', ')}), optional "hatPath" (${VALID_HATS.slice(0, 14).join(', ')}), and "heightScale" (0.92 to 1.08).
   - Optional MC hero fields: "bevelStyle" ("crisp" for MC, "rounded" for side/background), "heroUniform" (${VALID_HERO_UNIFORMS.join(', ')}). Do NOT set "eyeColorPower" on normal human characters (it overlaps their facial expression eyes).
6. LITERAL SHOW-WHAT-YOU-SAY (3D Props, Monsters & VFX — NO floating numbers/cards/badges):
   - Every central concrete noun in the title/premise (e.g., haystack, needle, worm, lava, fireball, lightning, crown, sword, piano, spoon, chalkboard, shop) MUST appear explicitly in "sceneProps", "monsters", or "vfx" on the beats that mention it!
   - Callable "sceneProps" (${VALID_MODULAR_PROPS.join(', ')}): include 2 to 5 grounded props at top level or per beat. Customize "color" (named colors or "#RRGGBB") and "size" ("tiny"|"small"|"normal"|"big"|"huge"|"giant" or numeric "scale" 0.4–2.5). For ANY unique item not in the list, use type "procedural_prop" with "idleAnim" ("none"|"spin"|"bob"|"pulse") and "parts": up to 16 rounded shapes [{ "shape": "box"|"cylinder"|"sphere"|"cone"|"torus"|"label", "pos": [x,y,z], "size": [sx,sy,sz], "color": "#RRGGBB", "text": "optional label text", "emissive": "optional #RRGGBB" }].
   - Optional per-beat "monsters" (${VALID_MONSTER_TYPES.join(', ')}): e.g. [{"type": "cinder_worm", "position": [0, 0, -9.5], "scale": 1.1}].
   - Optional per-beat "vfx" (${VALID_VFX_TYPES.join(', ')}): e.g. [{"type": "fireball", "position": [0, 2.8, -5.5], "scale": 1.0}, {"type": "lightning", "start": [0, 18, -6], "end": [0, 0, -6]}].
   - Keep props outside the center walking corridor (e.g. [-4.6, 0, -5.0], [4.6, 0, -5.0], [-3.2, 0, -6.8], [3.2, 0, -6.8]) and flush on the floor (y = 0).
   - NEVER add floating head numbers, status cards, badges, or popups.
7. NO Unicode emojis anywhere. Clean English dialogue & narration only.
8. DURATION & PACING (${durationConfig.label}): Generate ${durationConfig.minBeatsPrompt} to ${durationConfig.maxBeatsPrompt} beats totaling roughly ${durationConfig.minWordsPrompt} to ${durationConfig.maxWordsPrompt} words across all beats! Aim for crisp 1.8-2.6s cuts on cinematic_90s/epic_120s.
9. Build a crisp 5-part arc across 2 to 4 different locations: Hook -> Escalation -> Twist -> Confrontation -> Payoff (${endingStyle} ending).
   - TINY MOVE -> HUGE CONSEQUENCE: Have the MC stay calm and make ONE small move (one tap, one sentence, one text, one step) that triggers a massive reaction from the rival, crowd, or room.
   - CALLBACK: Reuse one concrete prop or short phrase from Beat 1-2 in the twist/finale with a flipped meaning.
   - PRE-DROP BREATH: Keep the beat right before the "twist" short and punchy (~2-3s) so the music riser and drop land cleanly.
   - LOOP OPTION: When natural, make the final sentence flow smoothly back into Beat 1's opening hook/frame for higher rewatch rate.
10. ${moodRule}
11. Use ONLY these location IDs: ${availableLocations.join(', ')}.
12. Use ONLY these camera presets per beat: "establishingWide", "centerMedium", "leftMedium", "rightMedium". (Whenever a character speaks, frame that character's slot!)
13. Use ONLY these character slots: "center", "left", "right", "back". Each actor in a beat MUST have a DIFFERENT slot!
14. Use ONLY these poses: ${VALID_POSES.join(', ')}.
15. Use ONLY these faces: ${VALID_FACES.join(', ')}.
16. Use ONLY these sfx: ${VALID_SFX.join(', ')}.

Return ONLY valid JSON matching this structure (no markdown fences):
{
  "title": "Short punchy title under 70 chars",
  "description": "1-2 sentence caption with #roblox #robloxstory #shorts",
  "sceneProps": [
    {"type": "park_bench", "position": [-4.8, 0, -5.4], "scale": 1.0, "color": "#92400e"}
  ],
  "characters": [
    {"id": "mc", "name": "Kael", "archetype": "human", "bevelStyle": "crisp", "heroUniform": "academy_navy", "outfit": "Street_Hoodie_Green", "hair": "Black_Messy_Anime", "hatPath": null, "heightScale": 1.0, "wearingShades": false},
    {"id": "rival", "name": "Vex", "archetype": "human", "outfit": "Mayor_Tuxedo", "hair": "Bacon_Brown", "hatPath": null, "heightScale": 1.04, "wearingShades": false},
    {"id": "ally", "name": "Nora", "archetype": "human", "outfit": "School_Blazer_Girl", "hair": "Blonde_Bob", "hatPath": null, "heightScale": 0.96, "wearingShades": false}
  ],
  "beats": [
    {
      "id": "hook_1",
      "scene": "hook",
      "speaker": "${openingSpeaker}",
      "text": ${JSON.stringify(hookExample.replace(/^"|"$/g, ''))},
      "sfx": "${openingSfx}",
      "location": "${startLocation}",
      "mood": "${timeOfDay === 'auto' ? 'day' : timeOfDay === 'morning' ? 'day' : timeOfDay}",
      "cameraPreset": "${startCamera}",
      "mcSlot": "${openBlock.mcSlot}", "mcPose": "${openBlock.mcPose}", "mcFace": "${openBlock.mcFace}",
      "rivalSlot": "${openBlock.rivalSlot}", "rivalPose": "${openBlock.rivalPose}", "rivalFace": "${openBlock.rivalFace}",
      "allySlot": "${openBlock.allySlot}", "allyPose": "${openBlock.allyPose}", "allyFace": "${openBlock.allyFace}"
    }
  ]
}`;

  const modelsToTry = process.env.GEMINI_MODEL?.trim()
    ? [process.env.GEMINI_MODEL.trim()]
    : [
        'gemini-helium',
        'gemini-4-hydrogen',
        'gemini-3.8-flash',
        'gemini-3.6-flash',
        'gemini-3.5-flash-lite',
        'gemini-3.1-flash-lite',
      ];

  const thinkingLevelForModel = (model) => {
    // Medium thinking gives strong storytelling quality without hitting timeouts on 18-22 beat JSON
    if (model === 'gemini-helium' || model === 'gemini-4-hydrogen') return 'medium';
    return 'medium';
  };

  const maxAttemptsPerModel = 2;
  let lastErr = '';

  for (const model of modelsToTry) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    let useThinkingConfig = true;

    for (let attempt = 0; attempt < maxAttemptsPerModel; attempt++) {
      const thinkingLevel = thinkingLevelForModel(model);
      console.log(
        `Calling Gemini model: ${model} (attempt ${attempt + 1}/${maxAttemptsPerModel}, thinkingLevel=${useThinkingConfig ? thinkingLevel : 'default'})`,
      );
      try {
        const generationConfig = {
          temperature: 0.95,
          maxOutputTokens: 32768,
          responseMimeType: 'application/json',
          ...(useThinkingConfig ? {thinkingConfig: {thinkingLevel}} : {}),
        };
        const res = await fetch(url, {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          signal: AbortSignal.timeout(180000),
          body: JSON.stringify({
            contents: [{parts: [{text: prompt}]}],
            generationConfig,
          }),
        });

        if (!res.ok) {
          const errBody = await res.text();
          lastErr = `Gemini API failed for ${model} (${res.status}): ${errBody.slice(0, 400)}`;
          console.warn(lastErr);
          if (res.status === 400 && useThinkingConfig && /thinking/i.test(errBody)) {
            console.warn(`Retrying ${model} without thinkingConfig...`);
            useThinkingConfig = false;
            continue;
          }
          if (
            res.status === 400 ||
            res.status === 401 ||
            res.status === 403 ||
            res.status === 404 ||
            res.status === 429 ||
            res.status === 503
          ) {
            break;
          }
          if (attempt < maxAttemptsPerModel - 1) {
            await sleep(1200);
          }
          continue;
        }

        const data = await res.json();
        const candidate = data?.candidates?.[0];
        const finishReason = candidate?.finishReason || 'UNKNOWN';
        const blockReason = data?.promptFeedback?.blockReason || null;
        const usage = data?.usageMetadata || {};
        const parts = Array.isArray(candidate?.content?.parts)
          ? candidate.content.parts
          : [];
        const nonThoughtTexts = parts
          .filter((p) => p && !p.thought && typeof p.text === 'string' && p.text.trim())
          .map((p) => p.text);
        const rawText =
          nonThoughtTexts.length > 0
            ? nonThoughtTexts[nonThoughtTexts.length - 1]
            : parts.find((p) => typeof p?.text === 'string')?.text;
        if (!rawText) {
          const thoughtParts = parts.filter((p) => p?.thought).length;
          lastErr = `Gemini returned empty response for ${model} (finishReason=${finishReason}, blockReason=${blockReason || 'none'}, parts=${parts.length}, thoughtParts=${thoughtParts}, thoughtsTokens=${usage.thoughtsTokenCount ?? '?'}, outTokens=${usage.candidatesTokenCount ?? '?'})`;
          console.warn(lastErr);
          if (attempt < maxAttemptsPerModel - 1) {
            await sleep(1000);
          }
          continue;
        }
        if (finishReason !== 'STOP') {
          console.warn(
            `Gemini ${model} finished with finishReason=${finishReason} (thoughtsTokens=${usage.thoughtsTokenCount ?? '?'}, outTokens=${usage.candidatesTokenCount ?? '?'})`,
          );
        }

        const parsed = parseGeminiJson(rawText);
        const bannedJargonRe = /\b(cyborg\w*|robot\w*|android\w*|drone\w*|hologram\w*|laser\w*|sci-?fi|futuristic|cyber\w*|spaceship\w*|microchip\w*|teleport\w*|portal\w*|time machine|alien\w*|mech|mecha|exosuit\w*|bionic\w*|force\s?field\w*|energy core|chrono\w*|quantum|plasma|vortex|conduit|gimbal|polarity|velocity|calibrat\w*|alloy|syndicate|arrestor|damping|chassis|electromagnetic|nanotech|fusion|reactor|override|protocol|enforcer droid\w*|inverse arc|credits|tribunal|leverage|conspiracy|forgery|embezzl\w*|extort\w*|jurisdiction|mortgage|auditor|compliance|subpoena|gala|prestigious|meticulous|unbeknownst|catastrophic|bureaucratic|simultaneously)\b/gi;
        const allText = [parsed?.title || '', ...(Array.isArray(parsed?.beats) ? parsed.beats.map((b) => b?.text || '') : [])].join(' ');
        const jargonHits = [...new Set((allText.match(bannedJargonRe) || []).map((w) => w.toLowerCase()))];
        if (jargonHits.length > 0 && attempt < maxAttemptsPerModel - 1) {
          throw new Error(`Rejected complex/sci-fi words (${jargonHits.join(', ')}) — regenerating in simple everyday English`);
        }
        if (jargonHits.length > 0) {
          console.warn(`Warning: final attempt still contained jargon/complex words: ${jargonHits.join(', ')}`);
        }

        // Originality / anti-repetition gate (title similarity, premise similarity, AND title formula)
        const candTitle = String(parsed?.title || '');
        const candPremise = String(parsed?.premiseSummary || '');
        const recentForSim = history.slice(-30);
        const dupTitle = recentForSim.find((h) => jaccardSimilarity(candTitle, h.title) >= 0.45);
        const dupPremise = candPremise
          ? recentForSim.find((h) => h.premiseSummary && jaccardSimilarity(candPremise, h.premiseSummary) >= 0.42)
          : null;
        const dupFormula = findOverusedTitleFormula(candTitle, history);
        if ((dupTitle || dupPremise || dupFormula) && attempt < maxAttemptsPerModel - 1) {
          const dupRef = dupFormula
            ? `overused title formula "${dupFormula}"`
            : dupTitle
              ? `title "${dupTitle.title}"`
              : `premise "${dupPremise.title}"`;
          throw new Error(`Rejected repetitive story matching ${dupRef} — regenerating a fresh concept`);
        }
        if (dupFormula) {
          console.warn(`Warning: final attempt still used repeated formula: ${dupFormula}`);
        }

        return buildFilesFromGenerated(parsed, genre, startLocation, options, {
          targetTwist,
          targetHook,
          openingClipPattern: openingClipPattern.id,
          openingSpeaker,
          openingSfx,
          storyModel: model,
        });
      } catch (err) {
        lastErr = `Gemini request/validation error for ${model}: ${err?.message || err}`;
        console.warn(lastErr);
        const isTimeout = err?.name === 'TimeoutError' || err?.name === 'AbortError' || /timeout|aborted/i.test(String(err?.message || ''));
        if (isTimeout) {
          break;
        }
        if (attempt < maxAttemptsPerModel - 1) {
          await sleep(1200);
        }
      }
    }
  }

  throw new Error(lastErr || 'Gemini API failed');
}

function sanitizeCharacterDef(raw, fallbackId, fallbackName, defaultShades = false, presetConfig = null) {
  const hatPath =
    typeof raw?.hatPath === 'string' && VALID_HATS.includes(raw.hatPath)
      ? raw.hatPath
      : presetConfig?.hatPath && VALID_HATS.includes(presetConfig.hatPath)
        ? presetConfig.hatPath
        : null;

  const outfit = pick(
    raw?.outfit,
    VALID_OUTFITS,
    presetConfig?.outfit && VALID_OUTFITS.includes(presetConfig.outfit)
      ? presetConfig.outfit
      : pickRandom(VALID_OUTFITS),
  );
  const hair = pick(
    raw?.hair,
    VALID_HAIRS,
    presetConfig?.hair && VALID_HAIRS.includes(presetConfig.hair)
      ? presetConfig.hair
      : pickRandom(VALID_HAIRS),
  );

  const archetype = pick(
    raw?.archetype,
    VALID_ARCHETYPES,
    presetConfig?.archetype && VALID_ARCHETYPES.includes(presetConfig.archetype)
      ? presetConfig.archetype
      : 'human',
  );
  const bevelStyle =
    raw?.bevelStyle === 'crisp' || raw?.bevelStyle === 'rounded'
      ? raw.bevelStyle
      : presetConfig?.bevelStyle === 'crisp' || presetConfig?.bevelStyle === 'rounded'
        ? presetConfig.bevelStyle
        : fallbackId === 'mc'
          ? 'crisp'
          : 'rounded';
  const heroUniform = pick(
    raw?.heroUniform || presetConfig?.heroUniform,
    VALID_HERO_UNIFORMS,
    undefined,
  );
  // Only keep glowing eyeColorPower on non-human archetypes so human face PNGs never get double eyes
  const eyeColorPower =
    archetype !== 'human' &&
    typeof (raw?.eyeColorPower || presetConfig?.eyeColorPower) === 'string'
      ? sanitizeHex(raw?.eyeColorPower || presetConfig?.eyeColorPower, '') || undefined
      : undefined;
  const heroAccessory =
    presetConfig?.heroAccessory || raw?.heroAccessory || undefined;

  return {
    id: fallbackId,
    name: sanitizeText(raw?.name, presetConfig?.defaultName || fallbackName),
    presetId: presetConfig?.id || undefined,
    outfit,
    hair,
    hatPath,
    skinColor: sanitizeHex(raw?.skinColor, presetConfig?.skinColor || pickRandom(SKIN_TONES)),
    archetype,
    bevelStyle,
    ...(heroUniform ? {heroUniform} : {}),
    ...(eyeColorPower ? {eyeColorPower} : {}),
    ...(heroAccessory ? {heroAccessory} : {}),
    heightScale: clampNum(raw?.heightScale, 0.92, 1.12, 1.0),
    wearingShades: typeof raw?.wearingShades === 'boolean' ? raw.wearingShades : defaultShades,
    accentColor: presetConfig?.accentColor ? sanitizeHex(presetConfig.accentColor, '#1e293b') : undefined,
    outfitTrim: presetConfig?.outfitTrim
      ? typeof presetConfig.outfitTrim === 'string' || Array.isArray(presetConfig.outfitTrim)
        ? presetConfig.outfitTrim
        : {
            ...presetConfig.outfitTrim,
            accentColor: sanitizeHex(
              raw?.outfitTrim?.accentColor || presetConfig.accentColor,
              '#1e293b',
            ),
          }
      : {
          collar: true,
          belt: true,
          cuffs: fallbackId === 'mc',
          accentColor: sanitizeHex(raw?.outfitTrim?.accentColor, '#1e293b'),
        },
    details: presetConfig?.details || (fallbackId === 'mc' ? {watch: true} : undefined),
  };
}

export function buildFilesFromGenerated(gen, genre, startLocation, options = {}, meta = {}) {
  if (!gen || typeof gen !== 'object' || Array.isArray(gen)) {
    throw new Error('Generated story payload is not a JSON object');
  }

  const durationConfig =
    options.durationConfig || VALID_DURATION_PRESETS.standard_60s;
  const captionStyle = options.captionStyle || 'classic_pop';
  const timeOfDay = options.timeOfDay || 'auto';
  const voiceStyle = options.voiceStyle || 'am_adam_helium';
  const storyTone = options.storyTone || 'funny_savage';
  const cameraStyle = options.cameraStyle || 'dynamic';
  const characterCount = clampNum(options.characterCount, 2, 4, 3);

  const title = sanitizeText(gen.title, 'He Locked the Door... Big Mistake').slice(0, 90);
  const description = sanitizeText(
    gen.description,
    `${title} #roblox #robloxstory #shorts #reels`,
  ).slice(0, 4000);

  let mcDef = {};
  let rivalDef = {};
  let allyDef = {};
  let extraDef = null;
  if (Array.isArray(gen.characters)) {
    const rawChars = gen.characters.filter((c) => c && typeof c === 'object');
    mcDef = rawChars.find((c) => c.id === 'mc') || rawChars[0] || {};
    rivalDef = rawChars.find((c) => c.id === 'rival') || rawChars[1] || {};
    allyDef = rawChars.find((c) => c.id === 'ally') || rawChars[2] || {};
    extraDef = rawChars.find((c) => c.id === 'extra') || rawChars[3] || null;
  } else if (gen.characters && typeof gen.characters === 'object') {
    mcDef = gen.characters.mc || {};
    rivalDef = gen.characters.rival || {};
    allyDef = gen.characters.ally || {};
    extraDef = gen.characters.extra || null;
  }

  const chosenPresets = options.chosenPresets || [];
  const characters = [
    sanitizeCharacterDef(mcDef, 'mc', 'Kael', false, chosenPresets[0] || null),
    sanitizeCharacterDef(rivalDef, 'rival', 'Vex', false, chosenPresets[1] || null),
  ];
  if (characterCount >= 3) {
    characters.push(
      sanitizeCharacterDef(allyDef, 'ally', 'Nora', false, chosenPresets[2] || null),
    );
  }
  if (characterCount >= 4) {
    characters.push(
      sanitizeCharacterDef(extraDef || {}, 'extra', 'Zane', false, chosenPresets[3] || null),
    );
  }

  const ttsBeats = [];
  const storyboardBeats = [];

  const validBeats = Array.isArray(gen.beats)
    ? gen.beats.filter((b) => b && typeof b === 'object')
    : [];
  const rawBeats = validBeats.slice(0, durationConfig.maxBeatsHard);
  if (rawBeats.length < durationConfig.minBeatsHard) {
    throw new Error(
      `Too few beats generated: ${rawBeats.length} (need >= ${durationConfig.minBeatsHard} for ${durationConfig.id})`,
    );
  }

  let runningWords = 0;
  const boundedBeats = [];
  for (const b of rawBeats) {
    const text = sanitizeText(b.text, 'Wait until you see what happened next.');
    const wc = countWords(text);
    if (
      boundedBeats.length >= durationConfig.minBeatsHard &&
      runningWords + wc > durationConfig.maxWordsHard
    ) {
      break;
    }
    boundedBeats.push({...b, _sanitizedText: text});
    runningWords += wc;
  }
  if (runningWords < durationConfig.minWordsHard) {
    throw new Error(
      `Story too short (${runningWords} words; need >= ${durationConfig.minWordsHard} words for ${durationConfig.id})`,
    );
  }

  // Capability gate: allow monsters, demons, calamities, fireballs, lightning, and VFX.
  // Only reject unsupported high-speed vehicle chases or underwater/skydiving stunts.
  const UNSUPPORTED_CI_PATTERNS = [
    /\b(car chase|highway chase|motorcycle|helicopter|airplane|spaceship|rocket ship|submarine|shipwreck)\b/i,
    /\b(swimming|underwater|skydiving|flying through)\b/i,
  ];
  const fullScriptText = boundedBeats.map((b) => b._sanitizedText).join(' ');
  const hitUnsupported = UNSUPPORTED_CI_PATTERNS.find((re) => re.test(fullScriptText));
  if (hitUnsupported) {
    throw new Error(
      `Story rejected by CI capability gate (requires unsupported asset/stunt matching ${hitUnsupported}). Aborting instead of posting a low-quality reel.`,
    );
  }
  const knownLocCount = boundedBeats.filter((b) => Boolean(LOCATION_PRESETS[b.location])).length;
  if (knownLocCount / Math.max(1, boundedBeats.length) < 0.8) {
    throw new Error(
      `Story rejected by CI capability gate (only ${knownLocCount}/${boundedBeats.length} beats use verified 3D locations).`,
    );
  }

  const topSceneProps = sanitizeSceneProps(gen.sceneProps);
  const locationsUsed = new Set();
  const hasAlly = characterCount >= 3;
  const hasExtra = characterCount >= 4;
  let openingCameraPresetUsed = 'establishingWide';
  let openingSpeakerUsed = 'narrator';
  let openingSfxUsed = 'pop';
  const openingClipPattern =
    meta?.openingClipPattern || pickRandom(OPENING_CLIP_PATTERNS).id;

  boundedBeats.forEach((b, idx) => {
    const id = `beat_${idx + 1}`;
    const locId = LOCATION_PRESETS[b.location] ? b.location : startLocation;
    locationsUsed.add(locId);
    const preset = LOCATION_PRESETS[locId];

    const usedSlots = new Set();
    const claimSlot = (preferred, fallbackOrder) => {
      for (const s of [preferred, ...fallbackOrder]) {
        if (s && preset.slots[s] && !usedSlots.has(s)) {
          usedSlots.add(s);
          return s;
        }
      }
      return 'center';
    };

    const mcSlot = claimSlot(b.mcSlot, ['center', 'left', 'right', 'back']);
    const rivalSlot = claimSlot(b.rivalSlot, ['right', 'left', 'center', 'back']);
    const allySlot = hasAlly ? claimSlot(b.allySlot, ['left', 'back', 'right', 'center']) : null;
    const extraSlot = hasExtra ? claimSlot(b.extraSlot, ['back', 'right', 'left', 'center']) : null;

    const validSpeakers = ['narrator', 'mc', 'rival'];
    if (hasAlly) validSpeakers.push('ally');
    if (hasExtra) validSpeakers.push('extra');
    const speaker = validSpeakers.includes(b.speaker) ? b.speaker : 'narrator';
    const pitchBoost = speaker === 'rival' ? 0.96 : speaker === 'mc' ? 1.04 : 1.0;

    // Auto-lock camera to the active speaker's actual claimed slot so
    // speaking characters (especially ally/extra) are never hidden or mismatched.
    const slotBySpeaker = {
      mc: mcSlot,
      rival: rivalSlot,
      ally: allySlot,
      extra: extraSlot,
    };
    const slotToCam = {
      center: 'centerMedium',
      left: 'leftMedium',
      right: 'rightMedium',
      back: 'establishingWide',
    };
    const requestedCam = preset.cameras[b.cameraPreset] ? b.cameraPreset : 'establishingWide';
    const speakerSlot = speaker !== 'narrator' ? slotBySpeaker[speaker] : null;
    const lockedCamKey = speakerSlot ? slotToCam[speakerSlot] || 'establishingWide' : requestedCam;
    const camKey = preset.cameras[lockedCamKey] ? lockedCamKey : requestedCam;
    let cam = preset.cameras[camKey];
    const beatSfx = pick(b.sfx, VALID_SFX, 'pop');
    if (idx === 0) {
      openingCameraPresetUsed = camKey;
      openingSpeakerUsed = speaker;
      openingSfxUsed = beatSfx;
      cam = applyOpeningClipPattern(cam, openingClipPattern);
    }

    ttsBeats.push({
      id,
      scene: String(b.scene || (idx === 0 ? 'hook' : 'escalation')),
      speaker,
      text: b._sanitizedText,
      sfx: beatSfx,
      pitchBoost,
    });

    const sanitizeHeadNum = (v) => {
      if (v === undefined || v === null) return undefined;
      const s = sanitizeText(String(v), '').slice(0, 10);
      return s || undefined;
    };

    const actors = {
      mc: {
        pos: preset.slots[mcSlot].pos,
        rotY: preset.slots[mcSlot].rotY,
        pose: pick(b.mcPose, VALID_POSES, 'crossedArms'),
        face: pick(b.mcFace, VALID_FACES, 'smug'),
        ...(sanitizeHeadNum(b.mcHeadNumber) ? {headNumber: sanitizeHeadNum(b.mcHeadNumber), headNumberColor: sanitizeHex(b.mcHeadNumberColor, '#facc15')} : {}),
      },
      rival: {
        pos: preset.slots[rivalSlot].pos,
        rotY: preset.slots[rivalSlot].rotY,
        pose: pick(b.rivalPose, VALID_POSES, 'talk'),
        face: pick(b.rivalFace, VALID_FACES, 'angry'),
        ...(sanitizeHeadNum(b.rivalHeadNumber) ? {headNumber: sanitizeHeadNum(b.rivalHeadNumber), headNumberColor: sanitizeHex(b.rivalHeadNumberColor, '#ef4444')} : {}),
      },
    };
    if (hasAlly && allySlot) {
      actors.ally = {
        pos: preset.slots[allySlot].pos,
        rotY: preset.slots[allySlot].rotY,
        pose: pick(b.allyPose, VALID_POSES, 'idle'),
        face: pick(b.allyFace, VALID_FACES, 'neutral'),
        ...(sanitizeHeadNum(b.allyHeadNumber) ? {headNumber: sanitizeHeadNum(b.allyHeadNumber), headNumberColor: sanitizeHex(b.allyHeadNumberColor, '#38bdf8')} : {}),
      };
    }
    if (hasExtra && extraSlot) {
      actors.extra = {
        pos: preset.slots[extraSlot].pos,
        rotY: preset.slots[extraSlot].rotY,
        pose: pick(b.extraPose, VALID_POSES, 'idle'),
        face: pick(b.extraFace, VALID_FACES, 'neutral'),
        ...(sanitizeHeadNum(b.extraHeadNumber) ? {headNumber: sanitizeHeadNum(b.extraHeadNumber), headNumberColor: sanitizeHex(b.extraHeadNumberColor, '#a855f7')} : {}),
      };
    }

    const defaultMood =
      timeOfDay === 'auto'
        ? 'day'
        : timeOfDay === 'morning'
          ? 'day'
          : timeOfDay;
    const beatProps = sanitizeSceneProps(b.sceneProps);
    const beatMonsters = sanitizeMonsters(b.monsters);
    const beatVfx = sanitizeVfx(b.vfx);
    storyboardBeats.push({
      id,
      location: locId,
      mood: ['day', 'night', 'sunset', 'alert'].includes(b.mood)
        ? timeOfDay !== 'auto' && b.mood !== 'alert'
          ? defaultMood
          : b.mood
        : defaultMood,
      camera: cam,
      sceneProps: beatProps.length > 0 ? beatProps : topSceneProps,
      ...(beatMonsters.length > 0 ? {monsters: beatMonsters} : {}),
      ...(beatVfx.length > 0 ? {vfx: beatVfx} : {}),
      actors,
    });
  });

  const clarityWarnings = validateNarrativeClarity(
    title,
    characters,
    boundedBeats,
    topSceneProps,
    storyboardBeats,
  );
  for (const w of clarityWarnings) {
    console.warn(`[NarrativeClarity] ${w}`);
  }

  const bgSeedBase = Math.floor(10000 + Math.random() * 89000);
  const presetsUsed = characters.map((c) => c.presetId).filter(Boolean);
  const characterNames = characters.map((c) => c.name).filter(Boolean);
  const archetypesUsed = [...new Set(characters.map((c) => c.archetype || 'human'))];
  const propsUsed = [
    ...new Set([
      ...topSceneProps.map((p) => p.type),
      ...storyboardBeats.flatMap((b) => (Array.isArray(b.sceneProps) ? b.sceneProps.map((p) => p.type) : [])),
    ]),
  ].filter((t) => t !== 'procedural_prop');
  const maxBeatIdx = Math.max(0, storyboardBeats.length - 1);
  const rawThumbIdx = Number(gen?.thumbnailBeatIndex);
  const thumbnailBeatIndex = Number.isInteger(rawThumbIdx)
    ? Math.max(0, Math.min(maxBeatIdx, rawThumbIdx))
    : Math.min(maxBeatIdx, Math.max(1, Math.floor(maxBeatIdx * 0.45)));
  const thumbnailReason = sanitizeText(gen?.thumbnailReason, 'Peak reveal frame').slice(0, 100);
  const twistType = sanitizeText(gen?.twistType, meta?.targetTwist || 'swapped_object').slice(0, 48);
  const hookPattern = sanitizeText(gen?.hookPattern, meta?.targetHook || 'accused_in_public').slice(0, 48);
  const premiseSummary = sanitizeText(gen?.premiseSummary, '').slice(0, 220);
  const storyModel = sanitizeText(meta?.storyModel, 'unknown').slice(0, 64);

  return {
    ttsScript: {
      title,
      storyModel,
      captionStyle,
      timeOfDay,
      voiceStyle,
      storyTone,
      cameraStyle,
      beats: ttsBeats,
    },
    storyboard: {
      title,
      description,
      storyModel,
      genre: genre?.id || 'custom',
      captionStyle,
      timeOfDay,
      voiceStyle,
      storyTone,
      cameraStyle,
      bgSeedBase,
      thumbnailBeatIndex,
      thumbnailReason,
      twistType,
      hookPattern,
      openingClipPattern,
      openingSpeaker: openingSpeakerUsed,
      openingSfx: openingSfxUsed,
      premiseSummary,
      sceneProps: topSceneProps,
      characters,
      beats: storyboardBeats,
    },
    historyEntry: {
      timestamp: new Date().toISOString(),
      storyModel,
      genre: genre?.id || 'custom',
      startLocation: storyboardBeats[0]?.location || startLocation,
      locationsUsed: [...locationsUsed],
      presetsUsed,
      characterNames,
      propsUsed,
      archetypesUsed,
      twistType,
      hookPattern,
      openingClipPattern,
      openingSpeaker: openingSpeakerUsed,
      openingSfx: openingSfxUsed,
      timeOfDay,
      cameraOpening: openingCameraPresetUsed,
      thumbnailBeatIndex,
      premiseSummary,
      title,
    },
  };
}

async function main() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.log('GEMINI_API_KEY not set — keeping existing stories/dynamic-story.json');
    return;
  }

  const history = await loadHistory();
  const options = resolveRuntimeOptions();
  options.chosenPresets = selectCharacterPresets(history, options.characterCount);
  const {genre, startLocation} = selectGenreAndStart(history);
  const customTopic = process.env.CUSTOM_TOPIC?.trim();
  const topic = customTopic || pickRandom(genre.themes);

  console.log(
    `Generating Roblox Short [genre=${genre.id}, tone=${options.storyTone}, duration=${options.durationPreset}, start=${startLocation}, presets=${options.chosenPresets.map((p) => p.id).join(',')}] for topic: "${topic}"`,
  );
  const {ttsScript, storyboard, historyEntry} = await callGemini(
    apiKey,
    topic,
    genre,
    startLocation,
    history,
    options,
  );

  await fs.mkdir(path.join(ROOT, 'stories'), {recursive: true});
  await fs.mkdir(path.join(ROOT, 'src', 'data'), {recursive: true});

  await fs.writeFile(
    path.join(ROOT, 'stories', 'dynamic-story.json'),
    JSON.stringify(ttsScript, null, 2),
    'utf8',
  );
  await fs.writeFile(
    path.join(ROOT, 'src', 'data', 'dynamic-storyboard.json'),
    JSON.stringify(storyboard, null, 2),
    'utf8',
  );
  await saveHistory(history, historyEntry);

  console.log(
    `Generated "${ttsScript.title}" (${ttsScript.beats.length} beats, archetypes: ${historyEntry.archetypesUsed.join(', ')})`,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
