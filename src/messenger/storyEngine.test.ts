import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyStoryNodeImmediate,
  createInitialMessengerState,
  deserializeMessengerState,
  getSortedUnlockedThreads,
  getTotalUnreadCount,
  selectThread,
  sendReply,
  serializeMessengerState,
  solveAttachment,
} from './storyEngine';

test('initial state opens on Ananya thread with her suspicious 10:19 PM text and 2 reply options', () => {
  const s = createInitialMessengerState();
  assert.equal(s.activeThreadId, 'ananya');
  assert.equal(s.clockLabel, '11:15 PM');
  assert.equal(s.clues.length, 0);
  assert.equal(s.threads.ananya.activeChoices.length, 2);
  assert.equal(getSortedUnlockedThreads(s).length, 1);
});

test('replying to Ananya triggers SI Raghav cross-thread notification and unread badge', () => {
  let s = createInitialMessengerState();
  const res = sendReply(s, 'ananya', 'open-inhaler');
  assert.equal(res.nextNodeId, 'ananya_ask_inhaler');
  s = applyStoryNodeImmediate(res.state, res.nextNodeId!);

  assert.equal(s.threads.raghav.unlocked, true);
  assert.ok(s.threads.raghav.unreadCount > 0, 'Raghav thread should have unread badge');
  assert.equal(s.pendingBanner?.threadId, 'raghav');
  assert.ok(getTotalUnreadCount(s) > 0);

  // Opening Raghav thread clears its unread badge and banner
  s = selectThread(s, 'raghav');
  assert.equal(s.activeThreadId, 'raghav');
  assert.equal(s.threads.raghav.unreadCount, 0);
  assert.equal(s.pendingBanner, null);
});

test('full playthrough clearing Banyan Ridge first achieves TRUE ENDING (The Crimson Wall)', () => {
  let s = createInitialMessengerState();

  // Act 1: Ananya -> Raghav -> Node 412 attachment -> Nair
  let r = sendReply(s, 'ananya', 'open-inhaler');
  s = applyStoryNodeImmediate(r.state, r.nextNodeId!);
  s = selectThread(s, 'raghav');
  r = sendReply(s, 'raghav', 'raghav-inhaler');
  s = applyStoryNodeImmediate(r.state, r.nextNodeId!);

  // Solve Node 412 37s log card
  let att = solveAttachment(s, 'att-node412');
  assert.equal(att.triggerNodeId, 'after_clue_glitch');
  s = applyStoryNodeImmediate(att.state, att.triggerNodeId!);
  assert.ok(s.clues.includes('glitch-37s'));

  // Act 2: Nair -> BESCOM -> Plot 9-E map -> Ananya voice memo -> Rescue
  r = sendReply(s, 'nair', 'nair-smash');
  s = applyStoryNodeImmediate(r.state, r.nextNodeId!);
  r = sendReply(s, 'bescom', 'bescom-trace');
  s = applyStoryNodeImmediate(r.state, r.nextNodeId!);

  att = solveAttachment(s, 'att-bescom');
  assert.equal(att.triggerNodeId, 'after_clue_bescom');
  s = applyStoryNodeImmediate(att.state, att.triggerNodeId!);
  assert.ok(s.clues.includes('bescom-trail'));

  r = sendReply(s, 'ananya', 'ananya-hold-on');
  s = applyStoryNodeImmediate(r.state, r.nextNodeId!);

  // Act 3: Mahesh NVMe decrypt -> Nair refusal
  att = solveAttachment(s, 'att-nvme');
  assert.equal(att.triggerNodeId, 'after_clue_mirror');
  s = applyStoryNodeImmediate(att.state, att.triggerNodeId!);
  assert.ok(s.clues.includes('dark-mirror'));

  r = sendReply(s, 'nair', 'nair-refuse');
  s = applyStoryNodeImmediate(r.state, r.nextNodeId!);

  // Act 4: Dr. Shanta Devi wakes rural keys -> Clear Banyan Ridge FIRST -> Broadcast!
  r = sendReply(s, 'shanta', 'shanta-wake-keys');
  s = applyStoryNodeImmediate(r.state, r.nextNodeId!);
  assert.ok(s.clues.includes('rural-keys'));
  assert.equal(s.honestNodes, 24);

  r = sendReply(s, 'mahesh', 'mahesh-raid-first');
  s = applyStoryNodeImmediate(r.state, r.nextNodeId!);
  assert.ok(s.flags.includes('banyan_cleared'));

  att = solveAttachment(s, 'att-quorum');
  assert.equal(att.triggerNodeId, 'ending_crimson_wall');
  s = applyStoryNodeImmediate(att.state, att.triggerNodeId!);

  assert.equal(s.ending, 'CRIMSON_WALL');
  assert.equal(s.crimsonLive, true);
  assert.equal(s.clues.length, 4);
});

test('broadcasting crimson breach BEFORE clearing Banyan Ridge triggers HALF_TRUTH ending', () => {
  let s = createInitialMessengerState();
  s = applyStoryNodeImmediate(s, 'shanta_plugs_keys');
  assert.equal(s.flags.includes('banyan_cleared'), false);

  const att = solveAttachment(s, 'att-quorum');
  assert.equal(att.triggerNodeId, 'ending_half_truth');
  s = applyStoryNodeImmediate(att.state, att.triggerNodeId!);

  assert.equal(s.ending, 'HALF_TRUTH');
  assert.equal(s.crimsonLive, true);
});

test('folding to Prashanth Nair triggers BURIED_IN_GREEN ending', () => {
  let s = createInitialMessengerState();
  s = applyStoryNodeImmediate(s, 'after_clue_mirror');
  const r = sendReply(s, 'nair', 'nair-fold');
  s = applyStoryNodeImmediate(r.state, r.nextNodeId!);

  assert.equal(s.ending, 'BURIED_IN_GREEN');
  assert.equal(s.crimsonLive, false);
});

test('persistence round-trip preserves threads, clues, and activeThreadId', () => {
  let s = createInitialMessengerState();
  s = applyStoryNodeImmediate(s, 'after_clue_glitch');
  const raw = serializeMessengerState(s);
  const restored = deserializeMessengerState(raw);

  assert.ok(restored);
  assert.equal(restored!.clues.includes('glitch-37s'), true);
  assert.equal(restored!.threads.nair.unlocked, true);
});
