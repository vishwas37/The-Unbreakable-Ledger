import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

interface ScriptReaderModalProps {
  onClose: () => void;
}

interface ParsedChapter {
  index: number;
  title: string;
  blocks: Array<{ type: 'paragraph' | 'divider' | 'code'; text: string }>;
}

const SCRIPT_ASSET_PATH = '/assets/aistudio/The_Unbreakable_Ledger_5cfb954d.md';

function stripInlineMarkdown(line: string): string {
  return line
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/`(.+?)`/g, '$1')
    .replace(/\\([!._-])/g, '$1')
    .trim();
}

function parseScriptMarkdown(raw: string): ParsedChapter[] {
  const lines = raw.split(/\r?\n/);
  const chapters: ParsedChapter[] = [];
  let current: ParsedChapter | null = null;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    if (/^#\s+\*\*Chapter\s+\d+:/i.test(trimmed)) {
      const cleanTitle = stripInlineMarkdown(trimmed.replace(/^#\s+/, ''));
      current = {
        index: chapters.length + 1,
        title: cleanTitle,
        blocks: [],
      };
      chapters.push(current);
      continue;
    }

    if (!current) continue;

    if (trimmed === '---') {
      current.blocks.push({ type: 'divider', text: '' });
      continue;
    }

    const isMonospaceLine =
      /^(\*\*`|\*`|\*\s+`|NODE_|HASH |PLOT |ASN_|SANDBOX |FROM:|QUORUM |TIER-1|COMPOUND |ACTIVE SENSORS|UNRESOLVED |LAST 90 DAYS)/i.test(
        trimmed
      );

    current.blocks.push({
      type: isMonospaceLine ? 'code' : 'paragraph',
      text: stripInlineMarkdown(trimmed.replace(/^\*\s+/, '· ')),
    });
  }

  return chapters;
}

export const ScriptReaderModal: React.FC<ScriptReaderModalProps> = ({ onClose }) => {
  const [chapters, setChapters] = useState<ParsedChapter[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(SCRIPT_ASSET_PATH)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load script (${res.status})`);
        return res.text();
      })
      .then((text) => {
        if (cancelled) return;
        const parsed = parseScriptMarkdown(text);
        setChapters(parsed);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Unable to load reference script.');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const activeChapter = chapters[activeIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="script-reader-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6"
    >
      <div className="flex h-[90vh] w-full max-w-4xl flex-col rounded-md border border-slate-700 bg-[#0E1318] overflow-hidden">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-800 px-5 py-4">
          <div className="min-w-0">
            <p className="font-telemetry text-[11px] text-amber-400">
              Complete 5-Chapter Reference Script · Spoiler Warning
            </p>
            <h2 id="script-reader-title" className="font-ui text-lg font-bold text-slate-100 truncate">
              The Unbreakable Ledger — Source Novella
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close reference script"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded border border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Chapter Switcher */}
        {chapters.length > 0 && (
          <nav
            aria-label="Reference script chapters"
            className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-slate-800 bg-[#0B0E11] px-4 py-2"
          >
            {chapters.map((ch, idx) => (
              <button
                key={ch.title}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`rounded px-2.5 py-1.5 font-telemetry text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  idx === activeIndex
                    ? 'bg-[#18212C] text-emerald-400 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {ch.title.replace(/^Chapter\s+(\d+)/i, 'Ch. $1')}
              </button>
            ))}
          </nav>
        )}

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-10">
          {loading && (
            <p className="font-telemetry text-xs text-slate-400">Loading reference script…</p>
          )}
          {error && <p className="text-sm text-red-400">{error}</p>}

          {activeChapter && (
            <article className="mx-auto max-w-[66ch] space-y-5">
              <h3 className="font-ui text-2xl font-bold text-slate-100">{activeChapter.title}</h3>
              {activeChapter.blocks.map((block, bIdx) => {
                if (block.type === 'divider') {
                  return <hr key={bIdx} className="border-slate-800 my-6" />;
                }
                if (block.type === 'code') {
                  return (
                    <div
                      key={bIdx}
                      className="rounded border border-slate-800 bg-[#080B0E] px-3.5 py-2.5 font-telemetry text-xs leading-relaxed text-emerald-300/95"
                    >
                      {block.text}
                    </div>
                  );
                }
                return (
                  <p
                    key={bIdx}
                    className="font-narrative text-[16.5px] leading-[1.76] text-slate-200"
                  >
                    {block.text}
                  </p>
                );
              })}
            </article>
          )}
        </div>
      </div>
    </div>
  );
};
