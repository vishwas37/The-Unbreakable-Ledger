import { LEVELS } from './levels';
import type {
  AfterImage,
  EmpWave,
  EnemyState,
  FloatingPopup,
  GameMode,
  GameSimState,
  HudSnapshot,
  InputSnapshot,
  LevelDefinition,
  ObjectiveState,
  Particle,
  Projectile,
  RainDrop,
  RunStats,
  SimEventKind,
  WallRect,
} from './gameTypes';

export const PROGRESS_STORAGE_KEY = 'unbreakable_ledger_action_v1';

const PARTICLE_POOL_SIZE = 240;
const PROJECTILE_POOL_SIZE = 28;
const EMP_WAVE_POOL_SIZE = 8;
const AFTERIMAGE_POOL_SIZE = 16;
const POPUP_POOL_SIZE = 24;
const RAIN_COUNT = 85;
const MAX_CONCURRENT_ATTACKERS = 3;

const PLAYER_SPEED = 275;
const PLAYER_ACCEL = 18;
const PLAYER_RADIUS = 16;
const DASH_SPEED = 740;
const DASH_DURATION = 0.18;
const DASH_COOLDOWN = 1.05;
const EMP_COOLDOWN = 1.7;
const EMP_RADIUS = 165;
const EMP_STUN_SEC = 3.1;
const INTERACT_RANGE = 105;

export interface SavedProgress {
  bestScore: number;
  highestUnlockedStage: number;
}

export function loadSavedProgress(): SavedProgress {
  if (typeof window === 'undefined') {
    return { bestScore: 0, highestUnlockedStage: 0 };
  }
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return { bestScore: 0, highestUnlockedStage: 0 };
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      bestScore: Math.max(0, Math.round(Number(parsed.bestScore) || 0)),
      highestUnlockedStage: Math.max(
        0,
        Math.min(LEVELS.length - 1, Math.round(Number(parsed.highestUnlockedStage) || 0))
      ),
    };
  } catch {
    return { bestScore: 0, highestUnlockedStage: 0 };
  }
}

export function persistProgress(progress: SavedProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function normalizeAngle(a: number): number {
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function segmentIntersectsRect(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  r: WallRect
): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dy = y2 - y1;

  const checks: Array<[number, number]> = [
    [-dx, x1 - r.x],
    [dx, r.x + r.w - x1],
    [-dy, y1 - r.y],
    [dy, r.y + r.h - y1],
  ];

  for (const [p, q] of checks) {
    if (Math.abs(p) < 1e-8) {
      if (q < 0) return false;
    } else {
      const t = q / p;
      if (p < 0) {
        if (t > t1) return false;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return false;
        if (t < t1) t1 = t;
      }
    }
  }
  return t0 <= t1;
}

export function hasLineOfSight(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  walls: WallRect[]
): boolean {
  for (let i = 0; i < walls.length; i++) {
    const w = walls[i];
    if (w.kind === 'glass') continue; // Glass blocks movement, not sightlines!
    if (segmentIntersectsRect(x1, y1, x2, y2, w)) return false;
  }
  return true;
}

export function resolveCircleWalls(
  entity: { x: number; y: number },
  radius: number,
  walls: WallRect[],
  worldW: number,
  worldH: number
): boolean {
  let hit = false;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < walls.length; i++) {
      const w = walls[i];
      const closestX = clamp(entity.x, w.x, w.x + w.w);
      const closestY = clamp(entity.y, w.y, w.y + w.h);
      const dx = entity.x - closestX;
      const dy = entity.y - closestY;
      const distSq = dx * dx + dy * dy;

      if (distSq < radius * radius) {
        hit = true;
        if (distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const overlap = radius - dist;
          entity.x += (dx / dist) * overlap;
          entity.y += (dy / dist) * overlap;
        } else {
          // Center inside rect — push out nearest edge
          const leftPen = entity.x - w.x;
          const rightPen = w.x + w.w - entity.x;
          const topPen = entity.y - w.y;
          const botPen = w.y + w.h - entity.y;
          const minPen = Math.min(leftPen, rightPen, topPen, botPen);
          if (minPen === leftPen) entity.x = w.x - radius;
          else if (minPen === rightPen) entity.x = w.x + w.w + radius;
          else if (minPen === topPen) entity.y = w.y - radius;
          else entity.y = w.y + w.h + radius;
        }
      }
    }
  }
  entity.x = clamp(entity.x, radius + 36, worldW - radius - 36);
  entity.y = clamp(entity.y, radius + 36, worldH - radius - 36);
  return hit;
}

function createParticlePool(): Particle[] {
  const pool: Particle[] = new Array(PARTICLE_POOL_SIZE);
  for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
    pool[i] = {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 2,
      life: 0,
      maxLife: 0.4,
      color: '#10B981',
      drag: 4,
    };
  }
  return pool;
}

function createProjectilePool(): Projectile[] {
  const pool: Projectile[] = new Array(PROJECTILE_POOL_SIZE);
  for (let i = 0; i < PROJECTILE_POOL_SIZE; i++) {
    pool[i] = {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      radius: 5,
      life: 0,
      color: '#EF4444',
    };
  }
  return pool;
}

function createEmpWavePool(): EmpWave[] {
  const pool: EmpWave[] = new Array(EMP_WAVE_POOL_SIZE);
  for (let i = 0; i < EMP_WAVE_POOL_SIZE; i++) {
    pool[i] = {
      active: false,
      x: 0,
      y: 0,
      radius: 0,
      maxRadius: EMP_RADIUS,
      life: 0,
      maxLife: 0.32,
      color: '#38BDF8',
    };
  }
  return pool;
}

function createAfterImagePool(): AfterImage[] {
  const pool: AfterImage[] = new Array(AFTERIMAGE_POOL_SIZE);
  for (let i = 0; i < AFTERIMAGE_POOL_SIZE; i++) {
    pool[i] = { active: false, x: 0, y: 0, angle: 0, alpha: 0 };
  }
  return pool;
}

