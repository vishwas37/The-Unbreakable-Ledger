import { CONTACTS, STORY_NODES } from './storyData';
import type {
  ChatMessage,
  ClueId,
  ContactId,
  MessengerState,
  PushNotification,
  ScriptedMessageDef,
  ThreadState,
} from './types';

export const MESSENGER_STORAGE_KEY = 'unbreakable_ledger_imessage_v1';

const ALL_CONTACTS: ContactId[] = [
  'ananya',
  'raghav',
  'sakshi',
  'nair',
  'bescom',
  'mahesh',
  'shanta',
];

function createEmptyThread(contactId: ContactId, unlocked = false): ThreadState {
  return {
    contactId,
    unlocked,
    unreadCount: 0,
    messages: [],
    activeChoices: [],
    isTyping: false,
    lastUpdatedOrder: 0,
  };
}

export function createInitialMessengerState(): MessengerState {
  const threads = {} as Record<ContactId, ThreadState>;
  for (const id of ALL_CONTACTS) {
    threads[id] = createEmptyThread(id, false);
  }

  threads.ananya = {
    contactId: 'ananya',
    unlocked: true,
    unreadCount: 0,
    isTyping: false,
    lastUpdatedOrder: 10,
    messages: [
      {
        id: 'init-1',
        threadId: 'ananya',
        sender: 'system',
        text: 'Today · 10:17 PM',
        timeLabel: '10:17 PM',
      },
      {
        id: 'init-2',
        threadId: 'ananya',
        sender: 'them',
        text: 'Sis something is super weird on Harohalli Highway… a white van just slowed down right behind me',
        timeLabel: '10:17 PM',
      },
      {
        id: 'init-3',
        threadId: 'ananya',
        sender: 'them',
        timeLabel: '10:17 PM',
        attachment: {
          id: 'att-pin-412',
          kind: 'location',
          title: 'Panic Booth #412 · Harohalli Highway',
          subtitle: 'Shared Live Location · Signal cut off at 10:19 PM',
          meta: 'South Bengaluru · 12.69° N, 77.46° E',
        },
      },
      {
        id: 'init-4',
        threadId: 'ananya',
        sender: 'them',
        text: 'Ignore that! Accidentally bumped the street panic button. Took a cab home.',
        timeLabel: '10:19 PM',
      },
      {
        id: 'init-5',
        threadId: 'ananya',
        sender: 'system',
        text: '11:15 PM · Ananya never came home. Her asthma inhaler is still sitting on her pillow.',
        timeLabel: '11:15 PM',
      },
    ],
    activeChoices: [
      {
        id: 'open-inhaler',
        label: '“Ananya?! You left your inhaler on your pillow. Pick up!”',
        previewText:
          'Ananya?! You left your asthma inhaler on your pillow and you never text me without calling me sis. Where are you?!',
        nextNodeId: 'ananya_ask_inhaler',
      },
      {
        id: 'open-cab',
        label: '“Which cab? Share your live location right now.”',
        previewText:
          'Which cab?! Your live location cut off at 10:19 PM beside Panic Booth #412. Call me back right now!',
        nextNodeId: 'ananya_ask_inhaler',
      },
    ],
  };

  return {
    activeThreadId: 'ananya',
    clockLabel: '11:15 PM',
    actNumber: 1,
    honestNodes: 20,
    crimsonLive: false,
    clues: [],
    flags: [],
    solvedAttachments: [],
    nextHint: 'Ananya’s 10:19 PM text sounds fake—tap one of the blue replies below to text her back.',
    ending: null,
    threads,
    pendingBanner: null,
    turnCounter: 10,
  };
}

export function selectThread(state: MessengerState, threadId: ContactId): MessengerState {
  const thread = state.threads[threadId];
  if (!thread || !thread.unlocked) return state;

  return {
    ...state,
    activeThreadId: threadId,
    pendingBanner:
      state.pendingBanner?.threadId === threadId ? null : state.pendingBanner,
    threads: {
      ...state.threads,
      [threadId]: {
        ...thread,
        unreadCount: 0,
      },
    },
  };
}

export function dismissBanner(state: MessengerState): MessengerState {
  if (!state.pendingBanner) return state;
  return { ...state, pendingBanner: null };
}

export function setThreadTyping(
  state: MessengerState,
  threadId: ContactId,
  isTyping: boolean
): MessengerState {
  const thread = state.threads[threadId];
  if (!thread) return state;
  return {
    ...state,
    threads: {
      ...state.threads,
      [threadId]: {
        ...thread,
        unlocked: true,
        isTyping,
      },
    },
  };
}

