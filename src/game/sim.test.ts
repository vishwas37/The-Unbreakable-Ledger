import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyDamageToPlayer,
  areAllObjectivesDone,
  countCompletedObjectives,
  createGameSim,
  getHudSnapshot,
  stepGameSim,
  triggerEmpAndHack,
} from './sim';
import type { InputSnapshot } from './gameTypes';

const IDLE_INPUT: InputSnapshot = {
  moveX: 0,
  moveY: 0,
  aimWorldX: 0,
  aimWorldY: 0,
  hasPointerAim: false,
  dashJustPressed: false,
  empJustPressed: false,
};

test('player spawns safely and survives 4 seconds with zero input across all 4 stages', () => {
  for (let stage = 0; stage < 4; stage++) {
    const sim = createGameSim(stage, 'playing', 0, { bestScore: 0, highestUnlockedStage: 3 });
    for (let f = 0; f < 240; f++) {
      stepGameSim(sim, 1 / 60, IDLE_INPUT);
    }
    assert.equal(sim.player.hp, 3, `Stage ${stage + 1} spawn took damage with zero input`);
    assert.equal(sim.mode, 'playing');
  }
});

test('WASD movement advances player smoothly and respects wall & arena bounds', () => {
  const sim = createGameSim(0, 'playing', 0, { bestScore: 0, highestUnlockedStage: 0 });
  const startX = sim.player.x;

  for (let f = 0; f < 30; f++) {
    stepGameSim(sim, 1 / 60, { ...IDLE_INPUT, moveX: 1, moveY: 0 });
  }
  assert.ok(sim.player.x > startX + 80, 'Player should move right when holding right');

  // Push straight into left arena wall and confirm clamped inside boundary
  for (let f = 0; f < 180; f++) {
    stepGameSim(sim, 1 / 60, { ...IDLE_INPUT, moveX: -1, moveY: 0 });
  }
  assert.ok(sim.player.x >= 36 + sim.player.radius - 0.1, 'Player must stay inside outer walls');
});

test('Dash triggers high-speed burst, sets cooldown, and grants brief invulnerability', () => {
  const sim = createGameSim(0, 'playing', 0, { bestScore: 0, highestUnlockedStage: 0 });
  const startX = sim.player.x;

  stepGameSim(sim, 1 / 60, { ...IDLE_INPUT, moveX: 1, dashJustPressed: true });
  assert.ok(sim.player.dashTimer > 0, 'Dash timer should be active');
  assert.ok(sim.player.dashCooldown > 0, 'Dash cooldown should be engaged');

  // Damage must be ignored during active dash i-frames
  const damaged = applyDamageToPlayer(sim, sim.player.x + 20, sim.player.y);
  assert.equal(damaged, false, 'Player should have i-frames during dash');
  assert.equal(sim.player.hp, 3);

  for (let f = 0; f < 12; f++) {
    stepGameSim(sim, 1 / 60, IDLE_INPUT);
  }
  assert.ok(sim.player.x > startX + 95, 'Dash should cover rapid burst distance');
});

test('EMP pulse stuns guards and drones, and shielded enforcers block frontal EMP but fall to flanking', () => {
  const sim = createGameSim(2, 'playing', 0, { bestScore: 0, highestUnlockedStage: 2 });
  const enforcer = sim.enemies.find((e) => e.kind === 'enforcer')!;
  const guard = sim.enemies.find((e) => e.kind === 'guard')!;
  assert.ok(enforcer && guard);

  // Position Kavya directly in FRONT of enforcer (angle = PI -> facing left, so front is x - 60)
  enforcer.angle = Math.PI;
  sim.player.x = enforcer.x - 60;
  sim.player.y = enforcer.y;
  triggerEmpAndHack(sim);
  assert.notEqual(enforcer.aiState, 'stunned', 'Front riot shield must block frontal EMP');

  // Reset EMP cooldown, flank BEHIND enforcer (x + 60)
  sim.player.empCooldown = 0;
  sim.player.x = enforcer.x + 60;
  sim.player.y = enforcer.y;
  triggerEmpAndHack(sim);
  assert.equal(enforcer.aiState, 'stunned', 'Flanking behind shielded enforcer must stun them');

  // Reset EMP cooldown, stun guard
  sim.player.empCooldown = 0;
  sim.player.x = guard.x + 40;
  sim.player.y = guard.y;
  triggerEmpAndHack(sim);
  assert.equal(guard.aiState, 'stunned', 'EMP must stun patrol guard');
});

