import React from 'react';
import { Download, RotateCcw, Play, Home, BookOpen } from 'lucide-react';
import {
  countHonestNodes,
  exportTranscriptText,
  formatClock,
} from '../game/engine';
import { CHAPTER_TITLES } from '../game/lore';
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
            Ch. {state.chapter}: {CHAPTER_TITLES[state.chapter]} <span aria-hidden="true">·</span>{' '}
            {formatClock(state.elapsedMinutes)}
          </p>
          <h2 id="pause-modal-title" className="font-ui text-2xl font-bold text-slate-100">
            Investigation Menu
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-3 border-y border-slate-800 py-4 font-telemetry">
          <div>
            <div className="text-[11px] text-slate-400">Turns</div>
            <div className="text-lg font-semibold text-slate-100">{state.turns.length - 1}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Honest Nodes</div>
            <div className="text-lg font-semibold text-emerald-400">
              {countHonestNodes(state.nodes)}/42
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Evidence</div>
            <div className="text-lg font-semibold text-slate-100">{state.evidence.length}</div>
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
    kicker: 'True Ending · Block 0xE71C Permanently Immutable',
    title: 'The Crimson Wall',
    accentClass: 'text-emerald-400',
    summary:
      'Ananya is safe, Ramanagara Crime Branch cleared Banyan Ridge before the Tempo Travellers could roll, and rural trustees plugged in their physical YubiKeys to slam Siddharth Hegde’s Whitefield proxy into a brick wall. At 08:58 IST, the forty-foot emerald screen behind Hegde in Vidhana Soudha snaps violently crimson. The Frankfurt underwriter caps his Montblanc pen and closes the ₹9,500-crore bond prospectus.',
    epilogue:
      'Three weeks later, the corrugated blue tin hoarding at Node 412 is gone. Beside the red panic bar sits a bright yellow mechanical bell switch wired straight to a twelve-volt siren pole. Ananya walks past toward the transit hub with her green inhaler clipped to her lanyard and lifts two fingers in a quiet salute.',
  },
  HARD_FORK_STANDOFF: {
    kicker: 'Partial Victory · 21 / 42 Public Hard-Fork Freeze',
    title: 'The Divided Chain',
    accentClass: 'text-amber-400',
    summary:
      'Banyan Ridge was cleared in time, and Node 19’s physical YubiKey split the ledger twenty-one against twenty-one—triggering an automatic Public Hard-Fork Freeze across the Singapore and Frankfurt auditor mirrors. The ₹9,500-crore signing is suspended indefinitely for an emergency inquiry, though without a 22nd honest vote to permanently seal Block 0xE71C, Hegde’s lawyers immediately move to contest the freeze in High Court.',
  },
  PYRRHIC_VICTORY: {
    kicker: 'Pyrrhic Victory · Premature Quorum Reveal',
    title: 'The Empty Ledger',
    accentClass: 'text-amber-400',
    summary:
      'Block 0xE71C turns the Vidhana Soudha wall crimson and halts the ₹9,500-crore ESG bond cold. Yet when Ramanagara officers breach Banyan Ridge, the concrete dormitory stands empty—your ledger went red before the compound was cleared, and Nair’s two Tamil Nadu-plate Tempo Travellers crossed the Hosur border an hour ahead of the sirens.',
  },
  SYSTEMIC_BURIAL_CLOCK: {
    kicker: 'Systemic Burial · Friday 09:00 IST',
    title: 'Zero Red Blocks',
    accentClass: 'text-red-400',
    summary:
      'The Vidhana Soudha clock strikes 09:00 IST while Kaveri Civic Cloud still commands twenty-two votes. The ₹9,500-crore Sovereign Green & Gender-Safe Infrastructure Bond closes under a spotless emerald wall. Plot 9-E is burned to bare concrete before noon, and Ananya’s disappearance is archived forever as a resolved self-clear.',
  },
  SYSTEMIC_BURIAL_HEAT: {
    kicker: 'Systemic Burial · Cybercrime FIR Executed',
    title: 'Detained Before Minting',
    accentClass: 'text-red-400',
    summary:
      'Bengaluru Rural interceptors box in the silver Swift before the rural hardware keys can complete quorum. Under Hegde’s emergency Cybercrime FIR for sabotaging Tier-1 civic cryptography, your ThinkPad and NVMe sleds are sealed into lockup—and at nine o’clock, the forty-foot dashboard at Vidhana Soudha never blinks once.',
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
            <div className="text-[11px] text-slate-400">Final Clock</div>
            <div className="text-sm font-semibold text-slate-100">
              {formatClock(state.elapsedMinutes)
                .replace('THURSDAY, ', 'THU ')
                .replace('FRIDAY, ', 'FRI ')}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Honest Nodes</div>
            <div className="text-sm font-semibold text-emerald-400">
              {countHonestNodes(state.nodes)} / 42
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Peak Heat</div>
            <div className="text-sm font-semibold text-amber-400">{state.peakHeat}%</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Evidence</div>
            <div className="text-sm font-semibold text-slate-100">{state.evidence.length}</div>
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
