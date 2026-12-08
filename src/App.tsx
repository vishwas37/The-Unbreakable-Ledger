import { useCallback, useEffect, useState } from 'react';
import {
  applyGmResponse,
  countHonestNodes,
  createInitialState,
  deserializeState,
  executeLocalTerminalCommand,
  formatClock,
  formatShortClock,
  formatSimpleTime,
  serializeState,
  STORAGE_KEY,
} from './game/engine';
import type { AppScreenState, GameState, GmTurnPayload } from './game/types';
import { TitleScreen } from './components/TitleScreen';
import { TopHud } from './components/TopHud';
import { NarrativeFeed } from './components/NarrativeFeed';
import { SystemsSidebar, type InspectorTab } from './components/SystemsSidebar';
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
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('dossier');
  const [mobileView, setMobileView] = useState<'story' | 'inspector'>('story');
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
      }, 450);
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
    setInspectorTab('dossier');
    setMobileView('story');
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

  const handleRunTerminalCommand = useCallback(
    (rawCmd: string) => {
      const clean = rawCmd.trim();
      if (!clean) return;
      if (clean.toLowerCase() === 'clear' || clean.toLowerCase() === '/clear') {
        setState((prev) => ({ ...prev, terminalHistory: [] }));
        return;
      }
      soundFx.playKeyClick();
      const result = executeLocalTerminalCommand(clean, state);
      setState((prev) => {
        const nextCoreClues =
          result.unlockClue && !prev.coreClues.includes(result.unlockClue)
            ? [...prev.coreClues, result.unlockClue]
            : prev.coreClues;
        return {
          ...prev,
          coreClues: nextCoreClues,
          patternUnlocked: Boolean(prev.patternUnlocked || result.unlockPattern),
          manifestUnlocked: Boolean(prev.manifestUnlocked || result.unlockManifest),
          terminalHistory: [
            ...prev.terminalHistory,
            {
              id: `term-${Date.now()}-${prev.terminalHistory.length}`,
              command: clean.replace(/^\//, ''),
              timestamp: formatSimpleTime(prev.elapsedMinutes),
              output: result.output,
              isError: result.isError,
            },
          ],
        };
      });
      setInspectorTab('terminal');
    },
    [state]
  );

  const handleDraftAction = useCallback((text: string) => {
    soundFx.playKeyClick();
    setDraftInput(text);
    setMobileView('story');
    const el = document.getElementById('kavya-action-input');
    if (el) el.focus();
  }, []);

  const handleSubmitAction = useCallback(
    async (rawAction: string) => {
      const action = rawAction.trim();
      if (!action || isSubmitting || state.ending) return;

      // Local forensic CLI commands starting with '/' execute immediately without consuming clock
      if (action.startsWith('/')) {
        handleRunTerminalCommand(action);
        setDraftInput('');
        setMobileView('inspector');
        return;
      }

      soundFx.playKeyClick();
      setIsSubmitting(true);
      setErrorMessage(null);
      setLastSubmittedAction(action);
      setDraftInput('');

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
            recentHistory: state.turns.slice(-8).map((t) => ({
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

        const nextState = applyGmResponse(state, action, data);
        setState(nextState);

        if (nextState.dangerLevel === 'HIGH' && state.dangerLevel !== 'HIGH') {
          soundFx.playAlertSting();
        } else {
          soundFx.playTurnReveal();
        }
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
    [handleRunTerminalCommand, isSubmitting, state]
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
          onClick={() => setMobileView('story')}
          className={`flex-1 py-2 font-telemetry text-xs border-b-2 transition-colors cursor-pointer ${
            mobileView === 'story'
              ? 'border-emerald-500 text-slate-100 font-semibold'
              : 'border-transparent text-slate-400'
          }`}
        >
          Investigation Log
        </button>
        <button
          type="button"
          onClick={() => setMobileView('inspector')}
          className={`flex-1 py-2 font-telemetry text-xs border-b-2 transition-colors cursor-pointer ${
            mobileView === 'inspector'
              ? 'border-emerald-500 text-slate-100 font-semibold'
              : 'border-transparent text-slate-400'
          }`}
        >
          Systems ({countHonestNodes(state.nodes)}/42)
        </button>
      </div>

      {/* Main Split Workspace */}
      <main className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
        <div
          className={`min-h-0 min-w-0 w-full flex-1 flex-col ${
            mobileView === 'story' ? 'flex' : 'hidden lg:flex'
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

        <div
          className={`min-h-0 ${
            mobileView === 'inspector' ? 'flex w-full lg:w-auto' : 'hidden lg:flex'
          }`}
        >
          <SystemsSidebar
            state={state}
            activeTab={inspectorTab}
            onSelectTab={setInspectorTab}
            onDraftAction={handleDraftAction}
            onRunTerminalCommand={handleRunTerminalCommand}
            onClearTerminal={() => setState((prev) => ({ ...prev, terminalHistory: [] }))}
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
