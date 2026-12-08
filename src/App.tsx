import { useCallback, useEffect, useState } from 'react';
import {
  applyGmResponse,
  countHonestNodes,
  createInitialState,
  deserializeState,
  formatClock,
  formatShortClock,
  formatSimpleTime,
  serializeState,
  STORAGE_KEY,
  unlockInteractiveClue,
} from './game/engine';
import type { ActNumber, AppScreenState, CoreClueId, GameState, GmTurnPayload } from './game/types';
import { TitleScreen } from './components/TitleScreen';
import { TopHud } from './components/TopHud';
import { InteractiveStage } from './components/InteractiveStage';
import { NarrativeFeed } from './components/NarrativeFeed';
import { EndingModal, PauseModal } from './components/GameModals';
import { ScriptReaderModal } from './components/ScriptReaderModal';
import { soundFx } from './utils/audio';

function loadSavedState(): GameState | null {
  try {
    return deserializeState(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export default function App() {
  const [savedSnapshot, setSavedSnapshot] = useState<GameState | null>(() => loadSavedState());
  const [state, setState] = useState<GameState>(() => {
    const autostart = new URLSearchParams(window.location.search).get('autostart') === '1';
    const loaded = loadSavedState();
    if (autostart) {
      return loaded && loaded.started ? loaded : { ...createInitialState(), started: true };
    }
    return createInitialState();
  });

  const [screen, setScreen] = useState<AppScreenState>(() => {
    const autostart = new URLSearchParams(window.location.search).get('autostart') === '1';
    return autostart ? 'playing' : 'title';
  });

  const [showScriptReader, setShowScriptReader] = useState(false);
  const [mobileView, setMobileView] = useState<'board' | 'story'>('board');
  const [draftInput, setDraftInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastSubmittedAction, setLastSubmittedAction] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);

  // Mirror game state to document.body.dataset.state for shell hygiene & testability
  useEffect(() => {
    document.body.dataset.state = screen;
  }, [screen]);

  // Persist active game progress to localStorage
  useEffect(() => {
    if (!state.started) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, serializeState(state));
      setSavedSnapshot(state);
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  // Transition to gameover modal when ending triggers
  useEffect(() => {
    if (state.ending && screen === 'playing') {
      const timer = window.setTimeout(() => {
        setScreen('gameover');
      }, 350);
      return () => window.clearTimeout(timer);
    }
  }, [state.ending, screen]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundFx.toggleMute();
    setMuted(nextMuted);
  }, []);

  // Global Esc (Pause) & M (Mute) shortcuts during play
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (showScriptReader) return;
      const active = document.activeElement;
      const isTyping =
        active &&
        (active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.getAttribute('contenteditable') === 'true');

      if (e.key === 'Escape') {
        if (screen === 'playing') {
          e.preventDefault();
          setScreen('paused');
        } else if (screen === 'paused') {
          e.preventDefault();
          setScreen('playing');
        }
        return;
      }

      if (!isTyping && (e.key === 'm' || e.key === 'M') && screen === 'playing') {
        e.preventDefault();
        handleToggleMute();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [screen, handleToggleMute, showScriptReader]);

  const handleStartNew = useCallback(() => {
    const fresh: GameState = { ...createInitialState(), started: true };
    setState(fresh);
    setDraftInput('');
    setErrorMessage(null);
    setLastSubmittedAction(null);
    setMobileView('board');
    document.body.dataset.state = 'playing';
    setScreen('playing');
    soundFx.playTurnReveal();
  }, []);

  const handleResumeSaved = useCallback(() => {
    const restored = savedSnapshot ?? loadSavedState();
    if (restored) {
      setState({ ...restored, started: true });
      setErrorMessage(null);
      document.body.dataset.state = restored.ending ? 'gameover' : 'playing';
      setScreen(restored.ending ? 'gameover' : 'playing');
      soundFx.playTurnReveal();
    } else {
      handleStartNew();
    }
  }, [savedSnapshot, handleStartNew]);

  const handleUnlockInteractiveClue = useCallback(
    (
      clueId: CoreClueId,
      options?: {
        flipNodeId?: number;
        advanceToAct?: ActNumber;
        ananyaStatus?: GameState['ananyaStatus'];
        captivesStatus?: GameState['captivesStatus'];
        blockLocked?: boolean;
      }
    ) => {
      soundFx.playTurnReveal();
      setState((prev) => unlockInteractiveClue(prev, clueId, options));
    },
    []
  );

  const handleSubmitAction = useCallback(
    async (rawAction: string) => {
      const action = rawAction.trim();
      if (!action || isSubmitting || state.ending) return;

      soundFx.playKeyClick();
      setIsSubmitting(true);
      setErrorMessage(null);
      setLastSubmittedAction(action);
      setDraftInput('');
      setMobileView('story');

      try {
        const res = await fetch('/api/turn', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action,
            stateSummary: {
              clockDisplay: formatClock(state.elapsedMinutes),
              simpleTime: formatSimpleTime(state.elapsedMinutes),
              elapsedMinutes: state.elapsedMinutes,
              heat: state.heat,
              dangerLevel: state.dangerLevel,
              act: state.act,
              coreClues: state.coreClues,
              location: state.location,
              locationId: state.locationId,
              honestNodes: countHonestNodes(state.nodes),
              flippedNodeIds: state.nodes
                .filter((n) => n.status === 'honest')
                .map((n) => n.id),
              evidence: state.evidence.map((e) => e.title),
              ananyaStatus: state.ananyaStatus,
              captivesStatus: state.captivesStatus,
              hash9F4AStatus: state.hash9F4AStatus,
              patternUnlocked: state.patternUnlocked,
              manifestUnlocked: state.manifestUnlocked,
              hosurLedgerFound: state.hosurLedgerFound,
              blockLocked: state.blockLocked,
              characters: state.characters.map((c) => ({
                id: c.id,
                name: c.name,
                disposition: c.disposition,
              })),
            },
            recentHistory: state.turns.slice(-5).map((t) => ({
              playerAction: t.playerAction,
              location: t.location,
              clockDisplay: t.simpleTime,
              narrativeSummary: t.paragraphs.join(' '),
            })),
          }),
        });

        const data = (await res.json()) as GmTurnPayload & { error?: string };

        if (!res.ok) {
          throw new Error(data.error || `Request failed with status ${res.status}`);
        }

        setState((latest) => {
          const nextState = applyGmResponse(latest, action, data);
          if (nextState.dangerLevel === 'HIGH' && latest.dangerLevel !== 'HIGH') {
            soundFx.playAlertSting();
          } else {
            soundFx.playTurnReveal();
          }
          return nextState;
        });
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Unable to reach the Game Master service. Please retry.';
        setErrorMessage(msg);
      } finally {
        setIsSubmitting(false);
      }
    },
    [isSubmitting, state]
  );

  const handleRetryLast = useCallback(() => {
    if (lastSubmittedAction) {
      void handleSubmitAction(lastSubmittedAction);
    }
  }, [handleSubmitAction, lastSubmittedAction]);

  if (screen === 'title') {
    return (
      <>
        <TitleScreen
          hasSavedCase={Boolean(
            savedSnapshot && savedSnapshot.started && savedSnapshot.turns.length > 1
          )}
          savedClock={savedSnapshot ? formatShortClock(savedSnapshot.elapsedMinutes) : undefined}
          savedLocation={savedSnapshot?.location}
          onStartNew={handleStartNew}
          onResumeSaved={handleResumeSaved}
          onOpenScript={() => setShowScriptReader(true)}
        />
        {showScriptReader && (
          <ScriptReaderModal onClose={() => setShowScriptReader(false)} />
        )}
      </>
    );
  }

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#0B0E11] text-[#E6EDF3]">
      <TopHud
        state={state}
        muted={muted}
        onToggleMute={handleToggleMute}
        onPause={() => setScreen('paused')}
      />

      {/* Mobile View Switcher (< lg) */}
      <div className="flex shrink-0 border-b border-slate-800/90 bg-[#0B0E11] lg:hidden">
        <button
          type="button"
          onClick={() => setMobileView('board')}
          className={`flex-1 py-2.5 font-telemetry text-xs border-b-2 transition-colors cursor-pointer ${
            mobileView === 'board'
              ? 'border-emerald-500 text-slate-100 font-semibold'
              : 'border-transparent text-slate-400'
          }`}
        >
          Interactive Board ({state.coreClues.length}/4)
        </button>
        <button
          type="button"
          onClick={() => setMobileView('story')}
          className={`flex-1 py-2.5 font-telemetry text-xs border-b-2 transition-colors cursor-pointer ${
            mobileView === 'story'
              ? 'border-emerald-500 text-slate-100 font-semibold'
              : 'border-transparent text-slate-400'
          }`}
        >
          Scene &amp; Choices
        </button>
      </div>

      {/* Clean 2-Column Workspace: Visual Interactive Board (Left) + Bite-Sized Scene & Choices (Right) */}
      <main className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
        <div
          className={`min-h-0 min-w-0 flex-1 flex-col ${
            mobileView === 'board' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <InteractiveStage
            state={state}
            isSubmitting={isSubmitting}
            onUnlockClue={handleUnlockInteractiveClue}
            onTriggerAction={(a) => void handleSubmitAction(a)}
          />
        </div>

        <div
          className={`min-h-0 ${
            mobileView === 'story' ? 'flex w-full lg:w-auto' : 'hidden lg:flex'
          }`}
        >
          <NarrativeFeed
            turns={state.turns}
            draftInput={draftInput}
            onDraftInputChange={setDraftInput}
            onSubmitAction={(a) => void handleSubmitAction(a)}
            isSubmitting={isSubmitting}
            errorMessage={errorMessage}
            onRetryLast={handleRetryLast}
            disabled={Boolean(state.ending)}
          />
        </div>
      </main>

      {screen === 'paused' && (
        <PauseModal
          state={state}
          onResume={() => setScreen('playing')}
          onOpenScript={() => setShowScriptReader(true)}
          onRestart={handleStartNew}
          onReturnTitle={() => setScreen('title')}
        />
      )}

      {screen === 'gameover' && state.ending && (
        <EndingModal
          ending={state.ending}
          state={state}
          onPlayAgain={handleStartNew}
          onReturnTitle={() => setScreen('title')}
        />
      )}

      {showScriptReader && (
        <ScriptReaderModal onClose={() => setShowScriptReader(false)} />
      )}
    </div>
  );
}
