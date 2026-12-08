import type { ClueMeta, ContactId, ContactProfile, EndingId, StoryNode } from './types';

export const CONTACTS: Record<ContactId, ContactProfile> = {
  ananya: {
    id: 'ananya',
    name: 'Ananya ❤️',
    initials: 'AN',
    subtitle: 'Your Little Sister · iMessage',
    channel: 'iMessage',
    avatarBg: 'from-rose-500 to-pink-600',
    pinned: true,
  },
  raghav: {
    id: 'raghav',
    name: 'Officer Raghav',
    initials: 'OR',
    subtitle: 'Local Police · Family Friend',
    channel: 'iMessage',
    avatarBg: 'from-sky-500 to-blue-600',
    pinned: true,
  },
  sakshi: {
    id: 'sakshi',
    name: 'City Safety Board',
    initials: 'CS',
    subtitle: 'Public Emergency Alert System · SMS',
    channel: 'Text Message · SMS',
    avatarBg: 'from-emerald-500 to-teal-600',
  },
  nair: {
    id: 'nair',
    name: 'Prashanth Nair',
    initials: 'PN',
    subtitle: 'Private Security Chief · Unknown Number',
    channel: 'iMessage',
    avatarBg: 'from-slate-500 to-zinc-700',
  },
  bescom: {
    id: 'bescom',
    name: 'Power Grid Bot',
    initials: 'PG',
    subtitle: 'Bengaluru Electric Company · SMS',
    channel: 'Text Message · SMS',
    avatarBg: 'from-amber-500 to-orange-600',
  },
  mahesh: {
    id: 'mahesh',
    name: 'Inspector Mahesh',
    initials: 'IM',
    subtitle: 'Highway Police Inspector · iMessage',
    channel: 'iMessage',
    avatarBg: 'from-indigo-500 to-blue-700',
  },
  shanta: {
    id: 'shanta',
    name: 'Dr. Shanta Devi',
    initials: 'SD',
    subtitle: 'Rural Town Trustee · Safety Network',
    channel: 'iMessage',
    avatarBg: 'from-violet-500 to-purple-700',
    pinned: true,
  },
};

export const CLUE_CATALOG: ClueMeta[] = [
  {
    id: 'glitch-37s',
    title: 'Fake Cancel at Panic Booth #412',
    shortDetail: 'Her SOS alarm took 37 seconds to cancel—someone forced her thumb onto the screen.',
    source: 'City Safety Logs',
  },
  {
    id: 'bescom-trail',
    title: 'Streetlight Trail to Old Pump House',
    shortDetail: 'Motion-sensing streetlights lit up all the way from Booth #412 to an "empty" warehouse.',
    source: 'Electric Company Map',
  },
  {
    id: 'dark-mirror',
    title: 'The Secret Hard Drive',
    shortDetail: 'Developer Siddharth Hegde rigged the safety board to hide 9 kidnapped women before his 9 AM deal.',
    source: 'Seized Warehouse Drive',
  },
  {
    id: 'rural-keys',
    title: 'Town Backup Keys Online',
    shortDetail: 'Four rural towns plugged in their physical keys—24 of 42 towns now outvote Hegde’s fake servers.',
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
    title: 'The Red Wall',
    kannada: 'Everyone Saved · Truth Exposed',
    summary:
      'Inspector Mahesh raided Banyan Ridge farmhouse in time—all 9 women and your sister Ananya are safe, security chief Nair is in handcuffs, and every public screen at the State Capitol just flashed bright RED before Siddharth Hegde could sign his deal.',
    accent: 'crimson',
  },
  HALF_TRUTH: {
    badge: 'BITTERSWEET ENDING · 08:56 AM',
    title: 'Exposed Too Soon',
    kannada: 'Deal Stopped · Farmhouse Empty',
    summary:
      'Every screen at the State Capitol turned red and Siddharth Hegde’s deal collapsed live on TV. But sounding the alarm before Inspector Mahesh raided Banyan Ridge tipped off Nair—the farmhouse was empty when police broke in.',
    accent: 'amber',
  },
  BURIED_IN_GREEN: {
    badge: 'BAD ENDING · 09:00 AM',
    title: 'Buried in Silence',
    kannada: 'The Cover-Up Succeeded',
    summary:
      'At 9:00 AM, Siddharth Hegde signed his massive city deal beneath a spotless green safety board. Ananya is home, but the 9 women at Banyan Ridge vanished without a trace. Replay and refuse Nair’s bribe.',
    accent: 'emerald',
  },
};