export function sendReply(
  state: MessengerState,
  threadId: ContactId,
  replyId: string
): { state: MessengerState; nextNodeId: string | null } {
  const thread = state.threads[threadId];
  if (!thread) return { state, nextNodeId: null };
  const chosen = thread.activeChoices.find((c) => c.id === replyId);
  if (!chosen) return { state, nextNodeId: null };

  const nextOrder = state.turnCounter + 1;
  const msg: ChatMessage = {
    id: `me-${nextOrder}-${replyId}`,
    threadId,
    sender: 'me',
    text: chosen.previewText,
    timeLabel: chosen.timeLabel ?? state.clockLabel,
    deliveryStatus: 'Delivered',
  };

  const nextFlags = chosen.setFlags
    ? Array.from(new Set([...state.flags, ...chosen.setFlags]))
    : state.flags;

  return {
    nextNodeId: chosen.nextNodeId,
    state: {
      ...state,
      turnCounter: nextOrder,
      flags: nextFlags,
      threads: {
        ...state.threads,
        [threadId]: {
          ...thread,
          unlocked: true,
          messages: [...thread.messages, msg],
          activeChoices: [],
          lastUpdatedOrder: nextOrder,
        },
      },
    },
  };
}

export function deliverScriptedMessage(
  state: MessengerState,
  def: ScriptedMessageDef
): MessengerState {
  const thread = state.threads[def.threadId];
  if (!thread) return state;

  const nextOrder = state.turnCounter + 1;
  const msg: ChatMessage = {
    id: `msg-${nextOrder}-${def.threadId}`,
    threadId: def.threadId,
    sender: def.sender,
    text: def.text,
    timeLabel: def.timeLabel ?? state.clockLabel,
    attachment: def.attachment,
  };

  // Mark previous outgoing message in same thread as Read only when the contact actually replies
  const updatedMessages =
    def.sender === 'them'
      ? thread.messages.map((m, idx) =>
          idx === thread.messages.length - 1 && m.sender === 'me'
            ? { ...m, deliveryStatus: 'Read' as const }
            : m
        )
      : thread.messages.map((m, idx) =>
          idx === thread.messages.length - 1 &&
          m.sender === 'me' &&
          def.text?.startsWith('Not Delivered')
            ? { ...m, deliveryStatus: undefined }
            : m
        );

  const isOtherThread = def.threadId !== state.activeThreadId;
  const contact = CONTACTS[def.threadId];
  const preview =
    def.text ||
    (def.attachment ? `[${def.attachment.title}]` : 'New message');

  const banner: PushNotification | null = isOtherThread
    ? {
        id: `notif-${nextOrder}`,
        threadId: def.threadId,
        senderName: contact.name,
        initials: contact.initials,
        avatarBg: contact.avatarBg,
        preview,
        timeLabel: def.timeLabel ?? state.clockLabel,
      }
    : state.pendingBanner;

  return {
    ...state,
    turnCounter: nextOrder,
    pendingBanner: banner,
    threads: {
      ...state.threads,
      [def.threadId]: {
        ...thread,
        unlocked: true,
        isTyping: false,
        unreadCount: isOtherThread ? thread.unreadCount + 1 : 0,
        messages: [...updatedMessages, msg],
        lastUpdatedOrder: nextOrder,
      },
    },
  };
}

function computeActFromClues(clues: ClueId[], honestNodes: number): 1 | 2 | 3 | 4 {
  if (clues.includes('rural-keys') || honestNodes >= 22 || clues.includes('dark-mirror')) {
    return clues.includes('rural-keys') || honestNodes >= 22 ? 4 : 3;
  }
  if (clues.includes('bescom-trail')) return 2;
  return 1;
}

