import {
  ANOMALOUS_SELF_CLEARS,
  CORRIDOR_LOCATIONS,
  INITIAL_CHARACTERS,
  INITIAL_EVIDENCE,
  INITIAL_VALIDATOR_NODES,
  OPENING_TURN,
} from './lore';
import type {
  ActNumber,
  CoreClueId,
  DangerInfo,
  DangerLevel,
  EndingType,
  EvidenceItem,
  GameState,
  GmTurnPayload,
  HeatBandInfo,
  TurnEntry,
  ValidatorNode,
} from './types';

export const DEADLINE_MINUTES = 585; // Thu 11:15 PM -> Fri 09:00 AM = 9h 45m = 585 minutes
export const QUORUM_TARGET = 22;
export const HARD_FORK_THRESHOLD = 21;
export const STORAGE_KEY = 'unbreakable_ledger_save_v4';

const VALID_CORE_CLUES = new Set<CoreClueId>([
  'glitch-37s',
  'bescom-trail',
  'dark-mirror',
  'rural-keys',
]);

export function formatClock(elapsedMinutes: number): string {
  const clamped = Math.max(0, Math.round(elapsedMinutes));
  const totalMinutesFromThuMidnight = 23 * 60 + 15 + clamped;
  const isFriday = totalMinutesFromThuMidnight >= 24 * 60;
  const dayMinutes = totalMinutesFromThuMidnight % (24 * 60);
  const hh = String(Math.floor(dayMinutes / 60)).padStart(2, '0');
  const mm = String(dayMinutes % 60).padStart(2, '0');
  return `${isFriday ? 'FRIDAY' : 'THURSDAY'}, ${hh}:${mm} IST`;
}

