import React from 'react';
import { Lock, MessageCircle } from 'lucide-react';

interface LockScreenIntroProps {
  onUnlock: () => void;
}

export const LockScreenIntro: React.FC<LockScreenIntroProps> = ({ onUnlock }) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lockscreen-title"
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[radial-gradient(ellipse_at_top,_#1B2845_0%,_#0A0D14_55%,_#000000_100%)] px-5 py-10 sm:py-14 text-white"
    >
      {/* Top iOS Lock Screen Clock */}
      <div className="flex flex-col items-center text-center">
        <Lock className="h-4 w-4 text-zinc-400 mb-2" aria-hidden="true" />
        <div className="text-[14px] font-medium text-zinc-300">
          Friday Night · Bengaluru
        </div>
        <div className="mt-1 text-[68px] sm:text-[78px] font-bold leading-none tracking-tight text-white tabular-nums">
          11:15
        </div>
      </div>

      {/* Center Story Hook & iMessage Notification Preview */}
      <div className="w-full max-w-[400px] space-y-5">
        {/* Authentic iOS Notification Card */}
        <div className="rounded-2xl border border-white/15 bg-[#23252B]/85 p-4 backdrop-blur-md shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-pink-600 text-xs font-bold text-white">
              AN
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[14px] font-semibold text-white">Ananya ❤️</span>
                <span className="text-[11px] text-zinc-400">10:19 PM</span>
              </div>
              <p className="mt-0.5 text-[13px] text-zinc-200 leading-snug">
                Ignore that! Accidentally bumped the street panic button. Took a cab home.
              </p>
            </div>
          </div>
        </div>

        {/* Crystal-Clear 3-Second Premise for Brand-New Players */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 text-center space-y-2">
          <h1
            id="lockscreen-title"
            className="text-[19px] font-bold tracking-tight text-white"
          >
            The Unbreakable Ledger
          </h1>
          <p className="text-[14px] leading-relaxed text-zinc-300">
            You are <strong className="text-white">Kavya</strong>. Your little sister{' '}
            <strong className="text-white">Ananya</strong> never came home—and she left her
            asthma inhaler on her pillow.
          </p>
          <p className="text-[13px] text-zinc-400">
            Text your contacts, tap interactive clues inside messages, and uncover what
            happened before morning.
          </p>
        </div>
      </div>

      {/* Single Primary Unlock Button */}
      <div className="w-full max-w-[400px] flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={onUnlock}
          className="w-full min-h-[52px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0A84FF] px-6 py-3.5 text-[15.5px] font-semibold text-white shadow-[0_8px_30px_rgba(10,132,255,0.4)] hover:bg-[#3398FF] transition-colors cursor-pointer"
        >
          <MessageCircle className="h-5 w-5" />
          <span>Unlock &amp; Open Messages</span>
        </button>
        <div className="h-1 w-28 rounded-full bg-white/25" aria-hidden="true" />
      </div>
    </div>
  );
};