export function finalizeStoryNode(state: MessengerState, nodeId: string): MessengerState {
  const node = STORY_NODES[nodeId];
  if (!node) return state;

  const nextClues: ClueId[] =
    node.unlockClue && !state.clues.includes(node.unlockClue)
      ? [...state.clues, node.unlockClue]
      : state.clues;

  const nextFlags = node.setFlags
    ? Array.from(new Set([...state.flags, ...node.setFlags]))
    : state.flags;

  const nextHonest = node.honestNodes ?? state.honestNodes;
  const nextThreads = { ...state.threads };

  if (node.choices && node.choices.length > 0) {
    const target = nextThreads[node.targetThread];
    nextThreads[node.targetThread] = {
      ...target,
      unlocked: true,
      activeChoices: node.choices,
      isTyping: false,
    };
  }

  if (node.sideThreadChoices) {
    const side = nextThreads[node.sideThreadChoices.threadId];
    nextThreads[node.sideThreadChoices.threadId] = {
      ...side,
      unlocked: true,
      activeChoices: node.sideThreadChoices.choices,
      isTyping: false,
    };
  }

  // Clear all remaining choices if ending reached
  if (node.ending) {
    for (const id of ALL_CONTACTS) {
      nextThreads[id] = {
        ...nextThreads[id],
        activeChoices: [],
        isTyping: false,
      };
    }
  }

  const nextAct = computeActFromClues(nextClues, nextHonest);

  return {
    ...state,
    clockLabel: node.clockLabel ?? state.clockLabel,
    actNumber: Math.max(state.actNumber, nextAct) as 1 | 2 | 3 | 4,
    honestNodes: nextHonest,
    crimsonLive:
      state.crimsonLive || node.ending === 'CRIMSON_WALL' || node.ending === 'HALF_TRUTH',
    clues: nextClues,
    flags: nextFlags,
    nextHint: node.nextHint ?? state.nextHint,
    ending: node.ending ?? state.ending,
    threads: nextThreads,
  };
}

/**
 * Synchronous helper (great for tests and instant catch-up) that applies an entire StoryNode immediately.
 */
export function applyStoryNodeImmediate(state: MessengerState, nodeId: string): MessengerState {
  const node = STORY_NODES[nodeId];
  if (!node) return state;
  let next = state;
  for (const msg of node.deliver) {
    next = deliverScriptedMessage(next, msg);
  }
  return finalizeStoryNode(next, nodeId);
}

export function solveAttachment(
  state: MessengerState,
  attachmentId: string
): { state: MessengerState; triggerNodeId: string | null } {
  if (state.solvedAttachments.includes(attachmentId)) {
    return { state, triggerNodeId: null };
  }

  const nextSolved = [...state.solvedAttachments, attachmentId];

  if (attachmentId === 'att-node412') {
    return {
      state: { ...state, solvedAttachments: nextSolved },
      triggerNodeId: 'after_clue_glitch',
    };
  }

  if (attachmentId === 'att-bescom') {
    return {
      state: { ...state, solvedAttachments: nextSolved },
      triggerNodeId: 'after_clue_bescom',
    };
  }

  if (attachmentId === 'att-voice') {
    return {
      state: { ...state, solvedAttachments: nextSolved },
      triggerNodeId: null,
    };
  }

  if (attachmentId === 'att-nvme') {
    return {
      state: { ...state, solvedAttachments: nextSolved },
      triggerNodeId: 'after_clue_mirror',
    };
  }

  if (attachmentId === 'att-quorum') {
    const banyanSafe = state.flags.includes('banyan_cleared');
    return {
      state: {
        ...state,
        solvedAttachments: nextSolved,
        crimsonLive: true,
      },
      triggerNodeId: banyanSafe ? 'ending_crimson_wall' : 'ending_half_truth',
    };
  }

  return {
    state: { ...state, solvedAttachments: nextSolved },
    triggerNodeId: null,
  };
}

export function getSortedUnlockedThreads(state: MessengerState): ThreadState[] {
  return ALL_CONTACTS.map((id) => state.threads[id])
    .filter((t) => t.unlocked)
    .sort((a, b) => b.lastUpdatedOrder - a.lastUpdatedOrder);
}

export function getTotalUnreadCount(state: MessengerState): number {
  return ALL_CONTACTS.reduce((sum, id) => sum + state.threads[id].unreadCount, 0);
}

export function serializeMessengerState(state: MessengerState): string {
  // Never persist transient typing indicators
  const cleanedThreads = {} as Record<ContactId, ThreadState>;
  for (const id of ALL_CONTACTS) {
    cleanedThreads[id] = {
      ...state.threads[id],
      isTyping: false,
    };
  }
  return JSON.stringify({ ...state, threads: cleanedThreads, pendingBanner: null });
}

export function deserializeMessengerState(raw: string | null): MessengerState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<MessengerState>;
    if (
      !parsed ||
      typeof parsed.activeThreadId !== 'string' ||
      !parsed.threads ||
      !parsed.threads.ananya
    ) {
      return null;
    }
    return parsed as MessengerState;
  } catch {
    return null;
  }
}
