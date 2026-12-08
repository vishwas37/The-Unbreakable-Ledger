import React from 'react';
import { Volume2, VolumeX, Pause } from 'lucide-react';
import { CHAPTER_TITLES } from '../game/lore';
import {
  countHonestNodes,
  DEADLINE_MINUTES,
  formatShortClock,
  formatTimeRemaining,
  getHeatBand,
  HARD_FORK_THRESHOLD,
  QUORUM_TARGET,
} from '../game/engine';
import type { GameState } from '../game/types';

interface TopHudProps {
  state: GameState;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
}

export const TopHud: React.FC<TopHudProps> = ({
  state,
  muted,
  onToggleMute,
  onPause,
}) => {
  const honest = countHonestNodes(state.nodes);
  const needed = Math.max(0, QUORUM_TARGET - honest);
  const heatBand = getHeatBand(state.heat);
  const clockPct = Math.min(100, Math.max(0, (state.elapsedMinutes / DEADLINE_MINUTES) * 100));

  const heatTextClass =
    heatBand.severity === 'compromised' || heatBand.severity === 'lookout'
      ? 'text-red-400'
      : heatBand.severity === 'watched'
      ? 'text-amber-400'
      : 'text-emerald-400';

  const heatBarClass =
    heatBand.severity === 'compromised' || heatBand.severity === 'lookout'
      ? 'bg-red-500'
      : heatBand.severity === 'watched'
      ? 'bg-amber-500'
      : 'bg-emerald-500';

  const quorumNote =
    honest >= QUORUM_TARGET
      ? 'Quorum Met'
      : honest === HARD_FORK_THRESHOLD
      ? 'Hard-Fork · Need +1'
      : `Need +${needed}`;

  return (
    <header
      aria-label="Investigation tactical HUD"
      className="shrink-0 border-b border-slate-800/90 bg-[#0E1318] px-4 py-2.5 sm:px-6"
    >
      <div className="mx-auto flex max-w-[1520px] items-center justify-between gap-2 sm:gap-4">
        {/* Left: Compact Brand + Chapter & Location */}
        <div className="min-w-0 flex items-center gap-2.5 sm:gap-4">
          <div className="flex items-center gap-2.5 shrink-0">
            <svg
              viewBox="0 0 20 20"
              className="h-4 w-4 shrink-0"
              aria-hidden="true"
            >
              <rect
                x="2"
                y="2"
                width="16"
                height="16"
                fill="none"
                stroke={state.blockLocked ? '#EF4444' : '#10B981'}
                strokeWidth="1.8"
              />
              <rect
                x="7"
                y="7"
                width="6"
                height="6"
                fill={state.blockLocked ? '#EF4444' : '#10B981'}
              />
            </svg>
            <span className="hidden sm:inline font-ui text-sm font-semibold tracking-tight text-slate-100 whitespace-nowrap">
              The Unbreakable Ledger
            </span>
          </div>

          <span
            aria-hidden="true"
            className="hidden lg:inline-block h-4 w-px bg-slate-800"
          />

          <div className="hidden lg:flex items-center gap-2 min-w-0 font-telemetry text-xs text-slate-400">
            <span className="text-slate-200 shrink-0">
              Ch. {state.chapter}: {CHAPTER_TITLES[state.chapter]}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{state.location}</span>
          </div>
        </div>

        {/* Center: Live Telemetry Strip (Clock, Heat, Quorum) */}
        <div className="flex min-w-0 items-center gap-3 sm:gap-6 font-telemetry">
          {/* Clock */}
          <div className="flex flex-col min-w-[78px] sm:min-w-[138px]">
            <div className="flex items-baseline justify-between gap-1.5 text-[11px] sm:text-xs">
              <span className="font-semibold text-slate-100 whitespace-nowrap">
                {formatShortClock(state.elapsedMinutes)}
                <span className="hidden sm:inline"> IST</span>
              </span>
              <span className="hidden sm:inline text-[11px] text-slate-400 whitespace-nowrap">
                {formatTimeRemaining(state.elapsedMinutes)} left
              </span>
            </div>
            <div className="mt-1 h-1 w-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-transform duration-300 origin-left ${
                  clockPct > 80 ? 'bg-red-500' : clockPct > 55 ? 'bg-amber-500' : 'bg-slate-400'
                }`}
                style={{ transform: `scaleX(${Math.max(0.03, clockPct / 100)})` }}
              />
            </div>
          </div>

          {/* Heat */}
          <div className="flex flex-col min-w-[68px] sm:min-w-[152px]">
            <div className="flex items-baseline justify-between gap-1.5 text-[11px] sm:text-xs">
              <span className={`font-semibold whitespace-nowrap ${heatTextClass}`}>
                Heat {state.heat}%
              </span>
              <span className="hidden sm:inline text-[11px] text-slate-400 whitespace-nowrap">
                {heatBand.label}
              </span>
            </div>
            <div className="mt-1 h-1 w-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-transform duration-300 origin-left ${heatBarClass}`}
                style={{ transform: `scaleX(${Math.max(0.02, state.heat / 100)})` }}
              />
            </div>
          </div>

          {/* Quorum */}
          <div className="hidden sm:flex flex-col min-w-[144px]">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span
                className={`font-semibold whitespace-nowrap ${
                  honest >= QUORUM_TARGET ? 'text-emerald-400' : 'text-slate-100'
                }`}
              >
                {honest}/42 Honest
              </span>
              <span
                className={`text-[11px] whitespace-nowrap ${
                  honest >= QUORUM_TARGET ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {quorumNote}
              </span>
            </div>
            <div className="mt-1 h-1 w-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-transform duration-300 origin-left ${
                  honest >= QUORUM_TARGET ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                style={{ transform: `scaleX(${honest / 42})` }}
              />
            </div>
          </div>
        </div>

        {/* Right: Utility Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            tabIndex={-1}
            aria-label={muted ? 'Unmute audio cues' : 'Mute audio cues'}
            title={muted ? 'Unmute (M)' : 'Mute (M)'}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            className="flex h-8 w-8 items-center justify-center rounded border border-slate-800 bg-[#12171D] text-slate-400 hover:border-slate-600 hover:text-slate-100 transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Pause case menu"
            title="Case Menu (Esc)"
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            className="flex h-8 items-center gap-1.5 rounded border border-slate-800 bg-[#12171D] px-2.5 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Pause className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Menu</span>
          </button>
        </div>
      </div>
    </header>
  );
};
