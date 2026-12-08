import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createGameSim,
  getHudSnapshot,
  loadSavedProgress,
  stepGameSim,
} from './game/sim';
import { renderGameCanvas, screenToWorld } from './game/renderer';
import type { GameSimState, HudSnapshot, InputSnapshot, RunStats } from './game/gameTypes';
import { GameTitleOverlay } from './components/GameTitleOverlay';
import { GameHud } from './components/GameHud';
import { OutcomeModal, PauseModal } from './components/GameModals';
import { soundFx } from './utils/audio';

function toBodyDataState(mode: GameSimState['mode']): string {
  if (mode === 'stageclear' || mode === 'victory' || mode === 'gameover') {
    return 'gameover';
  }
  return mode;
}

export default function App() {
  const initialAutostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const simRef = useRef<GameSimState | null>(null);
  if (!simRef.current) {
    simRef.current = createGameSim(
      0,
      initialAutostart ? 'playing' : 'title',
      0,
      loadSavedProgress()
    );
  }

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasSizeRef = useRef<{ width: number; height: number }>({ width: 1280, height: 720 });
  const keysHeldRef = useRef<Set<string>>(new Set());
  const touchMoveRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pointerWorldRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const pendingDashRef = useRef(false);
  const pendingEmpRef = useRef(false);

  const [selectedStage, setSelectedStage] = useState(0);
  const [hud, setHud] = useState<HudSnapshot>(() => getHudSnapshot(simRef.current!));
  const [frozenStats, setFrozenStats] = useState<RunStats | null>(null);
  const [muted, setMuted] = useState(false);

  const clearInputs = useCallback(() => {
    keysHeldRef.current.clear();
    touchMoveRef.current = { x: 0, y: 0 };
    pendingDashRef.current = false;
    pendingEmpRef.current = false;
  }, []);

  const syncHudNow = useCallback(() => {
    const sim = simRef.current;
    if (!sim) return;
    document.body.dataset.state = toBodyDataState(sim.mode);
    setHud(getHudSnapshot(sim));
    setFrozenStats(sim.frozenRunStats);
  }, []);

  const startStage = useCallback(
    (stageIndex: number, carryScore = 0) => {
      const progress = loadSavedProgress();
      const sim = createGameSim(stageIndex, 'playing', carryScore, progress);
      simRef.current = sim;
      setSelectedStage(sim.stageIndex);
      clearInputs();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      soundFx.playKeyClick();
      syncHudNow();
    },
    [clearInputs, syncHudNow]
  );

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundFx.toggleMute();
    setMuted(nextMuted);
  }, []);

  const handlePauseToggle = useCallback(() => {
    const sim = simRef.current;
    if (!sim) return;
    if (sim.mode === 'playing') {
      sim.mode = 'paused';
      clearInputs();
      syncHudNow();
    } else if (sim.mode === 'paused') {
      sim.mode = 'playing';
      clearInputs();
      syncHudNow();
    }
  }, [clearInputs, syncHudNow]);

  const handleRestartStage = useCallback(() => {
    const sim = simRef.current;
    if (!sim) return;
    startStage(sim.stageIndex, sim.stageIndex === 0 ? 0 : Math.max(0, sim.score - 200));
  }, [startStage]);

  const handleReturnToTitle = useCallback(() => {
    const progress = loadSavedProgress();
    const sim = createGameSim(selectedStage, 'title', 0, progress);
    simRef.current = sim;
    clearInputs();
    syncHudNow();
  }, [selectedStage, clearInputs, syncHudNow]);

  const handleOutcomePrimary = useCallback(() => {
    const sim = simRef.current;
    if (!sim) return;
    if (sim.mode === 'stageclear') {
      startStage(sim.stageIndex + 1, sim.score);
    } else if (sim.mode === 'victory') {
      startStage(0, 0);
    } else {
      // Retry current stage on Game Over
      startStage(sim.stageIndex, 0);
    }
  }, [startStage]);

  // Keep refs to callbacks so the single-mount RAF & window listeners never tear down the canvas
  const callbacksRef = useRef({
    startStage,
    handleToggleMute,
    handlePauseToggle,
    handleRestartStage,
    clearInputs,
    syncHudNow,
    selectedStage,
  });
  callbacksRef.current = {
    startStage,
    handleToggleMute,
    handlePauseToggle,
    handleRestartStage,
    clearInputs,
    syncHudNow,
    selectedStage,
  };

  // Single-mount Canvas + ResizeObserver + Unified Input Hub + 60fps Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvasSizeRef.current = { width: w, height: h };
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    const observer = new ResizeObserver(resizeCanvas);
    if (canvas.parentElement) observer.observe(canvas.parentElement);

    const onKeyDown = (e: KeyboardEvent) => {
      const sim = simRef.current;
      if (!sim) return;
      const code = e.code;

      // Prevent browser scrolling on game keys
      if (
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'Space'
      ) {
        e.preventDefault();
      }

      if (sim.mode === 'title') {
        if (code === 'Enter' || code === 'Space') {
          callbacksRef.current.startStage(callbacksRef.current.selectedStage, 0);
        }
        return;
      }

      if (code === 'Escape' || code === 'KeyP') {
        if (!e.repeat && (sim.mode === 'playing' || sim.mode === 'paused')) {
          callbacksRef.current.handlePauseToggle();
        }
        return;
      }

      if (code === 'KeyM' && !e.repeat) {
        callbacksRef.current.handleToggleMute();
        return;
      }

      if (code === 'KeyR' && !e.repeat && sim.mode === 'playing') {
        callbacksRef.current.handleRestartStage();
        return;
      }

      if (sim.mode !== 'playing') return;

      if (!keysHeldRef.current.has(code)) {
        if (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') {
          pendingDashRef.current = true;
        }
        if (code === 'KeyE' || code === 'KeyF') {
          pendingEmpRef.current = true;
        }
      }
      keysHeldRef.current.add(code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysHeldRef.current.delete(e.code);
    };

    const onPointerMove = (e: PointerEvent) => {
      const sim = simRef.current;
      if (!sim || sim.mode !== 'playing') return;
      const rect = canvas.getBoundingClientRect();
      const world = screenToWorld(e.clientX, e.clientY, rect, sim);
      pointerWorldRef.current = { x: world.x, y: world.y, active: true };
    };

    const onCanvasMouseDown = (e: MouseEvent) => {
      const sim = simRef.current;
      if (!sim || sim.mode !== 'playing' || e.button !== 0) return;
      const rect = canvas.getBoundingClientRect();
      const world = screenToWorld(e.clientX, e.clientY, rect, sim);
      pointerWorldRef.current = { x: world.x, y: world.y, active: true };
      pendingEmpRef.current = true;
    };

    const onFocusLoss = () => {
      callbacksRef.current.clearInputs();
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        callbacksRef.current.clearInputs();
      }
    };

    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('mousedown', onCanvasMouseDown);
    window.addEventListener('blur', onFocusLoss);
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Sync initial body dataset
    if (simRef.current) {
      document.body.dataset.state = toBodyDataState(simRef.current.mode);
    }

    let rafId = 0;
    let lastTime = performance.now();
    let lastHudKey = '';

    const frame = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const sim = simRef.current!;
      const held = keysHeldRef.current;

      let moveX = touchMoveRef.current.x;
      let moveY = touchMoveRef.current.y;
      if (held.has('KeyA') || held.has('ArrowLeft')) moveX -= 1;
      if (held.has('KeyD') || held.has('ArrowRight')) moveX += 1;
      if (held.has('KeyW') || held.has('ArrowUp')) moveY -= 1;
      if (held.has('KeyS') || held.has('ArrowDown')) moveY += 1;

      const input: InputSnapshot = {
        moveX,
        moveY,
        aimWorldX: pointerWorldRef.current.x,
        aimWorldY: pointerWorldRef.current.y,
        hasPointerAim: pointerWorldRef.current.active,
        dashJustPressed: pendingDashRef.current,
        empJustPressed: pendingEmpRef.current,
      };
      pendingDashRef.current = false;
      pendingEmpRef.current = false;

      stepGameSim(sim, rawDt, input);

      // Drain audio event queue
      if (sim.pendingEvents.length > 0) {
        for (let i = 0; i < sim.pendingEvents.length; i++) {
          soundFx.playEvent(sim.pendingEvents[i]);
        }
        sim.pendingEvents.length = 0;
      }

      // Render 60fps canvas directly without triggering React
      const { width, height } = canvasSizeRef.current;
      renderGameCanvas(ctx, sim, width, height, now / 1000);

      // Sync React HUD ONLY when a displayed HUD value actually changes
      const snap = getHudSnapshot(sim);
      const hudKey = `${snap.mode}|${snap.stageIndex}|${snap.hp}|${snap.score}|${snap.timeRemainingSec}|${snap.objectivesDone}|${snap.extractionOpen}|${snap.canInteractNow}|${Math.round(snap.dashReadyRatio * 10)}|${Math.round(snap.empReadyRatio * 10)}|${snap.radio?.line ?? ''}`;
      if (hudKey !== lastHudKey) {
        lastHudKey = hudKey;
        document.body.dataset.state = toBodyDataState(sim.mode);
        setHud(snap);
        setFrozenStats(sim.frozenRunStats);
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('mousedown', onCanvasMouseDown);
      window.removeEventListener('blur', onFocusLoss);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#090D12] select-none">
      {/* Isolated Full-Bleed 60fps Game Canvas */}
      <canvas
        ref={canvasRef}
        data-testid="game-canvas"
        className="block h-full w-full cursor-crosshair touch-none"
      />

      {/* Title Screen Layered Over Live Animated Rainy Nava-Sima Canvas */}
      {hud.mode === 'title' && (
        <GameTitleOverlay
          bestScore={hud.bestScore}
          highestUnlockedStage={hud.highestUnlockedStage}
          selectedStage={selectedStage}
          onSelectStage={(idx) => {
            setSelectedStage(idx);
            const progress = loadSavedProgress();
            simRef.current = createGameSim(idx, 'title', 0, progress);
            syncHudNow();
          }}
          onStartGame={(idx) => startStage(idx ?? selectedStage, 0)}
        />
      )}

      {/* Perimeter Game HUD (Playing & Paused) */}
      {(hud.mode === 'playing' || hud.mode === 'paused') && (
        <GameHud
          hud={hud}
          muted={muted}
          onToggleMute={handleToggleMute}
          onPause={handlePauseToggle}
          onRestart={handleRestartStage}
          onTouchMove={(dx, dy) => {
            touchMoveRef.current = { x: dx, y: dy };
          }}
          onTouchDash={() => {
            pendingDashRef.current = true;
          }}
          onTouchEmp={() => {
            pendingEmpRef.current = true;
          }}
        />
      )}

      {/* Pause Modal */}
      {hud.mode === 'paused' && (
        <PauseModal
          stageTitle={hud.stageTitle}
          onResume={handlePauseToggle}
          onRestart={handleRestartStage}
          onTitle={handleReturnToTitle}
        />
      )}

      {/* Stage Clear / Victory / Game Over Modal */}
      {(hud.mode === 'stageclear' || hud.mode === 'victory' || hud.mode === 'gameover') &&
        frozenStats && (
          <OutcomeModal
            variant={hud.mode}
            stats={frozenStats}
            onPrimaryAction={handleOutcomePrimary}
            onSecondaryAction={handleReturnToTitle}
          />
        )}
    </main>
  );
}
