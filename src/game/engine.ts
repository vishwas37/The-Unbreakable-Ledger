import {
  ANOMALOUS_SELF_CLEARS,
  CORRIDOR_LOCATIONS,
  INITIAL_CHARACTERS,
  INITIAL_EVIDENCE,
  INITIAL_VALIDATOR_NODES,
  OPENING_TURN,
} from './lore';
import type {
  ChapterNumber,
  EndingType,
  EvidenceItem,
  GameState,
  GmTurnPayload,
  HeatBandInfo,
  TurnEntry,
  ValidatorNode,
} from './types';

export const DEADLINE_MINUTES = 585; // Thu 23:15 IST -> Fri 09:00 IST = 9h 45m = 585 minutes
export const QUORUM_TARGET = 22;
export const HARD_FORK_THRESHOLD = 21;
export const STORAGE_KEY = 'unbreakable_ledger_save_v2';

export function formatClock(elapsedMinutes: number): string {
  const clamped = Math.max(0, Math.round(elapsedMinutes));
  const totalMinutesFromThuMidnight = 23 * 60 + 15 + clamped;
  const isFriday = totalMinutesFromThuMidnight >= 24 * 60;
  const dayMinutes = totalMinutesFromThuMidnight % (24 * 60);
  const hh = String(Math.floor(dayMinutes / 60)).padStart(2, '0');
  const mm = String(dayMinutes % 60).padStart(2, '0');
  return `${isFriday ? 'FRIDAY' : 'THURSDAY'}, ${hh}:${mm} IST`;
}

export function formatShortClock(elapsedMinutes: number): string {
  const clamped = Math.max(0, Math.round(elapsedMinutes));
  const totalMinutesFromThuMidnight = 23 * 60 + 15 + clamped;
  const isFriday = totalMinutesFromThuMidnight >= 24 * 60;
  const dayMinutes = totalMinutesFromThuMidnight % (24 * 60);
  const hh = String(Math.floor(dayMinutes / 60)).padStart(2, '0');
  const mm = String(dayMinutes % 60).padStart(2, '0');
  return `${isFriday ? 'FRI' : 'THU'} ${hh}:${mm}`;
}

export function formatTimeRemaining(elapsedMinutes: number): string {
  const remaining = Math.max(0, DEADLINE_MINUTES - Math.round(elapsedMinutes));
  const h = Math.floor(remaining / 60);
  const m = remaining % 60;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export function getHeatBand(heat: number): HeatBandInfo {
  const h = Math.max(0, Math.min(100, Math.round(heat)));
  if (h <= 30) {
    return {
      severity: 'nominal',
      label: 'Under the Radar',
      description: 'Directorate telemetry has not flagged your credentials.',
    };
  }
  if (h <= 65) {
    return {
      severity: 'watched',
      label: 'Watched',
      description: 'Directorate SUVs patrol nearby; tight-radius signal jammers may activate.',
    };
  }
  if (h <= 89) {
    return {
      severity: 'lookout',
      label: 'Active Lookout',
      description: 'Cybercrime FIR live. Highway ANPR gantries and rural interceptors are hunting you.',
    };
  }
  return {
    severity: 'compromised',
    label: 'Compromised',
    description: 'Emergency Section 66 detention order active. Immediate escape or arrest.',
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
    return t.includes('nvme') || t.includes('parity') || t.includes('sled') || t.includes('drive');
  });
}

