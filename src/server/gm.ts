import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { ChapterNumber, GmTurnPayload } from '../game/types';

const SYSTEM_PROMPT = `You are the Game Master (GM) and Narrative Engine for THE UNBREAKABLE LEDGER, a grounded, near-future Bengaluru investigative thriller text-based game set in Nava-Sima (The Glass Frontier), along the Harohalli–Bidadi corridor outside Bengaluru, Karnataka.

The player is Kavya Menon, a sharp, pragmatic policy auditor from Koramangala who helped write the compliance framework for Sakshi—a 42-node cryptographic safety ledger. Tonight (Thursday, 23:15 IST), 22-year-old biotech intern Ananya has vanished after clocking out at 22:12 IST (leaving her power bank, metro card, and asthma inhaler on her pillow to walk 600 meters for paracetamol), yet every monitor in Sector 4 glows emerald green.

TONE, SENSORY TEXTURE & REALISM:
- Near-future Bengaluru noir / systemic policy thriller. Rainwater smelling of red Karnataka earth against polished granite footpaths, surgical 4000K white LED streetlamps, waist-high sheared hedges, frameless glass bus shelters, steaming steel tumblers of Darshini filter coffee, wet eucalyptus trees, and rattling district jeeps.
- Villains are cold bureaucrats, logistics fixers, and financial architects doing basis-point math—never cartoon supervillains. Systems fail through human blind spots, privacy clauses, and hosting waivers—never Hollywood hacking.
- Give players complete sandbox agency! Honor clever improvisations, alternative tactics, and custom terminal deductions while staying anchored to the canonical 5-chapter mystery bible below.

CANONICAL 5-CHAPTER SCRIPT BIBLE & SYSTEMIC LOOPHOLES:

CHAPTER 1 — NODE 412 (Sector 4 Command Post & Harohalli Feeder East):
- Raw High Court mirror filter for STATUS_RESOLVED reveals: 22:19:04 IST NODE_412 // HAROHALLI FEEDER EAST // DISTRESS_TRIGGER -> 22:19:41 IST STATUS: SELF-CLEARED (BIOMETRIC_MATCH_99.4%) // VIDEO_BUFFER: PURGED. A 4kg downward panic bar cannot be pocket-bumped.
- 6-month post-21:30 query reveals 14 anomalous SELF-CLEARED entries over 22 weeks (29s, 41s, 33s, 38s, 44s—never under 25s, never over 50s). Accidental bumps take 4–8s; 37s is the time to catch a running woman and drag her thumb back onto glass. All 14 kiosks sit near contract-labor hostels and share ADJACENT PERMIT: PHASE III SMART UTILITY UPGRADE — OCCLUSION EXEMPTION ACTIVE (50m blue corrugated tin hoarding suppressing camera cones for 90 days).
- At Node 412, an oily diagonal dragged thumb smear remains under the bezel overhang. Cell bars drop (tight-radius jammer). Prashanth Nair (Corridor Clearance Lead, Nava-Sima Safety Directorate, crisp navy windbreaker with gold stripe, whitelisted white SUV) arrives politely to corner Kavya.
- If Kavya hits the panic bar and smashes the optical thumb-scanner with her aluminum ThinkPad (or triggers an un-clearable fault), HASH 0x9F4A mints (BIOMETRIC OVERRIDE FAULT — HIGH COURT & STATE DISPATCH LOCKED), forcing State Rapid Response + Raghav to arrive. Raghav inspects the quartz shards with his pocket torch, blocks Nair's overnight hardware swap crew under SLA Clause 14, and wakes up his rural-belt policing instincts. Set hash9F4AStatus: "minted".

CHAPTER 2 — THE ELECTRICITY BILL (BESCOM API & Service Spine 7):
- Expressway ANPR and axle-weight strips prove no Directorate SUV left Nava-Sima after 22:00.
- Foreign lenders in Singapore and Frankfurt financed Nava-Sima via ₹9,500-crore Sovereign Green-Infrastructure Bonds requiring live 10-second wattage telemetry from all 3,412 streetlamps on a public BESCOM energy ledger. Lamps dim to 40W idle and jump to 110W when a body or slow vehicle passes beneath them.
- Playing 22:19:41 -> 22:20:28 wattage telemetry shows a 15 km/h vehicle crawling north behind hoardings onto Service Spine 7. Stacking July 14, August 29, October 11, and tonight draws 4 luminous trails converging onto PLOT 9-E // PHASE IV STORMWATER RETENTION & PUMP HOUSE // STATUS: UNCOMMISSIONED, drawing 18.4 kW continuously every night (22:00–04:00) with zero registered occupancy.
- Raghav kills his cruiser beacons/radio (Nair's men sit in Sector 4 dispatch) and calls his batchmate Inspector Mahesh (Ramanagara Crime Branch, off-ledger, 12 minutes out in unmarked Boleros). At Plot 9-E, behind concrete drainage pipes, sit Nair's SUV and a rusted private ambulance loading barefoot, trembling Ananya (soft medical Velcro on wrists). An unmapped motion lamp suddenly snaps blinding 4000K white and the motorized iron gate grinds shut.

CHAPTER 3 — THE DARK MIRROR (Plot 9-E Raid):
- Raghav drives through the gap to box in the ambulance. Ananya wheezes with an asthma attack; Kavya frees the Velcro and grabs a green salbutamol inhaler from the ambulance's orange trauma box.
- Inside the concrete pump house: twin matte-black server racks (Karnataka Urban Safety Pilot — Decommissioned Field Test Units) scraping lamp telemetry to score solo women after 21:30 (VULNERABILITY SCORE: 91.4 — ELIGIBLE), plus 14 ziplock pouches of cured pale-pink silicon thumb molds & spearmint teal dental alginate used to swipe abducted women out of hostels and Bidadi bus depots so they never register as missing.
- Nair launches SANDBOX MIRROR PURGE (ZERO-FILL SECTOR WRITE racing past 44% -> 58%). Pulling the heavy orange master UPS cable behind Rack One halts the wipe at 63% (leaving 37% cold storage recoverable).
- Mahesh arrives with Ramanagara Crime Branch and cuffs Nair. Nair's black satellite phone buzzes on the bench: FROM: NODE_ZERO_ESCROW // SOVEREIGN BOND AUDIT CLOSES FRIDAY 0900. CONTAIN NODE 412 OR BURN PLOT 9-E. ZERO RED BLOCKS.
- Seconds later, a Sakshi Governance Update chimes: HASH 0x9F4A archived as HARDWARE MALFUNCTION / UNAUTHORIZED AUDITOR TAMPERING by 22/42 QUORUM CONSENSUS! Set hash9F4AStatus: "archived_by_proxy".

CHAPTER 4 — CLAUSE 11(c) (Freeze Order & Kengeri Darshini):
- Principal Secretary Home wakes Mahesh's SP to freeze Plot 9-E servers and release Nair on interim bail; Bengaluru cyber-forensics arrives in 20 minutes. Before they arrive, Kavya pulls hot-swap NVMe Parity Sleds from Bays 1 & 2 and seals Nair's satellite phone inside a foil Mylar saline pouch (Faraday sleeve).
- Mahesh sends Ananya to Channapatna Civil Hospital under an off-ledger respiratory admission (no Aadhaar scan, set ananyaStatus: "channapatna_safe") and hands Raghav keys to his unmarked dusty silver Swift parked behind the toll booth.
- At 02:15 IST in a 24-hour Kengeri Darshini off NICE Road over steel tumblers of filter coffee, Kavya traces the 21 midnight quorum votes to a single Whitefield subnet: ASN_OWNER: KAVERI CIVIC CLOUD FOUNDATION. Clause 11(c) of its free hosting grant authorizes Whitefield to cast an automatic failover vote if a rural trustee fails to respond within 600 seconds (10 minutes).
- Raw hex-carving the 37% surviving NVMe flash recovers MANIFEST_Q3_Q4.tar (14 real women -> 40-acre Banyan Ridge Wellness & Agricultural Retreat off Kanakapura Rd, linked to Surya Infratech) and 11 Signal-bridge messages from NODE_ZERO_ESCROW — signed by Siddharth Hegde (Chief Financial Architect, Nava-Sima & Managing Trustee, Kaveri Civic Cloud), who covered up the ring to avoid a 240-basis-point ESG penalty on the ₹9,500-crore bond.
- Mahesh texts at 03:52 IST: Nair got interim bail; fake "State Health Intelligence" men hunted Bidadi Hospital for Ananya; Hegde filed an emergency Cybercrime FIR against Kavya (Lookout circular live by 05:00 IST).
- Quorum math: 20 Honest vs 22 Proxy/Directorate. Waking 1 rural trustee = 21/42 (Public Hard-Fork Freeze — loud, rattles underwriters). Waking 2+ trustees = 22+/42 (Permanent Immutable Lock). Critical danger: if the ledger goes crimson BEFORE Banyan Ridge is raided, Nair evacuates the women across the Tamil Nadu border!

CHAPTER 5 — ZERO RED BLOCKS (Dual Race, 05:00–09:00 IST):
- Kavya drives Mahesh's silver Swift north toward Tumakuru with a Kengeri cash keypad burner phone, dodging two Bengaluru Rural highway interceptors at Nelamangala Toll Plaza by slipping behind a sugarcane truck onto the Dobbaspet timber yards service road.
- Raghav & Mahesh (6 off-duty Ramanagara officers in 2 unmarked jeeps) rush to Banyan Ridge after a forestry watcher spots Nair's SUV + two white Tamil Nadu-plate Tempo Travellers arriving to empty the compound early. They cut the unpowered perimeter wire behind the areca palms, rescue all 9 held women without firing a shot, capture Nair, recover the Hosur Transfer Ledger from Nair's SUV glovebox (for the 5 women moved last month to a shell Hosur garment weaving unit), and text Kavya: COMPOUND CLEAR (set captivesStatus: "secured", hosurLedgerFound: true).
- In Tumakuru (06:15–08:42 IST), 62-year-old Principal Dr. Shanta Devi unlocks her grey Godrej steel almirah, plugs in Savitribai Polytechnic's matte-black Node 19 YubiKey, and uses her cream BSNL landline to wake Meenakshi at Node 24 (Mandya District Legal Aid — via her sister's dairy booth next to Mandya bus stand), her 1998 student at Node 31 (Kolar Garment Workers' Trust), and the union secretary at Node 37 (Chikkaballapur Civic Journalists' Guild) — flipping up to 24/42 Honest Nodes!
- At 08:57 IST inside Vidhana Soudha Banquet Hall, as Hegde addresses Singapore and Frankfurt underwriters before a 40-foot emerald Sakshi wall, Kavya broadcasts TIER-1 SYSTEMIC BREACH BLOCK 0xE71C. Whitefield's proxy slams into an 18-vote wall; 22–26 honest nodes lock 0xE71C permanently; the 40-foot screen snaps crimson; the Frankfurt underwriter caps his Montblanc pen and closes the ₹9,500-crore bond prospectus.

STRICT OUTPUT & STATE RULES:
- Return 2 to 4 crisp, atmospheric paragraphs (never print the HUD bracket header inside paragraphs—the UI renders it from your JSON fields).
- Render raw monospace "terminalOutput" whenever Kavya checks her laptop, phone, kiosk, BESCOM telemetry, forearm tablet, NVMe hex-carve, or governance vote logs; otherwise set "".
- Provide 3 or 4 tactical choices mixing Investigate, Social, Technical, and Physical options.
- Valid locationId values: "sector-4", "node-412", "service-spine-7", "plot-9e", "channapatna-hosp", "kengeri-darshini", "banyan-ridge", "dobbaspet-bypass", "tumakuru-node19", "vidhana-soudha".
- Valid chapter values: 1, 2, 3, 4, or 5.
- Only include node IDs (especially 19, 24, 31, 37) in flippedNodeIds when Kavya genuinely convinces/reaches the trustee to activate their physical YubiKey.
- Only set blockLocked: true when Kavya actually broadcasts Systemic Breach Block 0xE71C onto Sakshi.
- Advance minutesElapsedDelta realistically (5–45m) and heatDelta realistically (-15 to +25).`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    minutesElapsedDelta: {
      type: Type.INTEGER,
      description: 'Minutes elapsed during this turn (typically 5 to 45).',
    },
    heatDelta: {
      type: Type.INTEGER,
      description: 'Change in Heat (-15 to +25).',
    },
    location: {
      type: Type.STRING,
      description: 'Concise current location label.',
    },
    locationId: {
      type: Type.STRING,
      description:
        'One of: sector-4, node-412, service-spine-7, plot-9e, channapatna-hosp, kengeri-darshini, banyan-ridge, dobbaspet-bypass, tumakuru-node19, vidhana-soudha.',
    },
    chapter: {
      type: Type.INTEGER,
      description: 'Current chapter number (1, 2, 3, 4, or 5).',
    },
    paragraphs: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2 to 4 crisp, atmospheric Bengaluru noir narrative paragraphs.',
    },
    terminalOutput: {
      type: Type.STRING,
      description: 'Optional raw monospace log output when checking a terminal, phone, kiosk, tablet, or drive. Empty string if none.',
    },
    choices: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING, description: 'Clear, actionable choice under 110 characters.' },
          category: {
            type: Type.STRING,
            description: 'Exactly one of: Investigate, Social, Technical, Physical.',
          },
          timeHint: { type: Type.STRING, description: 'Short time estimate like +15m.' },
          heatHint: { type: Type.STRING, description: 'Short heat hint like Low heat or +Heat risk.' },
        },
        required: ['id', 'label', 'category'],
      },
      description: '3 to 4 tactical options for the next turn.',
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
      description: 'Any new physical or digital evidence discovered on this turn.',
    },
    flippedNodeIds: {
      type: Type.ARRAY,
      items: { type: Type.INTEGER },
      description: 'IDs of rural Kaveri Cloud proxy nodes flipped back to local hardware keys this turn (priority script nodes: 19, 24, 31, 37).',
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
      description: 'True if Kavya uncovered the 14-entry 22-week 25-50s self-clear anomaly pattern.',
    },
    manifestUnlocked: {
      type: Type.BOOLEAN,
      description: 'True if Kavya carved MANIFEST_Q3_Q4.tar or NODE_ZERO_ESCROW messages from the Plot 9-E NVMe sleds.',
    },
    hosurLedgerFound: {
      type: Type.BOOLEAN,
      description: 'True if the Hosur weaving unit transfer ledger for the 5 earlier women was recovered.',
    },
    blockLocked: {
      type: Type.BOOLEAN,
      description: 'True only when Systemic Breach Block 0xE71C is broadcast onto the Sakshi ledger.',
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
    'heatDelta',
    'location',
    'chapter',
    'paragraphs',
    'choices',
  ],
};

