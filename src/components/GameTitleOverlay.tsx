import React from 'react';
import { Lock, Play } from 'lucide-react';
import { LEVELS } from '../game/levels';

interface GameTitleOverlayProps {
  bestScore: number;
  highestUnlockedStage: number;
  selectedStage: number;
  onSelectStage: (stageIndex: number) => void;
  onStartGame: (stageIndex?: number) => void;
}

export const GameTitleOverlay: React.FC<GameTitleOverlayProps> = ({
  bestScore,
  highestUnlockedStage,
  selectedStage,
  onSelectStage,
  onStartGame,
}) => {
  return (
    <div
      className="fixed inset-0 z-20 flex flex-col justify-between pointer-events-none select-none"
      style={{
        background:
          'linear-gradient(90deg, rgba(7,11,16,0.95) 0%, rgba(7,11,16,0.82) 38%, rgba(7,11,16,0.22) 70%, rgba(7,11,16,0.08) 100%)',
      }}
    >
      {/* Main Asymmetric Left-Third Composition */}
      <div className="flex flex-1 items-center px-6 sm:px-12 lg:px-16">
        <div className="pointer-events-auto w-full max-w-[460px] space-y-6">
          {/* Bespoke Inline SVG Title Emblem Lockup */}
          <div className="space-y-3">
            <svg
              viewBox="0 0 320 42"
              className="h-9 w-auto"
              role="img"
              aria-label="Sakshi Nava-Sima Emblem"
            >
              <rect
                x="1"
                y="5"
                width="30"
                height="30"
                rx="4"
                fill="#071C15"
                stroke="#10B981"
                strokeWidth="2"
              />
              <polygon points="16,11 23,20 16,29 9,20" fill="#10B981" />
              <circle cx="16" cy="20" r="3" fill="#071C15" />
              <text
                x="44"
                y="24"
                fill="#34D399"
                fontFamily="IBM Plex Mono, Noto Sans Kannada, monospace"
                fontSize="13"
                fontWeight="600"
                letterSpacing="1.6"
              >
                ಸಾಕ್ಷಿ · NAVA-SIMA HEIST
              </text>
            </svg>

            <h1 className="font-ui text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-50 leading-[1.05] text-balance">
              The Unbreakable Ledger
            </h1>

            <p className="font-ui text-sm sm:text-base text-slate-300 leading-relaxed max-w-[42ch]">
              Sneak past Nava-Sima’s surveillance cones, stun drones with EMP, rescue Ananya, and turn Vidhana Soudha crimson.
            </p>
          </div>

          {/* Primary Play Action + Best Score */}
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              data-start="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onStartGame(selectedStage);
              }}
              className="inline-flex items-center justify-center gap-2.5 rounded-md bg-emerald-500 px-7 py-3.5 font-ui text-base font-bold text-[#05120D] hover:bg-emerald-400 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap shadow-[0_6px_24px_rgba(16,185,129,0.28)]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Play Stage {selectedStage + 1}</span>
            </button>

            {bestScore > 0 && (
              <div className="font-telemetry text-xs text-slate-400 tabular-nums">
                BEST SCORE <span className="text-slate-100 font-semibold ml-1">{bestScore}</span>
              </div>
            )}
          </div>

          {/* Compact 4-Stage Selector (Unreached Stages Locked) */}
          <div className="space-y-2 pt-1">
            <div className="font-telemetry text-[11px] text-slate-400">
              SELECT MISSION STAGE
            </div>
            <div className="grid grid-cols-2 gap-2">
              {LEVELS.map((lvl) => {
                const locked = lvl.stageIndex > highestUnlockedStage;
                const active = selectedStage === lvl.stageIndex;
                return (
                  <button
                    key={lvl.stageIndex}
                    type="button"
                    disabled={locked}
                    onClick={() => onSelectStage(lvl.stageIndex)}
                    className={`flex items-center justify-between gap-2 rounded border px-3 py-2 text-left transition-colors ${
                      locked
                        ? 'border-slate-800 bg-[#0A0F15]/85 text-slate-400/80 cursor-not-allowed'
                        : active
                        ? 'border-emerald-500 bg-emerald-950/60 text-slate-50 cursor-pointer'
                        : 'border-slate-700/80 bg-[#0C1219]/85 text-slate-200 hover:border-slate-500 cursor-pointer'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className={`font-telemetry text-[10px] ${locked ? 'text-slate-500' : 'text-emerald-400'}`}>
                        Stage {lvl.stageIndex + 1} · {lvl.clockLabel}
                      </div>
                      <div className="font-ui text-xs font-semibold truncate">
                        {lvl.title.split('·')[0].trim()}
                      </div>
                    </div>
                    {locked && <Lock className="h-3.5 w-3.5 shrink-0 text-slate-500" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Single Flat Borderless Control Hint Line */}
      <div className="px-6 sm:px-12 lg:px-16 pb-5">
        <p className="font-telemetry text-xs text-slate-400">
          WASD / Arrows Move · Space / Shift Dash · E / Click EMP &amp; Hack · Esc / P Pause · M Mute
        </p>
      </div>
    </div>
  );
};
