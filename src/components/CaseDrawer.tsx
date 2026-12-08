import React from 'react';
import { BookOpen, CheckCircle2, Clock, Compass, Lock, ShieldAlert, X } from 'lucide-react';
import { CLUE_CATALOG } from '../messenger/storyData';
import type { MessengerState } from '../messenger/types';

interface CaseDrawerProps {
  state: MessengerState;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

function getStoryRecap(state: MessengerState): string {
  if (state.ending === 'CRIMSON_WALL') {
    return 'All 9 women and Ananya are safe, Nair is arrested, and the cover-up flashed red across the State Capitol.';
  }
  if (state.ending === 'HALF_TRUTH') {
    return 'The cover-up was exposed on live TV, stopping the deal—but sounding the alarm early tipped off Nair.';
  }
  if (state.ending === 'BURIED_IN_GREEN') {
    return 'You took the hush deal to keep Ananya safe. Siddharth Hegde signed his contract at 9:00 AM.';
  }
  if (state.flags.includes('banyan_cleared')) {
    return 'Police raided Banyan Ridge and saved all 9 women! Sound the red alarm before 9:00 AM.';
  }
  if (state.clues.includes('rural-keys')) {
    return 'Four rural towns plugged in their physical backup keys (24/42). Decide whether to raid the farmhouse first or sound the alarm now.';
  }
  if (state.clues.includes('dark-mirror')) {
    return 'Ananya is safe! The seized hard drive proved developer Siddharth Hegde rigged the city safety board to hide 9 kidnapped women before his 9 AM deal.';
  }
  if (state.clues.includes('bescom-trail')) {
    return 'The electric company’s streetlight trail led to an "empty" pump house—and Ananya just sent a whispered voice note from inside.';
  }
  if (state.clues.includes('glitch-37s')) {
    return 'Ananya’s panic alarm took 37 seconds to cancel—someone forced her thumb onto the screen. Now security chief Nair is warning you to back off.';
  }
  return 'Your little sister Ananya never came home and left her asthma inhaler on her pillow. Her last text claims she accidentally hit a highway panic button.';
}

export const CaseDrawer: React.FC<CaseDrawerProps> = ({
  state,
  isOpenMobile,
  onCloseMobile,
}) => {
  const banyanSafe = state.flags.includes('banyan_cleared');
  const knowsConspiracy =
    state.clues.includes('dark-mirror') ||
    state.clues.includes('rural-keys') ||
    state.honestNodes >= 22 ||
    state.ending !== null;

  const drawerBody = (
    <div className="flex h-full flex-col bg-[#141416] border-l border-white/10">
      {/* Header */}
      <div className="flex h-[62px] shrink-0 items-center justify-between border-b border-white/10 px-4">
        <div>
          <div className="text-[14px] font-semibold text-white">Case Notes</div>
          <div className="text-[11px] text-zinc-400">
            Playing as Kavya · Bengaluru
          </div>
        </div>

        <button
          type="button"
          aria-label="Close Case Notes"
          onClick={onCloseMobile}
          className="lg:hidden flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Scrollable Case Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Live Clock & Chapter */}
        <div className="rounded-2xl bg-[#1C1C1E] p-3.5 border border-white/[0.06] space-y-1.5">
          <div className="flex items-center justify-between text-[11.5px] text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#0A84FF]" />
              <span>Bengaluru Time</span>
            </span>
            <span>{knowsConspiracy ? 'Deal Deadline: 9:00 AM' : 'Find Ananya'}</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="font-telemetry text-xl font-bold text-white tabular-nums">
              {state.clockLabel}
            </span>
            <span className="font-telemetry text-[11px] font-semibold text-[#0A84FF]">
              Chapter {state.actNumber} of 4
            </span>
          </div>
        </div>

        {/* Next Step Guided Hint */}
        <div className="rounded-2xl bg-[#0A84FF]/12 border border-[#0A84FF]/30 p-3.5 space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#64B5FF]">
            <Compass className="h-3.5 w-3.5" />
            <span>What To Do Next</span>
          </div>
          <p className="text-[13px] text-zinc-100 leading-snug">{state.nextHint}</p>
        </div>

        {/* Plain-English Story Recap */}
        <div className="rounded-2xl bg-[#1C1C1E] p-3.5 border border-white/[0.06] space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-zinc-300">
            <BookOpen className="h-3.5 w-3.5 text-zinc-400" />
            <span>Story So Far</span>
          </div>
          <p className="text-[12.5px] leading-relaxed text-zinc-300">
            {getStoryRecap(state)}
          </p>
        </div>

        {/* Safety Board Majority Meter — ONLY revealed once Kavya discovers the rigged servers in Chapter 3! */}
        {knowsConspiracy && (
          <div className="rounded-2xl bg-[#1C1C1E] p-3.5 border border-white/[0.06] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-zinc-200">
                Honest Safety Towns
              </span>
              <span
                className={`font-telemetry text-[11.5px] font-bold tabular-nums ${
                  state.crimsonLive
                    ? 'text-red-400'
                    : state.honestNodes >= 22
                    ? 'text-emerald-400'
                    : 'text-amber-300'
                }`}
              >
                {state.crimsonLive
                  ? 'ALARM LIVE'
                  : `${state.honestNodes} / 42 Towns`}
              </span>
            </div>

            <div className="relative h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
              <div
                className={`h-full transition-transform duration-300 origin-left ${
                  state.crimsonLive
                    ? 'bg-red-500'
                    : state.honestNodes >= 22
                    ? 'bg-emerald-500'
                    : 'bg-amber-400'
                }`}
                style={{ transform: `scaleX(${state.honestNodes / 42})` }}
              />
              <div
                aria-hidden="true"
                className="absolute top-0 bottom-0 w-0.5 bg-white"
                style={{ left: `${(22 / 42) * 100}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-zinc-400">
              <span>Need 22+ to override rigged board</span>
              {banyanSafe && (
                <span className="text-emerald-400 font-medium">Women Safe</span>
              )}
            </div>
          </div>
        )}

        {/* 4 Evidence Clues */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-[12px] font-semibold text-zinc-300">Clues Found</span>
            <span className="font-telemetry text-[11.5px] text-zinc-400 tabular-nums">
              {state.clues.length} / 4
            </span>
          </div>

          <div className="space-y-2">
            {CLUE_CATALOG.map((clue, index) => {
              const found = state.clues.includes(clue.id);
              return (
                <div
                  key={clue.id}
                  className={`rounded-2xl border p-3 transition-colors ${
                    found
                      ? 'border-emerald-500/35 bg-emerald-500/10'
                      : 'border-white/[0.06] bg-[#1C1C1E]/60'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {found ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500" />
                    )}
                    <div className="min-w-0">
                      <div
                        className={`text-[13px] font-semibold leading-tight ${
                          found ? 'text-white' : 'text-zinc-500'
                        }`}
                      >
                        {found ? clue.title : `Clue ${index + 1} · Undiscovered`}
                      </div>
                      <p className="mt-1 text-[11.5px] leading-snug text-zinc-400">
                        {found ? clue.shortDetail : 'Keep texting to uncover this clue.'}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {state.crimsonLive && (
          <div className="flex items-center gap-2 rounded-2xl border border-red-500/40 bg-red-500/15 px-3.5 py-2.5 text-[12px] font-semibold text-red-200">
            <ShieldAlert className="h-4 w-4 shrink-0 text-red-400" />
            <span>Every screen at the State Capitol just turned red.</span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent right pane */}
      <aside aria-label="Case Notes" className="hidden lg:block h-full w-[310px] xl:w-[335px] shrink-0">
        {drawerBody}
      </aside>

      {/* Mobile / Tablet slide-over drawer */}
      {isOpenMobile && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Case Notes"
          className="fixed inset-0 z-40 flex justify-end bg-black/65 lg:hidden"
          onClick={onCloseMobile}
        >
          <div
            className="h-full w-full max-w-[340px]"
            onClick={(e) => e.stopPropagation()}
          >
            {drawerBody}
          </div>
        </div>
      )}
    </>
  );
};
