import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { ActNumber, ChoiceCategory, CoreClueId, DangerLevel, GmTurnPayload } from '../game/types';

const SYSTEM_PROMPT = `You are the Game Master for THE UNBREAKABLE LEDGER (Interactive Guided Kannada Edition), a snappy, visual detective game set in Nava-Sima (ನವ-ಸೀಮ) outside Bengaluru.

CRITICAL BREVITY & ACCESSIBILITY RULES (NEVER VIOLATE):
- Players hate walls of text! Keep EVERY turn ultra-short, punchy, and effortless to read.
- "paragraphs": Return EXACTLY 1 short paragraph of 1–2 crisp sentences (MAX 40 WORDS TOTAL). Vivid, concrete, zero fluff!
- "speaker": Name of the person speaking right now (e.g., "Sub-Inspector Raghav", "Prashanth Nair", "Inspector Mahesh", "Dr. Shanta Devi", "Siddharth Hegde", or "Kavya").
- "quote": 1 punchy spoken line (MAX 22 WORDS) with natural Bengaluru Kannada / Kanglish ("Enu Kavya...", "Nodi...", "Hogli bidi...", "Ayyo!", "Swalpa adjust maadi", "Bega banni!", "Namma college key almirah alli ide, baa!").
- "nextHint": 1 ultra-clear guided tip (MAX 14 WORDS) telling the player the smartest next step (e.g., "Tap Plot 9-E on the BESCOM map to trace the 18.4 kW spike.").
- "choices": EXACTLY 3 ultra-short buttons (MAX 9 WORDS EACH!) covering:
  1. "Action / Investigate"
  2. "Tech / Audit"
  3. "Talk / Kannada Charm"
- "terminalOutput": Leave as empty string "" unless a tiny 1–2 line readout adds real punch. Never dump big logs!

FAST 4-ACT ARC (11:15 PM -> 09:00 AM):
- Act 1 (The Green Board): Sector 4 & Node 412. Spot the 37-second thumb-cancel ("glitch-37s"). Stop Prashanth Nair from clearing your alert (smash scanner -> mint 0x9F4A).
- Act 2 (The Electricity Bill): BESCOM streetlamps jump 40W -> 110W to Plot 9-E (18.4 kW, "bescom-trail"). Raid Plot 9-E with Raghav & Mahesh, rescue Ananya (inhaler -> Channapatna Hospital), grab the NVMe drive.
- Act 3 (The Midnight Vote): Kengeri Darshini over filter kaapi. Crack the NVMe drive ("dark-mirror") -> Siddharth Hegde (NODE_ZERO_ESCROW) used Clause 11(c) cloud proxy on 21 rural nodes, and missing women are at Banyan Ridge.
- Act 4 (The Dawn Race): Send Raghav & Mahesh to clear Banyan Ridge FIRST (captivesStatus: "secured"), dodge Nelamangala toll, wake Dr. Shanta Devi (Node 19) + Mandya (24) / Kolar (31) / Chikkaballapur (37) ("rural-keys", flippedNodeIds), then push Block 0xE71C live (blockLocked: true) to turn Vidhana Soudha crimson!

STATE RULES:
- Advance minutesElapsedDelta by 30–80 minutes so a full playthrough finishes cleanly in 6–9 brisk moves.
- dangerLevel: "LOW" (safe), "MEDIUM" (Nair watching), "HIGH" (police lookout; only set caughtAtHighDanger: true if ALREADY HIGH and player makes a fatal arrest blunder).
- Valid locationId: "sector-4", "node-412", "service-spine-7", "plot-9e", "channapatna-hosp", "kengeri-darshini", "banyan-ridge", "dobbaspet-bypass", "tumakuru-node19", "vidhana-soudha".`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    minutesElapsedDelta: {
      type: Type.INTEGER,
      description: 'Minutes elapsed (30 to 80).',
    },
    dangerLevel: {
      type: Type.STRING,
      description: 'LOW, MEDIUM, or HIGH.',
    },
    caughtAtHighDanger: {
      type: Type.BOOLEAN,
      description: 'True only if danger was already HIGH and Kavya gets arrested.',
    },
    location: {
      type: Type.STRING,
      description: 'Short location name (under 30 chars).',
    },
    locationId: {
      type: Type.STRING,
      description:
        'One of: sector-4, node-412, service-spine-7, plot-9e, channapatna-hosp, kengeri-darshini, banyan-ridge, dobbaspet-bypass, tumakuru-node19, vidhana-soudha.',
    },
    act: {
      type: Type.INTEGER,
      description: 'Current Act (1, 2, 3, or 4).',
    },
    speaker: {
      type: Type.STRING,
      description: 'Character currently speaking.',
    },
    quote: {
      type: Type.STRING,
      description: '1 short spoken Kanglish/Kannada quote (max 22 words).',
    },
    nextHint: {
      type: Type.STRING,
      description: '1 crisp guided next-step hint (max 14 words).',
    },
    paragraphs: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'EXACTLY 1 short paragraph of 1–2 crisp sentences (max 40 words total).',
    },
    terminalOutput: {
      type: Type.STRING,
      description: 'Optional 1–2 line ultra-short readout, or empty string "".',
    },
    choices: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING, description: 'Ultra-short action label (max 9 words).' },
          category: {
            type: Type.STRING,
            description: 'One of: Action / Investigate, Tech / Audit, Talk / Kannada Charm.',
          },
          timeHint: { type: Type.STRING, description: 'e.g. +30m' },
        },
        required: ['id', 'label', 'category'],
      },
      description: 'EXACTLY 3 crisp, short choices.',
    },
    unlockedCoreClues: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Any of: glitch-37s, bescom-trail, dark-mirror, rural-keys.',
    },
    newEvidence: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          category: { type: Type.STRING },
          summary: { type: Type.STRING },
        },
        required: ['title', 'category', 'summary'],
      },
    },
    flippedNodeIds: {
      type: Type.ARRAY,
      items: { type: Type.INTEGER },
      description: 'Rural node IDs flipped (19, 24, 31, 37).',
    },
    ananyaStatus: {
      type: Type.STRING,
      description: 'missing, located, channapatna_safe, rescued, or lost.',
    },
    captivesStatus: {
      type: Type.STRING,
      description: 'unknown, identified, raid_in_progress, secured, or moved.',
    },
    hash9F4AStatus: {
      type: Type.STRING,
      description: 'unminted, minted, or archived_by_proxy.',
    },
    patternUnlocked: { type: Type.BOOLEAN },
    manifestUnlocked: { type: Type.BOOLEAN },
    hosurLedgerFound: { type: Type.BOOLEAN },
    blockLocked: { type: Type.BOOLEAN },
    characterUpdates: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          disposition: { type: Type.STRING },
          note: { type: Type.STRING },
        },
        required: ['id', 'disposition'],
      },
    },
  },
  required: [
    'minutesElapsedDelta',
    'dangerLevel',
    'location',
    'act',
    'speaker',
    'quote',
    'nextHint',
    'paragraphs',
    'choices',
  ],
};

