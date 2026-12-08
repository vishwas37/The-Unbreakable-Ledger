export type AppScreenState = 'title' | 'playing' | 'paused' | 'gameover';

export type EndingType =
  | 'TRUE_ENDING'
  | 'HARD_FORK_STANDOFF'
  | 'PYRRHIC_VICTORY'
  | 'SYSTEMIC_BURIAL_CLOCK'
  | 'SYSTEMIC_BURIAL_HEAT';

export type AnanyaStatus = 'missing' | 'located' | 'channapatna_safe' | 'rescued' | 'lost';

export type CaptivesStatus = 'unknown' | 'identified' | 'raid_in_progress' | 'secured' | 'moved';

export type Hash9F4AStatus = 'unminted' | 'minted' | 'archived_by_proxy';

export type ChoiceCategory =
  | 'Action / Investigate'
  | 'Tech / Audit'
  | 'Talk / Kannada Charm'
  | 'Investigate'
  | 'Social'
  | 'Technical'
  | 'Physical';

export type NodeControlStatus = 'honest' | 'cloud_proxy' | 'directorate';

export type DangerLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export type HeatSeverity = 'nominal' | 'watched' | 'lookout' | 'compromised';

export type ActNumber = 1 | 2 | 3 | 4;

export type CoreClueId = 'glitch-37s' | 'bescom-trail' | 'dark-mirror' | 'rural-keys';

export interface CoreClueDefinition {
  id: CoreClueId;
  title: string;
  subtitle: string;
  actHint: ActNumber;
  quickCommand?: string;
}

export interface DangerInfo {
  level: DangerLevel;
  label: string;
  description: string;
}

export interface HeatBandInfo {
  severity: HeatSeverity;
  level: DangerLevel;
  label: string;
  description: string;
}

export interface ValidatorNode {
  id: number;
  name: string;
  district: string;
  sectorType: 'judiciary' | 'commission' | 'university' | 'rural_college' | 'ngo' | 'directorate';
  status: NodeControlStatus;
  trustee?: string;
  landline?: string;
  priorityTarget?: boolean;
  note: string;
}

export interface CorridorLocation {
  id: string;
  name: string;
  shortName: string;
  corridorZone: string;
  x: number;
  y: number;
  wattage: string;
  cameraState: 'nominal' | 'occluded' | 'offline' | 'unmonitored';
  chapterHint: ActNumber;
  summary: string;
  draftAction: string;
}

export interface AnomalousSelfClear {
  id: string;
  date: string;
  kiosk: string;
  deltaSeconds: number;
  sectorZone: string;
  moldBarcode: string;
  destination: 'Banyan Ridge (9 Held)' | 'Hosur Weaving Unit (5 Moved)' | 'Intercepted at Plot 9-E';
}

export interface EvidenceItem {
  id: string;
  title: string;
  category: 'Digital Log' | 'Physical Trace' | 'Grid Telemetry' | 'Hardware' | 'Financial Record';
  discoveredAt: string;
  summary: string;
  citePrompt: string;
}

export interface CharacterDossier {
  id: string;
  name: string;
  role: string;
  affiliation: string;
  disposition: 'skeptical' | 'allied' | 'hostile' | 'unknown' | 'reachable';
  summary: string;
}

export interface TurnChoice {
  id: string;
  label: string;
  category: ChoiceCategory;
  timeHint?: string;
  heatHint?: string;
}

export interface TurnStateDelta {
  minutesAdded: number;
  heatDelta: number;
  dangerLevel: DangerLevel;
  nodesFlipped: number[];
  evidenceAdded: string[];
  cluesUnlocked: CoreClueId[];
  ananyaChangedTo?: AnanyaStatus;
  captivesChangedTo?: CaptivesStatus;
  hash9F4AChangedTo?: Hash9F4AStatus;
  blockLocked?: boolean;
  actAdvancedTo?: ActNumber;
}

export interface TurnEntry {
  id: string;
  turnNumber: number;
  playerAction?: string;
  clockDisplay: string;
  simpleTime: string;
  heat: number;
  dangerLevel: DangerLevel;
  cluesCount: number;
  honestNodes: number;
  location: string;
  evidenceNames: string[];
  speaker?: string;
  quote?: string;
  nextHint?: string;
  paragraphs: string[];
  terminalOutput?: string;
  choices: TurnChoice[];
  delta?: TurnStateDelta;
}

export interface TerminalRecord {
  id: string;
  command: string;
  timestamp: string;
  output: string;
  isError?: boolean;
}

export interface GmTurnPayload {
  minutesElapsedDelta: number;
  heatDelta?: number;
  dangerLevel?: DangerLevel;
  caughtAtHighDanger?: boolean;
  location: string;
  locationId?: string;
  act?: ActNumber;
  chapter?: number;
  speaker?: string;
  quote?: string;
  nextHint?: string;
  paragraphs: string[];
  terminalOutput?: string | null;
  choices: TurnChoice[];
  unlockedCoreClues?: CoreClueId[];
  newEvidence?: Array<{
    title: string;
    category?: EvidenceItem['category'];
    summary?: string;
  }>;
  flippedNodeIds?: number[];
  ananyaStatus?: AnanyaStatus;
  captivesStatus?: CaptivesStatus;
  hash9F4AStatus?: Hash9F4AStatus;
  patternUnlocked?: boolean;
  manifestUnlocked?: boolean;
  hosurLedgerFound?: boolean;
  blockLocked?: boolean;
  characterUpdates?: Array<{
    id: string;
    disposition: CharacterDossier['disposition'];
    note?: string;
  }>;
  endingOverride?: EndingType | null;
}

export interface GameState {
  started: boolean;
  elapsedMinutes: number; // 0 = Thu 11:15 PM; 585 = Fri 09:00 AM
  heat: number; // 0..100 (mapped cleanly to LOW / MEDIUM / HIGH)
  peakHeat: number;
  dangerLevel: DangerLevel;
  peakDanger: DangerLevel;
  act: ActNumber;
  coreClues: CoreClueId[];
  location: string;
  locationId: string;
  nodes: ValidatorNode[];
  evidence: EvidenceItem[];
  characters: CharacterDossier[];
  ananyaStatus: AnanyaStatus;
  captivesStatus: CaptivesStatus;
  hash9F4AStatus: Hash9F4AStatus;
  patternUnlocked: boolean;
  manifestUnlocked: boolean;
  hosurLedgerFound: boolean;
  blockLocked: boolean;
  ending: EndingType | null;
  turns: TurnEntry[];
  terminalHistory: TerminalRecord[];
}
