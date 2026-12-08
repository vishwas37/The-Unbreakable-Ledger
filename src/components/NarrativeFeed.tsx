import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, AlertCircle, RotateCcw, Compass, ChevronDown, ChevronUp } from 'lucide-react';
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
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const latestTurn = turns[turns.length - 1];
  const pastTurns = turns.slice(0, -1);

  // Keyboard shortcuts: 1-3 selects choices when input is not focused
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (disabled || isSubmitting) return;
      const active = document.activeElement;
      const isTyping =
        active &&
        (active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.getAttribute('contenteditable') === 'true');

      if (!isTyping && latestTurn && ['1', '2', '3'].includes(e.key)) {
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
  }, [disabled, isSubmitting, latestTurn, onSubmitAction]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftInput.trim();
    if (!trimmed || isSubmitting || disabled) return;
    onSubmitAction(trimmed);
  };

  const categoryShortLabel = (cat: TurnChoice['category']) => {
    const lower = cat.toLowerCase();
    if (lower.includes('tech') || lower.includes('audit')) return { label: 'Scan', tone: 'text-emerald-400' };
    if (lower.includes('talk') || lower.includes('kannada') || lower.includes('soc')) {
      return { label: 'Talk', tone: 'text-amber-400' };
    }
    return { label: 'Move', tone: 'text-slate-300' };
  };

  return (
    <section
      aria-label="Current scene and quick choices"
      className="flex min-h-0 min-w-0 w-full flex-col bg-[#0B0E11] lg:w-[440px] xl:w-[480px] shrink-0"
    >
      {/* Scrollable Current Scene Card */}
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5 space-y-4">
        {/* Optional Collapsible Past Moves Drawer */}
        {pastTurns.length > 0 && (
          <div>
            <button
              type="button"
              aria-expanded={showHistory}
              onClick={() => setShowHistory((v) => !v)}
              className="inline-flex items-center gap-1.5 font-telemetry text-[11px] text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            >
              {showHistory ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              <span>
                {showHistory ? 'Hide' : 'Show'} Previous {pastTurns.length} Move
                {pastTurns.length === 1 ? '' : 's'}
              </span>
            </button>

            {showHistory && (
              <div className="mt-2.5 space-y-2.5 border-b border-slate-800/80 pb-4">
                {pastTurns.map((pt) => (
                  <div
                    key={pt.id}
                    className="rounded border border-slate-800/70 bg-[#0E1318] px-3 py-2 text-xs text-slate-400 space-y-1"
                  >
                    <div className="font-telemetry text-[10.5px] text-slate-500">
                      {pt.simpleTime} · {pt.location}
                    </div>
                    <p className="text-slate-300 leading-relaxed">{pt.paragraphs[0]}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Active Scene Card */}
        {latestTurn && (
          <article className="space-y-4">
            {/* Compact Location & Time Header */}
            <div className="flex items-center justify-between gap-2 font-telemetry text-[11px] text-slate-400">
              <span className="truncate text-slate-300">{latestTurn.location}</span>
              <span className="shrink-0">{latestTurn.simpleTime}</span>
            </div>

            {/* Bite-Sized 1-2 Sentence Narration */}
            <div className="font-narrative text-[16px] leading-[1.68] text-[#E6EDF3] space-y-2.5">
              {latestTurn.paragraphs.slice(0, 2).map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            {/* Highlighted Spoken Dialogue Quote */}
            {latestTurn.quote && (
              <div className="rounded-md border border-slate-800 bg-[#11171E] px-4 py-3 space-y-1">
                {latestTurn.speaker && (
                  <div className="font-telemetry text-[11px] font-semibold text-amber-400">
                    {latestTurn.speaker}
                  </div>
                )}
                <p className="font-narrative text-[15.5px] italic leading-relaxed text-slate-100">
                  {latestTurn.quote}
                </p>
              </div>
            )}

            {/* Optional Ultra-Short Screen Readout */}
            {latestTurn.terminalOutput && (
              <pre className="w-full overflow-x-auto whitespace-pre-wrap break-words rounded border border-slate-800 bg-[#070A0D] px-3.5 py-2.5 font-telemetry text-[11px] leading-relaxed text-emerald-300/95">
                <code>{latestTurn.terminalOutput}</code>
              </pre>
            )}

            {/* Guided Next-Step Hint */}
            {latestTurn.nextHint && !isSubmitting && (
              <div className="flex items-start gap-2 rounded border border-emerald-900/60 bg-emerald-950/20 px-3.5 py-2.5 text-xs text-emerald-200">
                <Compass className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
                <span>{latestTurn.nextHint}</span>
              </div>
            )}
          </article>
        )}

        {/* Loading Feedback */}
        {isSubmitting && (
          <div
            role="status"
            aria-live="polite"
            className="rounded border border-slate-800 bg-[#10151C] px-4 py-3.5 space-y-2.5"
          >
            <p className="font-telemetry text-xs text-emerald-400">
              Updating scene…
            </p>
            <div className="space-y-2 animate-pulse">
              <div className="h-3 w-11/12 rounded bg-slate-800/80" />
              <div className="h-3 w-8/12 rounded bg-slate-800/60" />
            </div>
          </div>
        )}

        {/* Error Banner */}
        {errorMessage && !isSubmitting && (
          <div
            role="alert"
            className="rounded border border-red-900/80 bg-red-950/30 px-3.5 py-3 text-xs text-red-200 flex items-start justify-between gap-3"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-400" />
              <p className="leading-relaxed">{errorMessage}</p>
            </div>
            <button
              type="button"
              onClick={onRetryLast}
              className="inline-flex items-center gap-1 rounded border border-red-700/70 bg-red-950/60 px-2.5 py-1 text-xs font-medium text-red-100 hover:bg-red-900/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3 w-3" />
              Retry
            </button>
          </div>
        )}
      </div>

      {/* Bottom Easy 3-Button Choice Deck + Short Custom Move Input */}
      <div className="shrink-0 border-t border-slate-800/90 bg-[#0E1318] px-4 py-3.5 sm:px-6 space-y-2.5">
        {latestTurn && latestTurn.choices.length > 0 && !disabled && (
          <div className="space-y-2">
            <div className="flex items-center justify-between font-telemetry text-[11px] text-slate-400">
              <span>Choose a quick move</span>
              <span className="hidden sm:inline text-slate-500">Keys 1–3</span>
            </div>

            <div className="space-y-1.5">
              {latestTurn.choices.slice(0, 3).map((choice, idx) => {
                const cat = categoryShortLabel(choice.category);
                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => onSubmitAction(choice.label)}
                    className="group w-full flex items-center justify-between gap-3 rounded-md border border-slate-800 bg-[#131920] px-3.5 py-2.5 text-left hover:border-emerald-600/80 hover:bg-[#17212B] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <div className="min-w-0 flex items-baseline gap-2.5">
                      <span className={`font-telemetry text-[11px] font-semibold shrink-0 ${cat.tone}`}>
                        {idx + 1} · {cat.label}
                      </span>
                      <span className="text-[13.5px] leading-snug text-slate-100 group-hover:text-white break-words">
                        {choice.label}
                      </span>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-500 group-hover:text-emerald-400 shrink-0 transition-colors" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Simple Custom Move Input */}
        <form onSubmit={handleFormSubmit} className="flex items-center gap-2 pt-0.5">
          <label htmlFor="kavya-action-input" className="sr-only">
            Or type your own move
          </label>
          <input
            ref={inputRef}
            id="kavya-action-input"
            type="text"
            value={draftInput}
            disabled={isSubmitting || disabled}
            onChange={(e) => onDraftInputChange(e.target.value)}
            placeholder="Or type your own move…"
            className="min-w-0 flex-1 rounded border border-slate-700/80 bg-[#0A0D10] px-3 py-2 text-xs sm:text-[13px] text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isSubmitting || disabled || !draftInput.trim()}
            className="inline-flex items-center justify-center rounded bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-[#06130E] hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Go
          </button>
        </form>
      </div>
    </section>
  );
};
