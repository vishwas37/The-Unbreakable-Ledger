import React from 'react';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { CONTACTS } from '../messenger/storyData';
import { getSortedUnlockedThreads } from '../messenger/storyEngine';
import type { ContactId, MessengerState } from '../messenger/types';

interface ThreadSidebarProps {
  state: MessengerState;
  muted: boolean;
  onSelectThread: (id: ContactId) => void;
  onToggleMute: () => void;
  onRestart: () => void;
}

export const ThreadSidebar: React.FC<ThreadSidebarProps> = ({
  state,
  muted,
  onSelectThread,
  onToggleMute,
  onRestart,
}) => {
  const threads = getSortedUnlockedThreads(state);
  const pinnedThreads = threads.filter((t) => CONTACTS[t.contactId].pinned);

  return (
    <aside
      aria-label="Messages list"
      className="flex h-full w-full md:w-[310px] lg:w-[330px] shrink-0 flex-col bg-[#1C1C1E] border-r border-white/10"
    >
      {/* Top Apple Messages Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-white/[0.08]">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-white leading-none">
            Messages
          </h1>
          <div className="mt-1 flex items-center gap-2 text-[11.5px] text-zinc-400">
            <span className="font-telemetry text-zinc-300 tabular-nums">{state.clockLabel}</span>
            <span aria-hidden="true">·</span>
            <span>Nava-Sima Case</span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={muted ? 'Unmute message sounds' : 'Mute message sounds'}
            onClick={onToggleMute}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            aria-label="Restart mystery"
            onClick={onRestart}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Pinned Avatars Strip (Apple Messages Signature) */}
      {pinnedThreads.length > 0 && (
        <div className="flex items-center gap-4 px-4 py-3.5 border-b border-white/[0.08] overflow-x-auto">
          {pinnedThreads.map((t) => {
            const c = CONTACTS[t.contactId];
            const isActive = state.activeThreadId === t.contactId;
            return (
              <button
                key={t.contactId}
                type="button"
                onClick={() => onSelectThread(t.contactId)}
                className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
              >
                <div className="relative">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br ${c.avatarBg} text-sm font-bold text-white transition-transform group-hover:scale-105 ${
                      isActive ? 'ring-2 ring-[#0A84FF] ring-offset-2 ring-offset-[#1C1C1E]' : ''
                    }`}
                  >
                    {c.initials}
                  </div>
                  {t.unreadCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#0A84FF] px-1 text-[10px] font-bold text-white ring-2 ring-[#1C1C1E]">
                      {t.unreadCount}
                    </span>
                  )}
                </div>
                <span className="max-w-[72px] truncate text-[11px] font-medium text-zinc-300">
                  {c.id === 'raghav' ? 'Raghav' : c.id === 'shanta' ? 'Dr. Shanta' : c.name.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Scrollable Conversation Thread List */}
      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-0.5">
        {threads.map((t) => {
          const c = CONTACTS[t.contactId];
          const isActive = state.activeThreadId === t.contactId;
          const lastMsg = t.messages[t.messages.length - 1];
          const previewText = t.isTyping
            ? 'Typing…'
            : lastMsg?.text
            ? lastMsg.text
            : lastMsg?.attachment
            ? lastMsg.attachment.title
            : 'No messages yet';

          return (
            <button
              key={t.contactId}
              type="button"
              onClick={() => onSelectThread(t.contactId)}
              className={`w-full min-h-[68px] flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors cursor-pointer ${
                isActive ? 'bg-[#0A84FF]' : 'hover:bg-white/[0.06]'
              }`}
            >
              {/* Blue iOS unread indicator dot */}
              <div className="flex w-2.5 shrink-0 justify-center">
                {t.unreadCount > 0 && !isActive && (
                  <span
                    aria-label={`${t.unreadCount} unread`}
                    className="h-2.5 w-2.5 rounded-full bg-[#0A84FF]"
                  />
                )}
              </div>

              {/* Circular Contact Avatar */}
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${c.avatarBg} text-xs font-bold text-white`}
              >
                {c.initials}
              </div>

              {/* Name + Time + Preview */}
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-[14.5px] font-semibold text-white">
                    {c.name}
                  </span>
                  <span
                    className={`shrink-0 text-[11px] tabular-nums ${
                      isActive ? 'text-white/85' : 'text-zinc-400'
                    }`}
                  >
                    {lastMsg?.timeLabel ?? state.clockLabel}
                  </span>
                </div>
                <p
                  className={`mt-0.5 truncate text-[12.5px] ${
                    isActive
                      ? 'text-white/90'
                      : t.isTyping
                      ? 'text-[#0A84FF] italic'
                      : 'text-zinc-400'
                  }`}
                >
                  {previewText}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Subtle Case Progress Footer inside Sidebar */}
      <div className="border-t border-white/[0.08] px-4 py-3 text-[11.5px] text-zinc-400 flex items-center justify-between">
        <span>Clues Found</span>
        <span className="font-telemetry font-semibold text-white tabular-nums">
          {state.clues.length} / 4
        </span>
      </div>
    </aside>
  );
};