export interface TurnRequestBody {
  action: string;
  stateSummary: {
    clockDisplay: string;
    simpleTime: string;
    elapsedMinutes: number;
    heat: number;
    dangerLevel: DangerLevel;
    act: number;
    coreClues: CoreClueId[];
    location: string;
    locationId: string;
    honestNodes: number;
    flippedNodeIds: number[];
    evidence: string[];
    ananyaStatus: string;
    captivesStatus: string;
    hash9F4AStatus: string;
    patternUnlocked: boolean;
    manifestUnlocked: boolean;
    hosurLedgerFound: boolean;
    blockLocked: boolean;
    characters: Array<{ id: string; name: string; disposition: string }>;
  };
  recentHistory: Array<{
    playerAction?: string;
    location: string;
    clockDisplay: string;
    narrativeSummary: string;
  }>;
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Please attach a Gemini API key in Settings > Secrets to run the Game Master engine.'
    );
    (err as Error & { statusCode?: number }).statusCode = 503;
    throw err;
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function normalizeCategory(raw: string, index: number): ChoiceCategory {
  const lower = (raw || '').toLowerCase();
  if (lower.includes('tech') || lower.includes('audit')) return 'Tech / Audit';
  if (lower.includes('talk') || lower.includes('kannada') || lower.includes('soc') || lower.includes('charm')) {
    return 'Talk / Kannada Charm';
  }
  if (lower.includes('act') || lower.includes('inv') || lower.includes('phys')) {
    return 'Action / Investigate';
  }
  if (index === 1) return 'Tech / Audit';
  if (index === 2) return 'Talk / Kannada Charm';
  return 'Action / Investigate';
}

function normalizeDanger(raw: unknown, fallback: DangerLevel): DangerLevel {
  const upper = String(raw ?? '').toUpperCase().trim();
  if (upper === 'LOW' || upper === 'MEDIUM' || upper === 'HIGH') return upper;
  if (upper.startsWith('MED')) return 'MEDIUM';
  return fallback;
}

const VALID_CLUE_IDS = new Set<CoreClueId>([
  'glitch-37s',
  'bescom-trail',
  'dark-mirror',
  'rural-keys',
]);

