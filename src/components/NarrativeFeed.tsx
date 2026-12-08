import React, { useEffect, useRef } from 'react';
import { ArrowRight, AlertCircle, RotateCcw } from 'lucide-react';
import { CORE_CLUES } from '../game/lore';
import type { TurnChoice, TurnEntry } from '../game/types';

interface NarrativeFeedProps {
  turns: TurnEntry[];
  draftInput: string;
  onDraftInputChange: (val: string) => void;
  onSubmitAction: (action: string) => void;
  isSubmitting: boolean;
  errorMessage: string | null;
  onRetryLast: () => void;
  disabled: boolean;
}

export const NarrativeFeed: React.FC<NarrativeFeedProps> = ({
  turns,
  draftInput,
  onDraftInputChange,
  onSubmitAction,
  isSubmitting,
  errorMessage,
  onRetryLast,
  disabled,
}) => {
  const latestTurnRef = useRef<HTMLElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const prevTurnCountRef = useRef<number>(turns.length);

  const latestTurn = turns[turns.length - 1];

  useEffect(() => {
    if (isSubmitting) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    } else if (turns.length > prevTurnCountRef.current && turns.length > 1) {
      latestTurnRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    prevTurnCountRef.current = turns.length;
  }, [turns.length, isSubmitting]);

  // Keyboard shortcuts: 1-3 selects choices when input is not focused, '/' focuses terminal query
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (disabled || isSubmitting) return;
      const active = document.activeElement;
      const isTyping =
        active &&
        (active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.getAttribute('contenteditable') === 'true');

      if (!isTyping && e.key === '/') {
        e.preventDefault();
        inputRef.current?.focus();
        onDraftInputChange('/');
        return;
      }

      if (!isTyping && latestTurn && ['1', '2', '3', '4'].includes(e.key)) {
        const index = Number(e.key) - 1;
        const choice = latestTurn.choices[index];
        if (choice) {
          e.preventDefault();
          onSubmitAction(choice.label);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [disabled, isSubmitting, latestTurn, onDraftInputChange, onSubmitAction]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftInput.trim();
    if (!trimmed || isSubmitting || disabled) return;
    onSubmitAction(trimmed);
  };

  const categoryColor = (cat: TurnChoice['category']) => {
    const lower = cat.toLowerCase();
    if (lower.includes('tech') || lower.includes('audit')) return 'text-emerald-400';
    if (lower.includes('talk') || lower.includes('kannada') || lower.includes('soc')) {
      return 'text-amber-400';
    }
    if (lower.includes('phys')) return 'text-red-400';
    return 'text-slate-200';
  };

  const clueTitleById = (id: string) => CORE_CLUES.find((c) => c.id === id)?.title ?? id;

  return (
    <section
      aria-label="Investigation narrative log and actions"
      className="flex min-h-0 min-w-0 w-full flex-1 flex-col bg-[#0B0E11]"
    >
      {/* Scrollable Case Narrative Log */}
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden px-4 py-5 sm:px-8 sm:py-6 lg:px-10">
        <div className="mx-auto w-full max-w-[740px] space-y-9">
          {turns.map((turn, idx) => {
            const isLatest = idx === turns.length - 1;
            const dangerTone =
              turn.dangerLevel === 'HIGH'
                ? 'text-red-400'
                : turn.dangerLevel === 'MEDIUM'
                ? 'text-amber-400'
                : 'text-emerald-400';

            return (
              <article
                key={turn.id}
                ref={isLatest ? latestTurnRef : undefined}
                className={`min-w-0 space-y-4 ${
                  idx > 0 ? 'border-t border-slate-800/80 pt-8' : ''
                } ${!isLatest ? 'opacity-80' : ''}`}
              >
                {/* Player Action Echo */}
                {turn.playerAction && (
                  <div className="font-telemetry text-xs text-slate-400 break-words">
                    <span className="text-emerald-400">Kavya</span>{' '}
                    <span aria-hidden="true">·</span>{' '}
                    <span className="text-slate-200">{turn.playerAction}</span>
                  </div>
                )}

                {/* Canonical Simple + Kannada Edition Turn HUD Stamp */}
                <div className="w-full rounded border border-slate-800/90 bg-[#10151C] px-3 py-2.5 font-telemetry text-[11px] sm:text-[11.5px] leading-relaxed text-slate-300 break-words">
                  <div>
                    [ <span className="text-emerald-400 font-semibold">ಸಾಕ್ಷಿ // SAKSHI</span> |
                    TIME: <span className="text-slate-100">{turn.simpleTime}</span> | DANGER:{' '}
                    <span className={`font-semibold ${dangerTone}`}>{turn.dangerLevel}</span> |
                    CLUES:{' '}
                    <span className="text-slate-100 font-semibold">{turn.cluesCount}/4</span> ]
                  </div>
                  <div className="text-slate-400 mt-0.5 break-words">
                    [ LOCATION: <span className="text-slate-200">{turn.location}</span> ]
                  </div>
                </div>

                {/* State Delta Summary */}
                {turn.delta && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-telemetry text-xs text-slate-400">
                    <span>+{turn.delta.minutesAdded}m</span>
                    {turn.delta.actAdvancedTo && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-100 font-semibold">
                          Act {turn.delta.actAdvancedTo}
                        </span>
                      </>
                    )}
                    {turn.delta.cluesUnlocked.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-400 font-medium">
                          Clue Unlocked:{' '}
                          {turn.delta.cluesUnlocked.map(clueTitleById).join(', ')}
                        </span>
                      </>
                    )}
                    {turn.delta.nodesFlipped.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-400">
                          Rural Key{turn.delta.nodesFlipped.length > 1 ? 's' : ''} Active: Node{' '}
                          {turn.delta.nodesFlipped.join(', ')}
                        </span>
                      </>
                    )}
                    {turn.delta.ananyaChangedTo && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-300">
                          Ananya: {turn.delta.ananyaChangedTo.replace(/_/g, ' ')}
                        </span>
                      </>
                    )}
                    {turn.delta.captivesChangedTo && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            turn.delta.captivesChangedTo === 'moved'
                              ? 'text-red-400'
                              : 'text-emerald-300'
                          }
                        >
                          Banyan Ridge: {turn.delta.captivesChangedTo.replace(/_/g, ' ')}
                        </span>
                      </>
                    )}
                  </div>
                )}

                {/* Punchy Bengaluru Noir Narrative Prose */}
                <div className="space-y-4 font-narrative text-[16px] sm:text-[17px] leading-[1.74] text-[#E6EDF3] break-words">
                  {turn.paragraphs.map((para, pIdx) => (
                    <p key={pIdx}>{para}</p>
                  ))}
                </div>

                {/* Optional 2-3 Line Screen / Log Readout */}
                {turn.terminalOutput && (
                  <pre className="w-full max-w-full overflow-x-auto whitespace-pre-wrap break-words sm:whitespace-pre rounded border border-slate-800 bg-[#080B0E] p-3.5 sm:p-4 font-telemetry text-[11px] sm:text-xs leading-relaxed text-emerald-300/95">
                    <code>{turn.terminalOutput}</code>
                  </pre>
                )}
              </article>
            );
          })}

          {/* Pending GM Turn Skeleton */}
          {isSubmitting && (
            <div
              role="status"
              aria-live="polite"
              className="border-t border-slate-800/80 pt-6 space-y-3"
            >
              <p className="font-telemetry text-xs text-emerald-400">
                Updating ಸಾಕ್ಷಿ // Sakshi ledger &amp; advancing Nava-Sima clock…
              </p>
              <div className="space-y-2.5 animate-pulse">
                <div className="h-3.5 w-11/12 rounded bg-slate-800/70" />
                <div className="h-3.5 w-10/12 rounded bg-slate-800/60" />
                <div className="h-3.5 w-7/12 rounded bg-slate-800/50" />
              </div>
            </div>
          )}

          {/* Honest Error Banner */}
          {errorMessage && !isSubmitting && (
            <div
              role="alert"
              className="rounded border border-red-900/80 bg-red-950/30 px-4 py-3 text-sm text-red-200 flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-400" />
                <p className="leading-relaxed">{errorMessage}</p>
              </div>
              <button
                type="button"
                onClick={onRetryLast}
                className="inline-flex items-center gap-1.5 rounded border border-red-700/70 bg-red-950/60 px-3 py-1.5 text-xs font-medium text-red-100 hover:bg-red-900/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Bottom 3-Choice Deck + Freeform Move Input */}
      <div className="shrink-0 min-w-0 w-full border-t border-slate-800/90 bg-[#0E1318] px-4 py-3 sm:px-8 sm:py-3.5">
        <div className="mx-auto w-full max-w-[740px] space-y-2.5">
          {latestTurn && latestTurn.choices.length > 0 && !disabled && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-telemetry text-[11px] text-slate-400">
                <span>What do you do?</span>
                <span className="hidden sm:inline text-slate-500">Keys 1–3 · / for terminal</span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {latestTurn.choices.map((choice, idx) => (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => onSubmitAction(choice.label)}
                    className="group min-w-0 flex flex-col justify-between gap-1.5 rounded border border-slate-800 bg-[#131920] px-3 py-2.5 text-left hover:border-emerald-600/70 hover:bg-[#17202A] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 font-telemetry text-[11px]">
                      <span className={categoryColor(choice.category)}>
                        [{idx + 1}] {choice.category}
                      </span>
                    </div>
                    <span className="text-[13px] leading-snug text-slate-200 group-hover:text-white break-words">
                      {choice.label}
                    </span>
                    {(choice.timeHint || choice.heatHint) && (
                      <span className="font-telemetry text-[10.5px] text-slate-500">
                        {[choice.timeHint, choice.heatHint].filter(Boolean).join(' · ')}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Custom Action / Kannada Reply / Terminal Command Input */}
          <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
            <label htmlFor="kavya-action-input" className="sr-only">
              Type your own move or terminal command
            </label>
            <input
              ref={inputRef}
              id="kavya-action-input"
              type="text"
              value={draftInput}
              disabled={isSubmitting || disabled}
              onChange={(e) => onDraftInputChange(e.target.value)}
              placeholder="Or type your own move, Kannada dialogue, or /sakshi /bescom query…"
              className="min-w-0 flex-1 rounded border border-slate-700/90 bg-[#0A0D10] px-3.5 py-2.5 font-telemetry text-xs sm:text-[13px] text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isSubmitting || disabled || !draftInput.trim()}
              className="inline-flex items-center justify-center gap-1.5 rounded bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#06130E] hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Send</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
