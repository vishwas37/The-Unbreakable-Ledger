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
  formatClock,
  formatTimeRemaining,
  getHeatBand,
  serializeState,
} from './engine';
import type { GmTurnPayload } from './types';

function makePayload(overrides: Partial<GmTurnPayload> = {}): GmTurnPayload {
  return {
    minutesElapsedDelta: 15,
    heatDelta: 5,
    location: 'Panic Kiosk Node 412',
    locationId: 'node-412',
    chapter: 1,
    paragraphs: ['Test narrative paragraph describing the scene.'],
    choices: [
      { id: 'a1', label: 'Inspect the scanner', category: 'Investigate' },
      { id: 'a2', label: 'Call Raghav', category: 'Social' },
      { id: 'a3', label: 'Query BESCOM', category: 'Technical' },
    ],
    ...overrides,
  };
}

test('initial state satisfies canonical 42-node quorum, priority script nodes, and 23:15 IST clock', () => {
  const state = createInitialState();
  assert.equal(state.nodes.length, 42);
  assert.equal(countHonestNodes(state.nodes), 20);
  assert.equal(countProxyNodes(state.nodes), 22);
  assert.equal(formatClock(state.elapsedMinutes), 'THURSDAY, 23:15 IST');
  assert.equal(formatTimeRemaining(state.elapsedMinutes), '9h 45m');
  assert.equal(state.chapter, 1);

  // Verify exact script priority rural node IDs (19, 24, 31, 37)
  const priorityIds = state.nodes.filter((n) => n.priorityTarget).map((n) => n.id);
  assert.deepEqual(priorityIds, [19, 24, 31, 37]);
});

test('clock crosses midnight cleanly and hits 09:00 IST deadline at 585 minutes', () => {
  assert.equal(formatClock(45), 'FRIDAY, 00:00 IST');
  assert.equal(formatClock(DEADLINE_MINUTES), 'FRIDAY, 09:00 IST');
  assert.equal(formatTimeRemaining(DEADLINE_MINUTES), '0h 00m');
});

test('heat bands match exact prompt thresholds', () => {
  assert.equal(getHeatBand(0).label, 'Under the Radar');
  assert.equal(getHeatBand(30).label, 'Under the Radar');
  assert.equal(getHeatBand(31).label, 'Watched');
  assert.equal(getHeatBand(65).label, 'Watched');
  assert.equal(getHeatBand(66).label, 'Active Lookout');
  assert.equal(getHeatBand(89).label, 'Active Lookout');
  assert.equal(getHeatBand(90).label, 'Compromised');
  assert.equal(getHeatBand(100).label, 'Compromised');
});

test('flipping 2+ priority rural nodes (19, 24, 31, 37) achieves True Ending when captives & Ananya are safe', () => {
  let state = createInitialState();
  state = applyGmResponse(
    state,
    'Push Block 0xE71C live after Banyan Ridge is cleared and Dr. Shanta wakes Mandya, Kolar, and Chikkaballapur.',
    makePayload({
      minutesElapsedDelta: 30,
      heatDelta: 10,
      chapter: 5,
      ananyaStatus: 'channapatna_safe',
      captivesStatus: 'secured',
      flippedNodeIds: [19, 24, 31, 37],
      blockLocked: true,
      hosurLedgerFound: true,
      newEvidence: [
        {
          title: 'Plot 9-E NVMe Parity Sleds',
          category: 'Hardware',
          summary: 'Recovered Bays 1 & 2 after halting the zero-fill purge at 63%.',
        },
      ],
    })
  );

  assert.equal(countHonestNodes(state.nodes), 24);
  assert.equal(countProxyNodes(state.nodes), 18);
  assert.equal(state.ending, 'TRUE_ENDING');
  assert.equal(state.hosurLedgerFound, true);
});