export async function generateGameMasterTurn(body: TurnRequestBody): Promise<GmTurnPayload> {
  const ai = getAiClient();

  const historyLines = body.recentHistory
    .slice(-5)
    .map((h, i) => {
      const actLine = h.playerAction ? `Move: ${h.playerAction} -> ` : '';
      return `T${i} [${h.clockDisplay}]: ${actLine}${h.narrativeSummary}`;
    })
    .join('\n');

  const userPrompt = `STATE: Time ${body.stateSummary.simpleTime} | Act ${body.stateSummary.act}/4 | Danger ${body.stateSummary.dangerLevel} | Clues (${body.stateSummary.coreClues.length}/4): ${body.stateSummary.coreClues.join(', ') || 'none'} | Nodes ${body.stateSummary.honestNodes}/42 | Ananya: ${body.stateSummary.ananyaStatus} | Banyan Ridge: ${body.stateSummary.captivesStatus} | Location: ${body.stateSummary.location}
RECENT:
${historyLines}

KAVYA'S MOVE: "${body.action}"

Return ultra-short JSON: 1 crisp paragraph (max 40 words), 1 punchy Kanglish speaker quote (max 22 words), 1 short guided nextHint (max 14 words), and 3 short choices (max 9 words each).`;

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: userPrompt,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('Empty response returned from Gemini Game Master.');
      }

      const parsed = JSON.parse(rawText) as GmTurnPayload;

      const validAct = Math.min(
        4,
        Math.max(1, Number(parsed.act ?? parsed.chapter) || body.stateSummary.act)
      ) as ActNumber;

      const sanitizedChoices: GmTurnPayload['choices'] = (
        Array.isArray(parsed.choices) ? parsed.choices : []
      )
        .slice(0, 3)
        .map((c, idx) => ({
          id: c.id || `choice-${Date.now()}-${idx}`,
          label: String(c.label || 'Keep moving').trim(),
          category: normalizeCategory(String(c.category || ''), idx),
          timeHint: c.timeHint ? String(c.timeHint) : undefined,
        }));

      if (sanitizedChoices.length === 0) {
        sanitizedChoices.push(
          { id: `fb-1-${Date.now()}`, label: 'Head to the next corridor clue', category: 'Action / Investigate', timeHint: '+30m' },
          { id: `fb-2-${Date.now()}`, label: 'Scan the ledger telemetry', category: 'Tech / Audit', timeHint: '+20m' },
          { id: `fb-3-${Date.now()}`, label: '"Bega banni!" Rally your ally', category: 'Talk / Kannada Charm', timeHint: '+20m' }
        );
      }

      const validClues: CoreClueId[] = Array.isArray(parsed.unlockedCoreClues)
        ? parsed.unlockedCoreClues.filter((id): id is CoreClueId =>
            VALID_CLUE_IDS.has(id as CoreClueId)
          )
        : [];

      return {
        minutesElapsedDelta: Number(parsed.minutesElapsedDelta) || 40,
        dangerLevel: normalizeDanger(parsed.dangerLevel, body.stateSummary.dangerLevel),
        caughtAtHighDanger: Boolean(parsed.caughtAtHighDanger),
        location: String(parsed.location || body.stateSummary.location),
        locationId: parsed.locationId ? String(parsed.locationId) : undefined,
        act: validAct,
        speaker: parsed.speaker ? String(parsed.speaker).trim() : undefined,
        quote: parsed.quote ? String(parsed.quote).trim() : undefined,
        nextHint: parsed.nextHint ? String(parsed.nextHint).trim() : undefined,
        paragraphs: Array.isArray(parsed.paragraphs)
          ? parsed.paragraphs.map((p) => String(p).trim()).filter(Boolean).slice(0, 1)
          : ['Rain hits Nava-Sima as the clock ticks toward 09:00 AM.'],
        terminalOutput: parsed.terminalOutput ? String(parsed.terminalOutput).trim() : null,
        choices: sanitizedChoices,
        unlockedCoreClues: validClues,
        newEvidence: Array.isArray(parsed.newEvidence) ? parsed.newEvidence : [],
        flippedNodeIds: Array.isArray(parsed.flippedNodeIds)
          ? parsed.flippedNodeIds.map((n) => Number(n)).filter((n) => Number.isInteger(n))
          : [],
        ananyaStatus: parsed.ananyaStatus,
        captivesStatus: parsed.captivesStatus,
        hash9F4AStatus: parsed.hash9F4AStatus,
        patternUnlocked: Boolean(parsed.patternUnlocked),
        manifestUnlocked: Boolean(parsed.manifestUnlocked),
        hosurLedgerFound: Boolean(parsed.hosurLedgerFound),
        blockLocked: Boolean(parsed.blockLocked),
        characterUpdates: Array.isArray(parsed.characterUpdates) ? parsed.characterUpdates : [],
      };
    } catch (error) {
      lastError = error;
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 700));
      }
    }
  }

  throw lastError;
}
