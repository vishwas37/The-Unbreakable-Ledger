import { useCallback, useEffect, useRef, useState } from 'react';
import { STORY_NODES } from './messenger/storyData';
import {
  createInitialMessengerState,
  deliverScriptedMessage,
  deserializeMessengerState,
  dismissBanner,
  finalizeStoryNode,
  MESSENGER_STORAGE_KEY,
  selectThread,
  sendReply,
  serializeMessengerState,
  setThreadTyping,
  solveAttachment,
} from './messenger/storyEngine';
import type { ContactId, MessengerState } from './messenger/types';
import { ThreadSidebar } from './components/ThreadSidebar';
import { ChatView } from './components/ChatView';
import { CaseDrawer } from './components/CaseDrawer';
import { EndingSheet } from './components/EndingSheet';
import { LockScreenIntro } from './components/LockScreenIntro';
import { messengerAudio } from './utils/audio';

function loadInitialState(): { state: MessengerState; isFresh: boolean } {
  if (typeof window === 'undefined') {
    return { state: createInitialMessengerState(), isFresh: true };
  }
  const saved = deserializeMessengerState(window.localStorage.getItem(MESSENGER_STORAGE_KEY));
  if (saved) return { state: saved, isFresh: false };
  return { state: createInitialMessengerState(), isFresh: true };
}

function shouldAutoStart(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('autostart') === '1';
}

