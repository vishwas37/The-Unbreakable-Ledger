import React from 'react';
import { RotateCcw, ShieldAlert, Trophy } from 'lucide-react';
import { ENDING_META } from '../messenger/storyData';
import type { EndingId, MessengerState } from '../messenger/types';

interface EndingSheetProps {
  endingId: EndingId;
  state: MessengerState;
  onPlayAgain: () => void;
  onCloseReview: () => void;
}

export const EndingSheet: React.FC<EndingSheetProps> = ({
  endingId,
  state,
  onPlayAgain,
  onCloseReview,
}) => {
  const meta = ENDING_META[endingId];
  const borderAccent =
    meta.accent === 'crimson'
      ? 'border-red-500/60'
      : meta.accent === 'amber'
      ? 'border-amber-500/60'
      : 'border-emerald-500/50';
  const badgeColor =
    meta.accent === 'crimson'
      ? 'text-red-400'
      : meta.accent === 'amber'
      ? 'text-amber-300'
      : 'text-emerald-400';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ending-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        className={`w-full max-w-md rounded-3xl border ${borderAccent} bg-[#1C1C1E] p-6 sm:p-7 shadow-2xl space-y-6`}
      >
        <div className="space-y-2">
          <div className={`inline-flex items-center gap-2 font-telemetry text-xs font-bold ${badgeColor}`}>
            {meta.accent === 'crimson' ? (
              <Trophy className="h-4 w-4" />
            ) : (
              <ShieldAlert className="h-4 w-4" />
            )}
            <span>{meta.badge}</span>
          </div>

          <h2 id="ending-title" className="text-3xl font-bold tracking-tight text-white">
            {meta.title}
          </h2>
          <div className="font-telemetry text-xs text-zinc-400">{meta.kannada}</div>

          <p className="pt-1 text-[14.5px] leading-relaxed text-zinc-300">
            {meta.summary}
          </p>
        </div>

        {/* Clean 3-Stat Row */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-[#262628] p-3">
            <div className="text-[10.5px] text-zinc-400">CLUES</div>
            <div className="mt-0.5 font-telemetry text-lg font-bold text-white tabular-nums">
              {state.clues.length} / 4
            </div>
          </div>
          <div className="rounded-2xl bg-[#262628] p-3">
            <div className="text-[10.5px] text-zinc-400">QUORUM</div>
            <div className="mt-0.5 font-telemetry text-lg font-bold text-emerald-400 tabular-nums">
              {state.honestNodes} / 42
            </div>
          </div>
          <div className="rounded-2xl bg-[#262628] p-3">
            <div className="text-[10.5px] text-zinc-400">TIME</div>
            <div className="mt-0.5 font-telemetry text-lg font-bold text-[#64B5FF] tabular-nums">
              {state.clockLabel}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onPlayAgain}
            className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0A84FF] px-5 py-3 text-[14.5px] font-semibold text-white hover:bg-[#3398FF] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Play Again</span>
          </button>
          <button
            type="button"
            onClick={onCloseReview}
            className="min-h-[48px] rounded-2xl bg-[#2C2C2E] px-5 py-3 text-[14px] font-medium text-zinc-200 hover:bg-[#3A3A3C] transition-colors cursor-pointer"
          >
            Read Chats
          </button>
        </div>
      </div>
    </div>
  );
};