export function formatSimpleTime(elapsedMinutes: number): string {
  const clamped = Math.max(0, Math.round(elapsedMinutes));
  const totalMinutesFromThuMidnight = 23 * 60 + 15 + clamped;
  const dayMinutes = totalMinutesFromThuMidnight % (24 * 60);
  const h24 = Math.floor(dayMinutes / 60);
  const mm = String(dayMinutes % 60).padStart(2, '0');
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${mm} ${suffix}`;
}

export function formatShortClock(elapsedMinutes: number): string {
  const clamped = Math.max(0, Math.round(elapsedMinutes));
  const totalMinutesFromThuMidnight = 23 * 60 + 15 + clamped;
  const isFriday = totalMinutesFromThuMidnight >= 24 * 60;
  return `${isFriday ? 'FRI' : 'THU'} ${formatSimpleTime(clamped)}`;
}

export function formatTimeRemaining(elapsedMinutes: number): string {
  const remaining = Math.max(0, DEADLINE_MINUTES - Math.round(elapsedMinutes));
  const h = Math.floor(remaining / 60);
  const m = remaining % 60;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export function heatToDangerLevel(heat: number): DangerLevel {
  const h = Math.max(0, Math.min(100, Math.round(heat)));
  if (h <= 34) return 'LOW';
  if (h <= 69) return 'MEDIUM';
  return 'HIGH';
}

export function dangerLevelToHeat(level: DangerLevel, fallbackHeat: number): number {
  if (level === 'LOW') return Math.min(30, Math.max(10, fallbackHeat));
  if (level === 'MEDIUM') return Math.min(65, Math.max(45, fallbackHeat));
  return Math.min(92, Math.max(78, fallbackHeat));
}

export function dangerRank(level: DangerLevel): number {
  if (level === 'HIGH') return 2;
  if (level === 'MEDIUM') return 1;
  return 0;
}

export function getDangerInfo(level: DangerLevel): DangerInfo {
  if (level === 'LOW') {
    return {
      level: 'LOW',
      label: 'LOW',
      description: 'Safe to investigate.',
    };
  }
  if (level === 'MEDIUM') {
    return {
      level: 'MEDIUM',
      label: 'MEDIUM',
      description: 'Prashanth Nair and Directorate SUVs are watching; phone signal may drop.',
    };
  }
  return {
    level: 'HIGH',
    label: 'HIGH',
    description: 'Bengaluru police lookout is active; one bad move means arrest.',
  };
}

export function getHeatBand(heat: number): HeatBandInfo {
  const h = Math.max(0, Math.min(100, Math.round(heat)));
  const level = heatToDangerLevel(h);
  if (h <= 34) {
    return {
      severity: 'nominal',
      level,
      label: 'LOW',
      description: 'Safe to investigate.',
    };
  }
  if (h <= 69) {
    return {
      severity: 'watched',
      level,
      label: 'MEDIUM',
      description: 'Prashanth Nair and Directorate SUVs are watching; phone signal may drop.',
    };
  }
  if (h <= 94) {
    return {
      severity: 'lookout',
      level,
      label: 'HIGH',
      description: 'Bengaluru police lookout is active; one bad move means arrest.',
    };
  }
  return {
    severity: 'compromised',
    level: 'HIGH',
    label: 'HIGH',
    description: 'Detention imminent — Bengaluru interceptors closing in.',
  };
}

export function countHonestNodes(nodes: ValidatorNode[]): number {
  return nodes.filter((n) => n.status === 'honest').length;
}

export function countProxyNodes(nodes: ValidatorNode[]): number {
  return nodes.filter((n) => n.status !== 'honest').length;
}

export function hasNvmeEvidence(evidence: EvidenceItem[]): boolean {
  return evidence.some((e) => {
    const t = e.title.toLowerCase();
    return (
      t.includes('nvme') ||
      t.includes('parity') ||
      t.includes('sled') ||
      t.includes('drive') ||
      t.includes('dark mirror')
    );
  });
}

export function createInitialState(): GameState {
  return {
    started: false,
    elapsedMinutes: 0,
    heat: 10,
    peakHeat: 10,
    dangerLevel: 'LOW',
    peakDanger: 'LOW',
    act: 1,
    coreClues: [],
    location: 'Sector 4 Command Post — ನವ-ಸೀಮ // NAVA-SIMA',
    locationId: 'sector-4',
    nodes: INITIAL_VALIDATOR_NODES.map((n) => ({ ...n })),
    evidence: INITIAL_EVIDENCE.map((e) => ({ ...e })),
    characters: INITIAL_CHARACTERS.map((c) => ({ ...c })),
    ananyaStatus: 'missing',
    captivesStatus: 'unknown',
    hash9F4AStatus: 'unminted',
    patternUnlocked: false,
    manifestUnlocked: false,
    hosurLedgerFound: false,
    blockLocked: false,
    ending: null,
    turns: [{ ...OPENING_TURN }],
    terminalHistory: [],
  };
}

export function evaluateEnding(state: GameState): EndingType | null {
  if (state.ending) return state.ending;

  const honest = countHonestNodes(state.nodes);
  const ananyaSafe =
    state.ananyaStatus === 'rescued' || state.ananyaStatus === 'channapatna_safe';

  // THE CRIMSON WALL (Win) or HALF-TRUTH (Partial Win)
  if (state.blockLocked && honest >= QUORUM_TARGET && state.elapsedMinutes <= DEADLINE_MINUTES) {
    if (ananyaSafe && state.captivesStatus === 'secured') {
      return 'TRUE_ENDING';
    }
    return 'PYRRHIC_VICTORY';
  }

  // Public Hard-Fork Freeze at 21/42 -> HALF-TRUTH
  if (
    state.blockLocked &&
    honest === HARD_FORK_THRESHOLD &&
    state.elapsedMinutes <= DEADLINE_MINUTES
  ) {
    if (state.captivesStatus === 'secured') {
      return 'HARD_FORK_STANDOFF';
    }
    return 'PYRRHIC_VICTORY';
  }

  // BURIED IN GREEN (Clock hits 09:00 AM while board stays green)
  if (state.elapsedMinutes >= DEADLINE_MINUTES) {
    return 'SYSTEMIC_BURIAL_CLOCK';
  }

  // BURIED IN GREEN (Caught at HIGH danger)
  if (state.heat >= 100) {
    return 'SYSTEMIC_BURIAL_HEAT';
  }

  return null;
}

function mergeCoreClues(existing: CoreClueId[], incoming: CoreClueId[]): {
  merged: CoreClueId[];
  added: CoreClueId[];
} {
  const seen = new Set<CoreClueId>(existing);
  const added: CoreClueId[] = [];
  for (const clue of incoming) {
    if (VALID_CORE_CLUES.has(clue) && !seen.has(clue)) {
      seen.add(clue);
      added.push(clue);
    }
  }
  return { merged: Array.from(seen), added };
}

export function applyGmResponse(
  prev: GameState,
  playerAction: string,
  payload: GmTurnPayload
): GameState {
  const safeMinutesDelta = Math.max(5, Math.min(120, Math.round(payload.minutesElapsedDelta || 35)));
  const nextElapsed = Math.min(DEADLINE_MINUTES + 15, prev.elapsedMinutes + safeMinutesDelta);

  const safeHeatDelta = Math.max(-25, Math.min(40, Math.round(payload.heatDelta ?? 0)));
  let nextHeat = Math.max(0, Math.min(100, prev.heat + safeHeatDelta));

  if (payload.dangerLevel) {
    nextHeat = dangerLevelToHeat(payload.dangerLevel, nextHeat);
  }
  if (payload.caughtAtHighDanger) {
    nextHeat = 100;
  }

  const nextDanger: DangerLevel = payload.caughtAtHighDanger
    ? 'HIGH'
    : payload.dangerLevel ?? heatToDangerLevel(nextHeat);
  const nextPeakHeat = Math.max(prev.peakHeat, nextHeat);
  const nextPeakDanger: DangerLevel =
    dangerRank(nextDanger) > dangerRank(prev.peakDanger) ? nextDanger : prev.peakDanger;

  // Flip any rural proxy nodes that Kavya restored to local hardware keys
  const flippedIds: number[] = [];
  const nextNodes = prev.nodes.map((node) => {
    if (
      payload.flippedNodeIds &&
      payload.flippedNodeIds.includes(node.id) &&
      node.status === 'cloud_proxy'
    ) {
      flippedIds.push(node.id);
      return {
        ...node,
        status: 'honest' as const,
        note: `${node.note} [LOCAL HARDWARE KEY ACTIVE]`,
      };
    }
    return node;
  });

  const nextClock = formatClock(nextElapsed);
  const nextSimpleTime = formatSimpleTime(nextElapsed);

  // Append newly discovered evidence without duplicates
  const existingTitles = new Set(prev.evidence.map((e) => e.title.toLowerCase()));
  const nextEvidence: EvidenceItem[] = [...prev.evidence];
  const addedEvidenceTitles: string[] = [];

  if (payload.newEvidence && payload.newEvidence.length > 0) {
    for (const item of payload.newEvidence) {
      const cleanTitle = item.title.trim();
      if (!cleanTitle || existingTitles.has(cleanTitle.toLowerCase())) continue;
      existingTitles.add(cleanTitle.toLowerCase());
      addedEvidenceTitles.push(cleanTitle);
      nextEvidence.push({
        id: `ev-${Date.now()}-${nextEvidence.length}`,
        title: cleanTitle,
        category: item.category ?? 'Digital Log',
        discoveredAt: nextSimpleTime,
        summary: item.summary?.trim() || 'Recovered during the Nava-Sima investigation.',
        citePrompt: `Use "${cleanTitle}" as leverage in my next move.`,
      });
    }
  }

  // Update character dispositions
  const nextCharacters = prev.characters.map((ch) => {
    const update = payload.characterUpdates?.find((u) => u.id === ch.id);
    if (!update) return ch;
    return {
      ...ch,
      disposition: update.disposition,
      summary: update.note ? `${ch.summary} ${update.note}` : ch.summary,
    };
  });

  const nextAnanya = payload.ananyaStatus ?? prev.ananyaStatus;
  let nextCaptives = payload.captivesStatus ?? prev.captivesStatus;
  const nextHash9F4A = payload.hash9F4AStatus ?? prev.hash9F4AStatus;
  const nextBlockLocked = Boolean(prev.blockLocked || payload.blockLocked);

  const allTitlesLower = nextEvidence.map((e) => e.title.toLowerCase()).join(' | ');
  const nextPatternUnlocked = Boolean(
    prev.patternUnlocked ||
      payload.patternUnlocked ||
      allTitlesLower.includes('37') ||
      allTitlesLower.includes('14') ||
      allTitlesLower.includes('self-clear') ||
      allTitlesLower.includes('status_resolved')
  );
  const nextManifestUnlocked = Boolean(
    prev.manifestUnlocked ||
      payload.manifestUnlocked ||
      allTitlesLower.includes('manifest') ||
      allTitlesLower.includes('dark mirror') ||
      allTitlesLower.includes('node_zero_escrow')
  );
  const nextHosurFound = Boolean(
    prev.hosurLedgerFound || payload.hosurLedgerFound || allTitlesLower.includes('hosur')
  );

  // Infer Core Clues (0..4) from GM payload and discovered evidence/state
  const inferredClues: CoreClueId[] = [...(payload.unlockedCoreClues ?? [])];
  if (
    nextPatternUnlocked ||
    nextHash9F4A !== 'unminted' ||
    allTitlesLower.includes('glitch') ||
    allTitlesLower.includes('node 412')
  ) {
    inferredClues.push('glitch-37s');
  }
  if (
    allTitlesLower.includes('bescom') ||
    allTitlesLower.includes('wattage') ||
    allTitlesLower.includes('18.4') ||
    allTitlesLower.includes('plot 9-e') ||
    payload.locationId === 'plot-9e'
  ) {
    inferredClues.push('bescom-trail');
  }
  if (nextManifestUnlocked || hasNvmeEvidence(nextEvidence)) {
    inferredClues.push('dark-mirror');
  }
  if (countHonestNodes(nextNodes) >= QUORUM_TARGET || flippedIds.length > 0) {
    inferredClues.push('rural-keys');
  }

  const { merged: nextCoreClues, added: addedCoreClues } = mergeCoreClues(
    prev.coreClues,
    inferredClues
  );

  // If ledger blows open before Banyan Ridge captives are secured, captives are moved -> Half-Truth
  if (nextBlockLocked && nextCaptives !== 'secured') {
    nextCaptives = 'moved';
  }

  // Resolve 4-Act progression (1..4)
  const rawAct = payload.act ?? payload.chapter ?? prev.act;
  const nextAct = Math.min(4, Math.max(prev.act, Math.round(rawAct))) as ActNumber;

  // Resolve locationId
  let nextLocationId = prev.locationId;
  if (payload.locationId && CORRIDOR_LOCATIONS.some((l) => l.id === payload.locationId)) {
    nextLocationId = payload.locationId;
  } else if (payload.location) {
    const lowerLoc = payload.location.toLowerCase();
    const matched = CORRIDOR_LOCATIONS.find(
      (l) =>
        lowerLoc.includes(l.shortName.toLowerCase()) ||
        lowerLoc.includes(l.name.toLowerCase()) ||
        lowerLoc.includes(l.id.replace(/-/g, ' '))
    );
    if (matched) nextLocationId = matched.id;
  }

  const honestCount = countHonestNodes(nextNodes);
  const nextTurnNumber = prev.turns.length;

  const newTurn: TurnEntry = {
    id: `turn-${nextTurnNumber}`,
    turnNumber: nextTurnNumber,
    playerAction,
    clockDisplay: nextClock,
    simpleTime: nextSimpleTime,
    heat: nextHeat,
    dangerLevel: nextDanger,
    cluesCount: nextCoreClues.length,
    honestNodes: honestCount,
    location: payload.location || prev.location,
    evidenceNames: nextEvidence.map((e) => e.title),
    speaker: payload.speaker?.trim() || undefined,
    quote: payload.quote?.trim() || undefined,
    nextHint: payload.nextHint?.trim() || undefined,
    paragraphs:
      payload.paragraphs.length > 0
        ? payload.paragraphs
        : ['Rain taps against the glass corridor as you line up your next move.'],
    terminalOutput: payload.terminalOutput || undefined,
    choices: payload.choices.slice(0, 3),
    delta: {
      minutesAdded: safeMinutesDelta,
      heatDelta: safeHeatDelta,
      dangerLevel: nextDanger,
      nodesFlipped: flippedIds,
      evidenceAdded: addedEvidenceTitles,
      cluesUnlocked: addedCoreClues,
      ananyaChangedTo: nextAnanya !== prev.ananyaStatus ? nextAnanya : undefined,
      captivesChangedTo: nextCaptives !== prev.captivesStatus ? nextCaptives : undefined,
      hash9F4AChangedTo: nextHash9F4A !== prev.hash9F4AStatus ? nextHash9F4A : undefined,
      blockLocked: nextBlockLocked && !prev.blockLocked ? true : undefined,
      actAdvancedTo: nextAct > prev.act ? nextAct : undefined,
    },
  };

  const nextState: GameState = {
    ...prev,
    started: true,
    elapsedMinutes: nextElapsed,
    heat: nextHeat,
    peakHeat: nextPeakHeat,
    dangerLevel: nextDanger,
    peakDanger: nextPeakDanger,
    act: nextAct,
    coreClues: nextCoreClues,
    location: payload.location || prev.location,
    locationId: nextLocationId,
    nodes: nextNodes,
    evidence: nextEvidence,
    characters: nextCharacters,
    ananyaStatus: nextAnanya,
    captivesStatus: nextCaptives,
    hash9F4AStatus: nextHash9F4A,
    patternUnlocked: nextPatternUnlocked,
    manifestUnlocked: nextManifestUnlocked,
    hosurLedgerFound: nextHosurFound,
    blockLocked: nextBlockLocked,
    ending: payload.endingOverride ?? null,
    turns: [...prev.turns, newTurn],
  };

  const computedEnding = evaluateEnding(nextState);
  return {
    ...nextState,
    ending: computedEnding,
  };
}

export function unlockInteractiveClue(
  prev: GameState,
  clueId: CoreClueId,
  options?: {
    flipNodeId?: number;
    advanceToAct?: ActNumber;
    ananyaStatus?: GameState['ananyaStatus'];
    captivesStatus?: GameState['captivesStatus'];
    blockLocked?: boolean;
  }
): GameState {
  const nextCoreClues = prev.coreClues.includes(clueId)
    ? prev.coreClues
    : [...prev.coreClues, clueId];

  const nextNodes = options?.flipNodeId
    ? prev.nodes.map((n) =>
        n.id === options.flipNodeId && n.status === 'cloud_proxy'
          ? { ...n, status: 'honest' as const, note: `${n.note} [LOCAL KEY ACTIVE]` }
          : n
      )
    : prev.nodes;

  const nextAct = options?.advanceToAct
    ? (Math.max(prev.act, options.advanceToAct) as ActNumber)
    : prev.act;

  let nextCaptives = options?.captivesStatus ?? prev.captivesStatus;
  const nextBlockLocked = Boolean(prev.blockLocked || options?.blockLocked);
  if (nextBlockLocked && nextCaptives !== 'secured') {
    nextCaptives = 'moved';
  }

  const nextState: GameState = {
    ...prev,
    coreClues: nextCoreClues,
    nodes: nextNodes,
    act: nextAct,
    ananyaStatus: options?.ananyaStatus ?? prev.ananyaStatus,
    captivesStatus: nextCaptives,
    patternUnlocked: prev.patternUnlocked || clueId === 'glitch-37s',
    manifestUnlocked: prev.manifestUnlocked || clueId === 'dark-mirror',
    blockLocked: nextBlockLocked,
  };

  return {
    ...nextState,
    ending: evaluateEnding(nextState),
  };
}

export interface TerminalCommandResult {
  output: string;
  isError?: boolean;
  unlockPattern?: boolean;
  unlockManifest?: boolean;
  unlockClue?: CoreClueId;
}

export function executeLocalTerminalCommand(
  rawCommand: string,
  state: GameState
): TerminalCommandResult {
  const clean = rawCommand.trim().replace(/^\//, '');
  const lower = clean.toLowerCase();

  if (!clean || lower === 'help') {
    return {
      output: [
        'ಸಾಕ್ಷಿ // SAKSHI & BESCOM FIELD AUDIT CLI',
        '  sakshi --logs 412      Filter raw STATUS_RESOLVED for Node 412 (37s Glitch)',
        '  sakshi --pattern 6m    Query 22-week post-21:30 SELF-CLEARED cluster (14 cases)',
        '  sakshi --clause 11c    Trace Kaveri Civic Cloud Whitefield ASN & 600s failover',
        '  bescom --scan          Read 10:19–10:25 PM streetlamp 40W->110W wattage ripple',
        '  bescom --overlay       Stack 4 nights of trails onto Service Spine 7 -> Plot 9-E',
        '  bescom --plot 9e       Inspect Plot 9-E uncommissioned sub-meter (18.4 kW)',
        '  nvme --carve           Hex-carve Plot 9-E NVMe drive (requires drive recovered)',
        '  quorum                 Inspect 42-node tally & Tumakuru/Mandya/Kolar trustees',
        '  status                 Show time, Danger level, and 0/4 Core Clues',
        '  clear                  Clear terminal scrollback',
      ].join('\n'),
    };
  }

  if (lower.startsWith('sakshi') && (lower.includes('pattern') || lower.includes('6m') || lower.includes('14'))) {
    const sampleRows = ANOMALOUS_SELF_CLEARS.slice(0, 6)
      .map(
        (r) =>
          `  ${r.date.padEnd(18)} ${r.kiosk}  DELTA: ${r.deltaSeconds}s  PERMIT: PHASE III OCCLUSION`
      )
      .join('\n');
    return {
      unlockPattern: true,
      unlockClue: 'glitch-37s',
      output: [
        'ಸಾಕ್ಷಿ // HIGH COURT MIRROR :: 22-WEEK SELF-CLEARED CLUSTER',
        '  ACCIDENTAL BUMPS : 4s – 8s median cancellation',
        '  ANOMALOUS CLUSTER: 14 ENTRIES (ALL BETWEEN 25s AND 50s)',
        sampleRows,
        '  [... 8 MORE KIOSKS LOGGED IN DOSSIER]',
        '',
        'CORE CLUE 1/4: 37s is not a pocket bump—it is enough time to drag a woman’s thumb back onto glass.',
      ].join('\n'),
    };
  }

  if (lower.startsWith('sakshi') && (lower.includes('412') || lower.includes('log') || lower.includes('sec9'))) {
    return {
      unlockClue: 'glitch-37s',
      output: [
        'ಸಾಕ್ಷಿ // SECTOR 4 FILTER [STATUS_RESOLVED 10:00–11:00 PM]',
        '  10:19:04 PM  NODE_412 // HAROHALLI FEEDER EAST // DISTRESS_TRIGGER',
        '  10:19:41 PM  STATUS: SELF-CLEARED (BIOMETRIC_MATCH_99.4% // 37s)',
        '  10:19:41 PM  VIDEO_BUFFER: PURGED (SECTION 9 PRIVACY LOOPHOLE)',
        '',
        'CLUE LOGGED: The 37-Second Glitch (Node 412).',
      ].join('\n'),
    };
  }

  if (lower.startsWith('sakshi') && (lower.includes('11c') || lower.includes('clause') || lower.includes('kaveri'))) {
    return {
      output: [
        'ಸಾಕ್ಷಿ // GOVERNANCE TRACE :: KAVERI CIVIC CLOUD FOUNDATION',
        '  MANAGING TRUSTEE : SIDDHARTH HEGDE (WHITEFIELD TIER-4 SUBNET)',
        '  CLAUSE 11(c)     : Free cloud hosting trapdoor — auto-votes after 600s silence.',
        '  QUORUM MATH      : 21 Proxy + 1 Directorate = 22/42. Wake 2+ rural keys -> 22+ Honest Lock.',
      ].join('\n'),
    };
  }

  if (lower.startsWith('bescom') && (lower.includes('overlay') || lower.includes('multi') || lower.includes('spine'))) {
    return {
      unlockClue: 'bescom-trail',
      output: [
        'BESCOM MULTI-DATE OVERLAY :: SERVICE SPINE 7 -> PLOT 9-E',
        '  JUL 14 / AUG 29 / OCT 11 : 40W -> 110W lamp chains north -> PLOT 9-E',
        '  TONIGHT (10:20 PM)       : Slow vehicle (15 km/h) north -> PLOT 9-E (18.4 kW)',
        '',
        'CLUE LOGGED: The BESCOM Trail — all 4 nights converge on Plot 9-E.',
      ].join('\n'),
    };
  }

  if (lower.startsWith('bescom') && (lower.includes('9e') || lower.includes('9-e') || lower.includes('plot'))) {
    return {
      unlockClue: 'bescom-trail',
      output: [
        'BESCOM SUB-METER :: PLOT 9-E (PHASE IV PUMP HOUSE)',
        '  REGISTRY STATUS : UNCOMMISSIONED (ZERO REGISTERED OCCUPANCY)',
        '  NIGHTLY LOAD    : 18.4 kW CONTINUOUS (SERVER RACKS + AC + JAMMER)',
      ].join('\n'),
    };
  }

  if (lower.startsWith('bescom')) {
    return {
      unlockClue: 'bescom-trail',
      output: [
        'BESCOM GREEN-BOND API :: 3,412 STREETLAMPS (10-SEC TELEMETRY)',
        '  10:19:41 PM : Node 412 jumps 40W -> 110W',
        '  10:20:28 PM : Glowing trail crawls north on Service Spine 7 -> PLOT 9-E (18.4 kW)',
        '',
        'CLUE LOGGED: The BESCOM Trail.',
      ].join('\n'),
    };
  }

  if (lower.startsWith('nvme') || lower.includes('carve') || lower.includes('manifest')) {
    if (!hasNvmeEvidence(state.evidence) && !state.manifestUnlocked) {
      return {
        isError: true,
        output:
          'USB BRIDGE :: NO NVME DRIVE DETECTED. Raid Plot 9-E and pull the server drive before Nair’s wipe hits 100%.',
      };
    }
    return {
      unlockManifest: true,
      unlockClue: 'dark-mirror',
      output: [
        'RAW HEX-CARVE :: PLOT 9-E NVME DRIVE (SURVIVING FLASH)',
        '  MANIFEST_Q3_Q4.tar : Missing women held at BANYAN RIDGE RETREAT (Kanakapura Rd)',
        '  NODE_ZERO_ESCROW   : Siddharth Hegde — "Zero red blocks before Friday 09:00 AM."',
        '',
        'CLUE LOGGED: The Dark Mirror.',
      ].join('\n'),
    };
  }

  if (lower.startsWith('quorum')) {
    const honest = countHonestNodes(state.nodes);
    const proxy = countProxyNodes(state.nodes);
    const needed = Math.max(0, QUORUM_TARGET - honest);
    const priorityTargets = state.nodes
      .filter((n) => n.status === 'cloud_proxy' && n.priorityTarget)
      .map(
        (n) =>
          `  NODE ${String(n.id).padStart(2, '0')}  ${n.name} (${n.district}) — ${n.trustee}`
      );

    return {
      output: [
        `ಸಾಕ್ಷಿ // 42-NODE QUORUM AUDIT :: ${formatSimpleTime(state.elapsedMinutes)}`,
        `  HONEST ACTIVE      : ${honest} / 42`,
        `  CLOUD PROXY / DIR  : ${proxy} / 42`,
        `  TARGET FOR LOCK    : ${needed === 0 ? '22+ QUORUM SECURED — READY TO TURN WALL CRIMSON' : `WAKE +${needed} RURAL HARDWARE KEYS`}`,
        '',
        'PRIORITY RURAL TRUSTEES:',
        ...(priorityTargets.length > 0
          ? priorityTargets
          : ['  All four rural trustees (Tumakuru, Mandya, Kolar, Chikkaballapur) are live!']),
      ].join('\n'),
    };
  }

  if (lower === 'status' || lower === 'dossier') {
    return {
      output: [
        `ಸಾಕ್ಷಿ // SAKSHI | ACT ${state.act}/4 | TIME: ${formatSimpleTime(state.elapsedMinutes)}`,
        `  DANGER LEVEL       : ${state.dangerLevel} (${getDangerInfo(state.dangerLevel).description})`,
        `  CORE CLUES FOUND   : ${state.coreClues.length} / 4`,
        `  HONEST NODES       : ${countHonestNodes(state.nodes)} / 42`,
        `  ANANYA             : ${state.ananyaStatus.toUpperCase()}`,
        `  BANYAN RIDGE       : ${state.captivesStatus.toUpperCase()}`,
      ].join('\n'),
    };
  }

  return {
    output: `Unknown command "${clean}". Type "help" for forensic queries, or enter your move in the narrative bar.`,
    isError: true,
  };
}