export default function App() {
  const initial = loadInitialState();
  const [state, setState] = useState<MessengerState>(() => initial.state);
  const [showIntro, setShowIntro] = useState<boolean>(
    () => initial.isFresh && !shouldAutoStart()
  );
  const [mobileScreen, setMobileScreen] = useState<'list' | 'chat'>('chat');
  const [caseDrawerOpen, setCaseDrawerOpen] = useState(false);
  const [showEndingModal, setShowEndingModal] = useState(false);
  const [muted, setMuted] = useState(false);

  const timersRef = useRef<number[]>([]);
  const activeThreadRef = useRef<ContactId>(state.activeThreadId);
  activeThreadRef.current = state.activeThreadId;

  const clearScheduledTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearScheduledTimers();
  }, [clearScheduledTimers]);

  // Persist conversation state cleanly to localStorage once unlocked
  useEffect(() => {
    if (showIntro) return;
    try {
      window.localStorage.setItem(MESSENGER_STORAGE_KEY, serializeMessengerState(state));
    } catch {
      // Ignore storage errors
    }
  }, [state, showIntro]);

  // Mirror state for testability
  useEffect(() => {
    document.body.dataset.state = showIntro
      ? 'title'
      : state.ending
      ? 'gameover'
      : 'playing';
  }, [showIntro, state.ending]);

  // Open ending modal gently after final message lands
  useEffect(() => {
    if (state.ending) {
      const t = window.setTimeout(() => setShowEndingModal(true), 950);
      return () => window.clearTimeout(t);
    }
  }, [state.ending]);

  // Auto-dismiss iOS push notification banner after 6.5s
  useEffect(() => {
    if (!state.pendingBanner) return;
    const t = window.setTimeout(() => {
      setState((prev) => dismissBanner(prev));
    }, 6500);
    return () => window.clearTimeout(t);
  }, [state.pendingBanner]);

  const scheduleStoryNode = useCallback((nodeId: string) => {
    const node = STORY_NODES[nodeId];
    if (!node) return;

    let maxDelay = 0;

    node.deliver.forEach((msg, idx) => {
      const deliverAt = msg.delayMs ?? (idx + 1) * 700;
      const typingAt = Math.max(80, deliverAt - 550);
      maxDelay = Math.max(maxDelay, deliverAt);

      // Show live typing indicator dots right before incoming character texts
      if (msg.sender === 'them') {
        const tType = window.setTimeout(() => {
          setState((prev) => setThreadTyping(prev, msg.threadId, true));
        }, typingAt);
        timersRef.current.push(tType);
      }

      // Deliver bubble + chime
      const tDeliver = window.setTimeout(() => {
        setState((prev) => {
          const isOther = msg.threadId !== prev.activeThreadId;
          if (isOther) {
            messengerAudio.playNotification();
          } else {
            messengerAudio.playReceive();
          }
          return deliverScriptedMessage(prev, msg);
        });
      }, deliverAt);
      timersRef.current.push(tDeliver);
    });

    // Finalize node choices, clues, clock & ending
    const tFinal = window.setTimeout(() => {
      setState((prev) => {
        const next = finalizeStoryNode(prev, nodeId);
        if (node.unlockClue && !prev.clues.includes(node.unlockClue)) {
          messengerAudio.playClueUnlock();
        }
        if (node.ending === 'CRIMSON_WALL' || node.ending === 'HALF_TRUTH') {
          messengerAudio.playCrimsonBreach();
        }
        return next;
      });
    }, maxDelay + 120);
    timersRef.current.push(tFinal);
  }, []);

  const handleSelectThread = useCallback((id: ContactId) => {
    setState((prev) => selectThread(prev, id));
    setMobileScreen('chat');
  }, []);

  const handleSendReply = useCallback(
    (threadId: ContactId, replyId: string) => {
      messengerAudio.playSend();
      let triggeredNode: string | null = null;
      setState((prev) => {
        const result = sendReply(prev, threadId, replyId);
        triggeredNode = result.nextNodeId;
        return result.state;
      });
      // Queue scripted responses on next microtask so triggeredNode is captured
      window.setTimeout(() => {
        if (triggeredNode) {
          scheduleStoryNode(triggeredNode);
        }
      }, 0);
    },
    [scheduleStoryNode]
  );

  const handleSolveAttachment = useCallback(
    (attachmentId: string) => {
      let triggeredNode: string | null = null;
      setState((prev) => {
        const res = solveAttachment(prev, attachmentId);
        triggeredNode = res.triggerNodeId;
        return res.state;
      });
      window.setTimeout(() => {
        if (triggeredNode) {
          messengerAudio.playClueUnlock();
          scheduleStoryNode(triggeredNode);
        }
      }, 0);
    },
    [scheduleStoryNode]
  );

  const handleRestart = useCallback(() => {
    clearScheduledTimers();
    const fresh = createInitialMessengerState();
    setState(fresh);
    setShowIntro(false);
    setShowEndingModal(false);
    setCaseDrawerOpen(false);
    setMobileScreen('chat');
    try {
      window.localStorage.removeItem(MESSENGER_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, [clearScheduledTimers]);

  const handleToggleMute = useCallback(() => {
    setMuted(messengerAudio.toggleMute());
  }, []);

  return (
    <div className="relative flex h-screen w-screen overflow-hidden bg-[#000000] text-white font-ui">
      {showIntro && (
        <LockScreenIntro
          onUnlock={() => {
            messengerAudio.playReceive();
            setShowIntro(false);
          }}
        />
      )}
      {/* Authentic Floating iOS Push Notification Banner (Tap to jump to sender!) */}
      {state.pendingBanner && (
        <div className="fixed top-3 inset-x-0 z-50 flex justify-center px-3 pointer-events-none">
          <button
            type="button"
            onClick={() => handleSelectThread(state.pendingBanner!.threadId)}
            className="pointer-events-auto flex w-full max-w-[400px] items-center gap-3 rounded-2xl border border-white/15 bg-[#252528]/95 px-3.5 py-2.5 text-left shadow-2xl backdrop-blur-md hover:bg-[#2E2E32] transition-colors cursor-pointer"
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${state.pendingBanner.avatarBg} text-xs font-bold text-white`}
            >
              {state.pendingBanner.initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-[13.5px] font-semibold text-white">
                  {state.pendingBanner.senderName}
                </span>
                <span className="shrink-0 text-[11px] text-zinc-400">now</span>
              </div>
              <p className="truncate text-[12.5px] text-zinc-300">
                {state.pendingBanner.preview}
              </p>
            </div>
          </button>
        </div>
      )}

      {/* Left Column: Apple Messages Thread List (Always visible md+, toggled on mobile) */}
      <div
        className={`h-full shrink-0 ${
          mobileScreen === 'list' ? 'flex w-full md:w-auto' : 'hidden md:flex'
        }`}
      >
        <ThreadSidebar
          state={state}
          muted={muted}
          onSelectThread={handleSelectThread}
          onToggleMute={handleToggleMute}
          onRestart={handleRestart}
        />
      </div>

      {/* Center Column: Active iMessage Conversation */}
      <main
        className={`h-full min-w-0 flex-1 ${
          mobileScreen === 'chat' ? 'flex' : 'hidden md:flex'
        }`}
      >
        <ChatView
          state={state}
          onBackToList={() => setMobileScreen('list')}
          onOpenCaseDrawer={() => setCaseDrawerOpen(true)}
          onSelectThread={handleSelectThread}
          onSendReply={handleSendReply}
          onSolveAttachment={handleSolveAttachment}
          onOpenEnding={() => setShowEndingModal(true)}
        />
      </main>

      {/* Right Column: Case File & Clues Drawer (Desktop persistent, Tablet/Mobile slide-over) */}
      <CaseDrawer
        state={state}
        isOpenMobile={caseDrawerOpen}
        onCloseMobile={() => setCaseDrawerOpen(false)}
      />

      {/* Ending Outcome Sheet */}
      {state.ending && showEndingModal && (
        <EndingSheet
          endingId={state.ending}
          state={state}
          onPlayAgain={handleRestart}
          onCloseReview={() => setShowEndingModal(false)}
        />
      )}
    </div>
  );
}
