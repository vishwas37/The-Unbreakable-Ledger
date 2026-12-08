import React, { useEffect, useState } from 'react';

interface TitleScreenProps {
  hasSavedCase: boolean;
  savedClock?: string;
  savedLocation?: string;
  onStartNew: () => void;
  onResumeSaved: () => void;
  onOpenScript: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSavedCase,
  savedClock,
  savedLocation,
  onStartNew,
  onResumeSaved,
  onOpenScript,
}) => {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const target = e.target as HTMLElement | null;
        if (target && (target.tagName === 'BUTTON' || target.tagName === 'INPUT')) {
          return;
        }
        e.preventDefault();
        if (hasSavedCase) {
          onResumeSaved();
        } else {
          onStartNew();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [hasSavedCase, onResumeSaved, onStartNew]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: nx * 12, y: ny * 10 });
  };

  // Generate 42 validator ring coordinates for the architectural SVG centerpiece
  const ringNodes = Array.from({ length: 42 }, (_, idx) => {
    const angle = (idx / 42) * Math.PI * 2 - Math.PI / 2;
    const radius = 148;
    const cx = 240 + Math.cos(angle) * radius;
    const cy = 220 + Math.sin(angle) * radius;
    const nodeNum = idx + 1;
    // 20 honest nodes (1..18, 20, 21), priority rural YubiKey nodes (19, 24, 31, 37), Node 42 directorate
    const isHonest = (nodeNum >= 1 && nodeNum <= 18) || nodeNum === 20 || nodeNum === 21;
    const isDirectorate = nodeNum === 42;
    const isPriorityRural = nodeNum === 19 || nodeNum === 24 || nodeNum === 31 || nodeNum === 37;
    return { cx, cy, nodeNum, isHonest, isDirectorate, isPriorityRural };
  });

  return (
    <main
      onMouseMove={handleMouseMove}
      className="relative min-h-screen w-full overflow-hidden bg-[#0B0E11] text-[#E6EDF3] flex flex-col justify-between"
    >
      {/* Subtle architectural rain & 4000K horizon atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(circle at 72% 45%, rgba(16, 185, 129, 0.08) 0%, rgba(11, 14, 17, 0) 52%), radial-gradient(circle at 20% 85%, rgba(217, 119, 6, 0.06) 0%, rgba(11, 14, 17, 0) 45%)',
        }}
      />

      {/* Main asymmetric stage */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-1 flex-col lg:flex-row items-center justify-between gap-12 px-6 py-12 sm:px-10 lg:px-16">
        {/* Left Calm Negative-Space Editorial & Title Lockup */}
        <section className="w-full max-w-[560px] space-y-8">
          <div className="space-y-4">
            {/* Custom Inline SVG Architectural Crest / Lockup */}
            <svg
              viewBox="0 0 420 36"
              className="h-7 w-auto"
              role="img"
              aria-label="Sakshi 42-Node Audit Mark"
            >
              <rect x="0" y="14" width="24" height="2" fill="#10B981" />
              <rect x="30" y="10" width="10" height="10" fill="none" stroke="#10B981" strokeWidth="1.5" />
              <rect x="33.5" y="13.5" width="3" height="3" fill="#E6EDF3" />
              <line x1="48" y1="15" x2="86" y2="15" stroke="#334155" strokeWidth="1" />
              <text
                x="96"
                y="19"
                fill="#94A3B8"
                fontFamily="IBM Plex Mono, Noto Sans Kannada, monospace"
                fontSize="11"
                letterSpacing="1.1"
              >
                ಸಾಕ್ಷಿ // SAKSHI · ನವ-ಸೀಮ // NAVA-SIMA
              </text>
            </svg>

            <h1
              className="font-ui text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.06] tracking-[-0.025em] text-[#F1F5F9]"
              style={{ textWrap: 'balance' }}
            >
              The Unbreakable Ledger
            </h1>

            <p className="font-telemetry text-xs sm:text-[13px] text-slate-400">
              Simple + Kannada Edition <span aria-hidden="true">·</span> 4 Fast Acts{' '}
              <span aria-hidden="true">·</span> 4 Core Clues <span aria-hidden="true">·</span>{' '}
              11:15 PM to 09:00 AM
            </p>
          </div>

          <div className="space-y-4 font-narrative text-[17px] leading-[1.7] text-slate-300 max-w-[54ch]">
            <p>
              Tonight along the Harohalli–Bidadi corridor, a twenty-two-year-old biotech intern
              named Ananya has vanished—yet every Sakshi police screen in Nava-Sima glows a calm,
              mathematical green.
            </p>
            <p className="text-slate-400 text-[15.5px]">
              Play as Koramangala policy auditor Kavya. Cut through Bengaluru bureaucracy, follow
              BESCOM streetlamps across wet kempu mannu, and wake rural hardware keys in Tumakuru
              before the ₹9,500-crore bond is signed at Vidhana Soudha.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            {hasSavedCase ? (
              <>
                <button
                  type="button"
                  data-start="true"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onResumeSaved();
                  }}
                  className="inline-flex items-center justify-center rounded-md bg-emerald-600 px-6 py-3 text-sm font-semibold text-[#06130E] hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Resume Investigation
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onStartNew();
                  }}
                  className="inline-flex items-center justify-center rounded-md border border-slate-700 bg-transparent px-5 py-3 text-sm font-medium text-slate-200 hover:border-slate-500 hover:bg-slate-800/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Start Fresh Case
                </button>
              </>
            ) : (
              <button
                type="button"
                data-start="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onStartNew();
                }}
                className="inline-flex items-center justify-center rounded-md bg-emerald-600 px-7 py-3.5 text-sm font-semibold text-[#06130E] hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Begin Investigation
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenScript();
              }}
              className="inline-flex items-center justify-center rounded-md border border-slate-800 bg-transparent px-4 py-3 text-sm font-medium text-slate-400 hover:border-slate-600 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Read Script
            </button>
          </div>

          {hasSavedCase && savedClock && (
            <p className="font-telemetry text-xs text-slate-400">
              Active case saved at {savedClock} <span aria-hidden="true">·</span> {savedLocation}
            </p>
          )}
        </section>

        {/* Right Architectural Centerpiece: Sakshi 42-Node Quorum Ring & Plot 9-E Anomaly */}
        <section
          aria-label="Sakshi 42-node cryptographic ledger schematic"
          className="relative flex w-full max-w-[520px] items-center justify-center"
        >
          <div
            className="w-full transition-transform duration-200 ease-out"
            style={{
              transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
            }}
          >
            <svg
              viewBox="0 0 480 440"
              className="w-full h-auto select-none"
              role="img"
              aria-label="Diagram of 42 Sakshi validator nodes showing 20 honest nodes and 22 proxy or directorate nodes"
            >
              <defs>
                <radialGradient id="ledgerGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.14" />
                  <stop offset="65%" stopColor="#0F172A" stopOpacity="0.04" />
                  <stop offset="100%" stopColor="#0B0E11" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Background schematic grid */}
              <circle cx="240" cy="220" r="196" fill="url(#ledgerGlow)" />
              <circle
                cx="240"
                cy="220"
                r="176"
                fill="none"
                stroke="#1E293B"
                strokeWidth="1"
                strokeDasharray="3 6"
              />
              <circle
                cx="240"
                cy="220"
                r="148"
                fill="none"
                stroke="#1E293B"
                strokeWidth="1"
              />
              <circle
                cx="240"
                cy="220"
                r="102"
                fill="none"
                stroke="#1E293B"
                strokeWidth="1"
              />

              {/* Diagonal rain streaks across glass */}
              <g stroke="#94A3B8" strokeOpacity="0.14" strokeWidth="1">
                <line x1="72" y1="30" x2="64" y2="82" className="animate-rain" />
                <line x1="145" y1="18" x2="137" y2="74" className="animate-rain" style={{ animationDelay: '0.7s' }} />
                <line x1="342" y1="40" x2="334" y2="96" className="animate-rain" style={{ animationDelay: '1.3s' }} />
                <line x1="408" y1="68" x2="400" y2="124" className="animate-rain" style={{ animationDelay: '0.4s' }} />
              </g>

              {/* Crosshairs */}
              <line x1="40" y1="220" x2="440" y2="220" stroke="#1E293B" strokeWidth="0.75" />
              <line x1="240" y1="24" x2="240" y2="416" stroke="#1E293B" strokeWidth="0.75" />

              {/* Quorum split arc indicator */}
              {ringNodes.map((n) => (
                <g key={n.nodeNum}>
                  <line
                    x1="240"
                    y1="220"
                    x2={n.cx}
                    y2={n.cy}
                    stroke={
                      n.isDirectorate
                        ? '#DC2626'
                        : n.isHonest
                        ? '#10B981'
                        : '#475569'
                    }
                    strokeOpacity={n.isDirectorate ? 0.5 : n.isHonest ? 0.18 : 0.14}
                    strokeWidth={n.isPriorityRural ? 1.2 : 0.8}
                  />
                  <circle
                    cx={n.cx}
                    cy={n.cy}
                    r={n.isDirectorate || n.isPriorityRural ? 5.0 : 3.5}
                    fill={
                      n.isDirectorate
                        ? '#DC2626'
                        : n.isPriorityRural
                        ? '#D97706'
                        : n.isHonest
                        ? '#10B981'
                        : '#334155'
                    }
                    stroke="#0B0E11"
                    strokeWidth="1.2"
                  />
                </g>
              ))}

              {/* Center Ledger Readout */}
              <circle
                cx="240"
                cy="220"
                r="72"
                fill="#10151B"
                stroke="#263140"
                strokeWidth="1.2"
              />
              <text
                x="240"
                y="207"
                textAnchor="middle"
                fill="#94A3B8"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="10"
                letterSpacing="1.6"
              >
                HONEST QUORUM
              </text>
              <text
                x="240"
                y="233"
                textAnchor="middle"
                fill="#F1F5F9"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="24"
                fontWeight="600"
              >
                20 / 42
              </text>
              <text
                x="240"
                y="251"
                textAnchor="middle"
                fill="#D97706"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="10"
              >
                NEED 22 FOR BREACH
              </text>

              {/* Callout annotations */}
              <text
                x="30"
                y="406"
                fill="#10B981"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="10.5"
              >
                20 HONEST VALIDATORS
              </text>
              <text
                x="450"
                y="406"
                textAnchor="end"
                fill="#94A3B8"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="10.5"
              >
                21 CLOUD PROXY + 1 DIRECTORATE
              </text>
              <text
                x="240"
                y="32"
                textAnchor="middle"
                fill="#64748B"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="10"
                letterSpacing="1.4"
              >
                BLOCK 0xE71C · PENDING QUORUM
              </text>
            </svg>
          </div>
        </section>
      </div>

      {/* Flat, borderless single-line control hint in bottom safe margin */}
      <footer className="relative z-10 mx-auto w-full max-w-[1360px] px-6 pb-6 sm:px-10 lg:px-16">
        <p className="font-telemetry text-xs text-slate-500">
          Enter Start <span aria-hidden="true">·</span> 1–3 Select Choice{' '}
          <span aria-hidden="true">·</span> / Run Forensic Query{' '}
          <span aria-hidden="true">·</span> Esc Pause Case
        </p>
      </footer>
    </main>
  );
};
