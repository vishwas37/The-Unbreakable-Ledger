import type { ClueMeta, ContactId, ContactProfile, EndingId, StoryNode } from './types';

export const CONTACTS: Record<ContactId, ContactProfile> = {
  ananya: {
    id: 'ananya',
    name: 'Ananya ❤️',
    initials: 'AN',
    subtitle: 'Little Sister · iMessage',
    channel: 'iMessage',
    avatarBg: 'from-rose-500 to-pink-600',
    pinned: true,
  },
  raghav: {
    id: 'raghav',
    name: 'SI Raghav',
    initials: 'SR',
    subtitle: 'Sector 4 Police · Nava-Sima',
    channel: 'iMessage',
    avatarBg: 'from-sky-500 to-blue-600',
    pinned: true,
  },
  sakshi: {
    id: 'sakshi',
    name: 'SAKSHI-ALERT',
    initials: 'SK',
    subtitle: 'Automated Civic Ledger · SMS',
    channel: 'Text Message · SMS',
    avatarBg: 'from-emerald-500 to-teal-600',
  },
  nair: {
    id: 'nair',
    name: 'Prashanth Nair',
    initials: 'PN',
    subtitle: 'Security Director · Nava-Sima',
    channel: 'iMessage',
    avatarBg: 'from-slate-500 to-zinc-700',
  },
  bescom: {
    id: 'bescom',
    name: 'BESCOM Live Grid',
    initials: 'BG',
    subtitle: 'Public Meter Telemetry · SMS',
    channel: 'Text Message · SMS',
    avatarBg: 'from-amber-500 to-orange-600',
  },
  mahesh: {
    id: 'mahesh',
    name: 'Inspector Mahesh',
    initials: 'IM',
    subtitle: 'Harohalli Station · iMessage',
    channel: 'iMessage',
    avatarBg: 'from-indigo-500 to-blue-700',
  },
  shanta: {
    id: 'shanta',
    name: 'Dr. Shanta Devi',
    initials: 'SD',
    subtitle: 'Tumakuru Trustee · Node 19',
    channel: 'iMessage',
    avatarBg: 'from-violet-500 to-purple-700',
    pinned: true,
  },
};

export const CLUE_CATALOG: ClueMeta[] = [
  {
    id: 'glitch-37s',
    title: '37-Second Cancel Glitch',
    shortDetail: 'Node 412 panic alert was forcibly cancelled after 37s—not a pocket bump.',
    source: 'SAKSHI-ALERT Logs',
  },
  {
    id: 'bescom-trail',
    title: '18.4 kW BESCOM Spike',
    shortDetail: 'Streetlamps jumped 40W → 110W straight into "empty" Plot 9-E Pump House.',
    source: 'BESCOM Live Grid',
  },
  {
    id: 'dark-mirror',
    title: 'Dark Mirror NVMe Drive',
    shortDetail: 'Hegde hijacked 21 rural nodes via Clause 11(c); 9 women held at Banyan Ridge.',
    source: 'Inspector Mahesh',
  },
  {
    id: 'rural-keys',
    title: 'Rural Hardware YubiKeys',
    shortDetail: 'Tumakuru, Mandya, Kolar & Chikkaballapur plugged in—Quorum hit 24/42!',
    source: 'Dr. Shanta Devi',
  },
];

export const ENDING_META: Record<
  EndingId,
  {
    badge: string;
    title: string;
    kannada: string;
    summary: string;
    accent: 'crimson' | 'amber' | 'emerald';
  }
> = {
  CRIMSON_WALL: {
    badge: 'TRUE ENDING · 08:58 AM',
    title: 'The Crimson Wall',
    kannada: 'ಕೆಂಪು ಗೋಡೆ · ಸತ್ಯ ಗೆದ್ದಿತು',
    summary:
      'Inspector Mahesh cleared Banyan Ridge just in time—all 9 women and Ananya are safe, Prashanth Nair is in cuffs, and every Sakshi display across Vidhana Soudha just turned blazing CRIMSON before Hegde could sign.',
    accent: 'crimson',
  },
  HALF_TRUTH: {
    badge: 'BITTERSWEET ENDING · 08:56 AM',
    title: 'Half-Truth',
    kannada: 'ಅರ್ಧ ಸತ್ಯ',
    summary:
      'Vidhana Soudha turned crimson and Siddharth Hegde’s bond collapsed live on TV. But broadcasting before Mahesh cleared Banyan Ridge tipped off Nair—the farmhouse was empty when police breached.',
    accent: 'amber',
  },
  BURIED_IN_GREEN: {
    badge: 'BAD ENDING · 09:00 AM',
    title: 'Buried in Green',
    kannada: 'ಹಸಿರು ಸುಳ್ಳು',
    summary:
      'The 09:00 AM sovereign bond signing went through under a spotless green Sakshi board. The truth was scrubbed from Nava-Sima’s servers—rewind and push back harder.',
    accent: 'emerald',
  },
};