function createPopupPool(): FloatingPopup[] {
  const pool: FloatingPopup[] = new Array(POPUP_POOL_SIZE);
  for (let i = 0; i < POPUP_POOL_SIZE; i++) {
    pool[i] = {
      active: false,
      x: 0,
      y: 0,
      vy: -36,
      text: '',
      color: '#10B981',
      life: 0,
      maxLife: 1,
    };
  }
  return pool;
}

function createRainPool(): RainDrop[] {
  const rain: RainDrop[] = new Array(RAIN_COUNT);
  for (let i = 0; i < RAIN_COUNT; i++) {
    rain[i] = {
      x: ((i * 173) % 1600),
      y: ((i * 251) % 1000),
      len: 12 + (i % 10),
      speed: 520 + (i % 5) * 65,
      alpha: 0.14 + (i % 4) * 0.05,
    };
  }
  return rain;
}

function instantiateEnemies(level: LevelDefinition): EnemyState[] {
  return level.enemies.map((def, idx) => ({
    id: def.id,
    kind: def.kind,
    x: def.x,
    y: def.y,
    vx: 0,
    vy: 0,
    radius: def.kind === 'enforcer' ? 21 : def.kind === 'turret' ? 15 : 16,
    angle: def.angle,
    baseAngle: def.angle,
    patrol: def.patrol ? def.patrol.map((p) => ({ ...p })) : [{ x: def.x, y: def.y }],
    patrolIndex: 0,
    sweepArc: def.sweepArc ?? 1.0,
    sweepSpeed: def.sweepSpeed ?? 1.1,
    sweepPhase: idx * 1.1,
    visionRange: def.visionRange ?? 240,
    visionHalfAngle: def.visionHalfAngle ?? (def.kind === 'drone' ? 0.55 : 0.42),
    aiState: 'patrol',
    stateTimer: 0,
    stunTimer: 0,
    hitFlash: 0,
    targetX: def.x,
    targetY: def.y,
    hasAttackToken: false,
    walkDist: 0,
    koTimer: 0,
  }));
}

function instantiateObjectives(level: LevelDefinition): ObjectiveState[] {
  return level.objectives.map((o, idx) => ({
    ...o,
    completed: false,
    pulsePhase: idx * 0.9,
  }));
}

export function createGameSim(
  stageIndex = 0,
  initialMode: GameMode = 'title',
  carryScore = 0,
  savedProgress?: SavedProgress
): GameSimState {
  const safeStage = clamp(Math.round(stageIndex), 0, LEVELS.length - 1);
  const level = LEVELS[safeStage];
  const progress = savedProgress ?? loadSavedProgress();

  return {
    mode: initialMode,
    stageIndex: safeStage,
    level,
    player: {
      x: level.spawn.x,
      y: level.spawn.y,
      vx: 0,
      vy: 0,
      radius: PLAYER_RADIUS,
      angle: level.spawnAngle,
      hp: 3,
      maxHp: 3,
      invulnTimer: 0,
      hitFlash: 0,
      dashTimer: 0,
      dashCooldown: 0,
      dashMaxCooldown: DASH_COOLDOWN,
      dashDirX: Math.cos(level.spawnAngle),
      dashDirY: Math.sin(level.spawnAngle),
      dashBuffer: 0,
      empCooldown: 0,
      empMaxCooldown: EMP_COOLDOWN,
      empBuffer: 0,
      scaleX: 1,
      scaleY: 1,
      walkDist: 0,
      footstepAccum: 0,
    },
    companion: {
      active: false,
      name: 'Ananya',
      x: level.spawn.x - 30,
      y: level.spawn.y,
      angle: 0,
      walkDist: 0,
    },
    objectives: instantiateObjectives(level),
    enemies: instantiateEnemies(level),
    projectiles: createProjectilePool(),
    empWaves: createEmpWavePool(),
    particles: createParticlePool(),
    particleCursor: 0,
    rain: createRainPool(),
    afterImages: createAfterImagePool(),
    afterImageCursor: 0,
    popups: createPopupPool(),
    popupCursor: 0,
    cameraX: level.spawn.x,
    cameraY: level.spawn.y,
    shakeTrauma: 0,
    hitstopTimer: 0,
    timeElapsedSec: 0,
    timeRemainingSec: level.timeLimitSec,
    score: carryScore,
    bestScore: Math.max(progress.bestScore, carryScore),
    damageTaken: 0,
    stageDamageTaken: 0,
    honestNodes: 20,
    crimsonProgress: 0,
    defeatBeatTimer: 0,
    defeatReason: null,
    radio: {
      speaker: level.openingSpeaker,
      line: level.openingLine,
      timer: 5.5,
    },
    titlePanTime: 0,
    highestUnlockedStage: Math.max(progress.highestUnlockedStage, safeStage),
    pendingEvents: [],
    frozenRunStats: null,
  };
}

function pushEvent(sim: GameSimState, kind: SimEventKind, intensity = 1): void {
  sim.pendingEvents.push({ kind, intensity });
}

export function spawnParticles(
  sim: GameSimState,
  x: number,
  y: number,
  count: number,
  color: string,
  minSpeed: number,
  maxSpeed: number,
  size = 3,
  life = 0.45
): void {
  for (let i = 0; i < count; i++) {
    const p = sim.particles[sim.particleCursor];
    sim.particleCursor = (sim.particleCursor + 1) % PARTICLE_POOL_SIZE;
    const angle = (Math.PI * 2 * i) / count + ((sim.particleCursor * 37) % 100) * 0.008;
    const spd = minSpeed + (((sim.particleCursor * 53) % 100) / 100) * (maxSpeed - minSpeed);
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = Math.cos(angle) * spd;
    p.vy = Math.sin(angle) * spd;
    p.size = size;
    p.life = life;
    p.maxLife = life;
    p.color = color;
    p.drag = 4.2;
  }
}

function spawnEmpWave(
  sim: GameSimState,
  x: number,
  y: number,
  maxRadius: number,
  color: string,
  maxLife = 0.34
): void {
  for (let i = 0; i < EMP_WAVE_POOL_SIZE; i++) {
    const w = sim.empWaves[i];
    if (!w.active) {
      w.active = true;
      w.x = x;
      w.y = y;
      w.radius = 12;
      w.maxRadius = maxRadius;
      w.life = maxLife;
      w.maxLife = maxLife;
      w.color = color;
      return;
    }
  }
}

