import React, { useState } from 'react';
import {
  CheckCircle2,
  HardDrive,
  MapPin,
  Play,
  ShieldAlert,
  Square,
  Zap,
  AlertTriangle,
} from 'lucide-react';
import type { MessageAttachment } from '../messenger/types';
import { messengerAudio } from '../utils/audio';

interface AttachmentCardProps {
  attachment: MessageAttachment;
  solved: boolean;
  banyanCleared: boolean;
  onSolve: (attachmentId: string) => void;
}

const WAVEFORM_BARS = [
  6, 12, 18, 9, 22, 14, 24, 11, 16, 20, 8, 15, 23, 13, 19, 10, 17, 22, 9, 14, 18, 8, 12, 7,
];

export const AttachmentCard: React.FC<AttachmentCardProps> = ({
  attachment,
  solved,
  banyanCleared,
  onSolve,
}) => {
  const [wrongLogMsg, setWrongLogMsg] = useState<string | null>(null);
  const [playingVoice, setPlayingVoice] = useState(false);

  // 1) Apple Maps Location Pin Card
  if (attachment.kind === 'location') {
    return (
      <div className="mt-1.5 w-full max-w-[290px] overflow-hidden rounded-2xl border border-white/10 bg-[#1C1C1E]">
        <svg
          viewBox="0 0 280 112"
          className="block h-[112px] w-full bg-[#131A22]"
          role="img"
          aria-label="Map showing Node 412 on Harohalli Feeder"
        >
          {/* Subtle Apple Maps dark road grid */}
          <path d="M0 34 H280 M0 78 H280 M62 0 V112 M186 0 V112" stroke="#222E3D" strokeWidth="5" />
          <path d="M18 104 L145 52 L262 18" stroke="#2F4054" strokeWidth="7" fill="none" />
          <path d="M18 104 L145 52 L262 18" stroke="#0A84FF" strokeWidth="2" strokeDasharray="5 4" fill="none" />
          <circle cx="145" cy="52" r="22" fill="rgba(10, 132, 255, 0.22)" />
          <circle cx="145" cy="52" r="7" fill="#0A84FF" stroke="#FFFFFF" strokeWidth="2.5" />
        </svg>
        <div className="flex items-start gap-2.5 px-3.5 py-2.5">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0A84FF]" />
          <div className="min-w-0">
            <div className="text-[13px] font-semibold text-white truncate">{attachment.title}</div>
            <div className="text-[11px] text-zinc-400 leading-snug">{attachment.subtitle}</div>
            {attachment.meta && (
              <div className="mt-0.5 font-telemetry text-[10px] text-zinc-500">{attachment.meta}</div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 2) Interactive Cancelled Alarms Log Card (Chapter 1 -> Clue 1/4)
  if (attachment.kind === 'log_audit') {
    const rows = [
      { id: 'n104', label: 'Booth #104 · Bus Stop', secs: '5 sec', suspicious: false },
      { id: 'n219', label: 'Booth #219 · Tech Park', secs: '7 sec', suspicious: false },
      { id: 'n412', label: 'Booth #412 · Harohalli Hwy', secs: '37 sec · 10:19 PM', suspicious: true },
    ];

    return (
      <div className="mt-1.5 w-full max-w-[330px] rounded-2xl border border-emerald-500/30 bg-[#141A18] p-3.5 space-y-2.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-telemetry text-[11px] font-semibold text-emerald-400">
              {attachment.title}
            </span>
            {solved && (
              <span className="inline-flex items-center gap-1 font-telemetry text-[10px] text-emerald-400 font-semibold">
                <CheckCircle2 className="h-3.5 w-3.5" /> Clue 1/4
              </span>
            )}
          </div>
          <p className="text-[12px] text-zinc-400 mt-0.5">{attachment.subtitle}</p>
        </div>

        <div className="space-y-1.5">
          {rows.map((r) => {
            const highlighted = solved && r.suspicious;
            return (
              <button
                key={r.id}
                type="button"
                disabled={solved}
                onClick={() => {
                  if (r.suspicious) {
                    setWrongLogMsg(null);
                    onSolve(attachment.id);
                  } else {
                    setWrongLogMsg(
                      `${r.secs} is fast—probably an accidental bump. Look for the alarm that took way longer to cancel!`
                    );
                  }
                }}
                className={`w-full min-h-[44px] flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
                  highlighted
                    ? 'border-emerald-500 bg-emerald-500/20 text-white'
                    : solved
                    ? 'border-white/5 bg-white/[0.03] text-zinc-500'
                    : r.suspicious
                    ? 'border-amber-500/40 bg-amber-500/10 text-zinc-100 hover:border-amber-400 cursor-pointer'
                    : 'border-white/10 bg-[#1C2320] text-zinc-200 hover:border-white/25 cursor-pointer'
                }`}
              >
                <span className="font-telemetry text-[11.5px] font-medium">{r.label}</span>
                <span
                  className={`font-telemetry text-[11px] font-semibold whitespace-nowrap ${
                    r.suspicious ? 'text-amber-300' : 'text-zinc-400'
                  }`}
                >
                  {r.secs}
                </span>
              </button>
            );
          })}
        </div>

        {wrongLogMsg && <p className="text-[11.5px] text-amber-300">{wrongLogMsg}</p>}
      </div>
    );
  }

  // 3) Interactive Streetlight Power Trail Map Card (Chapter 2 -> Clue 2/4)
  if (attachment.kind === 'bescom_map') {
    return (
      <div className="mt-1.5 w-full max-w-[330px] overflow-hidden rounded-2xl border border-amber-500/35 bg-[#1B1710]">
        <svg
          viewBox="0 0 320 118"
          className="block h-[118px] w-full bg-[#120F0A]"
          role="img"
          aria-label="Streetlight trail leading to Old Pump House"
        >
          <polyline
            points="36,86 118,66 202,48 274,30"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="3"
            strokeDasharray="6 4"
          />
          <circle cx="36" cy="86" r="5" fill="#10B981" />
          <text x="42" y="104" textAnchor="middle" fill="#A1A1AA" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
            Booth #412
          </text>
          <circle cx="118" cy="66" r="5" fill="#F59E0B" />
          <text x="118" y="86" textAnchor="middle" fill="#D4D4D8" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
            Lamp 1
          </text>
          <circle cx="202" cy="48" r="5" fill="#F59E0B" />
          <text x="202" y="68" textAnchor="middle" fill="#D4D4D8" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
            Lamp 2
          </text>
          <circle cx="274" cy="30" r="14" fill="rgba(245, 158, 11, 0.22)" stroke="#F59E0B" strokeWidth="1.5" />
          <circle cx="274" cy="30" r="6" fill={solved ? '#10B981' : '#EF4444'} />
          <text x="255" y="14" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            OLD PUMP HOUSE
          </text>
        </svg>

        <div className="p-3.5 space-y-2.5">
          <div>
            <div className="flex items-center gap-1.5 text-[13px] font-semibold text-amber-200">
              <Zap className="h-4 w-4 text-amber-400 shrink-0" />
              <span>{attachment.title}</span>
            </div>
            <div className="text-[12px] text-zinc-400 mt-0.5">{attachment.subtitle}</div>
          </div>

          <button
            type="button"
            disabled={solved}
            onClick={() => onSolve(attachment.id)}
            className={`w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-semibold transition-colors ${
              solved
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-amber-500 text-zinc-950 hover:bg-amber-400 cursor-pointer'
            }`}
          >
            {solved ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>Warehouse Location Pinned (Clue 2/4)</span>
              </>
            ) : (
              <span>Pin Warehouse Location for Police</span>
            )}
          </button>
        </div>
      </div>
    );
  }

  // 4) Authentic iOS Voice Memo Audio Message Bubble
  if (attachment.kind === 'voice_memo') {
    const showTranscript = playingVoice || solved;
    return (
      <div className="mt-1 w-full max-w-[300px] rounded-2xl bg-[#262628] px-3.5 py-3 space-y-2.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label={playingVoice ? 'Stop audio message' : 'Play audio message'}
            onClick={() => {
              if (!playingVoice) {
                messengerAudio.playVoiceMemo();
                setPlayingVoice(true);
                onSolve(attachment.id);
                window.setTimeout(() => setPlayingVoice(false), 1800);
              } else {
                setPlayingVoice(false);
              }
            }}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0A84FF] text-white hover:bg-[#3398FF] transition-colors cursor-pointer"
          >
            {playingVoice ? (
              <Square className="h-4 w-4 fill-current" />
            ) : (
              <Play className="h-4 w-4 fill-current ml-0.5" />
            )}
          </button>

          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-[3px] h-6">
              {WAVEFORM_BARS.map((h, i) => (
                <span
                  key={i}
                  className={`w-[3px] rounded-full transition-colors ${
                    playingVoice || solved ? 'bg-[#0A84FF]' : 'bg-zinc-500'
                  }`}
                  style={{ height: `${h}px` }}
                />
              ))}
            </div>
            <div className="flex items-center justify-between font-telemetry text-[10px] text-zinc-400">
              <span>{playingVoice ? 'Playing…' : '0:09'}</span>
              <span>{solved ? 'Played' : 'Tap to listen'}</span>
            </div>
          </div>
        </div>

        {showTranscript && attachment.transcript && (
          <div className="rounded-xl bg-black/35 px-3 py-2 text-[12px] italic text-zinc-200 leading-relaxed border border-white/5">
            {attachment.transcript}
          </div>
        )}
      </div>
    );
  }

  // 5) Interactive Seized Hard Drive Unlock Card (Chapter 3 -> Clue 3/4)
  if (attachment.kind === 'nvme_decrypt') {
    return (
      <div className="mt-1.5 w-full max-w-[330px] rounded-2xl border border-indigo-400/35 bg-[#151724] p-3.5 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
            <HardDrive className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="font-telemetry text-[12px] font-semibold text-white truncate">
              {attachment.title}
            </div>
            <div className="text-[11.5px] text-zinc-400">{attachment.subtitle}</div>
          </div>
        </div>

        {solved ? (
          <div className="space-y-1.5 rounded-xl bg-black/40 p-2.5 border border-emerald-500/30">
            <div className="flex items-center justify-between font-telemetry text-[11px] text-emerald-400 font-semibold">
              <span>3 SECRET FILES UNLOCKED</span>
              <span>Clue 3/4</span>
            </div>
            <div className="text-[12px] text-zinc-200">
              • <strong className="text-white">9 Missing Women:</strong> Locked at Banyan Ridge farmhouse
            </div>
            <div className="text-[12px] text-zinc-200">
              • <strong className="text-white">The Mastermind:</strong> Developer Siddharth Hegde (9 AM contract)
            </div>
            <div className="text-[12px] text-zinc-200">
              • <strong className="text-white">Rigged Safety Board:</strong> He hijacked half the town servers so alarms stay hidden
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onSolve(attachment.id)}
            className="w-full min-h-[44px] rounded-xl bg-[#0A84FF] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#3398FF] transition-colors cursor-pointer"
          >
            Unlock Secret Files
          </button>
        )}
      </div>
    );
  }

  // 6) Final State Capitol Red Alarm Card (Chapter 4 -> Ending Choice!)
  return (
    <div className="mt-1.5 w-full max-w-[340px] rounded-2xl border border-red-500/45 bg-[#1D1214] p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-telemetry text-[11px] font-bold text-red-400">
            STATE CAPITOL · 24 / 42 TOWNS VERIFIED
          </div>
          <div className="text-[14px] font-semibold text-white mt-0.5">{attachment.title}</div>
        </div>
        <ShieldAlert className="h-5 w-5 text-red-400 shrink-0" />
      </div>

      {!solved && (
        <div
          className={`flex items-start gap-2 rounded-xl px-3 py-2 text-[12px] ${
            banyanCleared
              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
              : 'bg-amber-500/15 text-amber-200 border border-amber-500/30'
          }`}
        >
          {banyanCleared ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
          )}
          <span>
            {banyanCleared
              ? 'All 9 women are SAFE! Hit the red alarm now to expose Hegde live before 9 AM!'
              : 'WAIT: Read Inspector Mahesh’s text first! Sounding the alarm before police raid the farmhouse will tip off Nair.'}
          </span>
        </div>
      )}

      <button
        type="button"
        disabled={solved}
        onClick={() => onSolve(attachment.id)}
        className={`w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[13.5px] font-bold transition-colors ${
          solved
            ? 'bg-red-600/30 text-red-200 border border-red-500/50'
            : 'bg-red-600 text-white hover:bg-red-500 cursor-pointer shadow-[0_4px_20px_rgba(220,38,38,0.4)]'
        }`}
      >
        <ShieldAlert className="h-4 w-4" />
        <span>
          {solved ? 'Alarm Live — State Capitol Screens Red' : 'Sound Red Alarm — Expose Cover-Up'}
        </span>
      </button>
    </div>
  );
};
