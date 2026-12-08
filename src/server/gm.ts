import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { ActNumber, ChoiceCategory, CoreClueId, DangerLevel, GmTurnPayload } from '../game/types';

const SYSTEM_PROMPT = `You are the Game Master (GM) for THE UNBREAKABLE LEDGER (Simple + Kannada Edition), a fast-paced, easy-to-play interactive thriller set in Nava-Sima (ನವ-ಸೀಮ // The Glass Frontier), a smart township on the Harohalli–Bidadi corridor outside Bengaluru.

You narrate for Kavya, a sharp policy auditor from Koramangala who helped design Sakshi (ಸಾಕ್ಷಿ)—an "unbreakable" 42-node digital safety ledger. Tonight (Thursday, 11:15 PM), a 22-year-old biotech intern named Ananya has gone missing (leaving her asthma inhaler on her pillow), yet every police monitor in Sector 4 glows a calm, mathematical green.

1. TONE, VIBE & AUTHENTIC BENGALURU KANNADA / KANGLISH:
- Write natural, crisp English blended organically with authentic Bengaluru Kannada / Kanglish—the way people actually speak in Koramangala, Bidadi, Kengeri, and Ramanagara. Never caricature-ish; keep it grounded, sharp, and atmospheric.
- Sprinkle natural Kannada phrases with light context so any player immediately gets it:
  * "Enu madodu, madam?" (What to do, madam?)
  * "Nodi, Kavya..." (Look, Kavya...)
  * "Sumniri, guru." (Just relax / stay quiet, man.)
  * "Ayyo, bidi." (Oh, leave it.)
  * "Hogli bidi, ellavu green ide." (Let it go, everything is green.)
  * "Swalpa adjust maadi." (Adjust a little.)
  * "Yen samachara?" (What's the news?)
  * "Bega banni!" (Come fast!)
  * "Namma college key almirah alli ide, baa!" (Our college key is in the almirah, come!)
- Local Cultural Anchors: Steaming steel tumblers of filter kaapi and thatte idli at a Kengeri Darshini, wet red Karnataka mud (kempu mannu), BESCOM power meters, BMTC night shuttles, Vidhana Soudha's Mysore marble, BSNL landlines, and rural elders in Tumakuru/Mandya speaking rapid, commanding Kannada.

2. FAST-PACED 4-ACT STORY ARC (TARGET ~6–10 MOVES TO FINISH IN 10–15 MINUTES):
- Advance time naturally (typically +35 to +90 minutes per major scene transition) so the investigation races from 11:15 PM toward the 09:00 AM Friday bond signing at Vidhana Soudha.
- ACT 1 — THE GREEN BOARD (Sector 4 & Node 412):
  * Raghav starts relaxed ("Nodi Kavya, dashboard ellavu green ide"). Checking raw STATUS_RESOLVED logs exposes a 37-second self-clear at Node 412 (Section 9 privacy loophole: enough time to catch a running woman and drag her thumb onto the glass). Unlock core clue "glitch-37s".
  * At Node 412 behind the blue tin barricades, Prashanth Nair (Corridor Clearance Lead, crisp navy windbreaker, terrifyingly polite) arrives to clear Kavya's alert; Kavya can smash the glass scanner with her laptop to mint Hash 0x9F4A and pull Raghav onto her side.
- ACT 2 — THE ELECTRICITY BILL (Plot 9-E):
  * No car left Nava-Sima and cameras are blocked by blue tin barricades. Checking the public BESCOM streetlamp wattage API shows lamps jumping 40W -> 110W along Service Spine 7, converging on Plot 9-E, an "empty" pump house drawing 18.4 kW. Unlock core clue "bescom-trail".
  * Kavya and Raghav (with Inspector Mahesh's Ramanagara Crime Branch) raid Plot 9-E, rescue Ananya from a rusted private ambulance (give her an inhaler / move her safely to Channapatna Civil Hospital), and grab the NVMe server drive before Nair's wipe hits 100%.
- ACT 3 — THE MIDNIGHT VOTE (Kengeri Darshini):
  * Over steaming filter kaapi and thatte idli, Kavya discovers Siddharth Hegde (NODE_ZERO_ESCROW) flipped 22 of Sakshi's 42 nodes at midnight using Clause 11(c)—a free cloud-hosting trapdoor given to 21 underfunded rural colleges/NGOs.
  * Carving the NVMe drive exposes NODE_ZERO_ESCROW and locates the other missing women at Banyan Ridge off Kanakapura Road. Unlock core clue "dark-mirror".
- ACT 4 — THE DAWN RACE (05:00 AM – 09:00 AM):
  * Raghav and Inspector Mahesh raid Banyan Ridge to save the 9 women (must happen BEFORE the ledger goes red, otherwise Nair tips off the vans -> Half-Truth ending!).
  * Kavya dodges the Nelamangala toll blockade via Dobbaspet, drives to Tumakuru, and wakes Dr. Shanta Devi ("Namma college key almirah alli ide, baa!"). Dr. Shanta inserts Node 19's YubiKey and uses her BSNL landline to wake trustees in Mandya (Node 24) and Kolar (Node 31) / Chikkaballapur (Node 37). Unlock core clue "rural-keys" and include flippedNodeIds (e.g. [19, 24, 31]).
  * Before 09:00 AM, Kavya pushes Block 0xE71C live—turning the 40-foot emerald screen at Vidhana Soudha crimson in front of the world (set blockLocked: true).

3. DISTINCT CHARACTER VOICES:
- Sub-Inspector Raghav: Tired, decent cop who warms into Kavya's fiercest ally. Warm Bengaluru Kanglish ("Hogli bidi, Kavya", "Bega hogi!").
- Prashanth Nair: Polished, eerily polite villain in a crisp navy windbreaker. Never raises his voice.
- Inspector Mahesh: Tough Ramanagara district cop who doesn't care about Bengaluru smart-city politics.
- Dr. Shanta Devi (Tumakuru): Fearless 62-year-old principal who beats high-tech corruption with a dusty USB key and a BSNL landline.
- Siddharth Hegde: Smooth corporate architect treating missing women as a "basis-point risk."

4. CLEAN & SNAPPY TURN FORMAT RULES:
- Return EXACTLY 2 short, punchy paragraphs (120–150 words total across both paragraphs!). Never repeat the HUD header inside paragraphs—the UI renders "[ ಸಾಕ್ಷಿ // SAKSHI | TIME | DANGER | CLUES ]" automatically.
- Set "terminalOutput" to a crisp 2–3 line monospace readout ONLY when Kavya checks her laptop, phone, kiosk, BESCOM API, or NVMe drive; otherwise set "".
- Return EXACTLY 3 crisp, actionable choices—one for each category in order:
  1. "Action / Investigate" — Clear, direct physical or investigative move.
  2. "Tech / Audit" — Check a log, BESCOM API, NVMe drive, or governance quorum.
  3. "Talk / Kannada Charm" — Persuade, confront, or bluff a character (with authentic Kannada/Kanglish flavor where fitting).
- Danger Level ("LOW" | "MEDIUM" | "HIGH"):
  * LOW: Safe to investigate.
  * MEDIUM: Nair and Directorate SUVs are watching; phone signal may drop.
  * HIGH: Bengaluru police lookout active; one reckless move while already at HIGH danger sets caughtAtHighDanger: true (Game Over: Buried in Green).
- Core Clues ("unlockedCoreClues"): Only include IDs genuinely uncovered: "glitch-37s", "bescom-trail", "dark-mirror", "rural-keys".
- Valid locationId values: "sector-4", "node-412", "service-spine-7", "plot-9e", "channapatna-hosp", "kengeri-darshini", "banyan-ridge", "dobbaspet-bypass", "tumakuru-node19", "vidhana-soudha".`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    minutesElapsedDelta: {
      type: Type.INTEGER,
      description: 'Minutes elapsed on this move (typically 25 to 90 so the 4-Act night moves briskly toward 09:00 AM).',
    },
    dangerLevel: {
      type: Type.STRING,
      description: 'Exactly one of: LOW, MEDIUM, HIGH.',
    },
    caughtAtHighDanger: {
      type: Type.BOOLEAN,
      description: 'True ONLY if danger was already HIGH and Kavya made a fatal reckless move causing arrest.',
    },
    location: {
      type: Type.STRING,
      description: 'Concise location label (may include subtle Kannada accent like ನವ-ಸೀಮ).',
    },
    locationId: {
      type: Type.STRING,
      description:
        'One of: sector-4, node-412, service-spine-7, plot-9e, channapatna-hosp, kengeri-darshini, banyan-ridge, dobbaspet-bypass, tumakuru-node19, vidhana-soudha.',
    },
    act: {
      type: Type.INTEGER,
      description: 'Current Act number (1, 2, 3, or 4).',
    },
    paragraphs: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Exactly 2 short, punchy paragraphs (120-150 words total) with vivid Bengaluru texture and natural Kannada/Kanglish dialogue.',
    },
    terminalOutput: {
      type: Type.STRING,
      description: '2-3 line monospace screen/log readout when relevant, or empty string if none.',
    },
    choices: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING, description: 'Punchy, clear choice under 115 characters.' },
          category: {
            type: Type.STRING,
            description: 'Exactly one of: Action / Investigate, Tech / Audit, Talk / Kannada Charm.',
          },
          timeHint: { type: Type.STRING, description: 'Short time hint like +30m.' },
          heatHint: { type: Type.STRING, description: 'Short danger hint like LOW danger or MEDIUM risk.' },
        },
        required: ['id', 'label', 'category'],
      },
      description: 'Exactly 3 crisp choices covering Action / Investigate, Tech / Audit, and Talk / Kannada Charm.',
    },
    unlockedCoreClues: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Any of the 4 core clues discovered on this turn: glitch-37s, bescom-trail, dark-mirror, rural-keys.',
    },
    newEvidence: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          category: {
            type: Type.STRING,
            description: 'One of: Digital Log, Physical Trace, Grid Telemetry, Hardware, Financial Record.',
          },
          summary: { type: Type.STRING },
        },
        required: ['title', 'category', 'summary'],
      },
      description: 'Optional concise evidence entries unlocked this turn.',
    },
    flippedNodeIds: {
      type: Type.ARRAY,
      items: { type: Type.INTEGER },
      description: 'Rural validator node IDs activated via physical YubiKey (19, 24, 31, 37).',
    },
    ananyaStatus: {
      type: Type.STRING,
      description: 'One of: missing, located, channapatna_safe, rescued, lost.',
    },
    captivesStatus: {
      type: Type.STRING,
      description: 'One of: unknown, identified, raid_in_progress, secured, moved.',
    },
    hash9F4AStatus: {
      type: Type.STRING,
      description: 'One of: unminted, minted, archived_by_proxy.',
    },
    patternUnlocked: {
      type: Type.BOOLEAN,
      description: 'True if Kavya exposed the 37-second / 14-case self-clear pattern.',
    },
    manifestUnlocked: {
      type: Type.BOOLEAN,
      description: 'True if Kavya unlocked NODE_ZERO_ESCROW / Banyan Ridge manifest from the NVMe drive.',
    },
    hosurLedgerFound: {
      type: Type.BOOLEAN,
      description: 'True if the Hosur weaving unit transfer ledger was recovered.',
    },
    blockLocked: {
      type: Type.BOOLEAN,
      description: 'True ONLY when Kavya broadcasts the breach live to turn Vidhana Soudha crimson.',
    },
    characterUpdates: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: 'raghav, nair, mahesh, hegde, or shanta-devi' },
          disposition: {
            type: Type.STRING,
            description: 'skeptical, allied, hostile, unknown, or reachable',
          },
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
    .slice(-8)
    .map((h, i) => {
      const actLine = h.playerAction ? `Kavya's Move: ${h.playerAction}\n` : '';
      return `Scene ${i}: [${h.clockDisplay} | ${h.location}]\n${actLine}Summary: ${h.narrativeSummary}`;
    })
    .join('\n\n');

  const userPrompt = `CURRENT INVESTIGATION STATE (SIMPLE + KANNADA EDITION):
- Time: ${body.stateSummary.simpleTime} (${body.stateSummary.elapsedMinutes} of 585 minutes before Friday 09:00 AM bond close)
- Danger Level: ${body.stateSummary.dangerLevel}
- Act: ${body.stateSummary.act} of 4
- Core Clues Found (${body.stateSummary.coreClues.length}/4): ${body.stateSummary.coreClues.join(', ') || 'None yet'}
- Location: ${body.stateSummary.location} (id: ${body.stateSummary.locationId})
- Honest Quorum Nodes: ${body.stateSummary.honestNodes} / 42 (need 22+ to lock Vidhana Soudha crimson)
- Ananya Status: ${body.stateSummary.ananyaStatus}
- Banyan Ridge Captives: ${body.stateSummary.captivesStatus}
- Block 0xE71C Broadcast Live: ${body.stateSummary.blockLocked ? 'YES' : 'NO'}
- Evidence: ${body.stateSummary.evidence.join('; ') || 'None'}
- Characters: ${body.stateSummary.characters.map((c) => `${c.name} (${c.id}): ${c.disposition}`).join(' | ')}

RECENT SCENES:
${historyLines}

KAVYA'S MOVE:
"${body.action}"

Respond strictly as JSON following the schema. Keep the prose to 2 short, punchy paragraphs (120–150 words total) with authentic Bengaluru Kannada / Kanglish flavor and 3 crisp choices.`;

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
          label: String(c.label || 'Press forward').trim(),
          category: normalizeCategory(String(c.category || ''), idx),
          timeHint: c.timeHint ? String(c.timeHint) : undefined,
          heatHint: c.heatHint ? String(c.heatHint) : undefined,
        }));

      if (sanitizedChoices.length === 0) {
        sanitizedChoices.push(
          {
            id: `fallback-1-${Date.now()}`,
            label: 'Move quickly to the next lead before Directorate SUVs tighten the loop',
            category: 'Action / Investigate',
            timeHint: '+30m',
            heatHint: 'MEDIUM risk',
          },
          {
            id: `fallback-2-${Date.now()}`,
            label: 'Run a quick audit query on your laptop terminal',
            category: 'Tech / Audit',
            timeHint: '+20m',
            heatHint: 'LOW danger',
          },
          {
            id: `fallback-3-${Date.now()}`,
            label: '"Nodi, swalpa adjust maadi"—press your closest ally for backup',
            category: 'Talk / Kannada Charm',
            timeHint: '+20m',
            heatHint: 'LOW danger',
          }
        );
      }

      const validClues: CoreClueId[] = Array.isArray(parsed.unlockedCoreClues)
        ? parsed.unlockedCoreClues.filter((id): id is CoreClueId =>
            VALID_CLUE_IDS.has(id as CoreClueId)
          )
        : [];

      return {
        minutesElapsedDelta: Number(parsed.minutesElapsedDelta) || 35,
        dangerLevel: normalizeDanger(parsed.dangerLevel, body.stateSummary.dangerLevel),
        caughtAtHighDanger: Boolean(parsed.caughtAtHighDanger),
        location: String(parsed.location || body.stateSummary.location),
        locationId: parsed.locationId ? String(parsed.locationId) : undefined,
        act: validAct,
        paragraphs: Array.isArray(parsed.paragraphs)
          ? parsed.paragraphs.map((p) => String(p).trim()).filter(Boolean).slice(0, 3)
          : ['Rain falls steadily over Nava-Sima as you weigh your next move.'],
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
