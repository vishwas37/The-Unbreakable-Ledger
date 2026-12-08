import React, { useState } from 'react';
import { CORRIDOR_LOCATIONS } from '../game/lore';

interface CorridorMapPanelProps {
  currentLocationId: string;
  onDraftAction: (text: string) => void;
}

export const CorridorMapPanel: React.FC<CorridorMapPanelProps> = ({
  currentLocationId,
  onDraftAction,
}) => {
  const [selectedId, setSelectedId] = useState<string>(currentLocationId || 'sector-4');
  const [showHistoricalOverlay, setShowHistoricalOverlay] = useState(false);

  const selected =
    CORRIDOR_LOCATIONS.find((l) => l.id === selectedId) ?? CORRIDOR_LOCATIONS[0];

  const cameraLabel = (c: typeof selected.cameraState) => {
    switch (c) {
      case 'occluded':
        return 'Camera Occluded (Phase III Permit)';
      case 'offline':
        return 'Camera Offline';
      case 'unmonitored':
        return 'Outside Smart-Grid Cone';
      default:
        return 'Smart Camera Active';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <h3 className="font-ui text-sm font-semibold text-slate-100">
            Harohalli–Bidadi &amp; BESCOM Grid
          </h3>
          <p className="font-telemetry text-[11px] text-slate-400">
            40W idle <span aria-hidden="true">·</span> 110W motion trail{' '}
            <span aria-hidden="true">·</span> Plot 9-E 18.4 kW
          </p>
        </div>
      </div>

      {/* Interactive BESCOM Multi-Date Trail Overlay Switch */}
      <div className="flex items-center gap-1 rounded bg-[#0B0E11] p-1 border border-slate-800/80">
        <button
          type="button"
          onClick={() => setShowHistoricalOverlay(false)}
          className={`flex-1 rounded px-2 py-1.5 font-telemetry text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
            !showHistoricalOverlay
              ? 'bg-[#1A232E] text-slate-100 font-medium'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Tonight (22:20)
        </button>
        <button
          type="button"
          onClick={() => setShowHistoricalOverlay(true)}
          className={`flex-1 rounded px-2 py-1.5 font-telemetry text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
            showHistoricalOverlay
              ? 'bg-[#1A232E] text-amber-300 font-medium'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Stack Jul 14 / Aug 29 / Oct 11
        </button>
      </div>

      {/* Tactical SVG Schematic */}
      <div className="rounded border border-slate-800 bg-[#0A0E12] p-2">
        <svg
          viewBox="0 0 100 100"
          className="w-full h-56 select-none"
          role="img"
          aria-label="Nava-Sima corridor tactical map showing BESCOM wattage trail converging on Plot 9-E and all 10 locations"
        >
          {[20, 40, 60, 80].map((v) => (
            <g key={v}>
              <line x1={v} y1="0" x2={v} y2="100" stroke="#1E293B" strokeWidth="0.35" />
              <line x1="0" y1={v} x2="100" y2={v} stroke="#1E293B" strokeWidth="0.35" />
            </g>
          ))}

          {/* Multi-date BESCOM historical convergence trails (Chapter 2) */}
          {showHistoricalOverlay && (
            <g fill="none" strokeWidth="0.75" strokeOpacity="0.85">
              {/* Jul 14 (pale blue) */}
              <polyline points="12,24 34,18 54,21 74,16" stroke="#60A5FA" strokeDasharray="1.8 1.2" />
              {/* Aug 29 (emerald) */}
              <polyline points="26,38 44,29 54,21 74,16" stroke="#34D399" strokeDasharray="1.8 1.2" />
              {/* Oct 11 (gold) */}
              <polyline points="42,40 58,30 74,16" stroke="#FBBF24" strokeDasharray="1.8 1.2" />
            </g>
          )}

          {/* Tonight's 110W BESCOM trail: Sector 4 -> Node 412 -> Service Spine 7 -> Plot 9-E */}
          <polyline
            points="16,42 36,28 54,21 74,16"
            fill="none"
            stroke="#D97706"
            strokeWidth="0.95"
            strokeDasharray="2 1.4"
          />

          {/* Off-grid & Dual Race links */}
          <polyline points="74,16 47,58 24,66" fill="none" stroke="#334155" strokeWidth="0.6" />
          <polyline points="47,58 78,48" fill="none" stroke="#334155" strokeWidth="0.6" />
          <polyline points="47,58 34,84 14,84" fill="none" stroke="#334155" strokeWidth="0.6" />
          <polyline points="47,58 84,82" fill="none" stroke="#475569" strokeWidth="0.6" />

          {/* Corridor Location Markers */}
          {CORRIDOR_LOCATIONS.map((loc) => {
            const isCurrent = loc.id === currentLocationId;
            const isSelected = loc.id === selected.id;
            const isAnomaly =
              loc.id === 'plot-9e' || loc.id === 'node-412' || loc.id === 'service-spine-7';
            const fill = isCurrent
              ? '#10B981'
              : isAnomaly
              ? '#D97706'
              : loc.id === 'vidhana-soudha'
              ? '#EF4444'
              : '#64748B';

            return (
              <g
                key={loc.id}
                onClick={() => setSelectedId(loc.id)}
                className="cursor-pointer"
              >
                {isSelected && (
                  <circle
                    cx={loc.x}
                    cy={loc.y}
                    r="4"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="0.65"
                  />
                )}
                <circle cx={loc.x} cy={loc.y} r="2.1" fill={fill} />
                <text
                  x={loc.x}
                  y={loc.y > 76 ? loc.y + 6.2 : loc.y - 3.6}
                  textAnchor="middle"
                  fill={isSelected ? '#F8FAFC' : '#94A3B8'}
                  fontFamily="IBM Plex Mono, monospace"
                  fontSize="3.2"
                >
                  {loc.shortName}
                </text>
              </g>
            );
          })}
        </svg>

        {showHistoricalOverlay && (
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-1.5 px-1 font-telemetry text-[10px] text-slate-400">
            <span className="text-blue-400">Jul 14</span>
            <span className="text-emerald-400">Aug 29</span>
            <span className="text-amber-300">Oct 11</span>
            <span className="text-amber-500">Tonight → Plot 9-E (18.4 kW)</span>
          </div>
        )}
      </div>

      {/* Accessible Location Selector List */}
      <div className="grid grid-cols-2 gap-1.5">
        {CORRIDOR_LOCATIONS.map((loc) => {
          const isCurrent = loc.id === currentLocationId;
          const isSelected = loc.id === selected.id;
          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => setSelectedId(loc.id)}
              className={`rounded border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                isSelected
                  ? 'border-slate-500 bg-[#18212B] text-slate-100'
                  : 'border-slate-800 bg-[#11161C] text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-1 font-telemetry text-[10.5px]">
                <span className={isCurrent ? 'text-emerald-400 font-semibold' : 'text-slate-500'}>
                  {isCurrent ? 'YOU ARE HERE' : `Ch. ${loc.chapterHint}`}
                </span>
              </div>
              <div className="text-xs font-medium truncate mt-0.5">{loc.shortName}</div>
            </button>
          );
        })}
      </div>

      {/* Selected Location Telemetry Detail */}
      <div className="space-y-3 border-t border-slate-800 pt-4">
        <div className="space-y-1">
          <div className="font-telemetry text-[11px] text-slate-400">
            {selected.corridorZone} <span aria-hidden="true">·</span> {selected.wattage}
          </div>
          <h4 className="font-ui text-sm font-semibold text-slate-100">{selected.name}</h4>
          <div
            className={`font-telemetry text-xs ${
              selected.cameraState === 'occluded'
                ? 'text-amber-400'
                : selected.cameraState === 'nominal'
                ? 'text-emerald-400'
                : 'text-slate-400'
            }`}
          >
            {cameraLabel(selected.cameraState)}
          </div>
        </div>

        <p className="text-xs leading-relaxed text-slate-300">{selected.summary}</p>

        <button
          type="button"
          onClick={() => onDraftAction(selected.draftAction)}
          className="w-full rounded border border-slate-700 bg-[#171F28] px-3 py-2 text-xs font-medium text-slate-200 hover:border-emerald-600/70 hover:text-white transition-colors cursor-pointer"
        >
          Draft Action at {selected.shortName}
        </button>
      </div>
    </div>
  );
};
