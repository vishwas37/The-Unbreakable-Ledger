import React from 'react';
import { Download, RotateCcw, Play, Home, BookOpen } from 'lucide-react';
import {
  countHonestNodes,
  exportTranscriptText,
  formatShortClock,
} from '../game/engine';
import { ACT_TITLES } from '../game/lore';
import type { EndingType, GameState } from '../game/types';

interface PauseModalProps {
  state: GameState;
  onResume: () => void;
  onOpenScript: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  state,
  onResume,
  onOpenScript,
  onRestart,
  onReturnTitle,
}) => {
  const handleDownloadTranscript = () => {
    const content = exportTranscriptText(state);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'the-unbreakable-ledger-transcript.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-md rounded-md border border-slate-700 bg-[#12171D] p-6 space-y-6">
        <div className="space-y-1.5">
          <p className="font-telemetry text-xs text-slate-400">
            Act {state.act}: {ACT_TITLES[state.act]} <span aria-hidden="true">·</span>{' '}
            {formatShortClock(state.elapsedMinutes)}
          </p>
          <h2 id="pause-modal-title" className="font-ui text-2xl font-bold text-slate-100">
            ಸಾಕ್ಷಿ // Case Menu
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-3 border-y border-slate-800 py-4 font-telemetry">
          <div>
            <div className="text-[11px] text-slate-400">Danger</div>
            <div
              className={`text-lg font-semibold ${
                state.dangerLevel === 'HIGH'
                  ? 'text-red-400'
                  : state.dangerLevel === 'MEDIUM'
                  ? 'text-amber-400'
                  : 'text-emerald-400'
              }`}
            >
              {state.dangerLevel}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Core Clues</div>
            <div className="text-lg font-semibold text-emerald-400">
              {state.coreClues.length}/4
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Honest Nodes</div>
            <div className="text-lg font-semibold text-slate-100">
              {countHonestNodes(state.nodes)}/42
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="inline-flex w-full items-center justify-center gap-2 rounded bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-[#06130E] hover:bg-emerald-500 transition-colors cursor-pointer"
          >
            <Play className="h-4 w-4" />
            Resume Investigation
          </button>

          <button
            type="button"
            onClick={onOpenScript}
            className="inline-flex w-full items-center justify-center gap-2 rounded border border-slate-700 bg-transparent px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800/60 transition-colors cursor-pointer"
          >
            <BookOpen className="h-4 w-4" />
            Read Reference Script
          </button>

          <button
            type="button"
            onClick={handleDownloadTranscript}
            className="inline-flex w-full items-center justify-center gap-2 rounded border border-slate-700 bg-transparent px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800/60 transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Export Case Transcript
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex w-full items-center justify-center gap-2 rounded border border-slate-700 bg-transparent px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800/60 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Restart Case
          </button>

          <button
            type="button"
            onClick={onReturnTitle}
            className="inline-flex w-full items-center justify-center gap-2 rounded border border-slate-800 bg-transparent px-4 py-2.5 text-sm font-medium text-slate-400 hover:text-slate-100 hover:border-slate-700 transition-colors cursor-pointer"
          >
            <Home className="h-4 w-4" />
            Return to Title
          </button>
        </div>
      </div>
    </div>
  );
};

interface EndingModalProps {
  ending: EndingType;
  state: GameState;
  onPlayAgain: () => void;
  onReturnTitle: () => void;
}

const ENDING_COPY: Record<
  EndingType,
  {
    kicker: string;
    title: string;
    accentClass: string;
    summary: string;
    epilogue?: string;
  }
