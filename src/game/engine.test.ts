import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyGmResponse,
  countHonestNodes,
  countProxyNodes,
  createInitialState,
  DEADLINE_MINUTES,
  deserializeState,
  evaluateEnding,
  executeLocalTerminalCommand,
  formatSimpleTime,
  formatTimeRemaining,
  heatToDangerLevel,
  serializeState,
} from './engine';
import type { GmTurnPayload } from './types';

function makePayload(overrides: Partial<GmTurnPayload> = {}): GmTurnPayload {
  return {
    minutesElapsedDelta: 45,
    dangerLevel: 'LOW',
    location: 'Panic Kiosk Node 412',
    locationId: 'node-412',
    act: 1,
    paragraphs: [
      'Rain drums on the blue tin hoarding as you inspect the kiosk.',
      'Raghav shakes his head—"Ayyo Kavya, nodi that thumb smear!"',
    ],
    choices: [
      { id: 'a1', label: 'Smash the scanner with your ThinkPad', category: 'Action / Investigate' },
      { id: 'a2', label: 'Check the BESCOM wattage API', category: 'Tech / Audit' },
      { id: 'a3', label: 'Calm Raghav down in Kannada', category: 'Talk / Kannada Charm' },
    ],
    ...overrides,
  };
}

test('initial state starts at 11:15 PM, Act 1, LOW danger, 0/4 core clues, and 20/42 honest nodes', () => {
  const state = createInitialState();
  assert.equal(state.nodes.length, 42);
  assert.equal(countHonestNodes(state.nodes), 20);
  assert.equal(countProxyNodes(state.nodes), 22);
  assert.equal(formatSimpleTime(state.elapsedMinutes), '11:15 PM');
  assert.equal(formatTimeRemaining(state.elapsedMinutes), '9h 45m');
  assert.equal(state.act, 1);
  assert.equal(state.dangerLevel, 'LOW');
  assert.equal(state.coreClues.length, 0);
  assert.equal(state.turns[0].choices.length, 3);
});

test('12-hour clock crosses midnight cleanly and reaches 09:00 AM at 585 minutes', () => {
  assert.equal(formatSimpleTime(45), '12:00 AM');
  assert.equal(formatSimpleTime(105), '01:00 AM');
  assert.equal(formatSimpleTime(DEADLINE_MINUTES), '09:00 AM');
  assert.equal(formatTimeRemaining(DEADLINE_MINUTES), '0h 00m');
});

test('danger levels map cleanly to LOW, MEDIUM, and HIGH', () => {
  assert.equal(heatToDangerLevel(10), 'LOW');
  assert.equal(heatToDangerLevel(34), 'LOW');
  assert.equal(heatToDangerLevel(35), 'MEDIUM');
  assert.equal(heatToDangerLevel(69), 'MEDIUM');
  assert.equal(heatToDangerLevel(70), 'HIGH');
  assert.equal(heatToDangerLevel(100), 'HIGH');
});

test('collecting all 4 core clues and locking 22+ honest nodes with captives safe achieves The Crimson Wall', () => {
  let state = createInitialState();
  state = applyGmResponse(
    state,
    'Push Block 0xE71C live after Banyan Ridge is safe and Dr. Shanta wakes Mandya and Kolar.',
    makePayload({
      minutesElapsedDelta: 60,
      dangerLevel: 'MEDIUM',
      act: 4,
      unlockedCoreClues: ['glitch-37s', 'bescom-trail', 'dark-mirror', 'rural-keys'],
      ananyaStatus: 'channapatna_safe',
      captivesStatus: 'secured',
      flippedNodeIds: [19, 24, 31],
      blockLocked: true,
    })
  );

  assert.equal(state.coreClues.length, 4);
  assert.equal(countHonestNodes(state.nodes), 23);
  assert.equal(state.ending, 'TRUE_ENDING');
});

