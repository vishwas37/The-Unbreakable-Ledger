import React, { useState } from 'react';
import {
  countHonestNodes,
  countProxyNodes,
  HARD_FORK_THRESHOLD,
  QUORUM_TARGET,
} from '../game/engine';
import type { ValidatorNode } from '../game/types';

interface QuorumPanelProps {
  nodes: ValidatorNode[];
  onDraftAction: (text: string) => void;
}

type NodeFilter = 'all' | 'cloud_proxy' | 'honest';

export const QuorumPanel: React.FC<QuorumPanelProps> = ({ nodes, onDraftAction }) => {
  const [filter, setFilter] = useState<NodeFilter>('all');
  const [selectedId, setSelectedId] = useState<number>(19);

  const honestCount = countHonestNodes(nodes);
  const proxyCount = countProxyNodes(nodes);
  const needed = Math.max(0, QUORUM_TARGET - honestCount);

  const visibleNodes = nodes.filter((n) => {
    if (filter === 'honest') return n.status === 'honest';
    if (filter === 'cloud_proxy') return n.status !== 'honest';
    return true;
  });

  const selectedNode = nodes.find((n) => n.id === selectedId) ?? nodes[18];

  const statusLabel = (status: ValidatorNode['status']) => {
    if (status === 'honest') return 'Honest · Local Key';
    if (status === 'directorate') return 'Safety Directorate';
    return 'Kaveri Cloud Proxy · Clause 11(c)';
  };

  return (
    <div className="space-y-5">
      {/* Quorum Tally Summary */}
      <div className="space-y-2.5 border-b border-slate-800 pb-4">
        <div className="flex items-baseline justify-between font-telemetry text-xs">
          <span className="text-slate-400">Sakshi 42-Node Quorum</span>
          <span
            className={
              needed === 0 ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'
            }
          >
            {needed === 0
              ? 'Permanent Lock Ready (22+)'
              : honestCount === HARD_FORK_THRESHOLD
              ? 'Hard-Fork (21) · Need +1'
              : `Need +${needed} Honest`}
          </span>
        </div>

        <div className="flex items-baseline gap-4 font-telemetry">
          <div>
            <span className="text-xl font-semibold text-emerald-400">{honestCount}</span>
            <span className="ml-1.5 text-xs text-slate-400">Honest</span>
          </div>
          <span aria-hidden="true" className="text-slate-600">/</span>
          <div>
            <span className="text-xl font-semibold text-slate-200">{proxyCount}</span>
            <span className="ml-1.5 text-xs text-slate-400">Proxy &amp; Directorate</span>
          </div>
        </div>

        <div className="relative h-2 w-full bg-slate-800 overflow-hidden">
          <div
            className={`h-full transition-transform duration-300 origin-left ${
              honestCount >= QUORUM_TARGET ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
            style={{ transform: `scaleX(${honestCount / 42})` }}
          />
          {/* 22/42 threshold marker */}
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 w-0.5 bg-slate-100"
            style={{ left: `${(QUORUM_TARGET / 42) * 100}%` }}
          />
        </div>
        <p className="font-telemetry text-[10.5px] text-slate-500">
          21/42 = Hard-Fork Freeze · 22+/42 = Immutable Lock · Priority YubiKeys: Nodes 19, 24, 31, 37
        </p>
      </div>

      {/* Filter Controls */}
      <div className="flex items-center gap-1 rounded bg-[#0B0E11] p-1 border border-slate-800/80">
        {(
          [
            { id: 'all', label: 'All 42' },
            { id: 'cloud_proxy', label: 'Proxy / Dir' },
            { id: 'honest', label: 'Honest' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`flex-1 rounded px-2.5 py-1.5 font-telemetry text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
              filter === tab.id
                ? 'bg-[#1A232E] text-slate-100 font-medium'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 42-Node Matrix Grid */}
      <div
        role="group"
        aria-label="Sakshi validator nodes"
        className="grid grid-cols-7 gap-1.5 font-telemetry"
      >
        {visibleNodes.map((node) => {
          const isSelected = node.id === selectedNode.id;
          const tileColors =
            node.status === 'honest'
              ? 'border-emerald-800/80 bg-emerald-950/35 text-emerald-300 hover:border-emerald-500'
              : node.status === 'directorate'
              ? 'border-red-800/80 bg-red-950/40 text-red-300 hover:border-red-500'
              : node.trustee
              ? 'border-amber-800/80 bg-amber-950/30 text-amber-300 hover:border-amber-500'
              : 'border-slate-800 bg-[#12171D] text-slate-400 hover:border-slate-600';

          return (
            <button
              key={node.id}
              type="button"
              aria-label={`Node ${node.id} ${node.name} (${statusLabel(node.status)})`}
              aria-pressed={isSelected}
              onClick={() => setSelectedId(node.id)}
              className={`h-9 rounded border text-xs font-medium transition-colors cursor-pointer ${tileColors} ${
                isSelected ? 'ring-2 ring-slate-200 ring-offset-1 ring-offset-[#12171D]' : ''
              }`}
            >
              {String(node.id).padStart(2, '0')}
            </button>
          );
        })}
      </div>

      {/* Selected Node Inspector */}
      {selectedNode && (
        <div className="space-y-3 border-t border-slate-800 pt-4">
          <div className="space-y-1">
            <div className="font-telemetry text-[11px] text-slate-400">
              Node {String(selectedNode.id).padStart(2, '0')} <span aria-hidden="true">·</span>{' '}
              {selectedNode.district}
            </div>
            <h3 className="font-ui text-sm font-semibold text-slate-100">{selectedNode.name}</h3>
            <div
              className={`font-telemetry text-xs ${
                selectedNode.status === 'honest'
                  ? 'text-emerald-400'
                  : selectedNode.status === 'directorate'
                  ? 'text-red-400'
                  : 'text-amber-400'
              }`}
            >
              {statusLabel(selectedNode.status)}
            </div>
          </div>

          <p className="text-xs leading-relaxed text-slate-300">{selectedNode.note}</p>

          {selectedNode.trustee && (
            <div className="font-telemetry text-xs text-slate-400 space-y-0.5">
              <div>
                Trustee: <span className="text-slate-200">{selectedNode.trustee}</span>
              </div>
              {selectedNode.landline && (
                <div>
                  Line: <span className="text-slate-200">{selectedNode.landline}</span>
                </div>
              )}
            </div>
          )}

          {selectedNode.status === 'cloud_proxy' && (
            <button
              type="button"
              onClick={() =>
                onDraftAction(
                  selectedNode.trustee
                    ? `Contact ${selectedNode.trustee} at ${selectedNode.name} (${selectedNode.district}) to plug in their physical hardware key for Node ${selectedNode.id}.`
                    : `Investigate the Clause 11(c) cloud proxy delegation for Node ${selectedNode.id} (${selectedNode.name}).`
                )
              }
              className="w-full rounded border border-slate-700 bg-[#171F28] px-3 py-2 text-xs font-medium text-slate-200 hover:border-emerald-600/70 hover:text-white transition-colors cursor-pointer"
            >
              Draft Action for Node {selectedNode.id}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
