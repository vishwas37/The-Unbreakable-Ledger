import React, { useState } from 'react';
import {
  CheckCircle2,
  Zap,
  HardDrive,
  KeyRound,
  ShieldAlert,
  Eye,
  Radio,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import { ACT_TITLES } from '../game/lore';
import { countHonestNodes, QUORUM_TARGET } from '../game/engine';
import type { ActNumber, CoreClueId, GameState } from '../game/types';
import { QuorumPanel } from './QuorumPanel';

interface InteractiveStageProps {
  state: GameState;
  isSubmitting: boolean;
  onUnlockClue: (
    clueId: CoreClueId,
    options?: {
      flipNodeId?: number;
      advanceToAct?: ActNumber;
      ananyaStatus?: GameState['ananyaStatus'];
      captivesStatus?: GameState['captivesStatus'];
      blockLocked?: boolean;
    }
  ) => void;
  onTriggerAction: (action: string) => void;
}

const STEP_LABELS: Array<{ act: ActNumber; short: string; clue: CoreClueId }> = [
  { act: 1, short: '1. Spot Glitch', clue: 'glitch-37s' },
  { act: 2, short: '2. Power Trail', clue: 'bescom-trail' },
  { act: 3, short: '3. Crack Drive', clue: 'dark-mirror' },
  { act: 4, short: '4. Flip Red', clue: 'rural-keys' },
];

const RURAL_KEYS = [
  { id: 19, town: 'Tumakuru', trustee: 'Dr. Shanta Devi', line: 'Godrej Almirah YubiKey' },
  { id: 24, town: 'Mandya', trustee: 'Meenakshi', line: 'BSNL via Dairy Booth' },
  { id: 31, town: 'Kolar', trustee: 'Garment Trust', line: '1998 Student · BSNL' },
  { id: 37, town: 'Chikkaballapur', trustee: 'Press Guild', line: 'Union Secretary · BSNL' },
];

export const InteractiveStage: React.FC<InteractiveStageProps> = ({
  state,
  isSubmitting,
  onUnlockClue,
  onTriggerAction,
}) => {
  const [boardView, setBoardView] = useState<'mission' | 'quorum'>('mission');
  const [selectedAct, setSelectedAct] = useState<ActNumber | null>(null);

  // Local interactive puzzle states for snappy, tactile feedback
  const [logsRevealed, setLogsRevealed] = useState(false);
  const [wrongLogFeedback, setWrongLogFeedback] = useState<string | null>(null);
  const [bescomPulseOn, setBescomPulseOn] = useState(false);
  const [decodedSectors, setDecodedSectors] = useState<string[]>([]);

  const activeAct: ActNumber = selectedAct ?? state.act;
  const honestNodes = countHonestNodes(state.nodes);
  const hasGlitch = state.coreClues.includes('glitch-37s');
  const hasBescom = state.coreClues.includes('bescom-trail');
  const hasMirror = state.coreClues.includes('dark-mirror');
  const hasRuralKeys = state.coreClues.includes('rural-keys');

  const handleSelectStep = (act: ActNumber) => {
    setSelectedAct(act);
    setBoardView('mission');
  };

  const handleDecodeSector = (sectorKey: string) => {
    const next = decodedSectors.includes(sectorKey)
      ? decodedSectors
      : [...decodedSectors, sectorKey];
    setDecodedSectors(next);
    if (next.length >= 2 && !hasMirror) {
      onUnlockClue('dark-mirror');
    }
  };

  return (
    <section
      aria-label="Interactive investigation board"
      className="flex min-h-0 flex-1 flex-col bg-[#0E1318] border-b lg:border-b-0 lg:border-r border-slate-800/90"
    >
      {/* Top Step Guide & View Switch */}
      <div className="shrink-0 border-b border-slate-800/90 bg-[#0B0E11] px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* 4-Step Guided Progress Buttons */}
          <nav aria-label="Mission steps" className="flex items-center gap-1.5 overflow-x-auto">
            {STEP_LABELS.map((step) => {
              const done = state.coreClues.includes(step.clue);
              const isCurrent = activeAct === step.act && boardView === 'mission';
              return (
                <button
                  key={step.act}
                  type="button"
                  onClick={() => handleSelectStep(step.act)}
                  className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 font-telemetry text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isCurrent
                      ? 'bg-[#19232E] text-white font-semibold'
                      : done
                      ? 'text-emerald-400 hover:bg-[#141B23]'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-[#141B23]'
                  }`}
                >
                  {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />}
                  <span>{step.short}</span>
                </button>
              );
            })}
          </nav>

          {/* Subtle toggle for 42-Node Explorer */}
          <button
            type="button"
            onClick={() => setBoardView((v) => (v === 'mission' ? 'quorum' : 'mission'))}
            className="rounded border border-slate-800 bg-[#12171D] px-2.5 py-1.5 font-telemetry text-[11px] text-slate-300 hover:border-slate-600 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {boardView === 'quorum' ? '← Back to Board' : `All 42 Nodes (${honestNodes}/42)`}
          </button>
        </div>
      </div>

      {/* Interactive Main Canvas */}
      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
        {boardView === 'quorum' ? (
          <QuorumPanel
            nodes={state.nodes}
            onDraftAction={(actText) => {
              setBoardView('mission');
              onTriggerAction(actText);
            }}
          />
        ) : (
          <div className="mx-auto max-w-[680px] space-y-5">
            {/* Step Title */}
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <p className="font-telemetry text-[11px] text-emerald-400">
                  Act {activeAct} of 4 · {ACT_TITLES[activeAct]}
                </p>
                <h2 className="font-ui text-xl sm:text-2xl font-bold text-slate-100 mt-0.5">
                  {activeAct === 1 && 'Find the Hidden Glitch on the Green Board'}
                  {activeAct === 2 && 'Trace the BESCOM Streetlamp Spike'}
                  {activeAct === 3 && 'Crack the Plot 9-E Server Drive'}
                  {activeAct === 4 && 'Save Banyan Ridge & Turn Vidhana Soudha Red'}
                </h2>
              </div>
            </div>

            {/* ================= ACT 1: GREEN BOARD & NODE 412 ================= */}
            {activeAct === 1 && (
              <div className="space-y-4">
                {/* 6 Emerald Monitors Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    { label: 'Streetlamps', val: '3,412 ON' },
                    { label: 'Sound Alerts', val: '0 Active' },
                    { label: 'Active Alarms', val: '0 Green' },
                    { label: 'CCTV Cones', val: '100% OK' },
                    { label: 'Sakshi Quorum', val: '42/42 Green' },
                    { label: 'Bond Signing', val: '09:00 AM' },
                  ].map((m) => (
                    <div
                      key={m.label}
                      className="rounded border border-emerald-900/60 bg-emerald-950/20 px-3 py-2.5"
                    >
                      <div className="font-telemetry text-[10.5px] text-slate-400">{m.label}</div>
                      <div className="font-telemetry text-sm font-semibold text-emerald-400 mt-0.5">
                        {m.val}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Interactive Switch to Reveal Hidden STATUS_RESOLVED Logs */}
                {!logsRevealed && !hasGlitch ? (
                  <button
                    type="button"
                    onClick={() => setLogsRevealed(true)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-emerald-600 px-5 py-3.5 text-sm font-semibold text-[#06130E] hover:bg-emerald-500 transition-colors cursor-pointer"
                  >
                    <Eye className="h-4 w-4" />
                    Show Hidden Cleared Logs (STATUS_RESOLVED)
                  </button>
                ) : (
                  <div className="space-y-2.5 rounded-md border border-slate-800 bg-[#0A0E12] p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-telemetry text-xs text-slate-300">
                        Tap the suspicious alert that took too long to cancel:
                      </span>
                      {hasGlitch && (
                        <span className="font-telemetry text-xs text-emerald-400 font-semibold">
                          Clue 1/4 Found
                        </span>
                      )}
                    </div>

                    <div className="space-y-2">
                      {[
                        {
                          id: 'n104',
                          kiosk: 'NODE 104 · Transit Gate',
                          secs: '5 sec',
                          suspicious: false,
                          detail: 'Quick accidental bump — normal.',
                        },
                        {
                          id: 'n219',
                          kiosk: 'NODE 219 · Biotech Lawn',
                          secs: '7 sec',
                          suspicious: false,
                          detail: 'Quick accidental bump — normal.',
                        },
                        {
                          id: 'n412',
                          kiosk: 'NODE 412 · Harohalli Feeder',
                          secs: '37 sec · 10:19 PM',
                          suspicious: true,
                          detail: 'Too slow for a bump! Enough time to drag a thumb back onto glass.',
                        },
                      ].map((row) => {
                        const isSolvedRow = row.suspicious && hasGlitch;
                        return (
                          <button
                            key={row.id}
                            type="button"
                            onClick={() => {
                              if (row.suspicious) {
                                setWrongLogFeedback(null);
                                onUnlockClue('glitch-37s');
                              } else {
                                setWrongLogFeedback(
                                  `${row.kiosk} (${row.secs}) is just a pocket bump. Check the much slower cancel!`
                                );
                              }
                            }}
                            className={`w-full flex items-center justify-between gap-3 rounded border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                              isSolvedRow
                                ? 'border-emerald-600 bg-emerald-950/35'
                                : row.suspicious
                                ? 'border-amber-700/70 bg-amber-950/20 hover:border-amber-500'
                                : 'border-slate-800 bg-[#12171D] hover:border-slate-600'
                            }`}
                          >
                            <div>
                              <div className="font-telemetry text-xs font-semibold text-slate-100">
                                {row.kiosk}
                              </div>
                              <div className="text-xs text-slate-400 mt-0.5">
                                {isSolvedRow ? row.detail : 'Tap to inspect cancel time'}
                              </div>
                            </div>
                            <span
                              className={`font-telemetry text-xs font-semibold whitespace-nowrap ${
                                row.suspicious ? 'text-amber-400' : 'text-slate-400'
                              }`}
                            >
                              {row.secs}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {wrongLogFeedback && (
                      <p className="text-xs text-amber-300 pt-1">{wrongLogFeedback}</p>
                    )}

                    {hasGlitch && (
                      <div className="flex flex-wrap gap-2.5 pt-2">
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => {
                            onTriggerAction(
                              'Go to Node 412, confront Prashanth Nair, and smash the glass scanner with my laptop to lock the alert!'
                            );
                          }}
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#06130E] hover:bg-emerald-500 disabled:opacity-50 transition-colors cursor-pointer"
                        >
                          Confront Nair at Node 412
                          <ArrowRight className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onUnlockClue('glitch-37s', { advanceToAct: 2 });
                            setSelectedAct(2);
                          }}
                          className="inline-flex items-center justify-center gap-1.5 rounded border border-slate-700 bg-[#141B23] px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-200 hover:border-slate-500 transition-colors cursor-pointer"
                        >
                          Open BESCOM Map →
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ================= ACT 2: LIVE BESCOM POWER MAP ================= */}
            {activeAct === 2 && (
              <div className="space-y-4">
                <div className="rounded-md border border-slate-800 bg-[#0A0E12] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-telemetry text-xs text-slate-300">
                      Cameras are blocked. Use public BESCOM lamp wattage (40W → 110W):
                    </span>
                    <button
                      type="button"
                      onClick={() => setBescomPulseOn(true)}
                      className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-telemetry text-xs font-semibold transition-colors cursor-pointer ${
                        bescomPulseOn || hasBescom
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                          : 'bg-emerald-600 text-[#06130E] hover:bg-emerald-500'
                      }`}
                    >
                      <Zap className="h-3.5 w-3.5" />
                      {bescomPulseOn || hasBescom ? '10:20 PM Power Trail Live' : 'Play 10:20 PM Power Pulse'}
                    </button>
                  </div>

                  {/* Interactive Clean SVG Map */}
                  <svg
                    viewBox="0 0 420 200"
                    className="w-full h-52 select-none rounded bg-[#070A0D] border border-slate-800/80"
                    role="img"
                    aria-label="Interactive BESCOM streetlamp power map leading to Plot 9-E"
                  >
                    {/* Subtle Grid */}
                    {[70, 140, 210, 280, 350].map((x) => (
                      <line key={x} x1={x} y1="0" x2={x} y2="200" stroke="#16202C" strokeWidth="1" />
                    ))}
                    {[50, 100, 150].map((y) => (
                      <line key={y} x1="0" y1={y} x2="420" y2={y} stroke="#16202C" strokeWidth="1" />
                    ))}

                    {/* Power Trail Line */}
                    <polyline
                      points="58,145 148,112 248,84 344,54"
                      fill="none"
                      stroke={bescomPulseOn || hasBescom ? '#F59E0B' : '#263240'}
                      strokeWidth={bescomPulseOn || hasBescom ? '3.5' : '2'}
                      strokeDasharray="6 4"
                    />

                    {/* Nodes along trail */}
                    <g>
                      <circle cx="58" cy="145" r="7" fill="#10B981" />
                      <text x="58" y="168" textAnchor="middle" fill="#94A3B8" fontFamily="IBM Plex Mono, monospace" fontSize="10">
                        Sector 4
                      </text>
                    </g>

                    <g>
                      <circle
                        cx="148"
                        cy="112"
                        r="8"
                        fill={bescomPulseOn || hasBescom ? '#F59E0B' : '#475569'}
                      />
                      <text x="148" y="135" textAnchor="middle" fill="#CBD5E1" fontFamily="IBM Plex Mono, monospace" fontSize="10">
                        Node 412 (110W)
                      </text>
                    </g>

                    <g>
                      <circle
                        cx="248"
                        cy="84"
                        r="7"
                        fill={bescomPulseOn || hasBescom ? '#F59E0B' : '#475569'}
                      />
                      <text x="248" y="106" textAnchor="middle" fill="#CBD5E1" fontFamily="IBM Plex Mono, monospace" fontSize="10">
                        Spine 7 (15 km/h)
                      </text>
                    </g>

                    {/* Clickable Hotspot: Plot 9-E */}
                    <g
                      role="button"
                      tabIndex={0}
                      aria-label="Inspect Plot 9-E Pump House drawing 18.4 kW"
                      onClick={() => {
                        setBescomPulseOn(true);
                        onUnlockClue('bescom-trail');
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setBescomPulseOn(true);
                          onUnlockClue('bescom-trail');
                        }
                      }}
                      className="cursor-pointer"
                    >
                      <circle
                        cx="344"
                        cy="54"
                        r="22"
                        fill={hasBescom ? 'rgba(16,185,129,0.22)' : 'rgba(245,158,11,0.22)'}
                        stroke={hasBescom ? '#10B981' : '#F59E0B'}
                        strokeWidth="1.5"
                      />
                      <circle cx="344" cy="54" r="9" fill={hasBescom ? '#10B981' : '#EF4444'} />
                      <text x="344" y="24" textAnchor="middle" fill="#FDE68A" fontFamily="IBM Plex Mono, monospace" fontSize="11" fontWeight="600">
                        PLOT 9-E · 18.4 kW
                      </text>
                      <text x="344" y="90" textAnchor="middle" fill="#94A3B8" fontFamily="IBM Plex Mono, monospace" fontSize="9.5">
                        {hasBescom ? 'LOCKED ON' : 'TAP TO INSPECT'}
                      </text>
                    </g>
                  </svg>

                  {/* Explicit clickable button mirror for easy tap on mobile & keyboard */}
                  {!hasBescom ? (
                    <button
                      type="button"
                      onClick={() => {
                        setBescomPulseOn(true);
                        onUnlockClue('bescom-trail');
                      }}
                      className="w-full rounded border border-amber-600/70 bg-amber-950/30 px-4 py-2.5 font-telemetry text-xs font-semibold text-amber-200 hover:bg-amber-900/40 transition-colors cursor-pointer"
                    >
                      Tap Plot 9-E ("Empty" Pump House Drawing 18.4 kW)
                    </button>
                  ) : (
                    <div className="flex flex-wrap gap-2.5 pt-1">
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => {
                          onUnlockClue('bescom-trail', {
                            ananyaStatus: 'channapatna_safe',
                            advanceToAct: 3,
                          });
                          setSelectedAct(3);
                          onTriggerAction(
                            'Raid Plot 9-E with Raghav & Mahesh! Rescue Ananya from the ambulance and grab the NVMe server drive before Nair wipes it!'
                          );
                        }}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#06130E] hover:bg-emerald-500 disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        Raid Plot 9-E &amp; Rescue Ananya
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ================= ACT 3: KENGERI DARSHINI DRIVE DECODER ================= */}
            {activeAct === 3 && (
              <div className="space-y-4">
                <div className="rounded-md border border-slate-800 bg-[#0A0E12] p-4 space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-telemetry text-xs text-slate-300">
                      <HardDrive className="h-4 w-4 text-emerald-400" />
                      <span>Tap all 3 drive sectors over filter kaapi to crack the case:</span>
                    </div>
                    <span className="font-telemetry text-xs text-emerald-400 font-semibold">
                      {hasMirror ? 3 : decodedSectors.length}/3 Decoded
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      {
                        key: 'banyan',
                        title: 'Sector A · Captives',
                        locked: 'Tap to decrypt GPS',
                        revealed: 'Banyan Ridge (9 Women)',
                        note: 'Off Kanakapura Rd',
                      },
                      {
                        key: 'hegde',
                        title: 'Sector B · Boss Chat',
                        locked: 'Tap to trace sender',
                        revealed: 'Siddharth Hegde',
                        note: 'NODE_ZERO_ESCROW',
                      },
                      {
                        key: 'clause11c',
                        title: 'Sector C · Midnight Vote',
                        locked: 'Tap to trace 21 nodes',
                        revealed: 'Clause 11(c) Trap',
                        note: '21 Rural Cloud Proxies',
                      },
                    ].map((sec) => {
                      const open = decodedSectors.includes(sec.key) || hasMirror;
                      return (
                        <button
                          key={sec.key}
                          type="button"
                          onClick={() => handleDecodeSector(sec.key)}
                          className={`rounded border p-3.5 text-left transition-colors cursor-pointer ${
                            open
                              ? 'border-emerald-700 bg-emerald-950/30'
                              : 'border-slate-700 bg-[#121820] hover:border-amber-500'
                          }`}
                        >
                          <div className="font-telemetry text-[10.5px] text-slate-400">
                            {sec.title}
                          </div>
                          <div
                            className={`font-ui text-sm font-semibold mt-1 ${
                              open ? 'text-emerald-300' : 'text-amber-300'
                            }`}
                          >
                            {open ? sec.revealed : sec.locked}
                          </div>
                          {open && (
                            <div className="font-telemetry text-[11px] text-slate-400 mt-0.5">
                              {sec.note}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {hasMirror && (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => {
                        onUnlockClue('dark-mirror', {
                          captivesStatus: 'identified',
                          advanceToAct: 4,
                        });
                        setSelectedAct(4);
                        onTriggerAction(
                          'Start the Dawn Race! Split up: Raghav & Mahesh head to Banyan Ridge while I drive to Tumakuru to wake Dr. Shanta Devi.'
                        );
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 rounded bg-emerald-600 px-5 py-3 text-sm font-semibold text-[#06130E] hover:bg-emerald-500 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      Start the Dawn Race (05:00 AM)
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* ================= ACT 4: DAWN RACE DUAL CONSOLE ================= */}
            {activeAct === 4 && (
              <div className="space-y-4">
                {/* Step A: Banyan Ridge Rescue */}
                <div className="rounded-md border border-slate-800 bg-[#0A0E12] p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-ui text-sm font-semibold text-slate-100">
                      Step A · Rescue Banyan Ridge First
                    </span>
                    <span
                      className={`font-telemetry text-xs font-semibold ${
                        state.captivesStatus === 'secured' ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    >
                      {state.captivesStatus === 'secured' ? 'COMPOUND CLEAR' : '9 Women Held'}
                    </span>
                  </div>

                  {state.captivesStatus !== 'secured' ? (
                    <>
                      <p className="text-xs text-slate-400 flex items-center gap-1.5">
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                        <span>Clear Banyan Ridge BEFORE turning Vidhana Soudha red!</span>
                      </p>
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => {
                          onUnlockClue('dark-mirror', {
                            captivesStatus: 'secured',
                            ananyaStatus:
                              state.ananyaStatus === 'missing'
                                ? 'channapatna_safe'
                                : state.ananyaStatus,
                          });
                          onTriggerAction(
                            'Signal Raghav & Inspector Mahesh to raid Banyan Ridge right now and rescue all 9 women!'
                          );
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 rounded border border-amber-600/80 bg-amber-950/30 px-4 py-2.5 text-xs sm:text-sm font-semibold text-amber-200 hover:bg-amber-900/40 disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        <Radio className="h-4 w-4" />
                        Send Raghav &amp; Mahesh to Raid Banyan Ridge
                      </button>
                    </>
                  ) : (
                    <div className="flex items-center gap-2 text-xs font-telemetry text-emerald-400">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>All 9 women rescued &amp; Prashanth Nair cuffed! Safe to flip the wall.</span>
                    </div>
                  )}
                </div>

                {/* Step B: Wake Rural YubiKeys */}
                <div className="rounded-md border border-slate-800 bg-[#0A0E12] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-ui text-sm font-semibold text-slate-100">
                      Step B · Plug In Rural Hardware Keys
                    </span>
                    <span
                      className={`font-telemetry text-xs font-semibold ${
                        honestNodes >= QUORUM_TARGET ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    >
                      {honestNodes} / 42 Honest {honestNodes >= QUORUM_TARGET ? '· READY' : '(Need 22)'}
                    </span>
                  </div>

                  {/* Live Quorum Progress Bar */}
                  <div className="relative h-2 w-full bg-slate-800 overflow-hidden rounded-sm">
                    <div
                      className={`h-full transition-transform duration-300 origin-left ${
                        honestNodes >= QUORUM_TARGET ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                      style={{ transform: `scaleX(${honestNodes / 42})` }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute top-0 bottom-0 w-0.5 bg-white"
                      style={{ left: `${(QUORUM_TARGET / 42) * 100}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {RURAL_KEYS.map((rk) => {
                      const nodeObj = state.nodes.find((n) => n.id === rk.id);
                      const active = nodeObj?.status === 'honest';
                      return (
                        <button
                          key={rk.id}
                          type="button"
                          disabled={active}
                          onClick={() => onUnlockClue('rural-keys', { flipNodeId: rk.id })}
                          className={`flex items-center justify-between gap-2 rounded border px-3 py-2.5 text-left transition-colors ${
                            active
                              ? 'border-emerald-700 bg-emerald-950/35 cursor-default'
                              : 'border-slate-700 bg-[#121820] hover:border-emerald-500 cursor-pointer'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-telemetry text-xs font-semibold text-slate-100">
                              Node {rk.id} · {rk.town}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {rk.trustee} · {rk.line}
                            </div>
                          </div>
                          {active ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                          ) : (
                            <KeyRound className="h-4 w-4 text-amber-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step C: Turn Vidhana Soudha Crimson */}
                <button
                  type="button"
                  disabled={honestNodes < QUORUM_TARGET || isSubmitting}
                  onClick={() => {
                    onUnlockClue('rural-keys', {
                      ananyaStatus:
                        state.ananyaStatus === 'missing' ? 'channapatna_safe' : state.ananyaStatus,
                      blockLocked: true,
                    });
                  }}
                  className={`w-full inline-flex items-center justify-center gap-2 rounded-md px-5 py-3.5 text-sm font-bold transition-colors ${
                    honestNodes >= QUORUM_TARGET
                      ? 'bg-red-600 text-white hover:bg-red-500 cursor-pointer'
                      : 'bg-slate-800/80 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <ShieldAlert className="h-4 w-4" />
                  {honestNodes >= QUORUM_TARGET
                    ? 'Push Breach Live — Turn Vidhana Soudha Red'
                    : `Wake ${QUORUM_TARGET - honestNodes} More Rural Key${QUORUM_TARGET - honestNodes === 1 ? '' : 's'} to Unlock Broadcast`}
                </button>

                {!hasRuralKeys && (
                  <p className="font-telemetry text-[11px] text-slate-500 text-center">
                    Tip: Tap Tumakuru &amp; Mandya keys above to reach 22/42 Honest Nodes.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