/**
 * Plain-English, zero-jargon branching iMessage mystery.
 * Every concept is introduced naturally in conversation so a brand-new player
 * who knows nothing about the story understands immediately.
 */
export const STORY_NODES: Record<string, StoryNode> = {
  // =========================================================================
  // ACT 1: 11:15 PM — ANANYA IS MISSING & THE 37-SECOND CANCEL
  // =========================================================================
  ananya_ask_inhaler: {
    id: 'ananya_ask_inhaler',
    targetThread: 'raghav',
    clockLabel: '11:18 PM',
    nextHint: 'Open Officer Raghav’s text—he’s checking the police station monitors.',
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
        text: 'Hey Kavya, I just checked the highway police station for you.',
        delayMs: 900,
        timeLabel: '11:18 PM',
      },
      {
        threadId: 'raghav',
        sender: 'them',
        text: 'The city’s new public safety board is 100% green tonight—zero emergency alerts from Harohalli Highway. Are you sure she didn’t just stay over at a friend’s place?',
        delayMs: 1450,
        timeLabel: '11:18 PM',
      },
    ],
    choices: [
      {
        id: 'raghav-inhaler',
        label: '“She left her asthma inhaler on her pillow. Something’s wrong.”',
        previewText:
          'Raghav, she left her asthma inhaler on her pillow—and she never texts me without calling me sis. That 10:19 text wasn’t her.',
        nextNodeId: 'raghav_pulls_logs',
      },
      {
        id: 'raghav-hidden-logs',
        label: '“Don’t check active alarms—check the CANCELLED ones.”',
        previewText:
          'Her text said she "accidentally bumped the panic button." Pull the list of cancelled alarms from tonight—right now!',
        nextNodeId: 'raghav_pulls_logs',
      },
    ],
  },

  raghav_pulls_logs: {
    id: 'raghav_pulls_logs',
    targetThread: 'sakshi',
    clockLabel: '11:24 PM',
    nextHint: 'Open City Safety Board and tap the suspicious alert to find Clue 1 of 4.',
    deliver: [
      {
        threadId: 'raghav',
        sender: 'them',
        text: 'Wait… she left her inhaler? Okay, hold on. Let me forward you tonight’s list of self-cancelled street panic buttons.',
        delayMs: 850,
        timeLabel: '11:24 PM',
      },
      {
        threadId: 'sakshi',
        sender: 'system',
        text: 'FORWARDED BY OFFICER RAGHAV · CANCELLED STREET ALARMS (10:00–11:00 PM)',
        delayMs: 1300,
        timeLabel: '11:24 PM',
      },
      {
        threadId: 'sakshi',
        sender: 'them',
        text: 'Three street panic buttons were pressed and then cancelled by thumbprint before police were called. Spot the suspicious one:',
        delayMs: 1700,
        timeLabel: '11:24 PM',
        attachment: {
          id: 'att-node412',
          kind: 'log_audit',
          title: 'Cancelled Emergency Alarms (3)',
          subtitle: 'An accidental bump is cancelled in 5–7 seconds. Tap the one that took way too long.',
        },
      },
    ],
  },

  // Triggered when player flags Booth #412 (37 seconds) on the interactive card!
  after_clue_glitch: {
    id: 'after_clue_glitch',
    targetThread: 'nair',
    clockLabel: '11:36 PM',
    unlockClue: 'glitch-37s',
    nextHint: 'An unknown security chief just texted you—decide how to respond.',
    deliver: [
      {
        threadId: 'raghav',
        sender: 'them',
        text: '37 SECONDS at Booth #412?! Nobody takes 37 seconds to cancel an accidental bump—somebody dragged her back and forced her thumb onto the glass!',
        delayMs: 700,
        timeLabel: '11:35 PM',
      },
      {
        threadId: 'nair',
        sender: 'them',
        text: 'Ms. Kavya. I run private security for the new Nava-Sima Highway project. Our cameras see your car parked beside Panic Booth #412.',
        delayMs: 1200,
        timeLabel: '11:36 PM',
      },
      {
        threadId: 'nair',
        sender: 'them',
        text: 'Our company signs a huge city contract at 9:00 AM tomorrow—we don’t need false alarms tonight. Leave now before I have you arrested for trespassing.',
        delayMs: 1700,
        timeLabel: '11:36 PM',
      },
    ],
    choices: [
      {
        id: 'nair-smash',
        label: 'Hit the alarm & smash the scanner so they can’t cancel it',
        previewText:
          'Too late, Nair. I just triggered the panic button and smashed the thumb scanner—now this alert is locked on the public record.',
        nextNodeId: 'act2_bescom_start',
        setFlags: ['minted_9f4a'],
      },
      {
        id: 'nair-bluff',
        label: 'Play dumb & slip back to Officer Raghav’s patrol jeep',
        previewText:
          'Relax, I was just looking for my sister’s dropped phone. Leaving the highway now.',
        nextNodeId: 'act2_bescom_start',
        setFlags: ['bluffed_nair'],
      },
    ],
  },

  // =========================================================================
  // ACT 2: 01:05 AM — FOLLOWING THE STREETLIGHTS TO THE WAREHOUSE
  // =========================================================================
  act2_bescom_start: {
    id: 'act2_bescom_start',
    targetThread: 'bescom',
    clockLabel: '01:05 AM',
    nextHint: 'Open Power Grid Bot and ask it to trace the streetlights from 10:20 PM.',
    deliver: [
      {
        threadId: 'nair',
        sender: 'them',
        text: 'Smart move, Kavya. Just so you know, every traffic camera on this road was wiped clean. Good luck chasing a ghost.',
        delayMs: 750,
        timeLabel: '01:02 AM',
      },
      {
        threadId: 'raghav',
        sender: 'them',
        text: 'Wait—I have an idea! Even with the cameras wiped, the highway’s smart streetlights automatically brighten whenever a heavy van drives underneath.',
        delayMs: 1250,
        timeLabel: '01:05 AM',
      },
      {
        threadId: 'raghav',
        sender: 'them',
        text: 'I connected your phone to the electric company’s public grid bot. Ask it which streetlights lit up right after 10:19 PM!',
        delayMs: 1700,
        timeLabel: '01:05 AM',
      },
      {
        threadId: 'bescom',
        sender: 'system',
        text: 'BENGALURU POWER GRID BOT · READY FOR STREETLIGHT TRACE',
        delayMs: 2000,
        timeLabel: '01:05 AM',
      },
    ],
    choices: [
      {
        id: 'bescom-trace',
        label: 'Ask bot: Trace streetlight spikes from Booth #412 at 10:20 PM',
        previewText: 'TRACE STREETLIGHTS FROM BOOTH 412 AT 10:20 PM',
        nextNodeId: 'bescom_returns_map',
      },
    ],
  },

  bescom_returns_map: {
    id: 'bescom_returns_map',
    targetThread: 'bescom',
    clockLabel: '01:12 AM',
    nextHint: 'Tap “Pin Warehouse Location” on the map card to find Clue 2 of 4.',
    deliver: [
      {
        threadId: 'bescom',
        sender: 'them',
        text: 'MATCH FOUND · A heavy vehicle triggered a chain of bright streetlights—ending inside an "abandoned" water pump house using massive electricity:',
        delayMs: 800,
        timeLabel: '01:12 AM',
        attachment: {
          id: 'att-bescom',
          kind: 'bescom_map',
          title: 'Streetlight Trail → Old Pump House',
          subtitle: 'Booth #412 → Service Road → Plot 9-E Pump House (Huge Power Draw)',
          meta: 'Tap to send GPS coordinates to police',
        },
      },
    ],
  },

  // Triggered when player taps the BESCOM map card!
  after_clue_bescom: {
    id: 'after_clue_bescom',
    targetThread: 'ananya',
    clockLabel: '01:28 AM',
    unlockClue: 'bescom-trail',
    nextHint: 'Ananya just sent a whispered Voice Note! Open Ananya ❤️ and press Play.',
    deliver: [
      {
        threadId: 'ananya',
        sender: 'them',
        text: 'sis please hurry',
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
          title: 'Voice Message · 0:09',
          subtitle: 'Tap Play to listen & read transcript',
          transcript:
            '“Sis… I hid my backup phone under the seat of a white van… I’m locked inside an old pump house… it’s full of humming computers and they’re erasing a black hard drive right now—”',
        },
      },
    ],
    choices: [
      {
        id: 'ananya-hold-on',
        label: '“Stay hidden! Police are breaking into the pump house right now!”',
        previewText:
          'Stay hidden inside the van, Ananya! Officer Raghav and highway police are right outside the pump house—they’re breaking in now!',
        nextNodeId: 'plot9e_raid_success',
      },
    ],
  },

  // =========================================================================
  // ACT 3: 03:20 AM — ANANYA RESCUED & THE SECRET HARD DRIVE
  // =========================================================================
  plot9e_raid_success: {
    id: 'plot9e_raid_success',
    targetThread: 'mahesh',
    clockLabel: '03:20 AM',
    nextHint: 'Ananya is safe! Open Inspector Mahesh’s text to unlock the seized hard drive.',
    deliver: [
      {
        threadId: 'raghav',
        sender: 'them',
        text: 'WE GOT HER!! We broke open the van doors—Ananya has her inhaler and she’s safe at the hospital right now!',
        delayMs: 850,
        timeLabel: '02:15 AM',
      },
      {
        threadId: 'mahesh',
        sender: 'them',
        text: 'Hello Kavya, Inspector Mahesh here from Highway Police. Before Nair’s men could wipe the room, I pulled this black hard drive straight out of their server rack.',
        delayMs: 1350,
        timeLabel: '03:20 AM',
      },
      {
        threadId: 'mahesh',
        sender: 'them',
        text: 'We’re grabbing coffee at Kengeri while my team recovers the password. Open the file below—this is way bigger than just your sister.',
        delayMs: 1850,
        timeLabel: '03:20 AM',
        attachment: {
          id: 'att-nvme',
          kind: 'nvme_decrypt',
          title: 'SEIZED_DRIVE_FILES.locked',
          subtitle: 'Tap to unlock the 3 hidden files found at the pump house',
        },
      },
    ],
  },

  // Triggered when player decrypts the hard drive card!
  after_clue_mirror: {
    id: 'after_clue_mirror',
    targetThread: 'nair',
    clockLabel: '04:15 AM',
    unlockClue: 'dark-mirror',
    nextHint: 'Prashanth Nair just sent a bribe and a threat. Refuse him or take the deal?',
    deliver: [
      {
        threadId: 'mahesh',
        sender: 'them',
        text: 'My god… 9 other missing women are locked at a farmhouse called Banyan Ridge! And developer Siddharth Hegde secretly hijacked half of the city’s 42 safety-board servers so the public screen stays green until his 9 AM contract signing!',
        delayMs: 850,
        timeLabel: '04:12 AM',
      },
      {
        threadId: 'nair',
        sender: 'them',
        text: 'You got your sister back, Kavya. Don’t be a hero.',
        delayMs: 1350,
        timeLabel: '04:15 AM',
      },
      {
        threadId: 'nair',
        sender: 'them',
        text: 'Delete those hard drive files right now. Take Ananya home, take ₹50 lakh quietly, and let Hegde sign his deal at 9 AM. Keep digging and you both disappear.',
        delayMs: 1800,
        timeLabel: '04:15 AM',
      },
    ],
    choices: [
      {
        id: 'nair-refuse',
        label: '“Keep your money. We’re exposing everything before 9 AM.”',
        previewText:
          'Keep your bribe, Nair. We know about the 9 women at Banyan Ridge, and we’re going to override your fake safety board before 9 AM.',
        nextNodeId: 'act4_dawn_race',
      },
      {
        id: 'nair-fold',
        label: 'Take the hush money to keep Ananya safe',
        previewText:
          'Fine. I deleted the files. Just swear you’ll leave my sister alone forever.',
        nextNodeId: 'ending_buried_in_green',
      },
    ],
  },

  ending_buried_in_green: {
    id: 'ending_buried_in_green',
    targetThread: 'sakshi',
    clockLabel: '09:00 AM',
    ending: 'BURIED_IN_GREEN',
    nextHint: 'Case closed — Buried in Silence.',
    deliver: [
      {
        threadId: 'nair',
        sender: 'them',
        text: 'Smart girl. Have a safe drive home.',
        delayMs: 700,
        timeLabel: '04:20 AM',
      },
      {
        threadId: 'sakshi',
        sender: 'system',
        text: '09:00 AM · STATE CAPITOL DEAL SIGNED · ALL 42 SAFETY SCREENS SHOW GREEN',
        delayMs: 1300,
        timeLabel: '09:00 AM',
      },
    ],
  },

  // =========================================================================
  // ACT 4: 06:15 AM — WAKING THE RURAL TOWNS & THE FINAL DECISION
  // =========================================================================
  act4_dawn_race: {
    id: 'act4_dawn_race',
    targetThread: 'shanta',
    clockLabel: '06:15 AM',
    nextHint: 'Text Dr. Shanta Devi—she can plug in the rural backup keys to override Hegde’s fake board!',
    deliver: [
      {
        threadId: 'raghav',
        sender: 'them',
        text: 'Good call! Mahesh and I are racing to Banyan Ridge farmhouse to rescue the 9 women. Meanwhile, text Dr. Shanta Devi—she oversees the rural town safety servers!',
        delayMs: 850,
        timeLabel: '06:12 AM',
      },
      {
        threadId: 'raghav',
        sender: 'them',
        text: 'Right now only 20 of the 42 towns are honest. If she plugs in just 2 more physical backup keys (22+), we win the majority and can turn the State Capitol safety board RED before 9 AM!',
        delayMs: 1350,
        timeLabel: '06:13 AM',
      },
      {
        threadId: 'shanta',
        sender: 'them',
        text: 'Good morning Kavya—a text at 6 AM in this rain? Officer Raghav told me you need our town’s emergency key?',
        delayMs: 1850,
        timeLabel: '06:15 AM',
      },
    ],
    choices: [
      {
        id: 'shanta-wake-keys',
        label: '“Please plug in your physical backup key and call the nearby towns!”',
        previewText:
          'Dr. Shanta, developer Siddharth Hegde hijacked the rural servers online to hide 9 kidnapped women! Please plug in your town’s physical backup key and call the neighboring trustees right now!',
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
      'CRITICAL CHOICE: Tell Inspector Mahesh to raid the farmhouse FIRST—or open City Safety Board to sound the alarm right away!',
    deliver: [
      {
        threadId: 'shanta',
        sender: 'them',
        text: 'That crook Hegde!! Our backup key is locked in the college safe—give me ten minutes!',
        delayMs: 800,
        timeLabel: '08:25 AM',
      },
      {
        threadId: 'shanta',
        sender: 'them',
        text: 'Done!! Our town is back online, and I just called three neighboring trustees—4 rural towns plugged in their physical keys! You now have 24 of 42 honest towns!',
        delayMs: 1400,
        timeLabel: '08:34 AM',
      },
      {
        threadId: 'sakshi',
        sender: 'system',
        text: 'MAJORITY REACHED · 24 OF 42 TOWNS VERIFIED · READY TO TURN STATE CAPITOL SCREENS RED',
        delayMs: 1850,
        timeLabel: '08:36 AM',
        attachment: {
          id: 'att-quorum',
          kind: 'quorum_broadcast',
          title: 'State Capitol Live Board · 24/42 Ready',
          subtitle: 'Tap to expose the cover-up live on every public screen before the 9 AM signing.',
          meta: 'WARNING: Check Inspector Mahesh’s text first!',
        },
      },
      {
        threadId: 'mahesh',
        sender: 'them',
        text: 'Kavya!! We’re right outside the Banyan Ridge farmhouse gate! WAIT—don’t turn the State Capitol screens red yet! If Nair sees the alarm, he’ll move the 9 women! Give us the go-ahead to break in FIRST!',
        delayMs: 2300,
        timeLabel: '08:38 AM',
      },
    ],
    choices: [
      {
        id: 'mahesh-raid-first',
        label: '“BREAK IN NOW! I’ll hold the red alarm until the women are safe!”',
        previewText:
          'Break down the gate RIGHT NOW, Inspector! I won’t touch the red alarm until you confirm all 9 women are safe!',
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
    nextHint: 'All 9 women are SAFE! Open City Safety Board and hit the red alarm before 9:00 AM!',
    deliver: [
      {
        threadId: 'mahesh',
        sender: 'them',
        text: 'WE’RE IN!! All 9 women are out and safe! Security chief Prashanth Nair is in handcuffs!',
        delayMs: 950,
        timeLabel: '08:54 AM',
      },
      {
        threadId: 'raghav',
        sender: 'them',
        text: 'HURRY KAVYA!! 5 minutes to 9 AM—open City Safety Board and turn the State Capitol screens bright RED!!',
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
    nextHint: 'THE RED WALL — True Ending Achieved!',
    deliver: [
      {
        threadId: 'sakshi',
        sender: 'system',
        text: '🔴 EMERGENCY EXPOSED · EVERY SCREEN AT THE STATE CAPITOL JUST TURNED BRIGHT RED',
        delayMs: 450,
        timeLabel: '08:58 AM',
      },
      {
        threadId: 'ananya',
        sender: 'them',
        text: 'Sis!! Every TV in the hospital ward just flashed bright RED! Hegde walked straight off stage! You saved everyone!! ❤️',
        delayMs: 1100,
        timeLabel: '08:59 AM',
      },
      {
        threadId: 'raghav',
        sender: 'them',
        text: 'You did it, Kavya!! Filter coffee is on me today—not a single fake green light left in the city.',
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
    nextHint: 'EXPOSED TOO SOON — Deal stopped, but Banyan Ridge was evacuated.',
    deliver: [
      {
        threadId: 'sakshi',
        sender: 'system',
        text: '🔴 EMERGENCY EXPOSED · STATE CAPITOL SCREENS TURNED RED',
        delayMs: 450,
        timeLabel: '08:56 AM',
      },
      {
        threadId: 'mahesh',
        sender: 'them',
        text: 'Kavya… you hit the alarm too early. The red alert flashed on Nair’s phone—when we broke through the gate, the farmhouse was already empty.',
        delayMs: 1150,
        timeLabel: '08:57 AM',
      },
    ],
  },
};
