import React from 'react';
import { ArrowRight, Play, RotateCcw, ShieldAlert, Trophy } from 'lucide-react';
import type { RunStats } from '../game/gameTypes';

interface PauseModalProps {
  stageTitle: string;
  onResume: () => void;
  onRestart: () => void;
  onTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  stageTitle,
  onResume,
  onRestart,
  onTitle,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-heading"
      className="fixed inset-0 z-30 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(6, 10, 15, 0.84)' }}
    >
      <div className="w-full max-w-sm rounded-lg border border-slate-700 bg-[#0D131A] p-6 shadow-2xl space-y-5">
        <div className="space-y-1">
          <div className="font-telemetry text-[11px] text-emerald-400">MISSION PAUSED</div>
          <h2 id="pause-heading" className="font-ui text-2xl font-bold text-slate-100">
            {stageTitle}
          </h2>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-emerald-500 px-5 py-3 font-ui text-sm font-bold text-[#05120D] hover:bg-emerald-400 transition-colors cursor-pointer"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Resume Mission</span>
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-slate-700 bg-[#131B24] px-5 py-2.5 font-ui text-sm font-medium text-slate-200 hover:border-slate-500 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Restart Stage</span>
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="w-full rounded-md border border-slate-800 bg-transparent px-5 py-2.5 font-ui text-sm font-medium text-slate-400 hover:text-slate-100 hover:border-slate-600 transition-colors cursor-pointer"
          >
            Title Screen
          </button>
        </div>
      </div>
    </div>
  );
};

interface OutcomeModalProps {
  variant: 'stageclear' | 'victory' | 'gameover';
  stats: RunStats;
  onPrimaryAction: () => void;
  onSecondaryAction: () => void;
}

export const OutcomeModal: React.FC<OutcomeModalProps> = ({
  variant,
  stats,
  onPrimaryAction,
  onSecondaryAction,
}) => {
  const isVictory = variant === 'victory';
  const isClear = variant === 'stageclear';
  const isDefeat = variant === 'gameover';

  const accentBorder = isVictory
    ? 'border-red-500/80'
    : isClear
    ? 'border-emerald-500/80'
    : 'border-amber-500/80';

  const kickerColor = isVictory
    ? 'text-red-400'
    : isClear
    ? 'text-emerald-400'
    : 'text-amber-400';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="outcome-heading"
      className="fixed inset-0 z-30 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(6, 10, 15, 0.86)' }}
    >
      <div
        className={`w-full max-w-md rounded-lg border ${accentBorder} bg-[#0D131A] p-6 sm:p-7 shadow-2xl space-y-6`}
      >
        <div className="space-y-2">
          <div className={`inline-flex items-center gap-2 font-telemetry text-xs font-semibold ${kickerColor}`}>
            {isDefeat ? (
              <ShieldAlert className="h-4 w-4" />
            ) : (
              <Trophy className="h-4 w-4" />
            )}
            <span>
              {isVictory && 'BLOCK 0xE71C LOCKED · VIDHANA SOUDHA CRIMSON'}
              {isClear && `STAGE ${stats.stageIndex + 1} CLEARED`}
              {isDefeat &&
                (stats.defeatReason === 'timeout'
                  ? '09:00 AM DEADLINE PASSED'
                  : 'INTERCEPTED BY NAVA-SIMA SECURITY')}
            </span>
          </div>

          <h2 id="outcome-heading" className="font-ui text-2xl sm:text-3xl font-extrabold text-slate-50">
            {isVictory && 'The Crimson Wall'}
            {isClear && stats.stageTitle}
            {isDefeat && 'Buried in Green'}
          </h2>

          <p className="font-ui text-sm text-slate-300 leading-relaxed">
            {isVictory &&
              'All 4 rural hardware keys synced! The Sakshi board flashed crimson across Bengaluru before the 09:00 AM signing.'}
            {isClear &&
              'Evidence secured and extraction clean. Advance to the next sector before Siddharth Hegde seals the corridor.'}
            {isDefeat &&
              (stats.defeatReason === 'timeout'
                ? 'The 09:00 AM sovereign bond signing went through while the board stayed green. Try a faster route!'
                : 'Security drones locked onto Kavya. Use Space to dash through laser locks and E to EMP-stun guards!')}
          </p>
        </div>

        {/* 3 Tabular Run Stats */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded border border-slate-800 bg-[#090D12] p-3">
            <div className="font-telemetry text-[10px] text-slate-400">SCORE</div>
            <div className="font-telemetry text-lg font-bold text-slate-100 tabular-nums mt-0.5">
              {stats.score}
            </div>
          </div>

          <div className="rounded border border-slate-800 bg-[#090D12] p-3">
            <div className="font-telemetry text-[10px] text-slate-400">
              {isDefeat ? 'PROGRESS' : 'TIME'}
            </div>
            <div className="font-telemetry text-lg font-bold text-emerald-400 tabular-nums mt-0.5">
              {isDefeat
                ? `${stats.objectivesDone}/${stats.objectivesTotal}`
                : `${stats.timeElapsedSec}s`}
            </div>
          </div>

          <div className="rounded border border-slate-800 bg-[#090D12] p-3">
            <div className="font-telemetry text-[10px] text-slate-400">
              {isVictory ? 'QUORUM' : 'BEST'}
            </div>
            <div className="font-telemetry text-lg font-bold text-amber-300 tabular-nums mt-0.5">
              {isVictory ? `${stats.honestNodes}/42` : stats.bestScore}
            </div>
          </div>
        </div>

        {/* Primary & Secondary Actions */}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            data-start="true"
            onClick={onPrimaryAction}
            className={`flex-1 inline-flex items-center justify-center gap-2 rounded-md px-5 py-3 font-ui text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
              isVictory
                ? 'bg-red-600 text-white hover:bg-red-500'
                : 'bg-emerald-500 text-[#05120D] hover:bg-emerald-400'
            }`}
          >
            <span>
              {isClear && `Next Stage (${stats.stageIndex + 2}/4)`}
              {isVictory && 'Play Again'}
              {isDefeat && 'Try Again'}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onSecondaryAction}
            className="rounded-md border border-slate-700 bg-[#131B24] px-4 py-3 font-ui text-sm font-medium text-slate-200 hover:border-slate-500 transition-colors cursor-pointer whitespace-nowrap"
          >
            Title Screen
          </button>
        </div>
      </div>
    </div>
  );
};