test('locking the ledger before Banyan Ridge is secured triggers Half-Truth (Pyrrhic Victory)', () => {
  let state = createInitialState();
  state = applyGmResponse(
    state,
    'Broadcast the breach immediately before Raghav and Mahesh reach Banyan Ridge.',
    makePayload({
      act: 4,
      ananyaStatus: 'rescued',
      captivesStatus: 'identified',
      flippedNodeIds: [19, 24],
      blockLocked: true,
    })
  );

  assert.equal(state.captivesStatus, 'moved');
  assert.equal(state.ending, 'PYRRHIC_VICTORY');
});

test('getting caught at HIGH danger or hitting 09:00 AM triggers Buried in Green', () => {
  const caught = applyGmResponse(
    createInitialState(),
    'Drive straight into the Nelamangala toll blockade.',
    makePayload({
      dangerLevel: 'HIGH',
      caughtAtHighDanger: true,
    })
  );
  assert.equal(caught.ending, 'SYSTEMIC_BURIAL_HEAT');

  const clockExpired = {
    ...createInitialState(),
    elapsedMinutes: DEADLINE_MINUTES,
  };
  assert.equal(evaluateEnding(clockExpired), 'SYSTEMIC_BURIAL_CLOCK');
});

test('forensic CLI unlocks Core Clues for Node 412, BESCOM, and gated NVMe hex-carving', () => {
  const state = createInitialState();

  const logs412 = executeLocalTerminalCommand('/sakshi --logs 412', state);
  assert.equal(logs412.unlockClue, 'glitch-37s');
  assert.match(logs412.output, /37s/);

  const bescom = executeLocalTerminalCommand('bescom --scan', state);
  assert.equal(bescom.unlockClue, 'bescom-trail');
  assert.match(bescom.output, /18\.4 kW/);

  const lockedNvme = executeLocalTerminalCommand('nvme --carve', state);
  assert.equal(lockedNvme.isError, true);

  const withDrive = applyGmResponse(
    state,
    'Pull the Plot 9-E NVMe server drive before the wipe hits 100%.',
    makePayload({
      act: 3,
      newEvidence: [
        {
          title: 'Plot 9-E NVMe Drive',
          category: 'Hardware',
          summary: 'Pulled from Rack One before zero-fill finished.',
        },
      ],
    })
  );
  const carved = executeLocalTerminalCommand('nvme --carve', withDrive);
  assert.equal(carved.isError, undefined);
  assert.equal(carved.unlockClue, 'dark-mirror');
  assert.match(carved.output, /BANYAN RIDGE/);
});

test('persistence round-trip preserves Act, Danger Level, and Core Clues', () => {
  const state = applyGmResponse(
    createInitialState(),
    'Trace the BESCOM streetlamps to Plot 9-E.',
    makePayload({
      act: 2,
      dangerLevel: 'MEDIUM',
      unlockedCoreClues: ['glitch-37s', 'bescom-trail'],
    })
  );

  const restored = deserializeState(serializeState(state));
  assert.ok(restored);
  assert.equal(restored.act, 2);
  assert.equal(restored.dangerLevel, 'MEDIUM');
  assert.deepEqual(restored.coreClues, ['glitch-37s', 'bescom-trail']);
  assert.equal(deserializeState('{bad json'), null);
});

test('interactive board actions directly unlock clues, flip rural keys, and trigger The Crimson Wall', async () => {
  const { unlockInteractiveClue } = await import('./engine');
  let state = createInitialState();
  state = unlockInteractiveClue(state, 'glitch-37s');
  assert.deepEqual(state.coreClues, ['glitch-37s']);
  state = unlockInteractiveClue(state, 'bescom-trail', {
    ananyaStatus: 'channapatna_safe',
    advanceToAct: 3,
  });
  state = unlockInteractiveClue(state, 'dark-mirror', { advanceToAct: 4 });
  state = unlockInteractiveClue(state, 'rural-keys', { flipNodeId: 19 });
  state = unlockInteractiveClue(state, 'rural-keys', {
    flipNodeId: 24,
    captivesStatus: 'secured',
    blockLocked: true,
  });
  assert.equal(state.coreClues.length, 4);
  assert.equal(countHonestNodes(state.nodes), 22);
  assert.equal(state.ending, 'TRUE_ENDING');
});
