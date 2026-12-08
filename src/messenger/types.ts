export type ContactId =
  | 'ananya'
  | 'raghav'
  | 'sakshi'
  | 'nair'
  | 'bescom'
  | 'mahesh'
  | 'shanta';

export type ClueId = 'glitch-37s' | 'bescom-trail' | 'dark-mirror' | 'rural-keys';

export type EndingId = 'CRIMSON_WALL' | 'HALF_TRUTH' | 'BURIED_IN_GREEN';

export type AttachmentKind =
  | 'location'
  | 'log_audit'
  | 'bescom_map'
  | 'voice_memo'
  | 'nvme_decrypt'
  | 'quorum_broadcast';

export interface MessageAttachment {
  id: string;
  kind: AttachmentKind;
  title: string;
  subtitle: string;
  meta?: string;
  transcript?: string;
}

export interface ChatMessage {
  id: string;
  threadId: ContactId;
  sender: 'me' | 'them' | 'system';
  text?: string;
  timeLabel: string;
  deliveryStatus?: 'Delivered' | 'Read';
  attachment?: MessageAttachment;
}

export interface ContactProfile {
  id: ContactId;
  name: string;
  initials: string;
  subtitle: string;
  channel: 'iMessage' | 'Text Message · SMS';
  avatarBg: string;
  pinned?: boolean;
}

export interface ReplyOption {
  id: string;
  label: string;
  previewText: string;
  nextNodeId: string;
  /** Optional flags set when this reply is chosen */
  setFlags?: string[];
  /** Optional game clock jump */
  timeLabel?: string;
}

export interface ScriptedMessageDef {
  threadId: ContactId;
  sender: 'them' | 'system';
  text?: string;
  delayMs?: number;
  timeLabel?: string;
  attachment?: MessageAttachment;
}

export interface StoryNode {
  id: string;
  /** Which thread receives this beat's primary reply choices */
  targetThread: ContactId;
  /** Messages delivered when entering this node (can ping multiple threads!) */
  deliver: ScriptedMessageDef[];
  /** Reply choices unlocked on targetThread after delivery */
  choices?: ReplyOption[];
  /** Optional choices unlocked on a DIFFERENT thread simultaneously */
  sideThreadChoices?: {
    threadId: ContactId;
    choices: ReplyOption[];
  };
  /** Guided 1-line hint shown in the Case File drawer */
  nextHint?: string;
  /** Clock update */
  clockLabel?: string;
  /** Clue unlocked automatically on arrival (if any) */
  unlockClue?: ClueId;
  /** Honest nodes update (20..24) */
  honestNodes?: number;
  /** Flags set on arrival */
  setFlags?: string[];
  /** Ending triggered on arrival */
  ending?: EndingId;
}

export interface PushNotification {
  id: string;
  threadId: ContactId;
  senderName: string;
  initials: string;
  avatarBg: string;
  preview: string;
  timeLabel: string;
}

export interface ClueMeta {
  id: ClueId;
  title: string;
  shortDetail: string;
  source: string;
}

export interface ThreadState {
  contactId: ContactId;
  unlocked: boolean;
  unreadCount: number;
  messages: ChatMessage[];
  activeChoices: ReplyOption[];
  isTyping: boolean;
  lastUpdatedOrder: number;
}

export interface MessengerState {
  activeThreadId: ContactId;
  clockLabel: string;
  actNumber: 1 | 2 | 3 | 4;
  honestNodes: number;
  crimsonLive: boolean;
  clues: ClueId[];
  flags: string[];
  solvedAttachments: string[];
  nextHint: string;
  ending: EndingId | null;
  threads: Record<ContactId, ThreadState>;
  pendingBanner: PushNotification | null;
  turnCounter: number;
}