function spawnAfterImage(sim: GameSimState, x: number, y: number, angle: number): void {
  const ai = sim.afterImages[sim.afterImageCursor];
  sim.afterImageCursor = (sim.afterImageCursor + 1) % AFTERIMAGE_POOL_SIZE;
  ai.active = true;
  ai.x = x;
  ai.y = y;
  ai.angle = angle;
  ai.alpha = 0.55;
}

function spawnPopup(sim: GameSimState, x: number, y: number, text: string, color: string): void {
  const pop = sim.popups[sim.popupCursor];
  sim.popupCursor = (sim.popupCursor + 1) % POPUP_POOL_SIZE;
  pop.active = true;
  pop.x = x;
  pop.y = y;
  pop.vy = -38;
  pop.text = text;
  pop.color = color;
  pop.life = 1.1;
  pop.maxLife = 1.1;
}

function spawnProjectile(
  sim: GameSimState,
  x: number,
  y: number,
  angle: number,
  speed: number,
  color: string
): void {
  for (let i = 0; i < PROJECTILE_POOL_SIZE; i++) {
    const proj = sim.projectiles[i];
    if (!proj.active) {
      proj.active = true;
      proj.x = x;
      proj.y = y;
      proj.vx = Math.cos(angle) * speed;
      proj.vy = Math.sin(angle) * speed;
      proj.radius = 5.5;
      proj.life = 2.2;
      proj.color = color;
      return;
    }
  }
}

export function countCompletedObjectives(sim: GameSimState): number {
  let c = 0;
  for (let i = 0; i < sim.objectives.length; i++) {
    if (sim.objectives[i].completed) c++;
  }
  return c;
}

export function isObjectiveAvailable(sim: GameSimState, obj: ObjectiveState): boolean {
  if (obj.completed) return false;
  if (!obj.requiresAllOthers) return true;
  for (let i = 0; i < sim.objectives.length; i++) {
    const other = sim.objectives[i];
    if (other.id !== obj.id && !other.completed) return false;
  }
  return true;
}

export function areAllObjectivesDone(sim: GameSimState): boolean {
  for (let i = 0; i < sim.objectives.length; i++) {
    if (!sim.objectives[i].completed) return false;
  }
  return true;
}

function countAttackTokensInUse(sim: GameSimState): number {
  let count = 0;
  for (let i = 0; i < sim.enemies.length; i++) {
    if (sim.enemies[i].hasAttackToken) count++;
  }
  return count;
}

function buildRunStats(sim: GameSimState, defeatReason?: 'caught' | 'timeout'): RunStats {
  const best = Math.max(sim.bestScore, sim.score);
  return {
    stageIndex: sim.stageIndex,
    stageTitle: sim.level.title,
    score: Math.round(sim.score),
    bestScore: Math.round(best),
    timeElapsedSec: Math.round(sim.timeElapsedSec),
    damageTaken: sim.stageDamageTaken,
    objectivesDone: countCompletedObjectives(sim),
    objectivesTotal: sim.objectives.length,
    honestNodes: sim.honestNodes,
    defeatReason,
  };
}

function triggerVictoryOrStageClear(sim: GameSimState): void {
  const timeBonus = Math.round(sim.timeRemainingSec * 12);
  const stealthBonus = sim.stageDamageTaken === 0 ? 400 : 0;
  sim.score += timeBonus + stealthBonus;
  sim.bestScore = Math.max(sim.bestScore, sim.score);

  const nextStage = Math.min(LEVELS.length - 1, sim.stageIndex + 1);
  sim.highestUnlockedStage = Math.max(sim.highestUnlockedStage, nextStage);
  persistProgress({
    bestScore: Math.round(sim.bestScore),
    highestUnlockedStage: sim.highestUnlockedStage,
  });

  sim.frozenRunStats = buildRunStats(sim);
  if (sim.stageIndex >= LEVELS.length - 1) {
    sim.mode = 'victory';
    sim.crimsonProgress = 1;
    pushEvent(sim, 'crimson_breach', 1);
  } else {
    sim.mode = 'stageclear';
    pushEvent(sim, 'stage_clear', 1);
  }
}

export function applyDamageToPlayer(
  sim: GameSimState,
  fromX: number,
  fromY: number,
  knockbackSpeed = 290
): boolean {
  const p = sim.player;
  if (p.invulnTimer > 0 || p.dashTimer > 0 || sim.defeatBeatTimer > 0 || sim.mode !== 'playing') {
    return false;
  }

  p.hp = Math.max(0, p.hp - 1);
  sim.damageTaken += 1;
  sim.stageDamageTaken += 1;
  p.invulnTimer = 0.95;
  p.hitFlash = 0.08;
  p.scaleX = 1.24;
  p.scaleY = 0.78;
  sim.hitstopTimer = 0.055;
  sim.shakeTrauma = Math.min(1, sim.shakeTrauma + 0.65);

  const dx = p.x - fromX;
  const dy = p.y - fromY;
  const dist = Math.hypot(dx, dy) || 1;
  p.vx = (dx / dist) * knockbackSpeed;
  p.vy = (dy / dist) * knockbackSpeed;

  spawnParticles(sim, p.x, p.y, 18, '#EF4444', 90, 290, 3.5, 0.5);
  spawnPopup(sim, p.x, p.y - 24, 'HIT!', '#EF4444');
  pushEvent(sim, 'player_hit', 1);

  if (p.hp <= 0) {
    sim.defeatBeatTimer = 0.48;
    sim.defeatReason = 'caught';
    sim.bestScore = Math.max(sim.bestScore, sim.score);
    persistProgress({
      bestScore: Math.round(sim.bestScore),
      highestUnlockedStage: sim.highestUnlockedStage,
    });
  }
  return true;
}

