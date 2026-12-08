import React, { useState } from 'react';
import { ANOMALOUS_SELF_CLEARS } from '../game/lore';
import type {
  AnanyaStatus,
  CaptivesStatus,
  CharacterDossier,
  EvidenceItem,
  Hash9F4AStatus,
} from '../game/types';

interface DossierPanelProps {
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
    missing: { label: 'Missing · Node 412 self-cleared 22:19:41 (37s)', tone: 'text-amber-400' },
    located: { label: 'Located at Plot 9-E · Asthma crisis, needs inhaler', tone: 'text-amber-300' },
    channapatna_safe: { label: 'Safe · Channapatna Civil Hospital (off-ledger)', tone: 'text-emerald-400' },
    rescued: { label: 'Rescued · Sworn audio statement recorded', tone: 'text-emerald-400' },
    lost: { label: 'Lost · Trail cold', tone: 'text-red-400' },
  };

  const captivesText: Record<CaptivesStatus, { label: string; tone: string }> = {
    unknown: { label: 'Unconfirmed · Trace 14 silicon molds & NVMe sleds', tone: 'text-slate-400' },
    identified: { label: 'Banyan Ridge (9 Held) · Raid before ledger goes red', tone: 'text-amber-400' },
    raid_in_progress: { label: 'Banyan Ridge · Ramanagara breach underway', tone: 'text-amber-300' },
    secured: { label: 'COMPOUND CLEAR · 9 women rescued, Nair cuffed', tone: 'text-emerald-400' },
    moved: { label: 'Tipped Off · TN Tempo Travellers cleared border', tone: 'text-red-400' },
  };

  const hash9F4AText: Record<Hash9F4AStatus, { label: string; tone: string }> = {
    unminted: { label: 'Not Yet Triggered · Node 412 placid blue', tone: 'text-slate-400' },
    minted: { label: 'MINTED · High Court & State Dispatch Locked', tone: 'text-emerald-400' },
    archived_by_proxy: {
      label: 'ARCHIVED BY 22/42 PROXY · Reclassified as tampering',
      tone: 'text-red-400',
    },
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
      {/* Operational Objectives: Ananya, Banyan Ridge, Hosur & Blocks */}
      <section className="space-y-3 border-b border-slate-800 pb-5">
        <h3 className="font-ui text-sm font-semibold text-slate-100">
          Captives &amp; Ledger Status
        </h3>

        <div className="space-y-2.5 font-telemetry text-xs">
          <div className="flex flex-col gap-0.5">
            <span className="text-slate-400">Ananya (Biotech Intern · Asthma)</span>
            <span className={ananyaText[ananyaStatus].tone}>{ananyaText[ananyaStatus].label}</span>
          </div>

          <div className="flex flex-col gap-0.5">
            <span className="text-slate-400">Banyan Ridge Retreat (9 Women)</span>
            <span className={captivesText[captivesStatus].tone}>
              {captivesText[captivesStatus].label}
            </span>
          </div>

          <div className="flex flex-col gap-0.5">
            <span className="text-slate-400">Hosur Weaving Unit (5 Earlier Women)</span>
            <span className={hosurLedgerFound ? 'text-emerald-400' : 'text-slate-500'}>
              {hosurLedgerFound
                ? 'Transfer Ledger Secured from Nair’s SUV Glovebox'
                : 'Unlocated · Recover Nair’s Transfer Ledger'}
            </span>
          </div>

          <div className="flex flex-col gap-0.5">
            <span className="text-slate-400">Hash 0x9F4A (Node 412 Fault)</span>
            <span className={hash9F4AText[hash9F4AStatus].tone}>
              {hash9F4AText[hash9F4AStatus].label}
            </span>
          </div>

          <div className="flex flex-col gap-0.5">
            <span className="text-slate-400">Systemic Breach Block 0xE71C</span>
            <span className={blockLocked ? 'text-red-400 font-semibold' : 'text-slate-300'}>
              {blockLocked ? 'Broadcast Live — Ledger Crimson' : 'Pending 22/42 Honest Quorum'}
            </span>
          </div>
        </div>
      </section>

      {/* 14-Entry SELF-CLEARED Anomaly & MANIFEST_Q3_Q4 Tracker */}
      <section className="space-y-2.5 border-b border-slate-800 pb-5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-ui text-sm font-semibold text-slate-100">
            14-Case Self-Clear Pattern
          </h3>
          <span className="font-telemetry text-[11px] text-slate-400">
            {manifestUnlocked
              ? 'MANIFEST_Q3_Q4 Carved'
              : patternUnlocked
              ? '14 Anomalies Flagged'
              : 'Not Queried'}
          </span>
        </div>

        {!patternUnlocked && !manifestUnlocked ? (
          <div className="space-y-2.5">
            <p className="text-xs leading-relaxed text-slate-400">
              Query the last 22 weeks of post-21:30 <code className="font-telemetry text-slate-300">SELF-CLEARED</code> events on the High Court mirror to expose the 25–50s cancellation cluster.
            </p>
            <button
              type="button"
              onClick={() => onRunTerminalCommand('sakshi --pattern 6m')}
              className="w-full rounded border border-slate-700 bg-[#171F28] px-3 py-2 font-telemetry text-xs text-slate-200 hover:border-emerald-600/70 hover:text-white transition-colors cursor-pointer"
            >
              Run 6-Month Pattern Query
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="font-telemetry text-[11px] text-amber-400/95">
              14 entries (28s–46s) · All adjacent to Phase III blue tin barricades
            </p>
            <button
              type="button"
              aria-expanded={showPatternTable}
              onClick={() => setShowPatternTable((v) => !v)}
              className="w-full rounded border border-slate-800 bg-[#12171D] px-3 py-1.5 font-telemetry text-xs text-slate-200 hover:border-slate-600 transition-colors cursor-pointer text-left flex items-center justify-between"
            >
              <span>{showPatternTable ? 'Hide 14-Entry Table' : 'Inspect All 14 Kiosk Entries'}</span>
              <span className="text-slate-500">{showPatternTable ? '−' : '+'}</span>
            </button>

            {showPatternTable && (
              <div className="max-h-52 overflow-y-auto rounded border border-slate-800 bg-[#080B0E] divide-y divide-slate-800/70 font-telemetry text-[10.5px]">
                {ANOMALOUS_SELF_CLEARS.map((entry) => (
                  <div key={entry.id} className="px-2.5 py-1.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-slate-200 truncate">
                        {entry.date} · {entry.kiosk} ·{' '}
                        <span className="text-amber-400">{entry.deltaSeconds}s</span>
                      </div>
                      <div className="text-slate-500 truncate">
                        {manifestUnlocked
                          ? `${entry.moldBarcode} -> ${entry.destination}`
                          : `${entry.sectorZone} · Occlusion Exempt`}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Evidence Inventory */}
      <section className="space-y-3 border-b border-slate-800 pb-5">
        <div className="flex items-baseline justify-between">
          <h3 className="font-ui text-sm font-semibold text-slate-100">Evidence Inventory</h3>
          <span className="font-telemetry text-xs text-slate-400">{evidence.length} logged</span>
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
                  <div className="mt-2.5 space-y-2.5">
                    <p className="text-xs leading-relaxed text-slate-300">{item.summary}</p>
                    <button
                      type="button"
                      onClick={() => onDraftAction(item.citePrompt)}
                      className="rounded border border-slate-700 bg-[#171F28] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-emerald-600/70 hover:text-white transition-colors cursor-pointer"
                    >
                      Cite in Next Action
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Key Figures */}
      <section className="space-y-3">
        <h3 className="font-ui text-sm font-semibold text-slate-100">Key Contacts &amp; Subjects</h3>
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