test('completing all Stage 1 objectives opens extraction and clears Stage 1', () => {
  const sim = createGameSim(0, 'playing', 0, { bestScore: 0, highestUnlockedStage: 0 });
  assert.equal(countCompletedObjectives(sim), 0);

  for (const obj of sim.objectives) {
    sim.player.x = obj.x;
    sim.player.y = obj.y;
    sim.player.empCooldown = 0;
    triggerEmpAndHack(sim);
  }

  assert.equal(areAllObjectivesDone(sim), true);
  assert.equal(getHudSnapshot(sim).extractionOpen, true);

  // Move Kavya into Raghav's extraction zone
  const ez = sim.level.extraction!;
  sim.player.x = ez.x + ez.w / 2;
  sim.player.y = ez.y + ez.h / 2;
  sim.hitstopTimer = 0;
  stepGameSim(sim, 1 / 60, IDLE_INPUT);

  assert.equal(sim.mode, 'stageclear');
  assert.ok(sim.frozenRunStats !== null);
  assert.ok(sim.score > 900);
});

test('Stage 4 requires all 4 Rural Hardware Keys before Vidhana Soudha Core triggers Crimson Wall victory', () => {
  const sim = createGameSim(3, 'playing', 1000, { bestScore: 1000, highestUnlockedStage: 3 });
  const core = sim.objectives.find((o) => o.kind === 'vidhana_core')!;
  assert.ok(core);

  // Trying to trigger Core early must NOT complete it
  sim.player.x = core.x;
  sim.player.y = core.y;
  triggerEmpAndHack(sim);
  assert.equal(core.completed, false, 'Vidhana Soudha Core stays locked until all 4 rural keys are plugged');

  // Plug all 4 rural keys
  for (const keyObj of sim.objectives.filter((o) => o.kind === 'rural_key')) {
    sim.player.x = keyObj.x;
    sim.player.y = keyObj.y;
    sim.player.empCooldown = 0;
    triggerEmpAndHack(sim);
  }
  assert.equal(sim.honestNodes, 24, 'Honest quorum must reach 24/42 after 4 rural keys');

  // Now hit the Vidhana Soudha Core
  sim.player.x = core.x;
  sim.player.y = core.y;
  sim.player.empCooldown = 0;
  triggerEmpAndHack(sim);

  assert.equal(sim.mode, 'victory');
  assert.equal(sim.crimsonProgress, 1);
  assert.ok(sim.frozenRunStats !== null);
});

test('taking 3 hits triggers defeat beat and transitions cleanly to gameover', () => {
  const sim = createGameSim(0, 'playing', 0, { bestScore: 0, highestUnlockedStage: 0 });

  for (let hit = 0; hit < 3; hit++) {
    sim.player.invulnTimer = 0;
    sim.hitstopTimer = 0;
    const applied = applyDamageToPlayer(sim, sim.player.x + 25, sim.player.y);
    assert.equal(applied, true);
  }

  assert.equal(sim.player.hp, 0);
  assert.ok(sim.defeatBeatTimer > 0);

  // Advance past defeat slow-mo beat
  for (let f = 0; f < 40; f++) {
    stepGameSim(sim, 1 / 60, IDLE_INPUT);
  }

  assert.equal(sim.mode, 'gameover');
  assert.equal(sim.frozenRunStats?.defeatReason, 'caught');
});