function completeObjective(sim: GameSimState, obj: ObjectiveState): void {
  obj.completed = true;
  sim.score += obj.points;
  sim.bestScore = Math.max(sim.bestScore, sim.score);
  sim.hitstopTimer = 0.048;
  sim.shakeTrauma = Math.min(1, sim.shakeTrauma + 0.42);

  if (obj.kind === 'ananya') {
    sim.companion.active = true;
    sim.companion.x = obj.x;
    sim.companion.y = obj.y;
  }

  if (obj.kind === 'rural_key') {
    sim.honestNodes = Math.min(24, sim.honestNodes + 1);
  }

  const burstColor =
    obj.kind === 'vidhana_core'
      ? '#EF4444'
      : obj.kind === 'ananya' || obj.kind === 'cell'
      ? '#34D399'
      : '#F59E0B';

  spawnParticles(sim, obj.x, obj.y, obj.kind === 'vidhana_core' ? 42 : 22, burstColor, 80, 320, 4, 0.65);
  spawnEmpWave(sim, obj.x, obj.y, obj.kind === 'vidhana_core' ? 520 : 140, burstColor, 0.45);
  spawnPopup(sim, obj.x, obj.y - 26, `+${obj.points} ${obj.shortLabel}`, burstColor);

  sim.radio = {
    speaker: obj.radioSpeaker,
    line: obj.radioLine,
    timer: 5.0,
  };

  if (obj.kind === 'vidhana_core') {
    sim.crimsonProgress = 0.05;
    sim.honestNodes = 24;
    // Stun all remaining enemies in the crimson shockwave
    for (let i = 0; i < sim.enemies.length; i++) {
      sim.enemies[i].aiState = 'stunned';
      sim.enemies[i].stunTimer = 6;
      sim.enemies[i].hasAttackToken = false;
    }
    triggerVictoryOrStageClear(sim);
  } else {
    pushEvent(sim, 'hack', 1);
  }
}

export function triggerEmpAndHack(sim: GameSimState): boolean {
  const p = sim.player;

  // 1) Check if an available objective is within generous interact range (always allowed even if EMP cooling!)
  let hackedAny = false;
  for (let i = 0; i < sim.objectives.length; i++) {
    const obj = sim.objectives[i];
    if (!isObjectiveAvailable(sim, obj)) continue;
    const dist = Math.hypot(obj.x - p.x, obj.y - p.y);
    if (dist <= INTERACT_RANGE + obj.radius * 0.5) {
      completeObjective(sim, obj);
      hackedAny = true;
      break;
    }
  }

  // 2) Fire EMP Shockwave if off cooldown
  if (p.empCooldown > 0) {
    return hackedAny;
  }

  p.empCooldown = p.empMaxCooldown;
  p.scaleX = 1.18;
  p.scaleY = 0.85;
  sim.shakeTrauma = Math.min(1, sim.shakeTrauma + 0.28);
  spawnEmpWave(sim, p.x, p.y, EMP_RADIUS, '#38BDF8', 0.32);
  spawnParticles(sim, p.x, p.y, 16, '#38BDF8', 110, 270, 3, 0.38);
  pushEvent(sim, 'emp', 1);

  // Disintegrate hostile projectiles caught in EMP ring
  for (let i = 0; i < sim.projectiles.length; i++) {
    const proj = sim.projectiles[i];
    if (!proj.active) continue;
    if (Math.hypot(proj.x - p.x, proj.y - p.y) <= EMP_RADIUS) {
      proj.active = false;
      spawnParticles(sim, proj.x, proj.y, 6, '#38BDF8', 40, 140, 2.5, 0.25);
    }
  }

  // Stun enemies in EMP radius (Shielded Enforcers block frontal EMP!)
  let hitEnemy = false;
  for (let i = 0; i < sim.enemies.length; i++) {
    const e = sim.enemies[i];
    const dx = e.x - p.x;
    const dy = e.y - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist > EMP_RADIUS + e.radius) continue;

    if (e.kind === 'enforcer' && e.aiState !== 'stunned') {
      // Check if player is in front of enforcer's riot shield (±75 deg)
      const angleFromEnforcerToPlayer = Math.atan2(p.y - e.y, p.x - e.x);
      const diff = Math.abs(normalizeAngle(angleFromEnforcerToPlayer - e.angle));
      if (diff < 1.25) {
        e.hitFlash = 0.06;
        spawnParticles(sim, e.x + Math.cos(e.angle) * 18, e.y + Math.sin(e.angle) * 18, 10, '#FBBF24', 90, 220, 3, 0.35);
        spawnPopup(sim, e.x, e.y - 26, 'SHIELDED! FLANK', '#FBBF24');
        pushEvent(sim, 'shield_clang', 1);
        continue;
      }
    }

    e.aiState = 'stunned';
    e.stunTimer = EMP_STUN_SEC;
    e.stateTimer = 0;
    e.hasAttackToken = false;
    e.hitFlash = 0.08;
    const pushDist = dist || 1;
    e.vx = (dx / pushDist) * 170;
    e.vy = (dy / pushDist) * 170;
    sim.score += 75;
    sim.bestScore = Math.max(sim.bestScore, sim.score);
    spawnParticles(sim, e.x, e.y, 12, '#38BDF8', 70, 210, 3, 0.42);
    spawnPopup(sim, e.x, e.y - 24, 'STUNNED +75', '#38BDF8');
    hitEnemy = true;
  }

  if (hitEnemy) {
    sim.hitstopTimer = Math.max(sim.hitstopTimer, 0.042);
  }
  return true;
}

function canEnemySeePlayer(sim: GameSimState, e: EnemyState): boolean {
  const p = sim.player;
  const dx = p.x - e.x;
  const dy = p.y - e.y;
  const dist = Math.hypot(dx, dy);
  if (dist > e.visionRange) return false;
  const angleToPlayer = Math.atan2(dy, dx);
  const diff = Math.abs(normalizeAngle(angleToPlayer - e.angle));
  if (diff > e.visionHalfAngle) return false;
  return hasLineOfSight(e.x, e.y, p.x, p.y, sim.level.walls);
}

