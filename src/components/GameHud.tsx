import React from 'react';
import type { HudSnapshot } from '../game/gameTypes';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onRestart: () => void;
  onTouchMove: (dx: number, dy: number) => void;
  onTouchDash: () => void;
  onTouchEmp: () => void;
}

function formatTimer(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  muted,
  onToggleMute,
  onPause,
  onRestart,
  onTouchMove,
  onTouchDash,
  onTouchEmp,
}) => {
  const lowTime = hud.timeRemainingSec <= 30;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none select-none">
      {/* TOP PERIMETER BAR (2 Compact Corner Clusters, >=85% Viewport Unobstructed) */}
      <div className="flex items-start justify-between gap-4 p-3 sm:p-4">
        {/* TOP-LEFT: Integrity SVG Sockets + Stage & Live Objective */}
        <div
          className="rounded-md border border-slate-700/70 px-3.5 py-2.5 space-y-1.5"
          style={{
            backgroundColor: 'rgba(8, 12, 18, 0.86)',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.45)',
          }}
        >
          <div className="flex items-center gap-3">
            {/* 3 Custom Code-Authored SVG Shield Integrity Pips */}
            <div className="flex items-center gap-1" aria-label={`Integrity ${hud.hp} of ${hud.maxHp}`}>
              {Array.from({ length: hud.maxHp }).map((_, idx) => {
                const full = idx < hud.hp;
                const critical = full && hud.hp === 1;
                return (
                  <svg
                    key={idx}
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 2L4 5.5V11.5C4 16.7 7.4 21.1 12 22.5C16.6 21.1 20 16.7 20 11.5V5.5L12 2Z"
                      fill={
                        full
                          ? critical
                            ? '#EF4444'
                            : '#10B981'
                          : 'rgba(15, 23, 42, 0.85)'
                      }
                      stroke={full ? (critical ? '#FCA5A5' : '#6EE7B7') : '#475569'}
                      strokeWidth="1.8"
                    />
                    {full ? (
                      <path
                        d="M12 5.2L7 7.4V11.2"
                        fill="none"
                        stroke="rgba(255,255,255,0.45)"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />
                    ) : (
                      <path
                        d="M9 9L15 15M15 9L9 15"
                        stroke="#475569"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    )}
                  </svg>
                );
              })}
            </div>

            <span className="font-telemetry text-[11px] font-semibold text-slate-300 tabular-nums">
              HP {hud.hp}/{hud.maxHp}
            </span>

            <span className="text-slate-600" aria-hidden="true">·</span>

            <span className="font-telemetry text-[11px] font-semibold text-emerald-400 whitespace-nowrap">
              {hud.actLabel}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={`font-ui text-xs sm:text-sm font-bold ${
                hud.extractionOpen
                  ? 'text-emerald-400'
                  : hud.crimsonActive
                  ? 'text-red-400'
                  : 'text-slate-100'
              }`}
            >
              {hud.nearestObjectiveLabel}
            </span>
            <span className="font-telemetry text-[11px] text-amber-300 tabular-nums whitespace-nowrap">
              {hud.stageIndex === 3
                ? `${hud.honestNodes}/42 QUORUM`
                : `${hud.objectivesDone}/${hud.objectivesTotal}`}
            </span>
          </div>
        </div>

        {/* TOP-RIGHT: Tabular Score + Timer + Square Icon Controls */}
        <div className="flex items-start gap-2.5">
          <div
            className="flex items-center gap-4 rounded-md border border-slate-700/70 px-3.5 py-2"
            style={{
              backgroundColor: 'rgba(8, 12, 18, 0.86)',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.45)',
            }}
          >
            <div>
              <div className="font-telemetry text-[9.5px] text-slate-400 leading-none">SCORE</div>
              <div className="font-telemetry text-lg font-bold text-slate-100 tabular-nums leading-tight">
                {hud.score}
              </div>
            </div>
            <div className="h-7 w-px bg-slate-800" aria-hidden="true" />
            <div>
              <div className="font-telemetry text-[9.5px] text-slate-400 leading-none">
                {hud.clockLabel}
              </div>
              <div
                className={`font-telemetry text-lg font-bold tabular-nums leading-tight ${
                  lowTime ? 'text-red-400' : 'text-emerald-400'
                }`}
              >
                {formatTimer(hud.timeRemainingSec)}
              </div>
            </div>
          </div>

          {/* Utility Icon Buttons (Mute [M], Restart [R], Pause [P]) */}
          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              tabIndex={-1}
              aria-label={muted ? 'Unmute audio (M)' : 'Mute audio (M)'}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              className="flex h-10 w-10 items-center justify-center rounded-md border border-slate-700/80 text-slate-200 hover:border-slate-500 hover:text-white transition-colors cursor-pointer"
              style={{ backgroundColor: 'rgba(8, 12, 18, 0.88)' }}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                {muted ? (
                  <>
                    <line x1="22" y1="9" x2="16" y2="15" />
                    <line x1="16" y1="9" x2="22" y2="15" />
                  </>
                ) : (
                  <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                )}
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              aria-label="Restart stage (R)"
              onClick={(e) => {
                e.currentTarget.blur();
                onRestart();
              }}
              className="flex h-10 w-10 items-center justify-center rounded-md border border-slate-700/80 text-slate-200 hover:border-slate-500 hover:text-white transition-colors cursor-pointer"
              style={{ backgroundColor: 'rgba(8, 12, 18, 0.88)' }}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <polyline points="3 3 3 8 8 8" />
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              aria-label="Pause game (Esc)"
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              className="flex h-10 w-10 items-center justify-center rounded-md border border-slate-700/80 text-slate-200 hover:border-slate-500 hover:text-white transition-colors cursor-pointer"
              style={{ backgroundColor: 'rgba(8, 12, 18, 0.88)' }}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* AUTO-FADING 1-LINE KANNADA RADIO CALLOUT (Top-Center, Unobtrusive) */}
      {hud.radio && (
        <div className="pointer-events-none flex justify-center px-4">
          <div
            className="max-w-xl rounded-md border border-emerald-700/50 px-4 py-2 text-center"
            style={{
              backgroundColor: 'rgba(7, 13, 18, 0.88)',
              boxShadow: '0 4px 18px rgba(0, 0, 0, 0.45)',
            }}
          >
            <span className="font-telemetry text-xs font-semibold text-amber-400 mr-2">
              {hud.radio.speaker}:
            </span>
            <span className="font-ui text-xs sm:text-sm text-slate-100">
              “{hud.radio.line}”
            </span>
          </div>
        </div>
      )}

      {/* DESKTOP BOTTOM-LEFT COMPACT ABILITY CHARGE BARS */}
      <div className="hidden md:flex fixed bottom-4 left-4 items-center gap-2.5">
        <div
          className="rounded-md border border-slate-700/70 px-3 py-2 w-36"
          style={{ backgroundColor: 'rgba(8, 12, 18, 0.86)' }}
        >
          <div className="flex items-center justify-between font-telemetry text-[10px]">
            <span className="text-slate-300 font-semibold">[SPACE] DASH</span>
            <span className={hud.dashReadyRatio >= 1 ? 'text-emerald-400' : 'text-slate-500'}>
              {hud.dashReadyRatio >= 1 ? 'READY' : '...'}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full bg-slate-800 overflow-hidden rounded-sm">
            <div
              className="h-full bg-emerald-400 origin-left"
              style={{ transform: `scaleX(${hud.dashReadyRatio})` }}
            />
          </div>
        </div>

        <div
          className={`rounded-md border px-3 py-2 w-44 ${
            hud.canInteractNow ? 'border-amber-400' : 'border-slate-700/70'
          }`}
          style={{ backgroundColor: 'rgba(8, 12, 18, 0.86)' }}
        >
          <div className="flex items-center justify-between font-telemetry text-[10px]">
            <span className="text-slate-300 font-semibold">[E / CLICK] EMP</span>
            <span
              className={
                hud.canInteractNow
                  ? 'text-amber-300 font-bold'
                  : hud.empReadyRatio >= 1
                  ? 'text-sky-400'
                  : 'text-slate-500'
              }
            >
              {hud.canInteractNow ? 'HACK NOW!' : hud.empReadyRatio >= 1 ? 'READY' : '...'}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full bg-slate-800 overflow-hidden rounded-sm">
            <div
              className={`h-full origin-left ${
                hud.canInteractNow ? 'bg-amber-400' : 'bg-sky-400'
              }`}
              style={{ transform: `scaleX(${hud.empReadyRatio})` }}
            />
          </div>
        </div>
      </div>

      {/* MOBILE / TOUCH CONTROLS (< md) */}
      <div className="md:hidden fixed bottom-4 inset-x-4 flex items-end justify-between pointer-events-none">
        {/* Virtual D-Pad */}
        <div className="pointer-events-auto grid grid-cols-3 gap-1.5 touch-none">
          <div />
          <button
            type="button"
            aria-label="Move Up"
            onPointerDown={() => onTouchMove(0, -1)}
            onPointerUp={() => onTouchMove(0, 0)}
            onPointerLeave={() => onTouchMove(0, 0)}
            className="h-12 w-12 rounded-md border border-slate-600 bg-[#0B1118]/90 font-telemetry text-sm font-bold text-slate-100 active:bg-emerald-700"
          >
            ▲
          </button>
          <div />
          <button
            type="button"
            aria-label="Move Left"
            onPointerDown={() => onTouchMove(-1, 0)}
            onPointerUp={() => onTouchMove(0, 0)}
            onPointerLeave={() => onTouchMove(0, 0)}
            className="h-12 w-12 rounded-md border border-slate-600 bg-[#0B1118]/90 font-telemetry text-sm font-bold text-slate-100 active:bg-emerald-700"
          >
            ◀
          </button>
          <button
            type="button"
            aria-label="Move Down"
            onPointerDown={() => onTouchMove(0, 1)}
            onPointerUp={() => onTouchMove(0, 0)}
            onPointerLeave={() => onTouchMove(0, 0)}
            className="h-12 w-12 rounded-md border border-slate-600 bg-[#0B1118]/90 font-telemetry text-sm font-bold text-slate-100 active:bg-emerald-700"
          >
            ▼
          </button>
          <button
            type="button"
            aria-label="Move Right"
            onPointerDown={() => onTouchMove(1, 0)}
            onPointerUp={() => onTouchMove(0, 0)}
            onPointerLeave={() => onTouchMove(0, 0)}
            className="h-12 w-12 rounded-md border border-slate-600 bg-[#0B1118]/90 font-telemetry text-sm font-bold text-slate-100 active:bg-emerald-700"
          >
            ▶
          </button>
        </div>

        {/* Dash + EMP Action Buttons */}
        <div className="pointer-events-auto flex items-center gap-2.5 touch-none">
          <button
            type="button"
            aria-label="Dash"
            onPointerDown={onTouchDash}
            className="h-14 w-16 rounded-md border border-emerald-500 bg-emerald-950/90 font-telemetry text-xs font-bold text-emerald-300 active:bg-emerald-500 active:text-slate-950"
          >
            DASH
          </button>
          <button
            type="button"
            aria-label="EMP and Hack"
            onPointerDown={onTouchEmp}
            className="h-16 w-20 rounded-md border border-sky-400 bg-sky-950/90 font-telemetry text-xs font-bold text-sky-200 active:bg-sky-400 active:text-slate-950"
          >
            {hud.canInteractNow ? 'HACK' : 'EMP'}
          </button>
        </div>
      </div>
    </div>
  );
};