/**
 * Hand-crafted branching iMessage mystery script.
 * Short, punchy real-texting cadence with Bengaluru Kanglish, interactive cards,
 * cross-thread notifications, and 3 distinct endings.
 */
export const STORY_NODES: Record<string, StoryNode> = {
  // =========================================================================
  // ACT 1: 11:15 PM — ANANYA'S CHILLING TEXT & THE 37-SECOND GLITCH
  // =========================================================================
  ananya_ask_inhaler: {
    id: 'ananya_ask_inhaler',
    targetThread: 'raghav',
    clockLabel: '11:18 PM',
    nextHint: 'Open SI Raghav’s message to check Sector 4’s green board.',
    deliver: [
      {
        threadId: 'ananya',
        sender: 'system',
        text: 'Not Delivered · Ananya’s phone appears switched off.',
        delayMs: 550,
        timeLabel: '11:18 PM',
      },
      {
        threadId: 'raghav',
        sender: 'them',
        text: 'Enu Kavya, you drove all the way from Koramangala in this rain?',
        delayMs: 900,
        timeLabel: '11:18 PM',
      },
      {
        threadId: 'raghav',
        sender: 'them',
        text: 'Nodi—six Sakshi monitors at Sector 4 are 100% green. Zero alerts tonight. Hogil bidi, maybe she stayed at a friend’s flat?',
        delayMs: 1400,
        timeLabel: '11:18 PM',
      },
    ],
    choices: [
      {
        id: 'raghav-inhaler',
        label: '“She left her asthma inhaler on her pillow.”',
        previewText:
          'Raghav, she left her asthma inhaler on her pillow and her 10:19 text didn’t even say “akka”. Something is wrong.',
        nextNodeId: 'raghav_pulls_logs',
      },
      {
        id: 'raghav-hidden-logs',
        label: '“Don’t show active alarms—pull STATUS_RESOLVED.”',
        previewText:
          'Forget the green board! Pull the hidden STATUS_RESOLVED cleared logs from the audit port right now.',
        nextNodeId: 'raghav_pulls_logs',
      },
    ],
  },

  raghav_pulls_logs: {
    id: 'raghav_pulls_logs',
    targetThread: 'sakshi',
    clockLabel: '11:24 PM',
    nextHint: 'Open SAKSHI-ALERT and tap the suspicious 37-second alert to log Clue 1/4.',
    deliver: [
      {
        threadId: 'raghav',
        sender: 'them',
        text: 'Ayyo… inhaler left behind? Wait, swalpa hold on. Let me forward tonight’s hidden STATUS_RESOLVED feed from the back port.',
        delayMs: 850,
        timeLabel: '11:24 PM',
      },
      {
        threadId: 'sakshi',
        sender: 'system',
        text: 'FWD FROM SI RAGHAV · CLEARED SELF-CANCEL LOGS (22:00–23:00)',
        delayMs: 1300,
        timeLabel: '11:24 PM',
      },
      {
        threadId: 'sakshi',
        sender: 'them',
        text: 'Three emergency kiosk presses were cancelled by thumbprint before patrol dispatch:',
        delayMs: 1650,
        timeLabel: '11:24 PM',
        attachment: {
          id: 'att-node412',
          kind: 'log_audit',
          title: 'STATUS_RESOLVED · 3 Cleared Presses',
          subtitle: 'Tap the alert that took way too long to be a pocket bump.',
        },
      },
    ],
  },

  // Triggered when player flags Node 412 (37s) on the interactive log_audit card!
  after_clue_glitch: {
    id: 'after_clue_glitch',
    targetThread: 'nair',
    clockLabel: '11:36 PM',
    unlockClue: 'glitch-37s',
    nextHint: 'Prashanth Nair just texted you—decide how to handle him!',
    deliver: [
      {
        threadId: 'raghav',
        sender: 'them',
        text: '37 SECONDS at Node 412?! Nobody takes 37 seconds to cancel a pocket bump—somebody dragged her thumb back onto the glass!',
        delayMs: 700,
        timeLabel: '11:35 PM',
      },
      {
        threadId: 'nair',
        sender: 'them',
        text: 'Ms. Kavya. Our corridor cameras spotted your car near Node 412 behind the barricades.',
        delayMs: 1200,
        timeLabel: '11:36 PM',
      },
      {
        threadId: 'nair',
        sender: 'them',
        text: 'The 09:00 AM sovereign bond signing is tomorrow. Step away from the kiosk before I call patrol for trespassing.',
        delayMs: 1650,
        timeLabel: '11:36 PM',
      },
    ],
    choices: [
      {
        id: 'nair-smash',
        label: 'Smash the scanner glass to lock Hash 0x9F4A',
        previewText:
          'Too late, Nair. I just smashed the thumb scanner with my laptop—Alert 0x9F4A is permanently minted on-chain.',
        nextNodeId: 'act2_bescom_start',
        setFlags: ['minted_9f4a'],
      },
      {
        id: 'nair-bluff',
        label: 'Bluff him & sneak back to Raghav’s jeep',
        previewText:
          'Relax, Nair. Just looking for my sister’s lost cab receipt. Leaving Sector 4 now.',
        nextNodeId: 'act2_bescom_start',
        setFlags: ['bluffed_nair'],
      },
    ],
  },

  // =========================================================================
  // ACT 2: 01:05 AM — BESCOM 18.4 kW SPIKE & ANANYA'S VOICE MEMO
  // =========================================================================
  act2_bescom_start: {
    id: 'act2_bescom_start',
    targetThread: 'bescom',
    clockLabel: '01:05 AM',
    nextHint: 'Open BESCOM Live Grid and text a trace command for Node 412.',
    deliver: [
      {
        threadId: 'nair',
        sender: 'them',
        text: 'You think you’re clever, Kavya? Every CCTV cone on Harohalli Feeder is wiped. Good luck finding a ghost.',
        delayMs: 750,
        timeLabel: '01:02 AM',
      },
      {
        threadId: 'raghav',
        sender: 'them',
        text: 'Wait—cameras are blind, BUT Nava-Sima’s smart streetlamps jump from 40W to 110W whenever a heavy van passes!',
        delayMs: 1250,
        timeLabel: '01:05 AM',
      },
      {
        threadId: 'raghav',
        sender: 'them',
        text: 'I linked your phone to the public BESCOM Live Grid SMS bot. Ping it for 10:20 PM wattage spikes right now!',
        delayMs: 1650,
        timeLabel: '01:05 AM',
      },
      {
        threadId: 'bescom',
        sender: 'system',
        text: 'BESCOM PUBLIC TELEMETRY BOT READY · ENTER SECTOR OR NODE ID',
        delayMs: 1950,
        timeLabel: '01:05 AM',
      },
    ],
    choices: [
      {
        id: 'bescom-trace',
        label: 'Send: TRACE NODE 412 22:20',
        previewText: 'TRACE NODE 412 22:20',
        nextNodeId: 'bescom_returns_map',
      },
    ],
  },

  bescom_returns_map: {
    id: 'bescom_returns_map',
    targetThread: 'bescom',
    clockLabel: '01:12 AM',
    nextHint: 'Tap “Trace 18.4 kW Spike” on the BESCOM map card to lock Clue 2/4!',
    deliver: [
      {
        threadId: 'bescom',
        sender: 'them',
        text: 'ANOMALY MATCHED · 10:20 PM WATTAGE TRAIL (40W → 110W):',
        delayMs: 800,
        timeLabel: '01:12 AM',
        attachment: {
          id: 'att-bescom',
          kind: 'bescom_map',
          title: 'BESCOM Power Trail · 18.4 kW',
          subtitle: 'Node 412 → Spine 7 → Plot 9-E "Empty" Pump House',
          meta: 'Tap to lock Plot 9-E GPS coordinates',
        },
      },
    ],
  },

  // Triggered when player taps "Lock Plot 9-E" on the interactive BESCOM map card!
  after_clue_bescom: {
    id: 'after_clue_bescom',
    targetThread: 'ananya',
    clockLabel: '01:28 AM',
    unlockClue: 'bescom-trail',
    nextHint: 'Ananya just sent a whispered Voice Memo! Open Ananya ❤️ and play it.',
    deliver: [
      {
        threadId: 'ananya',
        sender: 'them',
        text: 'akka pls hurry',
        delayMs: 750,
        timeLabel: '01:28 AM',
      },
      {
        threadId: 'ananya',
        sender: 'them',
        delayMs: 1200,
        timeLabel: '01:28 AM',
        attachment: {
          id: 'att-voice',
          kind: 'voice_memo',
          title: 'Audio Message · 0:09',
          subtitle: 'Tap Play to listen & transcribe',
          transcript:
            '“Akka… I hid my spare phone in the ambulance seat… Plot 9-E warehouse… loud server fans… they’re wiping a black drive right now—”',
        },
      },
    ],
    choices: [
      {
        id: 'ananya-hold-on',
        label: '“Stay down! Raghav & Mahesh are breaching Plot 9-E!”',
        previewText:
          'Stay hidden inside the ambulance, Ananya! Raghav and Inspector Mahesh are outside Plot 9-E right now—we’re coming in!',
        nextNodeId: 'plot9e_raid_success',
      },
    ],
  },

  // =========================================================================
  // ACT 3: 03:20 AM — PLOT 9-E RESCUE & KENGERI DARSHINI NVMe DECRYPT
  // =========================================================================
  plot9e_raid_success: {
    id: 'plot9e_raid_success',
    targetThread: 'mahesh',
    clockLabel: '03:20 AM',
    nextHint: 'Open Inspector Mahesh’s chat and decrypt the NVMe drive over filter kaapi!',
    deliver: [
      {
        threadId: 'raghav',
        sender: 'them',
        text: 'GOT HER!! Ambulance doors open—Ananya has her inhaler and she’s safe on the way to Channapatna Hospital!',
        delayMs: 850,
        timeLabel: '02:15 AM',
      },
      {
        threadId: 'mahesh',
        sender: 'them',
        text: 'Namaskara Kavya. Inspector Mahesh here. I yanked the hot NVMe drive out of the Plot 9-E rack before Nair’s wiper finished.',
        delayMs: 1350,
        timeLabel: '03:20 AM',
      },
      {
        threadId: 'mahesh',
        sender: 'them',
        text: 'Sitting at Kengeri Darshini with filter kaapi. Here’s the encrypted dump—crack it open and tell me what we’re looking at.',
        delayMs: 1850,
        timeLabel: '03:20 AM',
        attachment: {
          id: 'att-nvme',
          kind: 'nvme_decrypt',
          title: 'DARK_MIRROR_KEY.enc (4.2 GB)',
          subtitle: 'Tap to decrypt 3 hidden sectors',
        },
      },
    ],
  },

  // Triggered when player decrypts the NVMe card!
  after_clue_mirror: {
    id: 'after_clue_mirror',
    targetThread: 'nair',
    clockLabel: '04:15 AM',
    unlockClue: 'dark-mirror',
    nextHint: 'Prashanth Nair sent a final threat/bribe. Stand your ground or fold?',
    deliver: [
      {
        threadId: 'mahesh',
        sender: 'them',
        text: 'Devre! Nine women locked at Banyan Ridge off Kanakapura Rd… and Siddharth Hegde hijacked 21 rural Sakshi nodes using Clause 11(c) cloud proxies?!',
        delayMs: 800,
        timeLabel: '04:12 AM',
      },
      {
        threadId: 'nair',
        sender: 'them',
        text: 'You got your sister back, Kavya. Be smart.',
        delayMs: 1300,
        timeLabel: '04:15 AM',
      },
      {
        threadId: 'nair',
        sender: 'them',
        text: 'Delete that NVMe dump right now. Take Ananya home, take ₹50 lakh quietly, and let Hegde sign at 9 AM. Otherwise you both vanish.',
        delayMs: 1750,
        timeLabel: '04:15 AM',
      },
    ],
    choices: [
      {
        id: 'nair-refuse',
        label: '“Keep your money. Dawn is in 4 hours.”',
        previewText:
          'Keep your ₹50 lakh, Nair. We found Banyan Ridge, we found Clause 11(c), and we’re waking up the rural trustees right now.',
        nextNodeId: 'act4_dawn_race',
      },
      {
        id: 'nair-fold',
        label: 'Accept the hush deal to keep Ananya safe',
        previewText:
          'Fine. Drive deleted. Just swear you’ll never touch Ananya again.',
        nextNodeId: 'ending_buried_in_green',
      },
    ],
  },

  ending_buried_in_green: {
    id: 'ending_buried_in_green',
    targetThread: 'sakshi',
    clockLabel: '09:00 AM',
    ending: 'BURIED_IN_GREEN',
    nextHint: 'Case closed — Buried in Green.',
    deliver: [
      {
        threadId: 'nair',
        sender: 'them',
        text: 'Wise choice, Kavya. Sleep well.',
        delayMs: 700,
        timeLabel: '04:20 AM',
      },
      {
        threadId: 'sakshi',
        sender: 'system',
        text: '09:00 AM · VIDHANA SOUDHA SOVEREIGN BOND SIGNED · ALL 42/42 NODES GREEN',
        delayMs: 1300,
        timeLabel: '09:00 AM',
      },
    ],
  },

  // =========================================================================
  // ACT 4: 06:15 AM — DR. SHANTA DEVI + THE CRITICAL BANYAN RIDGE CHOICE
  // =========================================================================
  act4_dawn_race: {
    id: 'act4_dawn_race',
    targetThread: 'shanta',
    clockLabel: '06:15 AM',
    nextHint: 'Message Dr. Shanta Devi in Tumakuru to wake the rural hardware keys!',
    deliver: [
      {
        threadId: 'raghav',
        sender: 'them',
        text: 'Super Kavya! Mahesh and I are driving toward Banyan Ridge right now. You message Dr. Shanta Devi in Tumakuru—we need 22 honest nodes to override Hegde’s proxies!',
        delayMs: 850,
        timeLabel: '06:12 AM',
      },
      {
        threadId: 'shanta',
        sender: 'them',
        text: 'Namaskara Kavya? Calling at 6 AM on a rainy morning—is everything alright?',
        delayMs: 1400,
        timeLabel: '06:15 AM',
      },
    ],
    choices: [
      {
        id: 'shanta-wake-keys',
        label: '“Madam, Hegde hijacked Node 19! Plug in your YubiKey!”',
        previewText:
          'Namaskara Madam! Siddharth Hegde spoofed 21 rural Sakshi nodes with cloud proxies. Please plug in your physical YubiKey on BSNL and alert Mandya & Kolar!',
        nextNodeId: 'shanta_plugs_keys',
      },
    ],
  },

  shanta_plugs_keys: {
    id: 'shanta_plugs_keys',
    targetThread: 'mahesh',
    clockLabel: '08:38 AM',
    unlockClue: 'rural-keys',
    honestNodes: 24,
    nextHint:
      'IMPORTANT: Tell Inspector Mahesh to raid Banyan Ridge FIRST—or check SAKSHI-ALERT to broadcast immediately!',
    deliver: [
      {
        threadId: 'shanta',
        sender: 'them',
        text: 'Ayyo, that crook Hegde! Namma college hardware key Godrej almirah alli ide, baa!',
        delayMs: 800,
        timeLabel: '08:25 AM',
      },
      {
        threadId: 'shanta',
        sender: 'them',
        text: 'Node 19 Tumakuru is LIVE on BSNL! Just rang Meenakshi in Mandya, Kolar Trust, and Chikkaballapur—all 4 rural YubiKeys are plugged in!',
        delayMs: 1400,
        timeLabel: '08:34 AM',
      },
      {
        threadId: 'sakshi',
        sender: 'system',
        text: 'QUORUM OVERRIDE REACHED · 24 / 42 HONEST NODES VERIFIED · READY TO BROADCAST CRIMSON BREACH',
        delayMs: 1850,
        timeLabel: '08:36 AM',
        attachment: {
          id: 'att-quorum',
          kind: 'quorum_broadcast',
          title: 'Vidhana Soudha Live Feed · 24/42 Ready',
          subtitle: 'Tap to push Block 0xE71C live and turn every display crimson.',
          meta: 'WARNING: Check if Banyan Ridge is cleared first!',
        },
      },
      {
        threadId: 'mahesh',
        sender: 'them',
        text: 'Kavya!! We’re right outside the Banyan Ridge gate! DON’T turn Vidhana Soudha red yet—if Nair sees the alarm, he’ll move the 9 women! Give us the go-ahead to breach FIRST!',
        delayMs: 2300,
        timeLabel: '08:38 AM',
      },
    ],
    choices: [
      {
        id: 'mahesh-raid-first',
        label: '“BREACH BANYAN RIDGE NOW! I’ll hold the red button!”',
        previewText:
          'Breach Banyan Ridge RIGHT NOW, Mahesh! I’m holding the crimson broadcast until you confirm all 9 women are safe!',
        nextNodeId: 'banyan_ridge_cleared',
        setFlags: ['banyan_cleared'],
      },
    ],
  },

  banyan_ridge_cleared: {
    id: 'banyan_ridge_cleared',
    targetThread: 'sakshi',
    clockLabel: '08:55 AM',
    setFlags: ['banyan_cleared'],
    nextHint: 'Banyan Ridge is CLEAR! Open SAKSHI-ALERT and tap Broadcast Breach to turn Vidhana Soudha RED!',
    deliver: [
      {
        threadId: 'mahesh',
        sender: 'them',
        text: 'GATE BREACHED!! All 9 women are out and safe! Prashanth Nair is in handcuffs!',
        delayMs: 950,
        timeLabel: '08:54 AM',
      },
      {
        threadId: 'raghav',
        sender: 'them',
        text: 'Bega maadi Kavya!! 5 minutes to 9 AM—open SAKSHI-ALERT and turn Vidhana Soudha CRIMSON!!',
        delayMs: 1450,
        timeLabel: '08:55 AM',
      },
    ],
  },

  ending_crimson_wall: {
    id: 'ending_crimson_wall',
    targetThread: 'sakshi',
    clockLabel: '08:58 AM',
    honestNodes: 24,
    ending: 'CRIMSON_WALL',
    nextHint: 'THE CRIMSON WALL — True Ending Achieved!',
    deliver: [
      {
        threadId: 'sakshi',
        sender: 'system',
        text: '🔴 BREACH LIVE · BLOCK 0xE71C PERMANENTLY LOCKED · VIDHANA SOUDHA WALL CRIMSON',
        delayMs: 450,
        timeLabel: '08:58 AM',
      },
      {
        threadId: 'ananya',
        sender: 'them',
        text: 'Akka!! Every TV in the hospital ward just turned bright RED! Hegde walked off stage! You did it!! ❤️',
        delayMs: 1100,
        timeLabel: '08:59 AM',
      },
      {
        threadId: 'raghav',
        sender: 'them',
        text: 'Sakkat aagide, Kavya!! Filter kaapi on me today—not a single green lie left in Nava-Sima.',
        delayMs: 1650,
        timeLabel: '08:59 AM',
      },
    ],
  },

  ending_half_truth: {
    id: 'ending_half_truth',
    targetThread: 'mahesh',
    clockLabel: '08:56 AM',
    honestNodes: 24,
    ending: 'HALF_TRUTH',
    nextHint: 'HALF-TRUTH — Vidhana Soudha turned red, but Banyan Ridge was evacuated.',
    deliver: [
      {
        threadId: 'sakshi',
        sender: 'system',
        text: '🔴 BREACH LIVE · BLOCK 0xE71C LOCKED · VIDHANA SOUDHA WALL CRIMSON',
        delayMs: 450,
        timeLabel: '08:56 AM',
      },
      {
        threadId: 'mahesh',
        sender: 'them',
        text: 'Kavya… you pushed it live too early. The crimson alert flashed on Nair’s phone—when we broke the gate, Banyan Ridge was already empty.',
        delayMs: 1150,
        timeLabel: '08:57 AM',
      },
    ],
  },
};