function updateEnemies(sim: GameSimState, dt: number): void {
  const p = sim.player;
  const level = sim.level;

  for (let i = 0; i < sim.enemies.length; i++) {
    const e = sim.enemies[i];
    if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);

    // 1) Stunned state (shared across archetypes)
    if (e.aiState === 'stunned') {
      e.stunTimer -= dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.vx *= Math.exp(-8 * dt);
      e.vy *= Math.exp(-8 * dt);
      resolveCircleWalls(e, e.radius, level.walls, level.width, level.height);
      if (e.stunTimer <= 0) {
        e.aiState = 'patrol';
        e.stateTimer = 0;
      }
      continue;
    }

    const seesPlayer = sim.mode === 'playing' && canEnemySeePlayer(sim, e);
    const distToPlayer = Math.hypot(p.x - e.x, p.y - e.y);

    // =========================================================================
    // POLICY 1: CCTV TURRET (Oscillating Cone -> 0.55s Lock Telegraph -> Dart)
    // =========================================================================
    if (e.kind === 'turret') {
      if (e.aiState === 'patrol') {
        e.sweepPhase += dt * e.sweepSpeed;
        e.angle = e.baseAngle + Math.sin(e.sweepPhase) * e.sweepArc;
        if (seesPlayer && countAttackTokensInUse(sim) < MAX_CONCURRENT_ATTACKERS) {
          e.aiState = 'telegraph';
          e.stateTimer = 0.55;
          e.hasAttackToken = true;
          e.targetX = p.x;
          e.targetY = p.y;
          pushEvent(sim, 'telegraph', 0.8);
        }
      } else if (e.aiState === 'telegraph') {
        // Track player smoothly during lock-on
        const desired = Math.atan2(p.y - e.y, p.x - e.x);
        e.angle += normalizeAngle(desired - e.angle) * Math.min(1, dt * 8);
        e.targetX = p.x;
        e.targetY = p.y;
        e.stateTimer -= dt;
        if (!hasLineOfSight(e.x, e.y, p.x, p.y, level.walls) || distToPlayer > e.visionRange + 70) {
          e.aiState = 'patrol';
          e.hasAttackToken = false;
        } else if (e.stateTimer <= 0) {
          // Fire taser dart
          const fireAngle = Math.atan2(e.targetY - e.y, e.targetX - e.x);
          spawnProjectile(
            sim,
            e.x + Math.cos(fireAngle) * 18,
            e.y + Math.sin(fireAngle) * 18,
            fireAngle,
            450,
            '#F87171'
          );
          spawnParticles(sim, e.x + Math.cos(fireAngle) * 16, e.y + Math.sin(fireAngle) * 16, 6, '#F59E0B', 60, 160, 2.5, 0.25);
          pushEvent(sim, 'shoot', 0.8);
          e.aiState = 'recover';
          e.stateTimer = 0.9;
          e.hasAttackToken = false;
        }
      } else if (e.aiState === 'recover') {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) e.aiState = 'patrol';
      }
      continue;
    }

    // =========================================================================
    // POLICY 2: PATROL GUARD (Waypoint Walk -> Chase -> Baton Lunge Telegraph)
    // =========================================================================
    if (e.kind === 'guard') {
      if (e.aiState === 'patrol') {
        const wp = e.patrol[e.patrolIndex];
        const dx = wp.x - e.x;
        const dy = wp.y - e.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 10) {
          e.patrolIndex = (e.patrolIndex + 1) % e.patrol.length;
        } else {
          const spd = 88;
          e.vx = (dx / dist) * spd;
          e.vy = (dy / dist) * spd;
          e.x += e.vx * dt;
          e.y += e.vy * dt;
          e.walkDist += spd * dt;
          e.angle += normalizeAngle(Math.atan2(dy, dx) - e.angle) * Math.min(1, dt * 7);
        }
        if (seesPlayer) {
          e.aiState = 'chase';
          e.stateTimer = 3.2;
          e.targetX = p.x;
          e.targetY = p.y;
          spawnPopup(sim, e.x, e.y - 26, '!', '#F59E0B');
          pushEvent(sim, 'telegraph', 0.7);
        }
      } else if (e.aiState === 'chase') {
        if (seesPlayer) {
          e.targetX = p.x;
          e.targetY = p.y;
          e.stateTimer = 3.2;
        } else {
          e.stateTimer -= dt;
        }

        const dx = e.targetX - e.x;
        const dy = e.targetY - e.y;
        const dist = Math.hypot(dx, dy);

        if (distToPlayer < 88 && countAttackTokensInUse(sim) < MAX_CONCURRENT_ATTACKERS) {
          e.aiState = 'telegraph';
          e.stateTimer = 0.36;
          e.hasAttackToken = true;
          e.angle = Math.atan2(p.y - e.y, p.x - e.x);
          pushEvent(sim, 'telegraph', 0.9);
        } else if (dist > 10 && e.stateTimer > 0) {
          const spd = 152;
          e.vx = (dx / dist) * spd;
          e.vy = (dy / dist) * spd;
          e.x += e.vx * dt;
          e.y += e.vy * dt;
          e.walkDist += spd * dt;
          e.angle = Math.atan2(dy, dx);
        } else {
          e.aiState = 'patrol';
        }
      } else if (e.aiState === 'telegraph') {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          e.aiState = 'attack';
          e.stateTimer = 0.22;
          e.vx = Math.cos(e.angle) * 340;
          e.vy = Math.sin(e.angle) * 340;
        }
      } else if (e.aiState === 'attack') {
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.stateTimer -= dt;
        if (distToPlayer < e.radius + p.radius + 6) {
          applyDamageToPlayer(sim, e.x, e.y, 310);
        }
        if (e.stateTimer <= 0) {
          e.aiState = 'recover';
          e.stateTimer = 0.6;
          e.hasAttackToken = false;
        }
      } else if (e.aiState === 'recover') {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) e.aiState = 'patrol';
      }
      resolveCircleWalls(e, e.radius, level.walls, level.width, level.height);
      continue;
    }

    // =========================================================================
    // POLICY 3: HUNTER DRONE (Orbit -> 0.50s Laser Lock -> Line-of-Sight Charge)
    // =========================================================================
    if (e.kind === 'drone') {
      if (e.aiState === 'patrol') {
        const wp = e.patrol[e.patrolIndex];
        const dx = wp.x - e.x;
        const dy = wp.y - e.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 14) {
          e.patrolIndex = (e.patrolIndex + 1) % e.patrol.length;
        } else {
          const spd = 128;
          e.vx = (dx / dist) * spd;
          e.vy = (dy / dist) * spd;
          e.x += e.vx * dt;
          e.y += e.vy * dt;
          e.angle += normalizeAngle(Math.atan2(dy, dx) - e.angle) * Math.min(1, dt * 6);
        }
        if (seesPlayer && countAttackTokensInUse(sim) < MAX_CONCURRENT_ATTACKERS) {
          e.aiState = 'telegraph';
          e.stateTimer = 0.5;
          e.hasAttackToken = true;
          e.targetX = p.x;
          e.targetY = p.y;
          e.angle = Math.atan2(p.y - e.y, p.x - e.x);
          pushEvent(sim, 'telegraph', 1);
        }
      } else if (e.aiState === 'telegraph') {
        e.angle = Math.atan2(p.y - e.y, p.x - e.x);
        e.targetX = p.x;
        e.targetY = p.y;
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          e.aiState = 'attack';
          e.stateTimer = 0.44;
          e.vx = Math.cos(e.angle) * 465;
          e.vy = Math.sin(e.angle) * 465;
          pushEvent(sim, 'shoot', 0.9);
        }
      } else if (e.aiState === 'attack') {
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.stateTimer -= dt;
        if (distToPlayer < e.radius + p.radius + 4) {
          applyDamageToPlayer(sim, e.x, e.y, 340);
          e.stateTimer = 0;
        }
        const hitWall = resolveCircleWalls(e, e.radius, level.walls, level.width, level.height);
        if (hitWall || e.stateTimer <= 0) {
          if (hitWall) {
            spawnParticles(sim, e.x, e.y, 10, '#F59E0B', 70, 190, 2.5, 0.32);
          }
          e.aiState = 'recover';
          e.stateTimer = 0.8;
          e.hasAttackToken = false;
        }
        continue;
      } else if (e.aiState === 'recover') {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) e.aiState = 'patrol';
      }
      resolveCircleWalls(e, e.radius, level.walls, level.width, level.height);
      continue;
    }

    // =========================================================================
    // POLICY 4: SHIELDED ENFORCER (Front Riot Shield + Ground Shockwave Slam)
    // =========================================================================
    if (e.kind === 'enforcer') {
      if (e.aiState === 'patrol') {
        const wp = e.patrol[e.patrolIndex];
        const dx = wp.x - e.x;
        const dy = wp.y - e.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 12) {
          e.patrolIndex = (e.patrolIndex + 1) % e.patrol.length;
        } else {
          const spd = 72;
          e.x += (dx / dist) * spd * dt;
          e.y += (dy / dist) * spd * dt;
          e.walkDist += spd * dt;
          e.angle += normalizeAngle(Math.atan2(dy, dx) - e.angle) * Math.min(1, dt * 4.5);
        }
        if (seesPlayer) {
          e.aiState = 'chase';
          e.stateTimer = 4.0;
          e.targetX = p.x;
          e.targetY = p.y;
        }
      } else if (e.aiState === 'chase') {
        if (seesPlayer) {
          e.targetX = p.x;
          e.targetY = p.y;
          e.stateTimer = 3.5;
        } else {
          e.stateTimer -= dt;
        }
        const dx = e.targetX - e.x;
        const dy = e.targetY - e.y;
        const dist = Math.hypot(dx, dy);
        // Slow turn speed makes flanking genuinely rewarding!
        e.angle += normalizeAngle(Math.atan2(dy, dx) - e.angle) * Math.min(1, dt * 3.4);

        if (distToPlayer < 95 && countAttackTokensInUse(sim) < MAX_CONCURRENT_ATTACKERS) {
          e.aiState = 'telegraph';
          e.stateTimer = 0.56;
          e.hasAttackToken = true;
          pushEvent(sim, 'telegraph', 1);
        } else if (dist > 14 && e.stateTimer > 0) {
          const spd = 104;
          e.x += (dx / dist) * spd * dt;
          e.y += (dy / dist) * spd * dt;
          e.walkDist += spd * dt;
        } else {
          e.aiState = 'patrol';
        }
      } else if (e.aiState === 'telegraph') {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          // Ground shockwave slam!
          spawnEmpWave(sim, e.x, e.y, 108, '#F59E0B', 0.28);
          spawnParticles(sim, e.x, e.y, 16, '#F59E0B', 80, 220, 3, 0.4);
          sim.shakeTrauma = Math.min(1, sim.shakeTrauma + 0.35);
          if (distToPlayer < 105) {
            applyDamageToPlayer(sim, e.x, e.y, 350);
          }
          e.aiState = 'recover';
          e.stateTimer = 0.85;
          e.hasAttackToken = false;
        }
      } else if (e.aiState === 'recover') {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) e.aiState = 'patrol';
      }
      resolveCircleWalls(e, e.radius, level.walls, level.width, level.height);
    }
  }
}

