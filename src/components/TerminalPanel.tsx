import React, { useState } from 'react';
import type { TerminalRecord } from '../game/types';

interface TerminalPanelProps {
  history: TerminalRecord[];
  onRunCommand: (cmd: string) => void;
  onClear: () => void;
}

const QUICK_COMMANDS = [
  { label: 'Node 412 Logs', cmd: 'sakshi --logs 412' },
  { label: '14-Case Pattern', cmd: 'sakshi --pattern 6m' },
  { label: 'BESCOM Overlay', cmd: 'bescom --overlay' },
  { label: 'Plot 9-E Draw', cmd: 'bescom --plot 9e' },
  { label: 'Clause 11(c)', cmd: 'sakshi --clause 11c' },
  { label: 'NVMe Carve', cmd: 'nvme --carve' },
  { label: 'Quorum Audit', cmd: 'quorum' },
];

export const TerminalPanel: React.FC<TerminalPanelProps> = ({
  history,
  onRunCommand,
  onClear,
}) => {
  const [cmdInput, setCmdInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = cmdInput.trim();
    if (!trimmed) return;
    if (trimmed.toLowerCase() === 'clear') {
      onClear();
      setCmdInput('');
      return;
    }
    onRunCommand(trimmed);
    setCmdInput('');
  };

  return (
    <div className="flex h-full flex-col space-y-4">
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <h3 className="font-ui text-sm font-semibold text-slate-100">
            Sakshi &amp; BESCOM Field Terminal
          </h3>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="font-telemetry text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
        <p className="text-xs text-slate-400">
          Zero-latency read-only audit queries from Kavya’s ThinkPad. Does not advance the clock.
        </p>
      </div>

      {/* Quick Forensic Query Buttons */}
      <div className="flex flex-wrap gap-1.5">
        {QUICK_COMMANDS.map((q) => (
          <button
            key={q.cmd}
            type="button"
            onClick={() => onRunCommand(q.cmd)}
            className="rounded border border-slate-800 bg-[#12171D] px-2.5 py-1.5 font-telemetry text-[11px] text-slate-300 hover:border-emerald-600/70 hover:text-emerald-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            {q.label}
          </button>
        ))}
      </div>

      {/* Terminal Scrollback */}
      <div
        aria-label="Forensic terminal output"
        className="min-h-[240px] flex-1 overflow-y-auto rounded border border-slate-800 bg-[#070A0D] p-3.5 font-telemetry text-[11.5px] leading-relaxed space-y-4"
      >
        {history.length === 0 ? (
          <div className="text-slate-500 space-y-2">
            <div>SAKSHI COMPLIANCE AUDIT SHELL READY.</div>
            <div>Select a forensic query above or type "help" below to inspect live telemetry.</div>
          </div>
        ) : (
          history.map((rec) => (
            <div key={rec.id} className="space-y-1.5">
              <div className="text-slate-400">
                <span className="text-emerald-500">audit@nava-sima</span> $ {rec.command}
              </div>
              <pre
                className={`whitespace-pre-wrap break-words ${
                  rec.isError ? 'text-amber-400' : 'text-emerald-300/95'
                }`}
              >
                {rec.output}
              </pre>
            </div>
          ))
        )}
      </div>

      {/* Direct CLI Input */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <label htmlFor="audit-terminal-input" className="sr-only">
          Forensic terminal command
        </label>
        <input
          id="audit-terminal-input"
          type="text"
          value={cmdInput}
          onChange={(e) => setCmdInput(e.target.value)}
          placeholder="sakshi --logs 412"
          className="min-w-0 flex-1 rounded border border-slate-800 bg-[#0A0D10] px-3 py-2 font-telemetry text-xs text-slate-100 placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded border border-slate-700 bg-[#171F28] px-3.5 py-2 font-telemetry text-xs font-medium text-slate-200 hover:border-emerald-600/70 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          Run
        </button>
      </form>
    </div>
  );
};