export function createInitialState(): GameState {
  return {
    started: false,
    elapsedMinutes: 0,
    heat: 10,
    peakHeat: 10,
    chapter: 1,
    location: 'Sector 4 Command Post',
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

  // Permanent Systemic Breach Lock (22+ Honest Nodes before 09:00 IST)
  if (state.blockLocked && honest >= QUORUM_TARGET && state.elapsedMinutes <= DEADLINE_MINUTES) {
    if (ananyaSafe && state.captivesStatus === 'secured') {
      return 'TRUE_ENDING';
    }
    return 'PYRRHIC_VICTORY';
  }

  // Public Hard-Fork Freeze (exactly 21 vs 21 nodes when Block 0xE71C is pushed before 09:00 IST)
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

  // Hard deadline reached without locking quorum
  if (state.elapsedMinutes >= DEADLINE_MINUTES) {
    return 'SYSTEMIC_BURIAL_CLOCK';
  }

  // Heat reaches 100% -> Cybercrime FIR detention
  if (state.heat >= 100) {
    return 'SYSTEMIC_BURIAL_HEAT';
  }

  return null;
}

export function applyGmResponse(
  prev: GameState,
  playerAction: string,
  payload: GmTurnPayload
): GameState {
  const safeMinutesDelta = Math.max(0, Math.min(90, Math.round(payload.minutesElapsedDelta || 10)));
  const nextElapsed = Math.min(DEADLINE_MINUTES + 15, prev.elapsedMinutes + safeMinutesDelta);

  const safeHeatDelta = Math.max(-25, Math.min(40, Math.round(payload.heatDelta || 0)));
  const nextHeat = Math.max(0, Math.min(100, prev.heat + safeHeatDelta));
  const nextPeakHeat = Math.max(prev.peakHeat, nextHeat);

  // Flip any rural proxy nodes that Kavya's action restored to local hardware keys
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
        discoveredAt: nextClock,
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

  // Track Ananya, Banyan Ridge captives, and Hash 0x9F4A status
  const nextAnanya = payload.ananyaStatus ?? prev.ananyaStatus;
  let nextCaptives = payload.captivesStatus ?? prev.captivesStatus;
  const nextHash9F4A = payload.hash9F4AStatus ?? prev.hash9F4AStatus;
  const nextBlockLocked = Boolean(prev.blockLocked || payload.blockLocked);

  // Auto-unlock pattern / manifest / hosur flags based on payload or discovered evidence titles
  const allTitlesLower = nextEvidence.map((e) => e.title.toLowerCase()).join(' | ');
  const nextPatternUnlocked = Boolean(
    prev.patternUnlocked ||
      payload.patternUnlocked ||
      allTitlesLower.includes('14') ||
      allTitlesLower.includes('self-clear') ||
      allTitlesLower.includes('status_resolved')
  );
  const nextManifestUnlocked = Boolean(
    prev.manifestUnlocked ||
      payload.manifestUnlocked ||
      allTitlesLower.includes('manifest') ||
      allTitlesLower.includes('node_zero_escrow')
  );
  const nextHosurFound = Boolean(
    prev.hosurLedgerFound ||
      payload.hosurLedgerFound ||
      allTitlesLower.includes('hosur')
  );

  // Canonical systemic rule: if ledger blows open before Banyan Ridge captives are secured,
  // Nair's Tempo Travellers evacuate the captives across the Hosur border.
  if (nextBlockLocked && nextCaptives !== 'secured') {
    nextCaptives = 'moved';
  }

  // Resolve chapter progression (1..5)
  const rawChapter = payload.chapter ?? payload.act ?? prev.chapter;
  const nextChapter = Math.min(5, Math.max(prev.chapter, Math.round(rawChapter))) as ChapterNumber;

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
    heat: nextHeat,
    honestNodes: honestCount,
    location: payload.location || prev.location,
    evidenceNames: nextEvidence.map((e) => e.title),
    paragraphs:
      payload.paragraphs.length > 0
        ? payload.paragraphs
        : ['The rain steadies outside Nava-Sima while the ledger holds its breath.'],
    terminalOutput: payload.terminalOutput || undefined,
    choices: payload.choices.slice(0, 4),
    delta: {
      minutesAdded: safeMinutesDelta,
      heatDelta: safeHeatDelta,
      nodesFlipped: flippedIds,
      evidenceAdded: addedEvidenceTitles,
      ananyaChangedTo: nextAnanya !== prev.ananyaStatus ? nextAnanya : undefined,
      captivesChangedTo: nextCaptives !== prev.captivesStatus ? nextCaptives : undefined,
      hash9F4AChangedTo: nextHash9F4A !== prev.hash9F4AStatus ? nextHash9F4A : undefined,
      blockLocked: nextBlockLocked && !prev.blockLocked ? true : undefined,
      chapterAdvancedTo: nextChapter > prev.chapter ? nextChapter : undefined,
    },
  };

  const nextState: GameState = {
    ...prev,
    started: true,
    elapsedMinutes: nextElapsed,
    heat: nextHeat,
    peakHeat: nextPeakHeat,
    chapter: nextChapter,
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

export interface TerminalCommandResult {
  output: string;
  isError?: boolean;
  unlockPattern?: boolean;
  unlockManifest?: boolean;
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
        'SAKSHI / BESCOM FIELD AUDIT CLI — AVAILABLE QUERIES',
        '  sakshi --logs 412      Filter High Court mirror for Node 412 STATUS_RESOLVED',
        '  sakshi --pattern 6m    Query 22-week post-21:30 SELF-CLEARED timings (14-case anomaly)',
        '  sakshi --clause 11c    Trace Kaveri Civic Cloud Whitefield ASN & 600s failover clause',
        '  bescom --scan          Read 22:19–22:25 streetlamp 40W->110W wattage ripple',
        '  bescom --overlay       Stack Jul 14, Aug 29, Oct 11 & tonight onto Service Spine 7',
        '  bescom --plot 9e       Inspect Plot 9-E uncommissioned sub-meter load (18.4 kW)',
        '  nvme --carve           Raw hex-carve Plot 9-E NVMe sleds (requires sleds recovered)',
        '  quorum                 Inspect 42-node tally & priority rural trustees (19, 24, 31, 37)',
        '  status                 Display clock, chapter, Hash 0x9F4A, and captive telemetry',
        '  clear                  Clear local terminal scrollback',
      ].join('\n'),
    };
  }

  if (lower.startsWith('sakshi') && (lower.includes('pattern') || lower.includes('6m') || lower.includes('14'))) {
    const sampleRows = ANOMALOUS_SELF_CLEARS.slice(0, 6)
      .map(
        (r) =>
          `  ${r.date.padEnd(15)} ${r.kiosk}  DELTA: ${r.deltaSeconds}s  PERMIT: PHASE III OCCLUSION ACTIVE`
      )
      .join('\n');
    return {
      unlockPattern: true,
      output: [
        'HIGH COURT MIRROR QUERY :: POST-21:30 SELF-CLEARED CLUSTER (LAST 22 WEEKS)',
        '  BASELINE ACCIDENTAL BUMPS : 4s – 8s median cancellation curve',
        '  ANOMALOUS OUTLIER CLUSTER : 14 ENTRIES (ALL BETWEEN 25s AND 50s)',
        '  SAMPLE DELTAS             : 29s · 41s · 33s · 38s · 44s · 37s (TONIGHT)',
        sampleRows,
        '  [... 8 MORE OUTER-RIM KIOSKS LOGGED IN DOSSIER PATTERN TRACKER]',
        '',
        'CORRELATION: 14 / 14 sit beside contract-labor hostels & active Phase III blue tin barricades.',
      ].join('\n'),
    };
  }

  if (lower.startsWith('sakshi') && (lower.includes('412') || lower.includes('log') || lower.includes('sec9'))) {
    return {
      output: [
        'HIGH COURT MIRROR :: SECTOR 4 FILTER [STATUS_RESOLVED 22:00–23:00 IST]',
        '  22:19:04 IST  NODE_412 // HAROHALLI FEEDER EAST // DISTRESS_TRIGGER (4kg panic bar)',
        '  22:19:04 IST  CAMERA_CONE     SUPPRESSED — ADJACENT PERMIT: PHASE III SMART UTILITY UPGRADE',
        '  22:19:41 IST  STATUS          SELF-CLEARED (BIOMETRIC_MATCH_99.4% // DELTA: 37.0s)',
        '  22:19:41 IST  VIDEO_BUFFER    PURGED AUTOMATICALLY (SECTION 9 PRIVACY PROTOCOL)',
        '',
        'ASSESSMENT: 37s is not a pocket bump. It is the time to catch someone running and force her thumb onto glass.',
      ].join('\n'),
    };
  }

  if (lower.startsWith('sakshi') && (lower.includes('11c') || lower.includes('clause') || lower.includes('kaveri'))) {
    return {
      output: [
        'SAKSHI GOVERNANCE TRACE :: KAVERI CIVIC CLOUD FOUNDATION',
        '  ASN_OWNER          : KAVERI CIVIC CLOUD FOUNDATION (WHITEFIELD TIER-4 SUBNET)',
        '  MANAGING TRUSTEE   : SIDDHARTH HEGDE (CHIEF FINANCIAL ARCHITECT, NAVA-SIMA)',
        '  HOSTED NODES       : 21 Rural Colleges & District NGOs (incl. Nodes 19, 24, 31, 37)',
        '  CLAUSE 11(c)       : "If designated institutional trustee fails to respond within 600s',
        '                       of an urgent Tier-1 vote, Managed Host executes automated failover."',
        '  QUORUM MATH        : 21 Proxy + 1 Directorate = 22/42. Flip 1 -> 21/42 Hard-Fork Freeze;',
        '                       Flip 2+ -> 22+/42 Permanent Immutable Breach Lock.',
      ].join('\n'),
    };
  }

  if (lower.startsWith('bescom') && (lower.includes('overlay') || lower.includes('multi') || lower.includes('spine'))) {
    return {
      output: [
        'BESCOM MULTI-DATE OVERLAY :: SERVICE SPINE 7 -> NORTHERN BOUNDARY',
        '  JUL 14 (NODE_305, 33s) : 40W -> 110W ripple north on Service Spine 7 -> PLOT 9-E',
        '  AUG 29 (NODE_418, 36s) : 40W -> 110W ripple north on Service Spine 7 -> PLOT 9-E',
        '  OCT 11 (NODE_409, 39s) : 40W -> 110W ripple north on Service Spine 7 -> PLOT 9-E',
        '  TONIGHT (NODE_412,37s) : 22:20:28 IST slow vehicle (15 km/h) north -> PLOT 9-E',
        '',
        'ALL 4 THREADS AVOID EXPRESSWAY ANPR GATES AND TERMINATE AT PLOT 9-E PUMP HOUSE.',
      ].join('\n'),
    };
  }

  if (lower.startsWith('bescom') && (lower.includes('9e') || lower.includes('9-e') || lower.includes('plot'))) {
    return {
      output: [
        'BESCOM SUB-METER :: PLOT 9-E // PHASE IV STORMWATER RETENTION & PUMP HOUSE',
        '  REGISTRY STATUS    : UNCOMMISSIONED (HALTED 6 MONTHS AGO — BIDADI LAND DISPUTE)',
        '  REGISTERED OCCUPANCY: ZERO',
        '  NIGHTLY LOAD (22-04): 18.4 kW (CONTINUOUS FOR PAST 22 WEEKS)',
        '  PROFILE SIGNATURE  : Industrial AC + local server cluster + tight-radius RF jamming.',
      ].join('\n'),
    };
  }

  if (lower.startsWith('bescom')) {
    return {
      output: [
        'BESCOM SOVEREIGN GREEN-BOND API :: 3,412 STREETLAMPS (10-SEC TELEMETRY)',
        '  BASELINE IDLE      : 40 W (warm amber / dimmed corridor)',
        '  MOTION TRIGGER     : 110 W (4000K surgical white cone)',
        '  22:19:41 IST       : Node 412 (Harohalli Feeder East) pulses 110 W',
        '  22:20:28 IST       : Chain ripples north behind hoarding onto Service Spine 7 (15 km/h)',
        '  DESTINATION        : PLOT 9-E (Uncommissioned Phase IV Pump House — 18.4 kW continuous)',
      ].join('\n'),
    };
  }

  if (lower.startsWith('nvme') || lower.includes('carve') || lower.includes('manifest')) {
    if (!hasNvmeEvidence(state.evidence) && !state.manifestUnlocked) {
      return {
        isError: true,
        output:
          'USB BRIDGE :: NO NVME PARITY SLEDS DETECTED. Pull Bays 1 & 2 from Rack One at Plot 9-E before the zero-fill purge completes.',
      };
    }
    return {
      unlockManifest: true,
      output: [
        'RAW HEX-CARVE :: PLOT 9-E NVME PARITY SLEDS (37% UNTOUCHED FLASH)',
        '  RECOVERED ARCHIVE  : MANIFEST_Q3_Q4.tar (14 names, mold barcodes -> Banyan Ridge Retreat)',
        '  RECOVERED THREAD   : Signal-bridge mirror // SENDER: NODE_ZERO_ESCROW (Siddharth Hegde)',
        '  AUG 05 DIRECTIVE   : "One verified Grade-A failure on Sakshi triggers a 240-bps ESG penalty',
        '                       on the ₹9,500-crore bond. Keep the corridor clean via Kaveri Civic Cloud.',
        '                       Zero red blocks until Friday 0900. Then burn Plot 9-E to concrete."',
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
          `  NODE ${String(n.id).padStart(2, '0')}  ${n.name} (${n.district})\n           Trustee: ${n.trustee} · ${n.landline}`
      );

    return {
      output: [
        `SAKSHI 42-NODE QUORUM AUDIT :: ${formatClock(state.elapsedMinutes)}`,
        `  HONEST ACTIVE      : ${honest} / 42`,
        `  PROXY / DIRECTORATE: ${proxy} / 42`,
        `  HARD-FORK FREEZE   : 21 / 42 Honest`,
        `  PERMANENT LOCK     : ${needed === 0 ? '22+ QUORUM SECURED FOR BLOCK 0xE71C' : `NEED +${needed} MORE HONEST NODES`}`,
        '',
        'PRIORITY RURAL TRUSTEES WITH PHYSICAL YUBIKEYS:',
        ...(priorityTargets.length > 0
          ? priorityTargets
          : ['  All four priority rural trustees (Nodes 19, 24, 31, 37) are active on local keys!']),
      ].join('\n'),
    };
  }

  if (lower === 'status' || lower === 'dossier') {
    const band = getHeatBand(state.heat);
    return {
      output: [
        `CASE FILE: THE UNBREAKABLE LEDGER // CHAPTER ${state.chapter}`,
        `  CLOCK              : ${formatClock(state.elapsedMinutes)} (${formatTimeRemaining(state.elapsedMinutes)} until Bond Close)`,
        `  HEAT               : ${state.heat}% (${band.label})`,
        `  LOCATION           : ${state.location}`,
        `  HASH 0x9F4A        : ${state.hash9F4AStatus.toUpperCase()}`,
        `  ANANYA STATUS      : ${state.ananyaStatus.toUpperCase()}`,
        `  BANYAN RIDGE (9)   : ${state.captivesStatus.toUpperCase()}`,
        `  HOSUR LEDGER (5)   : ${state.hosurLedgerFound ? 'RECOVERED' : 'NOT YET FOUND'}`,
        `  EVIDENCE LOGGED    : ${state.evidence.length} item(s)`,
      ].join('\n'),
    };
  }

  return {
    output: `Unrecognized local query "${clean}". Type "help" for forensic CLI commands, or submit directly in the Narrative Action bar to perform it in-world.`,
    isError: true,
  };
}