export function serializeState(state: GameState): string {
  return JSON.stringify(state);
}

export function deserializeState(raw: string | null): GameState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<GameState> & { chapter?: number };
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !Array.isArray(parsed.turns) ||
      !Array.isArray(parsed.nodes) ||
      parsed.nodes.length !== 42
    ) {
      return null;
    }
    const base = createInitialState();
    const migratedAct = (parsed.act ?? parsed.chapter ?? 1) as ActNumber;
    const migratedHeat = typeof parsed.heat === 'number' ? parsed.heat : base.heat;
    return {
      ...base,
      ...parsed,
      act: Math.min(4, Math.max(1, migratedAct)) as ActNumber,
      dangerLevel: parsed.dangerLevel ?? heatToDangerLevel(migratedHeat),
      peakDanger: parsed.peakDanger ?? heatToDangerLevel(parsed.peakHeat ?? migratedHeat),
      coreClues: Array.isArray(parsed.coreClues) ? parsed.coreClues : [],
    };
  } catch {
    return null;
  }
}

export function exportTranscriptText(state: GameState): string {
  const lines: string[] = [
    'ಸಾಕ್ಷಿ // THE UNBREAKABLE LEDGER — SIMPLE + KANNADA EDITION TRANSCRIPT',
    `Exported: ${formatShortClock(state.elapsedMinutes)} | Danger: ${state.dangerLevel} | Clues: ${state.coreClues.length}/4 | Quorum: ${countHonestNodes(state.nodes)}/42`,
    '='.repeat(72),
    '',
  ];

  for (const turn of state.turns) {
    if (turn.playerAction) {
      lines.push(`> KAVYA: ${turn.playerAction}`);
      lines.push('');
    }
    lines.push(
      `[ ಸಾಕ್ಷಿ // SAKSHI | TIME: ${turn.simpleTime} | DANGER: ${turn.dangerLevel} | CLUES: ${turn.cluesCount}/4 ]`
    );
    lines.push(`[ LOCATION: ${turn.location} ]`);
    lines.push('');
    for (const p of turn.paragraphs) {
      lines.push(p);
      lines.push('');
    }
    if (turn.terminalOutput) {
      lines.push('--- SCREEN / LOG ---');
      lines.push(turn.terminalOutput);
      lines.push('--------------------');
      lines.push('');
    }
  }

  return lines.join('\n');
}
