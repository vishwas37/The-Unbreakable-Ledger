import React, { useEffect, useRef } from 'react';
import { ArrowUp, ChevronLeft, Info } from 'lucide-react';
import { CONTACTS } from '../messenger/storyData';
import { getSortedUnlockedThreads } from '../messenger/storyEngine';
import type { ContactId, MessengerState } from '../messenger/types';
import { AttachmentCard } from './AttachmentCard';

interface ChatViewProps {
  state: MessengerState;
  onBackToList: () => void;
  onOpenCaseDrawer: () => void;
  onSelectThread: (id: ContactId) => void;
  onSendReply: (threadId: ContactId, replyId: string) => void;
  onSolveAttachment: (attachmentId: string) => void;
  onOpenEnding: () => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  state,
  onBackToList,
  onOpenCaseDrawer,
  onSelectThread,
  onSendReply,
  onSolveAttachment,
  onOpenEnding,
}) => {
  const thread = state.threads[state.activeThreadId];
  const contact = CONTACTS[state.activeThreadId];
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [state.activeThreadId, thread.messages.length, thread.isTyping, thread.activeChoices.length]);

  // Find another thread with unread messages or waiting choices if this thread has no active choices
  const nextWaitingThread = getSortedUnlockedThreads(state).find(
    (t) =>
      t.contactId !== state.activeThreadId &&
      (t.unreadCount > 0 || t.activeChoices.length > 0)
  );

  const isSms = contact.channel.includes('SMS');
  const banyanCleared = state.flags.includes('banyan_cleared');

  return (
    <section
      aria-label={`Conversation with ${contact.name}`}
      className="flex h-full min-w-0 flex-1 flex-col bg-[#000000]"
    >
      {/* Translucent Apple Messages Contact Header */}
      <header className="sticky top-0 z-20 flex h-[62px] shrink-0 items-center justify-between border-b border-white/10 bg-[#1C1C1E]/90 px-2 sm:px-5 backdrop-blur-md">
        <div className="flex items-center gap-1 min-w-[44px]">
          <button
            type="button"
            onClick={onBackToList}
            className="md:hidden inline-flex min-h-[44px] items-center gap-0.5 rounded-lg px-2 text-[#0A84FF] font-medium text-[15px] cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
            <span>Messages</span>
          </button>
        </div>

        {/* Centered Contact Lockup */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${contact.avatarBg} text-xs font-bold text-white`}
          >
            {contact.initials}
          </div>
          <div className="min-w-0 text-left sm:text-center">
            <div className="truncate text-[15px] font-semibold text-white leading-tight">
              {contact.name}
            </div>
            <div className="truncate text-[11px] text-zinc-400 leading-tight">
              {contact.subtitle}
            </div>
          </div>
        </div>

        {/* Right Info Drawer Toggle (Tablet/Mobile) */}
        <div className="flex items-center justify-end min-w-[44px]">
          <button
            type="button"
            aria-label="Toggle Case File & Clues"
            onClick={onOpenCaseDrawer}
            className="lg:hidden flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#0A84FF] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Info className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Scrollable iMessage Bubble Stream */}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 sm:px-7 py-5">
        <div className="mx-auto max-w-[680px] space-y-2.5">
          {/* Channel label */}
          <div className="pb-2 text-center text-[11px] font-medium text-zinc-500">
            {contact.channel} · {state.clockLabel}
          </div>

          {thread.messages.map((msg, idx) => {
            const nextMsg = thread.messages[idx + 1];
            const isLastInGroup = !nextMsg || nextMsg.sender !== msg.sender;

            if (msg.sender === 'system') {
              return (
                <div key={msg.id} className="py-2 text-center">
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-[11.5px] font-medium ${
                      msg.text?.includes('🔴')
                        ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                        : 'text-zinc-400'
                    }`}
                  >
                    {msg.text}
                  </span>
                  {msg.attachment && (
                    <div className="mt-2 flex justify-center">
                      <AttachmentCard
                        attachment={msg.attachment}
                        solved={state.solvedAttachments.includes(msg.attachment.id)}
                        banyanCleared={banyanCleared}
                        onSolve={onSolveAttachment}
                      />
                    </div>
                  )}
                </div>
              );
            }

            if (msg.sender === 'me') {
              return (
                <div key={msg.id} className="flex flex-col items-end">
                  <div
                    className={`max-w-[82%] sm:max-w-[72%] px-4 py-2.5 text-[15px] leading-[1.42] text-white ${
                      isSms ? 'bg-[#30D158] text-zinc-950 font-medium' : 'bg-[#0A84FF]'
                    } ${
                      isLastInGroup
                        ? 'rounded-[20px] rounded-br-[5px]'
                        : 'rounded-[20px]'
                    }`}
                  >
                    {msg.text}
                  </div>
                  {isLastInGroup && msg.deliveryStatus && (
                    <span className="mt-1 mr-1 text-[10.5px] font-medium text-zinc-500">
                      {msg.deliveryStatus} {msg.timeLabel}
                    </span>
                  )}
                </div>
              );
            }

            // Incoming bubble
            return (
              <div key={msg.id} className="flex flex-col items-start">
                {msg.text && (
                  <div
                    className={`max-w-[84%] sm:max-w-[74%] px-4 py-2.5 text-[15px] leading-[1.42] text-[#F2F2F7] ${
                      isSms
                        ? 'bg-[#1D2A22] border border-emerald-500/25'
                        : 'bg-[#262628]'
                    } ${
                      isLastInGroup && !msg.attachment
                        ? 'rounded-[20px] rounded-bl-[5px]'
                        : 'rounded-[20px]'
                    }`}
                  >
                    {msg.text}
                  </div>
                )}

                {msg.attachment && (
                  <AttachmentCard
                    attachment={msg.attachment}
                    solved={state.solvedAttachments.includes(msg.attachment.id)}
                    banyanCleared={banyanCleared}
                    onSolve={onSolveAttachment}
                  />
                )}

                {isLastInGroup && (
                  <span className="mt-1 ml-1 text-[10.5px] text-zinc-500">
                    {msg.timeLabel}
                  </span>
                )}
              </div>
            );
          })}

          {/* Authentic Animated iMessage Typing Bubble (•••) */}
          {thread.isTyping && (
            <div className="flex items-start pt-1" aria-label={`${contact.name} is typing`}>
              <div className="inline-flex items-center gap-1.5 rounded-[20px] rounded-bl-[5px] bg-[#262628] px-4 py-3">
                <span className="h-2 w-2 rounded-full bg-zinc-400 animate-bounce [animation-delay:-0.25s]" />
                <span className="h-2 w-2 rounded-full bg-zinc-400 animate-bounce [animation-delay:-0.12s]" />
                <span className="h-2 w-2 rounded-full bg-zinc-400 animate-bounce" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom iMessage Reply Composer & Quick-Reply Bubbles */}
      <div className="shrink-0 border-t border-white/10 bg-[#141416] px-4 sm:px-7 py-3.5">
        <div className="mx-auto max-w-[680px]">
          {state.ending ? (
            <button
              type="button"
              onClick={onOpenEnding}
              className="w-full min-h-[48px] rounded-2xl bg-[#0A84FF] px-5 py-3 text-[14.5px] font-semibold text-white hover:bg-[#3398FF] transition-colors cursor-pointer"
            >
              View Case Outcome Summary
            </button>
          ) : thread.activeChoices.length > 0 ? (
            <div className="space-y-2">
              <div className="text-[11px] font-medium text-zinc-400 px-1">
                Tap a reply to send:
              </div>
              {thread.activeChoices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => onSendReply(state.activeThreadId, choice.id)}
                  className="group w-full min-h-[46px] flex items-center justify-between gap-3 rounded-2xl border border-[#0A84FF]/45 bg-[#0A84FF]/15 px-4 py-2.5 text-left text-[14px] font-medium text-white hover:bg-[#0A84FF] transition-colors cursor-pointer"
                >
                  <span className="leading-snug">{choice.label}</span>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0A84FF] text-white group-hover:bg-white group-hover:text-[#0A84FF] transition-colors">
                    <ArrowUp className="h-4 w-4 stroke-[2.5]" />
                  </span>
                </button>
              ))}
            </div>
          ) : nextWaitingThread ? (
            <button
              type="button"
              onClick={() => onSelectThread(nextWaitingThread.contactId)}
              className="w-full min-h-[48px] flex items-center justify-between gap-3 rounded-2xl bg-[#0A84FF] px-4 py-3 text-left text-[14px] font-semibold text-white hover:bg-[#3398FF] transition-colors cursor-pointer"
            >
              <span className="truncate">
                New message · {CONTACTS[nextWaitingThread.contactId].name}
              </span>
              <span className="shrink-0 whitespace-nowrap text-xs bg-white/20 rounded-full px-2.5 py-1">
                Open →
              </span>
            </button>
          ) : (
            <div className="flex min-h-[44px] items-center justify-between rounded-full border border-white/15 bg-[#1C1C1E] px-4 text-[13px] text-zinc-400">
              <span>
                {thread.isTyping
                  ? `${contact.name} is typing…`
                  : state.nextHint}
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