export function serializeState(state: GameState): string {
  return JSON.stringify(state);
}

export function deserializeState(raw: string | null): GameState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<GameState> & { act?: number };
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
    const migratedChapter = (parsed.chapter ?? parsed.act ?? 1) as ChapterNumber;
    return {
      ...base,
      ...parsed,
      chapter: Math.min(5, Math.max(1, migratedChapter)) as ChapterNumber,
    };
  } catch {
    return null;
  }
}

export function exportTranscriptText(state: GameState): string {
  const lines: string[] = [
    'THE UNBREAKABLE LEDGER — NAVA-SIMA INVESTIGATION TRANSCRIPT',
    `Exported at: ${formatClock(state.elapsedMinutes)} | Final Heat: ${state.heat}% | Quorum: ${countHonestNodes(state.nodes)}/42 Honest`,
    '='.repeat(72),
    '',
  ];

  for (const turn of state.turns) {
    if (turn.playerAction) {
      lines.push(`> KAVYA MENON: ${turn.playerAction}`);
      lines.push('');
    }
    lines.push(
      `[ CLOCK: ${turn.clockDisplay} | HEAT: ${turn.heat}% | QUORUM: ${turn.honestNodes}/42 Honest | LOCATION: ${turn.location} ]`
    );
    lines.push(`[ EVIDENCE: ${turn.evidenceNames.join(', ')} ]`);
    lines.push('');
    for (const p of turn.paragraphs) {
      lines.push(p);
      lines.push('');
    }
    if (turn.terminalOutput) {
      lines.push('--- TERMINAL OUTPUT ---');
      lines.push(turn.terminalOutput);
      lines.push('-----------------------');
      lines.push('');
    }
  }

  return lines.join('\n');
}