test('broadcasting Block 0xE71C with exactly 21/42 Honest Nodes triggers Hard-Fork Standoff', () => {
  let state = createInitialState();
  state = applyGmResponse(
    state,
    'Insert Node 19 YubiKey alone and push Block 0xE71C after Banyan Ridge is cleared.',
    makePayload({
      chapter: 5,
      ananyaStatus: 'channapatna_safe',
      captivesStatus: 'secured',
      flippedNodeIds: [19],
      blockLocked: true,
    })
  );

  assert.equal(countHonestNodes(state.nodes), 21);
  assert.equal(state.ending, 'HARD_FORK_STANDOFF');
});

test('locking the ledger before Banyan Ridge is secured triggers Pyrrhic Victory and moves captives', () => {
  let state = createInitialState();
  state = applyGmResponse(
    state,
    'Push Block 0xE71C live immediately before Banyan Ridge is raided.',
    makePayload({
      chapter: 5,
      ananyaStatus: 'rescued',
      captivesStatus: 'identified',
      flippedNodeIds: [19, 24],
      blockLocked: true,
    })
  );

  assert.equal(state.captivesStatus, 'moved');
  assert.equal(state.ending, 'PYRRHIC_VICTORY');
});

test('reaching 09:00 IST without 22 quorum or hitting 100% heat triggers Systemic Burial', () => {
  const clockExpiredState = {
    ...createInitialState(),
    elapsedMinutes: DEADLINE_MINUTES,
  };
  assert.equal(evaluateEnding(clockExpiredState), 'SYSTEMIC_BURIAL_CLOCK');

  const arrestedState = {
    ...createInitialState(),
    heat: 100,
  };
  assert.equal(evaluateEnding(arrestedState), 'SYSTEMIC_BURIAL_HEAT');
});

test('expanded forensic CLI supports pattern scan, BESCOM overlay, and gated NVMe hex-carving', () => {
  const state = createInitialState();

  const sakshiLogs = executeLocalTerminalCommand('/sakshi --logs 412', state);
  assert.match(sakshiLogs.output, /22:19:41/);
  assert.match(sakshiLogs.output, /99\.4%/);

  const patternRes = executeLocalTerminalCommand('sakshi --pattern 6m', state);
  assert.equal(patternRes.unlockPattern, true);
  assert.match(patternRes.output, /14 ENTRIES/);

  const overlayRes = executeLocalTerminalCommand('bescom --overlay', state);
  assert.match(overlayRes.output, /Service Spine 7/);

  // NVMe carve is gated until sleds are recovered
  const lockedNvme = executeLocalTerminalCommand('nvme --carve', state);
  assert.equal(lockedNvme.isError, true);

  const stateWithSleds = applyGmResponse(
    state,
    'Pull NVMe parity sleds from Bays 1 and 2.',
    makePayload({
      chapter: 4,
      newEvidence: [
        {
          title: 'Plot 9-E NVMe Parity Sleds',
          category: 'Hardware',
          summary: 'Warm enterprise sleds pulled after stopping purge at 63%.',
        },
      ],
    })
  );
  const unlockedNvme = executeLocalTerminalCommand('nvme --carve', stateWithSleds);
  assert.equal(unlockedNvme.isError, undefined);
  assert.equal(unlockedNvme.unlockManifest, true);
  assert.match(unlockedNvme.output, /MANIFEST_Q3_Q4\.tar/);
});

test('persistence round-trip preserves 5-chapter state and rejects malformed payloads', () => {
  const state = applyGmResponse(
    createInitialState(),
    'Smash Node 412 scanner with ThinkPad',
    makePayload({
      minutesElapsedDelta: 10,
      heatDelta: 12,
      chapter: 2,
      hash9F4AStatus: 'minted',
    })
  );
  const restored = deserializeState(serializeState(state));
  assert.ok(restored);
  assert.equal(restored.chapter, 2);
  assert.equal(restored.hash9F4AStatus, 'minted');
  assert.equal(restored.heat, 22);

  assert.equal(deserializeState('{invalid json'), null);
});
