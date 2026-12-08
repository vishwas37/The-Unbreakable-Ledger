export type GameMode =
  | 'title'
  | 'playing'
  | 'paused'
  | 'stageclear'
  | 'victory'
  | 'gameover';

export interface Vec2 {
  x: number;
  y: number;
}

export interface WallRect {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'building' | 'barricade' | 'glass' | 'pillar' | 'ambulance';
  label?: string;
}

export interface StreetLamp {
  x: number;
  y: number;
  wattage: 40 | 110;
  radius: number;
}

export interface PowerCable {
  points: Vec2[];
  color: 'amber' | 'emerald' | 'crimson';
}

export type ObjectiveKind =
  | 'node412'
  | 'grid_key'
  | 'relay'
  | 'ananya'
  | 'nvme'
  | 'cell'
  | 'uplink'
  | 'rural_key'
  | 'vidhana_core';

export interface ObjectiveDef {
  id: string;
  kind: ObjectiveKind;
  label: string;
  shortLabel: string;
  x: number;
  y: number;
  radius: number;
  points: number;
  radioSpeaker: string;
  radioLine: string;
  requiresAllOthers?: boolean;
}

export interface ObjectiveState extends ObjectiveDef {
  completed: boolean;
  pulsePhase: number;
}

export type EnemyKind = 'turret' | 'guard' | 'drone' | 'enforcer';
export type EnemyAiState = 'patrol' | 'telegraph' | 'attack' | 'chase' | 'recover' | 'stunned';

export interface EnemyDef {
  id: string;
  kind: EnemyKind;
  x: number;
  y: number;
  angle: number;
  patrol?: Vec2[];
  sweepArc?: number;
  sweepSpeed?: number;
  visionRange?: number;
  visionHalfAngle?: number;
}

export interface EnemyState {
  id: string;
  kind: EnemyKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  baseAngle: number;
  patrol: Vec2[];
  patrolIndex: number;
  sweepArc: number;
  sweepSpeed: number;
  sweepPhase: number;
  visionRange: number;
  visionHalfAngle: number;
  aiState: EnemyAiState;
  stateTimer: number;
  stunTimer: number;
  hitFlash: number;
  targetX: number;
  targetY: number;
  hasAttackToken: boolean;
  walkDist: number;
  koTimer: number;
}

export interface Projectile {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  color: string;
}

export interface EmpWave {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  drag: number;
}

export interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

export interface AfterImage {
  active: boolean;
  x: number;
  y: number;
  angle: number;
  alpha: number;
}

export interface FloatingPopup {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface ExtractionZone {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}

export interface LevelDefinition {
  stageIndex: number; // 0..3
  actLabel: string;
  title: string;
  kannadaTitle: string;
  clockLabel: string;
  objectiveSummary: string;
  openingSpeaker: string;
  openingLine: string;
  width: number;
  height: number;
  timeLimitSec: number;
  spawn: Vec2;
  spawnAngle: number;
  walls: WallRect[];
  lamps: StreetLamp[];
  cables: PowerCable[];
  objectives: ObjectiveDef[];
  enemies: EnemyDef[];
  extraction?: ExtractionZone; // Optional if final objective finishes stage directly (Stage 4 Crimson Wall)
}

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  hp: number;
  maxHp: number;
  invulnTimer: number;
  hitFlash: number;
  dashTimer: number;
  dashCooldown: number;
  dashMaxCooldown: number;
  dashDirX: number;
  dashDirY: number;
  dashBuffer: number;
  empCooldown: number;
  empMaxCooldown: number;
  empBuffer: number;
  scaleX: number;
  scaleY: number;
  walkDist: number;
  footstepAccum: number;
}

export interface CompanionState {
  active: boolean;
  name: string;
  x: number;
  y: number;
  angle: number;
  walkDist: number;
}

export interface InputSnapshot {
  moveX: number;
  moveY: number;
  aimWorldX: number;
  aimWorldY: number;
  hasPointerAim: boolean;
  dashJustPressed: boolean;
  empJustPressed: boolean;
}

export type SimEventKind =
  | 'footstep'
  | 'dash'
  | 'emp'
  | 'hack'
  | 'shield_clang'
  | 'telegraph'
  | 'shoot'
  | 'player_hit'
  | 'stage_clear'
  | 'crimson_breach'
  | 'game_over';

export interface SimEvent {
  kind: SimEventKind;
  intensity?: number;
}

export interface RadioBark {
  speaker: string;
  line: string;
  timer: number;
}

export interface RunStats {
  stageIndex: number;
  stageTitle: string;
  score: number;
  bestScore: number;
  timeElapsedSec: number;
  damageTaken: number;
  objectivesDone: number;
  objectivesTotal: number;
  honestNodes: number;
  defeatReason?: 'caught' | 'timeout';
}

export interface HudSnapshot {
  mode: GameMode;
  stageIndex: number;
  stageCount: number;
  actLabel: string;
  stageTitle: string;
  clockLabel: string;
  timeRemainingSec: number;
  hp: number;
  maxHp: number;
  score: number;
  bestScore: number;
  honestNodes: number;
  objectivesDone: number;
  objectivesTotal: number;
  extractionOpen: boolean;
  nearestObjectiveLabel: string;
  canInteractNow: boolean;
  dashReadyRatio: number; // 0..1
  empReadyRatio: number; // 0..1
  crimsonActive: boolean;
  radio: { speaker: string; line: string } | null;
  highestUnlockedStage: number;
}

export interface GameSimState {
  mode: GameMode;
  stageIndex: number;
  level: LevelDefinition;
  player: PlayerState;
  companion: CompanionState;
  objectives: ObjectiveState[];
  enemies: EnemyState[];
  projectiles: Projectile[];
  empWaves: EmpWave[];
  particles: Particle[];
  particleCursor: number;
  rain: RainDrop[];
  afterImages: AfterImage[];
  afterImageCursor: number;
  popups: FloatingPopup[];
  popupCursor: number;
  cameraX: number;
  cameraY: number;
  shakeTrauma: number;
  hitstopTimer: number;
  timeElapsedSec: number;
  timeRemainingSec: number;
  score: number;
  bestScore: number;
  damageTaken: number;
  stageDamageTaken: number;
  honestNodes: number;
  crimsonProgress: number; // 0..1 shockwave transition in Stage 4
  defeatBeatTimer: number;
  defeatReason: 'caught' | 'timeout' | null;
  radio: RadioBark | null;
  titlePanTime: number;
  highestUnlockedStage: number;
  pendingEvents: SimEvent[];
  frozenRunStats: RunStats | null;
}
