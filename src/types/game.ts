export type GameState =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'ROUND_SUMMARY'
  | 'GAME_OVER';

export type PlayerAvatarId = 'butterfly' | 'lionfish' | 'triggerfish';

export type StageId =
  | 'coral_cavern'
  | 'purple_ruins'
  | 'twilight_abyss'
  | 'endless';

export type SpeciesId =
  | 'boxfish'
  | 'snapper'
  | 'cichlid'
  | 'cuttlefish'
  | 'barracuda'
  | 'leopard_shark'
  | 'great_shark'
  | 'anglerfish';

export interface SpeciesDef {
  id: SpeciesId;
  nameVi: string;
  tier: number; // 1 = tiny, 2 = small, 3 = medium, 4 = large, 5 = apex
  baseRadius: number;
  baseSpeed: number;
  points: number;
  growthValue: number;
  canInk?: boolean;
  canStunTail?: boolean;
  isDeepGlow?: boolean;
}

export interface StageConfig {
  id: StageId;
  numberLabel: string;
  nameVi: string;
  subtitleVi: string;
  theme: 'turquoise' | 'purple' | 'abyss';
  defaultAvatar: PlayerAvatarId;
  targetGrowth: number;
  stageMarkers: [number, number]; // fractions [0..1] for tier 2 and tier 3 growth markers
  timeLimitSec: number | null; // null for endless
  hasPearlClam: boolean;
  hasFishingLure: boolean;
  hasCuttlefishInk: boolean;
  speciesPool: SpeciesId[];
}

export interface PlayerFish {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  facing: 1 | -1; // 1 = right, -1 = left
  tilt: number;
  tier: 1 | 2 | 3 | 4;
  radius: number;
  growth: number;
  ability: number; // 0..100
  dashTimer: number;
  invulnTimer: number;
  mouthOpenTimer: number;
  stunTimer: number;
  swimPhase: number;
  avatar: PlayerAvatarId;
}

export interface NpcFish {
  uid: number;
  species: SpeciesId;
  tier: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  tilt: number;
  radius: number;
  speed: number;
  swimPhase: number;
  mouthOpenTimer: number;
  stunTimer: number;
  inkCooldown: number;
  tailBiteCooldown: number;
  behavior: 'cruise' | 'flee' | 'chase';
  warningTimer: number;
}

export interface PearlClam {
  x: number;
  y: number;
  state: 'closed' | 'opening' | 'open' | 'closing';
  openAmount: number; // 0..1
  timer: number;
  hasPearl: boolean;
  pearlType: 'white' | 'gold';
}

export interface FishingLure {
  x: number;
  y: number;
  baseY: number;
  phase: number;
  active: boolean;
  timer: number;
}

export interface InkCloud {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export interface FloatingScore {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
}

export interface YummyBubble {
  x: number;
  y: number;
  species: SpeciesId;
  life: number;
  maxLife: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

export interface Bubble {
  x: number;
  y: number;
  vy: number;
  radius: number;
  wobblePhase: number;
  alpha: number;
}

export interface HudSnapshot {
  score: number;
  highScore: number;
  multiplier: number;
  frenzyActive: boolean;
  frenzyCombo: number;
  frenzyProgress: number; // 0..1 remaining time in combo
  growth: number;
  maxGrowth: number;
  stageMarkers: [number, number];
  playerTier: 1 | 2 | 3 | 4;
  lives: number;
  ability: number;
  dashActive: boolean;
  timeLeftSec: number | null;
  fishEaten: number;
  pearlsCollected: number;
  edibleSpecies: SpeciesId[];
  allStageSpecies: SpeciesId[];
  stageId: StageId;
  avatar: PlayerAvatarId;
}
