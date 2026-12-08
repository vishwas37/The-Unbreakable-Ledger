import React from 'react';
import { DossierPanel } from './DossierPanel';
import { QuorumPanel } from './QuorumPanel';
import { CorridorMapPanel } from './CorridorMapPanel';
import { TerminalPanel } from './TerminalPanel';
import type { GameState } from '../game/types';

export type InspectorTab = 'dossier' | 'quorum' | 'map' | 'terminal';

interface SystemsSidebarProps {
  state: GameState;
  activeTab: InspectorTab;
  onSelectTab: (tab: InspectorTab) => void;
  onDraftAction: (text: string) => void;
  onRunTerminalCommand: (cmd: string) => void;
  onClearTerminal: () => void;
}

const TABS: Array<{ id: InspectorTab; label: string }> = [
  { id: 'dossier', label: 'Dossier' },
  { id: 'quorum', label: 'Quorum' },
  { id: 'map', label: 'Grid Map' },
  { id: 'terminal', label: 'Terminal' },
];

export const SystemsSidebar: React.FC<SystemsSidebarProps> = ({
  state,
  activeTab,
  onSelectTab,
  onDraftAction,
  onRunTerminalCommand,
  onClearTerminal,
}) => {
  return (
    <aside
      aria-label="Forensic intelligence inspector"
      className="flex min-h-0 w-full flex-col border-l border-slate-800/90 bg-[#0E1318] lg:w-[420px] xl:w-[460px] shrink-0"
    >
      {/* Segmented Inspector Tabs */}
      <div
        role="tablist"
        aria-label="Forensic panels"
        className="grid shrink-0 grid-cols-4 border-b border-slate-800/90 bg-[#0B0E11] px-2 pt-2 gap-1"
      >
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectTab(tab.id)}
              className={`rounded-t border-b-2 px-2 py-2.5 font-telemetry text-xs transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'border-emerald-500 bg-[#0E1318] font-semibold text-slate-100'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Active Panel Content */}
      <div className="min-h-0 flex-1 overflow-y-auto p-5">
        {activeTab === 'dossier' && (
          <DossierPanel
            coreClues={state.coreClues}
            evidence={state.evidence}
            characters={state.characters}
            ananyaStatus={state.ananyaStatus}
            captivesStatus={state.captivesStatus}
            hash9F4AStatus={state.hash9F4AStatus}
            patternUnlocked={state.patternUnlocked}
            manifestUnlocked={state.manifestUnlocked}
            hosurLedgerFound={state.hosurLedgerFound}
            blockLocked={state.blockLocked}
            onDraftAction={onDraftAction}
            onRunTerminalCommand={onRunTerminalCommand}
          />
        )}
        {activeTab === 'quorum' && (
          <QuorumPanel nodes={state.nodes} onDraftAction={onDraftAction} />
        )}
        {activeTab === 'map' && (
          <CorridorMapPanel
            currentLocationId={state.locationId}
            onDraftAction={onDraftAction}
          />
        )}
        {activeTab === 'terminal' && (
          <TerminalPanel
            history={state.terminalHistory}
            onRunCommand={onRunTerminalCommand}
            onClear={onClearTerminal}
          />
        )}
      </div>
    </aside>
  );
};
