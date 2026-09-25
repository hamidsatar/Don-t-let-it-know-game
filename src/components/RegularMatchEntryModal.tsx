import React, { useState } from 'react';
import { Swords, Coins, AlertCircle, CheckCircle, ShieldAlert } from 'lucide-react';
import { sound } from '../audio/audioEngine';

interface RegularMatchEntryModalProps {
  isOpen: boolean;
  matchTitle?: string;
  entryFee: number;
  playerCoins: number;
  winnerReward: number;
  onConfirm: () => void;
  onCancel: () => void;
  onEarnCoins?: () => void;
}

export const RegularMatchEntryModal: React.FC<RegularMatchEntryModalProps> = ({
  isOpen,
  matchTitle = 'REGULAR MATCH',
  entryFee,
  playerCoins,
  winnerReward,
  onConfirm,
  onCancel,
  onEarnCoins,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const hasEnoughCoins = playerCoins >= entryFee;

  const handleEnterMatch = () => {
    if (!hasEnoughCoins || isSubmitting) return;
    setIsSubmitting(true);
    sound.playTap();
    onConfirm();
    // Reset after a brief timeout to avoid duplicate clicks
    setTimeout(() => setIsSubmitting(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-700/80 rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center">
        {/* Match Icon Header */}
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-sky-500/20 mb-3">
          <Swords className="w-7 h-7" />
        </div>

        {/* Title */}
        <h2 className="text-xl font-black text-slate-100 tracking-tight uppercase">
          {matchTitle}
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Competitive Virtual Arena Match
        </p>

        {/* Entry Fee & Balance Card */}
        <div className="w-full bg-slate-950/70 border border-slate-800 rounded-2xl p-4 my-4 space-y-3 text-left">
          {/* Entry Fee */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">
              Entry Fee
            </span>
            <span className="text-sm font-black text-amber-400 flex items-center gap-1 font-mono">
              <span>🪙</span>
              <span>{entryFee} Coins</span>
            </span>
          </div>

          <div className="h-px bg-slate-800/80 w-full" />

          {/* Player Balance */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">
              Your Balance
            </span>
            <span
              className={`text-sm font-black flex items-center gap-1 font-mono ${
                hasEnoughCoins ? 'text-slate-100' : 'text-rose-400'
              }`}
            >
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span>{playerCoins} Coins</span>
            </span>
          </div>

          <div className="h-px bg-slate-800/80 w-full" />

          {/* Outcome terms */}
          <div className="space-y-1.5 pt-1 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-300 font-medium">If You Win:</span>
              <span className="font-bold text-emerald-400">Reward: 🪙 {winnerReward}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300 font-medium">If You Lose:</span>
              <span className="text-slate-400 text-[11px]">Entry fee is consumed.</span>
            </div>
          </div>
        </div>

        {/* Notice: Virtual Coins Only */}
        <div className="w-full mb-4 px-3 py-1.5 bg-slate-800/50 rounded-xl border border-slate-700/50 flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
          <ShieldAlert className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <span>In-game virtual currency only · No real money</span>
        </div>

        {/* Insufficient coins prompt */}
        {!hasEnoughCoins && (
          <div className="w-full bg-rose-950/40 border border-rose-500/30 rounded-2xl p-3 mb-3 text-center text-xs text-rose-300 flex items-center justify-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>
              Insufficient balance! Need 🪙 {entryFee - playerCoins} more coins.
            </span>
          </div>
        )}

        {/* Buttons */}
        <div className="w-full flex flex-col gap-2">
          {hasEnoughCoins ? (
            <button
              onClick={handleEnterMatch}
              disabled={isSubmitting}
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 disabled:opacity-50 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-sky-600/30 active:scale-98 transition-transform cursor-pointer"
            >
              <CheckCircle className="w-4 h-4" />
              <span>{isSubmitting ? 'ENTERED...' : 'ENTER MATCH'}</span>
            </button>
          ) : (
            onEarnCoins && (
              <button
                onClick={() => {
                  sound.playTap();
                  onEarnCoins();
                }}
                className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-98 transition-transform cursor-pointer"
              >
                <span>EARN COINS (CAMPAIGN)</span>
              </button>
            )
          )}

          <button
            onClick={() => {
              sound.playTap();
              onCancel();
            }}
            className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs border border-slate-700 active:scale-98 cursor-pointer"
          >
            CANCEL
          </button>
        </div>
      </div>
    </div>
  );
};
