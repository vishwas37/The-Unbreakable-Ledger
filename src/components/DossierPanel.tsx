import React, { useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { ANOMALOUS_SELF_CLEARS, CORE_CLUES } from '../game/lore';
import type {
  AnanyaStatus,
  CaptivesStatus,
  CharacterDossier,
  CoreClueId,
  EvidenceItem,
  Hash9F4AStatus,
} from '../game/types';

interface DossierPanelProps {
  coreClues: CoreClueId[];
  evidence: EvidenceItem[];
  characters: CharacterDossier[];
  ananyaStatus: AnanyaStatus;
  captivesStatus: CaptivesStatus;
  hash9F4AStatus: Hash9F4AStatus;
  patternUnlocked: boolean;
  manifestUnlocked: boolean;
  hosurLedgerFound: boolean;
  blockLocked: boolean;
  onDraftAction: (text: string) => void;
  onRunTerminalCommand: (cmd: string) => void;
}

export const DossierPanel: React.FC<DossierPanelProps> = ({
  coreClues,
  evidence,
  characters,
  ananyaStatus,
  captivesStatus,
  hash9F4AStatus,
  patternUnlocked,
  manifestUnlocked,
  hosurLedgerFound,
  blockLocked,
  onDraftAction,
  onRunTerminalCommand,
}) => {
  const [expandedEvidenceId, setExpandedEvidenceId] = useState<string | null>(
    evidence[evidence.length - 1]?.id ?? null
  );
  const [showPatternTable, setShowPatternTable] = useState(false);

  const ananyaText: Record<AnanyaStatus, { label: string; tone: string }> = {
    missing: { label: 'Missing · Left inhaler on pillow (Node 412)', tone: 'text-amber-400' },
    located: { label: 'Located at Plot 9-E · Needs rescue & inhaler', tone: 'text-amber-300' },
    channapatna_safe: { label: 'Safe · Channapatna Civil Hospital (off-ledger)', tone: 'text-emerald-400' },
    rescued: { label: 'Rescued · Safe outside Nava-Sima', tone: 'text-emerald-400' },
    lost: { label: 'Lost · Trail cold', tone: 'text-red-400' },
  };

  const captivesText: Record<CaptivesStatus, { label: string; tone: string }> = {
    unknown: { label: 'Unlocated · Carve Plot 9-E NVMe drive', tone: 'text-slate-400' },
    identified: { label: 'Banyan Ridge · Raid BEFORE ledger goes red', tone: 'text-amber-400' },
    raid_in_progress: { label: 'Banyan Ridge · Raghav & Mahesh en route', tone: 'text-amber-300' },
    secured: { label: 'COMPOUND CLEAR · All women rescued', tone: 'text-emerald-400' },
    moved: { label: 'Tipped Off · Evacuated across border', tone: 'text-red-400' },
  };

  const dispositionColor = (d: CharacterDossier['disposition']) => {
    switch (d) {
      case 'allied':
        return 'text-emerald-400';
      case 'hostile':
        return 'text-red-400';
      case 'reachable':
        return 'text-amber-400';
      default:
        return 'text-slate-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* 4 Core Clues (0/4 Key Proofs) */}
      <section className="space-y-3 border-b border-slate-800 pb-5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-ui text-sm font-semibold text-slate-100">
            4 Core Clues (Key Proofs)
          </h3>
          <span
            className={`font-telemetry text-xs font-semibold ${
              coreClues.length === 4 ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            {coreClues.length} / 4 Found
          </span>
        </div>

        <div className="space-y-2">
          {CORE_CLUES.map((clue, idx) => {
            const found = coreClues.includes(clue.id);
            return (
              <div
                key={clue.id}
                className={`rounded border px-3 py-2.5 transition-colors ${
                  found
                    ? 'border-emerald-800/70 bg-emerald-950/20'
                    : 'border-slate-800 bg-[#12171D]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    {found ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 mt-0.5 text-slate-600" />
                    )}
                    <div className="min-w-0">
                      <div
                        className={`text-[13px] font-medium ${
                          found ? 'text-emerald-200' : 'text-slate-200'
                        }`}
                      >
                        {idx + 1}. {clue.title}
                      </div>
                      <p className="text-[11.5px] leading-snug text-slate-400 mt-0.5">
                        {clue.subtitle}
                      </p>
                    </div>
                  </div>
                  <span className="font-telemetry text-[10px] text-slate-500 shrink-0">
                    Act {clue.actHint}
                  </span>
                </div>

                {!found && clue.quickCommand && (
                  <button
                    type="button"
                    onClick={() => onRunTerminalCommand(clue.quickCommand!)}
                    className="mt-2 font-telemetry text-[11px] text-emerald-400 hover:text-emerald-300 cursor-pointer"
                  >
                    Run /{clue.quickCommand} →
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Operational Status: Ananya, Banyan Ridge & Vidhana Soudha */}
      <section className="space-y-2.5 border-b border-slate-800 pb-5">
        <h3 className="font-ui text-sm font-semibold text-slate-100">
          Live Case Status
        </h3>

        <div className="space-y-2 font-telemetry text-xs">
          <div className="flex flex-col gap-0.5">
            <span className="text-slate-400">Ananya (Biotech Intern)</span>
            <span className={ananyaText[ananyaStatus].tone}>{ananyaText[ananyaStatus].label}</span>
          </div>

          <div className="flex flex-col gap-0.5">
            <span className="text-slate-400">Banyan Ridge Retreat (Missing Women)</span>
            <span className={captivesText[captivesStatus].tone}>
              {captivesText[captivesStatus].label}
            </span>
          </div>

          <div className="flex flex-col gap-0.5">
            <span className="text-slate-400">Vidhana Soudha 40-ft Wall (09:00 AM)</span>
            <span className={blockLocked ? 'text-red-400 font-semibold' : 'text-emerald-400'}>
              {blockLocked
                ? 'CRIMSON — Breach Live (Bond Halted)'
                : hash9F4AStatus === 'archived_by_proxy'
                ? 'GREEN — 0x9F4A Buried by 22/42 Proxy'
                : 'GREEN — Need 22+ Honest Nodes'}
            </span>
          </div>

          {hosurLedgerFound && (
            <div className="flex flex-col gap-0.5">
              <span className="text-slate-400">Hosur Transfer Ledger</span>
              <span className="text-emerald-400">Recovered from Nair’s SUV</span>
            </div>
          )}
        </div>
      </section>

      {/* 14-Entry SELF-CLEARED Anomaly Pattern */}
      <section className="space-y-2.5 border-b border-slate-800 pb-5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-ui text-sm font-semibold text-slate-100">
            Node 412 &amp; 14-Case Pattern
          </h3>
          <span className="font-telemetry text-[11px] text-slate-400">
            {manifestUnlocked ? 'Manifest Carved' : patternUnlocked ? '14 Flagged' : 'Unchecked'}
          </span>
        </div>

        {!patternUnlocked && !manifestUnlocked ? (
          <button
            type="button"
            onClick={() => onRunTerminalCommand('sakshi --pattern 6m')}
            className="w-full rounded border border-slate-700 bg-[#171F28] px-3 py-2 font-telemetry text-xs text-slate-200 hover:border-emerald-600/70 hover:text-white transition-colors cursor-pointer"
          >
            Query 6-Month Self-Clear Pattern
          </button>
        ) : (
          <div className="space-y-2">
            <button
              type="button"
              aria-expanded={showPatternTable}
              onClick={() => setShowPatternTable((v) => !v)}
              className="w-full rounded border border-slate-800 bg-[#12171D] px-3 py-1.5 font-telemetry text-xs text-slate-200 hover:border-slate-600 transition-colors cursor-pointer text-left flex items-center justify-between"
            >
              <span>{showPatternTable ? 'Hide 14 Kiosk Entries' : 'Inspect All 14 Kiosk Entries'}</span>
              <span className="text-slate-500">{showPatternTable ? '−' : '+'}</span>
            </button>

            {showPatternTable && (
              <div className="max-h-48 overflow-y-auto rounded border border-slate-800 bg-[#080B0E] divide-y divide-slate-800/70 font-telemetry text-[10.5px]">
                {ANOMALOUS_SELF_CLEARS.map((entry) => (
                  <div key={entry.id} className="px-2.5 py-1.5">
                    <div className="text-slate-200 truncate">
                      {entry.date} · {entry.kiosk} ·{' '}
                      <span className="text-amber-400">{entry.deltaSeconds}s</span>
                    </div>
                    <div className="text-slate-500 truncate">
                      {manifestUnlocked
                        ? `${entry.moldBarcode} → ${entry.destination}`
                        : `${entry.sectorZone} · Occlusion Exempt`}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Evidence Log */}
      <section className="space-y-3 border-b border-slate-800 pb-5">
        <div className="flex items-baseline justify-between">
          <h3 className="font-ui text-sm font-semibold text-slate-100">Evidence Log</h3>
          <span className="font-telemetry text-xs text-slate-400">{evidence.length} items</span>
        </div>

        <div className="divide-y divide-slate-800/80 border-y border-slate-800/80">
          {evidence.map((item) => {
            const isOpen = expandedEvidenceId === item.id;
            return (
              <div key={item.id} className="py-2.5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedEvidenceId(isOpen ? null : item.id)}
                  className="flex w-full items-start justify-between gap-2 text-left cursor-pointer group"
                >
                  <div className="space-y-0.5">
                    <div className="text-[13px] font-medium text-slate-200 group-hover:text-white">
                      {item.title}
                    </div>
                    <div className="font-telemetry text-[11px] text-slate-500">
                      {item.category} <span aria-hidden="true">·</span> {item.discoveredAt}
                    </div>
                  </div>
                  <span className="font-telemetry text-xs text-slate-500 shrink-0">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>

                {isOpen && (
                  <div className="mt-2 space-y-2">
                    <p className="text-xs leading-relaxed text-slate-300">{item.summary}</p>
                    <button
                      type="button"
                      onClick={() => onDraftAction(item.citePrompt)}
                      className="rounded border border-slate-700 bg-[#171F28] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-emerald-600/70 hover:text-white transition-colors cursor-pointer"
                    >
                      Cite in Next Move
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Key Characters */}
      <section className="space-y-3">
        <h3 className="font-ui text-sm font-semibold text-slate-100">Key Characters</h3>
        <div className="space-y-3.5">
          {characters.map((ch) => (
            <div key={ch.id} className="space-y-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[13px] font-medium text-slate-200">{ch.name}</span>
                <span
                  className={`font-telemetry text-[11px] capitalize ${dispositionColor(
                    ch.disposition
                  )}`}
                >
                  {ch.disposition}
                </span>
              </div>
              <div className="font-telemetry text-[11px] text-slate-500">
                {ch.role} <span aria-hidden="true">·</span> {ch.affiliation}
              </div>
              <p className="text-xs leading-relaxed text-slate-400">{ch.summary}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