function updateProjectiles(sim: GameSimState, dt: number): void {
  const p = sim.player;
  const walls = sim.level.walls;

  for (let i = 0; i < sim.projectiles.length; i++) {
    const proj = sim.projectiles[i];
    if (!proj.active) continue;
    proj.x += proj.vx * dt;
    proj.y += proj.vy * dt;
    proj.life -= dt;

    if (proj.life <= 0) {
      proj.active = false;
      continue;
    }

    // Wall collision
    let hitWall = false;
    for (let wIdx = 0; wIdx < walls.length; wIdx++) {
      const w = walls[wIdx];
      if (
        proj.x + proj.radius > w.x &&
        proj.x - proj.radius < w.x + w.w &&
        proj.y + proj.radius > w.y &&
        proj.y - proj.radius < w.y + w.h
      ) {
        hitWall = true;
        break;
      }
    }
    if (hitWall) {
      proj.active = false;
      spawnParticles(sim, proj.x, proj.y, 5, '#F59E0B', 40, 130, 2, 0.25);
      continue;
    }

    // Player hit check
    if (sim.mode === 'playing' && Math.hypot(proj.x - p.x, proj.y - p.y) < proj.radius + p.radius) {
      if (applyDamageToPlayer(sim, proj.x, proj.y, 240)) {
        proj.active = false;
      }
    }
  }
}