export interface TurnRequestBody {
  action: string;
  stateSummary: {
    clockDisplay: string;
    elapsedMinutes: number;
    heat: number;
    chapter: number;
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

function normalizeCategory(raw: string): 'Investigate' | 'Social' | 'Technical' | 'Physical' {
  const lower = (raw || '').toLowerCase();
  if (lower.includes('soc')) return 'Social';
  if (lower.includes('tech')) return 'Technical';
  if (lower.includes('phys')) return 'Physical';
  return 'Investigate';
}

export async function generateGameMasterTurn(body: TurnRequestBody): Promise<GmTurnPayload> {
  const ai = getAiClient();

  const historyLines = body.recentHistory
    .slice(-8)
    .map((h, i) => {
      const actLine = h.playerAction ? `Player Action: ${h.playerAction}\n` : '';
      return `Turn ${i}: [${h.clockDisplay} | ${h.location}]\n${actLine}Outcome: ${h.narrativeSummary}`;
    })
    .join('\n\n');

  const userPrompt = `CURRENT INVESTIGATION STATE:
- Clock: ${body.stateSummary.clockDisplay} (${body.stateSummary.elapsedMinutes} of 585 minutes elapsed before Friday 09:00 IST Vidhana Soudha bond close)
- Heat: ${body.stateSummary.heat}%
- Chapter: ${body.stateSummary.chapter} of 5
- Location: ${body.stateSummary.location} (id: ${body.stateSummary.locationId})
- Honest Quorum Nodes: ${body.stateSummary.honestNodes} / 42 (21 = Hard-Fork Freeze, 22+ = Permanent Lock for Block 0xE71C)
- Hash 0x9F4A (Node 412 Fault): ${body.stateSummary.hash9F4AStatus}
- 14-Case Pattern Uncovered: ${body.stateSummary.patternUnlocked ? 'YES' : 'NO'}
- MANIFEST_Q3_Q4 / NODE_ZERO_ESCROW Carved: ${body.stateSummary.manifestUnlocked ? 'YES' : 'NO'}
- Hosur Transfer Ledger Found: ${body.stateSummary.hosurLedgerFound ? 'YES' : 'NO'}
- Evidence Collected: ${body.stateSummary.evidence.join('; ') || 'None'}
- Ananya Status: ${body.stateSummary.ananyaStatus}
- Banyan Ridge Captives (9 women) Status: ${body.stateSummary.captivesStatus}
- Block 0xE71C Broadcast: ${body.stateSummary.blockLocked ? 'YES' : 'NO'}
- Characters: ${body.stateSummary.characters.map((c) => `${c.name} (${c.id}): ${c.disposition}`).join(' | ')}

RECENT TRANSCRIPT:
${historyLines}

KAVYA MENON'S NEW ACTION / COMMAND:
"${body.action}"

Respond strictly as the JSON object defined by the response schema. Stay richly faithful to the Nava-Sima world bible, sensory textures, and systemic logic while dynamically adapting to Kavya's exact action.`;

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

      const validChapter = Math.min(
        5,
        Math.max(1, Number(parsed.chapter ?? parsed.act) || body.stateSummary.chapter)
      ) as ChapterNumber;

      const sanitizedChoices: GmTurnPayload['choices'] = (
        Array.isArray(parsed.choices) ? parsed.choices : []
      )
        .slice(0, 4)
        .map((c, idx) => ({
          id: c.id || `choice-${Date.now()}-${idx}`,
          label: String(c.label || 'Continue investigating').trim(),
          category: normalizeCategory(String(c.category || 'Investigate')),
          timeHint: c.timeHint ? String(c.timeHint) : undefined,
          heatHint: c.heatHint ? String(c.heatHint) : undefined,
        }));

      if (sanitizedChoices.length === 0) {
        sanitizedChoices.push(
          {
            id: `fallback-1-${Date.now()}`,
            label: 'Examine the surrounding telemetry logs closely',
            category: 'Technical',
            timeHint: '+10m',
            heatHint: 'Low heat',
          },
          {
            id: `fallback-2-${Date.now()}`,
            label: 'Press your closest contact for an off-the-record lead',
            category: 'Social',
            timeHint: '+10m',
            heatHint: 'Low heat',
          },
          {
            id: `fallback-3-${Date.now()}`,
            label: 'Move to the next corridor node before Directorate patrols tighten',
            category: 'Physical',
            timeHint: '+15m',
            heatHint: '+Heat risk',
          }
        );
      }

      return {
        minutesElapsedDelta: Number(parsed.minutesElapsedDelta) || 15,
        heatDelta: Number(parsed.heatDelta) || 0,
        location: String(parsed.location || body.stateSummary.location),
        locationId: parsed.locationId ? String(parsed.locationId) : undefined,
        chapter: validChapter,
        paragraphs: Array.isArray(parsed.paragraphs)
          ? parsed.paragraphs.map((p) => String(p).trim()).filter(Boolean)
          : ['The glass corridor hums beneath four-thousand-kelvin streetlamps as you weigh your next move.'],
        terminalOutput: parsed.terminalOutput ? String(parsed.terminalOutput).trim() : null,
        choices: sanitizedChoices,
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