> = {
  TRUE_ENDING: {
    kicker: 'Win · ಸಾಕ್ಷಿ // 22+ Honest Nodes Locked Before 09:00 AM',
    title: 'The Crimson Wall',
    accentClass: 'text-emerald-400',
    summary:
      'Ananya is safe, Raghav and Inspector Mahesh cleared Banyan Ridge before the vans could roll, and Dr. Shanta Devi’s Tumakuru YubiKey and rural BSNL phone tree broke Hegde’s 22/42 cloud quorum. Just before 09:00 AM inside Vidhana Soudha’s Mysore marble hall, the 40-foot emerald screen snaps violently crimson in front of the world—halting the ₹9,500-crore bond cold.',
    epilogue:
      'Three weeks later, the blue tin barricades at Node 412 are gone. Beside the red panic bar sits a bright yellow mechanical bell switch wired straight to a twelve-volt siren pole. Ananya walks past with her green inhaler clipped to her lanyard and gives you a quiet nod.',
  },
  HARD_FORK_STANDOFF: {
    kicker: 'Partial Win · 21 / 42 Public Hard-Fork Freeze',
    title: 'Half-Truth',
    accentClass: 'text-amber-400',
    summary:
      'Banyan Ridge was cleared in time and Dr. Shanta’s key split Sakshi 21 against 21—freezing the ₹9,500-crore bond signing at Vidhana Soudha. Without a 22nd rural key to seal the breach permanently, Hegde’s lawyers immediately rush to High Court to fight the freeze.',
  },
  PYRRHIC_VICTORY: {
    kicker: 'Partial Win · Bond Halted, Banyan Ridge Tipped Off Early',
    title: 'Half-Truth',
    accentClass: 'text-amber-400',
    summary:
      'You exposed Siddharth Hegde and turned Vidhana Soudha’s 40-foot Sakshi screen crimson before 09:00 AM, killing the ₹9,500-crore bond on the spot. Yet because the ledger went red before Raghav and Mahesh reached Banyan Ridge, Nair tipped off the estate and the Tempo Travellers cleared the border an hour before the raid.',
  },
  SYSTEMIC_BURIAL_CLOCK: {
    kicker: 'Game Over · 09:00 AM Reached Under a Green Board',
    title: 'Buried in Green',
    accentClass: 'text-red-400',
    summary:
      'The clock strikes 09:00 AM at Vidhana Soudha while Sakshi still glows spotless emerald. Kaveri Civic Cloud holds 22/42 votes, the ₹9,500-crore bond is signed to polite applause, Plot 9-E is scrubbed to concrete before noon, and Ananya’s case stays filed as a resolved self-clear.',
  },
  SYSTEMIC_BURIAL_HEAT: {
    kicker: 'Game Over · Caught Under HIGH Danger Lookout',
    title: 'Buried in Green',
    accentClass: 'text-red-400',
    summary:
      'Bengaluru police interceptors box you in before the rural hardware keys can break the 22/42 cloud quorum. Under Hegde’s emergency lookout order, your laptop and drive are sealed into lockup—and at nine o’clock sharp, Vidhana Soudha’s emerald board never blinks once.',
  },
};

export const EndingModal: React.FC<EndingModalProps> = ({
  ending,
  state,
  onPlayAgain,
  onReturnTitle,
}) => {
  const copy = ENDING_COPY[ending];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ending-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
    >
      <div className="w-full max-w-lg rounded-md border border-slate-700 bg-[#12171D] p-6 sm:p-7 space-y-5 max-h-[92vh] overflow-y-auto">
        <div className="space-y-2">
          <p className={`font-telemetry text-xs ${copy.accentClass}`}>{copy.kicker}</p>
          <h2 id="ending-modal-title" className="font-ui text-3xl font-bold text-slate-100">
            {copy.title}
          </h2>
        </div>

        <div className="space-y-3.5 font-narrative text-[15.5px] leading-[1.7] text-slate-300">
          <p>{copy.summary}</p>
          {copy.epilogue && (
            <p className="text-slate-400 italic border-t border-slate-800 pt-3.5">
              {copy.epilogue}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-y border-slate-800 py-4 font-telemetry">
          <div>
            <div className="text-[11px] text-slate-400">Final Time</div>
            <div className="text-sm font-semibold text-slate-100">
              {formatShortClock(state.elapsedMinutes)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Core Clues</div>
            <div className="text-sm font-semibold text-emerald-400">
              {state.coreClues.length} / 4
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Peak Danger</div>
            <div className="text-sm font-semibold text-amber-400">{state.peakDanger}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Honest Nodes</div>
            <div className="text-sm font-semibold text-slate-100">
              {countHonestNodes(state.nodes)} / 42
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-[#06130E] hover:bg-emerald-500 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" />
            Play Again
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="inline-flex items-center justify-center gap-2 rounded border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800/60 transition-colors cursor-pointer whitespace-nowrap"
          >
            Title Screen
          </button>
        </div>
      </div>
    </div>
  );
};