function updateVisualPools(sim: GameSimState, dt: number): void {
  // Decay shake trauma
  sim.shakeTrauma = Math.max(0, sim.shakeTrauma - dt * 1.9);

  // Update rain
  for (let i = 0; i < sim.rain.length; i++) {
    const r = sim.rain[i];
    r.x -= r.speed * 0.24 * dt;
    r.y += r.speed * dt;
    if (r.y > 1060) {
      r.y = -20;
      r.x = (r.x + 1680) % 1680;
    }
    if (r.x < -30) r.x += 1680;
  }

  // Update particles
  for (let i = 0; i < sim.particles.length; i++) {
    const pt = sim.particles[i];
    if (!pt.active) continue;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    const damp = Math.exp(-pt.drag * dt);
    pt.vx *= damp;
    pt.vy *= damp;
    pt.life -= dt;
    if (pt.life <= 0) pt.active = false;
  }

  // Update EMP waves
  for (let i = 0; i < sim.empWaves.length; i++) {
    const w = sim.empWaves[i];
    if (!w.active) continue;
    w.life -= dt;
    const progress = 1 - Math.max(0, w.life / w.maxLife);
    w.radius = 12 + (w.maxRadius - 12) * (1 - Math.pow(1 - progress, 3));
    if (w.life <= 0) w.active = false;
  }

  // Update afterimages
  for (let i = 0; i < sim.afterImages.length; i++) {
    const ai = sim.afterImages[i];
    if (!ai.active) continue;
    ai.alpha -= dt * 2.2;
    if (ai.alpha <= 0) ai.active = false;
  }

  // Update floating popups
  for (let i = 0; i < sim.popups.length; i++) {
    const pop = sim.popups[i];
    if (!pop.active) continue;
    pop.y += pop.vy * dt;
    pop.life -= dt;
    if (pop.life <= 0) pop.active = false;
  }

  // Objective pulse
  for (let i = 0; i < sim.objectives.length; i++) {
    sim.objectives[i].pulsePhase += dt * 3.2;
  }

  // Radio bark countdown
  if (sim.radio) {
    sim.radio.timer -= dt;
    if (sim.radio.timer <= 0) sim.radio = null;
  }
}

export function stepGameSim(sim: GameSimState, rawDt: number, input: InputSnapshot): void {
  const dt = Math.min(Math.max(rawDt, 0), 0.05);

  if (sim.mode === 'paused' || sim.mode === 'stageclear' || sim.mode === 'victory' || sim.mode === 'gameover') {
    updateVisualPools(sim, dt * 0.45);
    return;
  }

  // Title screen live world camera tour (ambient rainy Nava-Sima world pan!)
  if (sim.mode === 'title') {
    sim.titlePanTime += dt;
    updateVisualPools(sim, dt);
    // Patrol enemies gently in background while Kavya stays invulnerable
    updateEnemies(sim, dt);
    const cx = sim.level.width * 0.5 + Math.sin(sim.titlePanTime * 0.22) * 240;
    const cy = sim.level.height * 0.5 + Math.cos(sim.titlePanTime * 0.17) * 140;
    sim.cameraX += (cx - sim.cameraX) * Math.min(1, dt * 2.5);
    sim.cameraY += (cy - sim.cameraY) * Math.min(1, dt * 2.5);
    return;
  }

  // Always update visual juice pools in real dt (even during hitstop!)
  updateVisualPools(sim, dt);

  // Brief slow-mo defeat beat before modal opens
  if (sim.defeatBeatTimer > 0) {
    sim.defeatBeatTimer -= dt;
    if (sim.defeatBeatTimer <= 0) {
      sim.mode = 'gameover';
      sim.frozenRunStats = buildRunStats(sim, sim.defeatReason ?? 'caught');
      pushEvent(sim, 'game_over', 1);
    }
    return;
  }

  // Sim-level hitstop freeze (pauses entity physics briefly on heavy impacts)
  if (sim.hitstopTimer > 0) {
    sim.hitstopTimer = Math.max(0, sim.hitstopTimer - dt);
    return;
  }

  const p = sim.player;
  const level = sim.level;

  // Timers
  sim.timeElapsedSec += dt;
  sim.timeRemainingSec = Math.max(0, sim.timeRemainingSec - dt);
  if (sim.timeRemainingSec <= 0) {
    sim.defeatBeatTimer = 0.35;
    sim.defeatReason = 'timeout';
    sim.bestScore = Math.max(sim.bestScore, sim.score);
    persistProgress({
      bestScore: Math.round(sim.bestScore),
      highestUnlockedStage: sim.highestUnlockedStage,
    });
    return;
  }

  if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt);
  if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  if (p.empCooldown > 0) p.empCooldown = Math.max(0, p.empCooldown - dt);

  // Exponentially damp squash & stretch back to (1, 1)
  const scaleDamp = Math.exp(-14 * dt);
  p.scaleX = 1 + (p.scaleX - 1) * scaleDamp;
  p.scaleY = 1 + (p.scaleY - 1) * scaleDamp;

  // Input buffers (0.12s window so early presses never feel dropped)
  if (input.dashJustPressed) p.dashBuffer = 0.12;
  else if (p.dashBuffer > 0) p.dashBuffer = Math.max(0, p.dashBuffer - dt);

  if (input.empJustPressed) p.empBuffer = 0.12;
  else if (p.empBuffer > 0) p.empBuffer = Math.max(0, p.empBuffer - dt);

  // Normalize movement vector
  let mx = input.moveX;
  let my = input.moveY;
  const mLen = Math.hypot(mx, my);
  if (mLen > 1) {
    mx /= mLen;
    my /= mLen;
  }

  // Trigger buffered Dash
  if (p.dashBuffer > 0 && p.dashCooldown <= 0 && p.dashTimer <= 0) {
    p.dashBuffer = 0;
    p.dashTimer = DASH_DURATION;
    p.dashCooldown = p.dashMaxCooldown;
    if (mLen > 0.1) {
      p.dashDirX = mx;
      p.dashDirY = my;
    } else {
      p.dashDirX = Math.cos(p.angle);
      p.dashDirY = Math.sin(p.angle);
    }
    p.angle = Math.atan2(p.dashDirY, p.dashDirX);
    p.scaleX = 1.28;
    p.scaleY = 0.76;
    spawnParticles(sim, p.x, p.y, 8, '#34D399', 60, 190, 2.8, 0.3);
    pushEvent(sim, 'dash', 1);
  }

  // Trigger buffered EMP / Hack
  if (p.empBuffer > 0) {
    const fired = triggerEmpAndHack(sim);
    if (fired) {
      p.empBuffer = 0;
    }
  }

  // Movement integration
  if (p.dashTimer > 0) {
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    p.vx = p.dashDirX * DASH_SPEED;
    p.vy = p.dashDirY * DASH_SPEED;
    spawnAfterImage(sim, p.x, p.y, p.angle);
  } else {
    const targetVx = mx * PLAYER_SPEED;
    const targetVy = my * PLAYER_SPEED;
    const blend = 1 - Math.exp(-PLAYER_ACCEL * dt);
    p.vx += (targetVx - p.vx) * blend;
    p.vy += (targetVy - p.vy) * blend;

    if (mLen > 0.12) {
      const moveAngle = Math.atan2(my, mx);
      p.angle += normalizeAngle(moveAngle - p.angle) * Math.min(1, dt * 14);
    } else if (input.hasPointerAim) {
      const aimAngle = Math.atan2(input.aimWorldY - p.y, input.aimWorldX - p.x);
      p.angle += normalizeAngle(aimAngle - p.angle) * Math.min(1, dt * 12);
    }
  }

  const prevX = p.x;
  const prevY = p.y;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  resolveCircleWalls(p, p.radius, level.walls, level.width, level.height);

  const movedDist = Math.hypot(p.x - prevX, p.y - prevY);
  p.walkDist += movedDist;
  p.footstepAccum += movedDist;
  if (p.footstepAccum >= 62 && p.dashTimer <= 0) {
    p.footstepAccum = 0;
    pushEvent(sim, 'footstep', 0.4);
  }

  // Companion follow (Ananya in Stage 2!)
  if (sim.companion.active) {
    const c = sim.companion;
    const dx = p.x - c.x;
    const dy = p.y - c.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 44) {
      const followSpd = Math.min(265, (dist - 36) * 5.2);
      c.x += (dx / dist) * followSpd * dt;
      c.y += (dy / dist) * followSpd * dt;
      c.angle = Math.atan2(dy, dx);
      c.walkDist += followSpd * dt;
      resolveCircleWalls(c, 13, level.walls, level.width, level.height);
    }
  }

  // Touch-to-interact for super smooth, frictionless pickups & terminals
  for (let i = 0; i < sim.objectives.length; i++) {
    const obj = sim.objectives[i];
    if (!isObjectiveAvailable(sim, obj)) continue;
    const dist = Math.hypot(obj.x - p.x, obj.y - p.y);
    if (dist <= obj.radius + p.radius + 6) {
      completeObjective(sim, obj);
      break;
    }
  }

  // Check extraction zone once all objectives are complete
  if (sim.mode === 'playing' && level.extraction && areAllObjectivesDone(sim)) {
    const ez = level.extraction;
    if (
      p.x >= ez.x &&
      p.x <= ez.x + ez.w &&
      p.y >= ez.y &&
      p.y <= ez.y + ez.h
    ) {
      triggerVictoryOrStageClear(sim);
      return;
    }
  }

  // Update enemies & projectiles
  updateEnemies(sim, dt);
  updateProjectiles(sim, dt);

  // Smooth camera follow with subtle movement lead
  const targetCamX = p.x + p.vx * 0.14;
  const targetCamY = p.y + p.vy * 0.14;
  const camBlend = 1 - Math.exp(-8.5 * dt);
  sim.cameraX += (targetCamX - sim.cameraX) * camBlend;
  sim.cameraY += (targetCamY - sim.cameraY) * camBlend;
}

export function getHudSnapshot(sim: GameSimState): HudSnapshot {
  const p = sim.player;
  const objectivesDone = countCompletedObjectives(sim);
  const objectivesTotal = sim.objectives.length;
  const extractionOpen = Boolean(sim.level.extraction && areAllObjectivesDone(sim));

  let nearestLabel = extractionOpen && sim.level.extraction
    ? `REACH ${sim.level.extraction.label}`
    : sim.level.objectiveSummary;
  let minDist = Infinity;
  let canInteractNow = false;

  if (!extractionOpen) {
    for (let i = 0; i < sim.objectives.length; i++) {
      const obj = sim.objectives[i];
      if (!isObjectiveAvailable(sim, obj)) continue;
      const dist = Math.hypot(obj.x - p.x, obj.y - p.y);
      if (dist < minDist) {
        minDist = dist;
        nearestLabel = obj.label;
      }
      if (dist <= INTERACT_RANGE + obj.radius * 0.5) {
        canInteractNow = true;
      }
    }
  }

  return {
    mode: sim.mode,
    stageIndex: sim.stageIndex,
    stageCount: LEVELS.length,
    actLabel: sim.level.actLabel,
    stageTitle: sim.level.title,
    clockLabel: sim.level.clockLabel,
    timeRemainingSec: Math.ceil(sim.timeRemainingSec),
    hp: p.hp,
    maxHp: p.maxHp,
    score: Math.round(sim.score),
    bestScore: Math.round(sim.bestScore),
    honestNodes: sim.honestNodes,
    objectivesDone,
    objectivesTotal,
    extractionOpen,
    nearestObjectiveLabel: nearestLabel,
    canInteractNow,
    dashReadyRatio: clamp(1 - p.dashCooldown / p.dashMaxCooldown, 0, 1),
    empReadyRatio: clamp(1 - p.empCooldown / p.empMaxCooldown, 0, 1),
    crimsonActive: sim.crimsonProgress > 0,
    radio: sim.radio ? { speaker: sim.radio.speaker, line: sim.radio.line } : null,
    highestUnlockedStage: sim.highestUnlockedStage,
  };
}
