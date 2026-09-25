import React, { useState } from 'react';
import { X, Trophy, Check, Gift } from 'lucide-react';
import { Achievement } from '../types/game';
import { saveSystem } from '../storage/saveSystem';
import { sound } from '../audio/audioEngine';

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClaimed?: () => void;
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  isOpen,
  onClose,
  onClaimed,
}) => {
  const [achievements, setAchievements] = useState<Achievement[]>(() =>
    saveSystem.getAchievements()
  );
  const [coins, setCoins] = useState(() => saveSystem.getCoins());

  if (!isOpen) return null;

  const handleClaim = (id: string) => {
    const success = saveSystem.claimAchievement(id);
    if (success) {
      sound.playCoin();
      sound.playVictory();
      setAchievements(saveSystem.getAchievements());
      setCoins(saveSystem.getCoins());
      onClaimed?.();
    }
  };

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/85 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-3xl p-5 sm:p-6 shadow-2xl relative flex flex-col max-h-[90vh]">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800/80 hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/20">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-100 tracking-tight">ACHIEVEMENTS</h2>
            <p className="text-xs text-slate-400">
              {unlockedCount} of {achievements.length} Unlocked
            </p>
          </div>
        </div>

        {/* Total Coins Bar */}
        <div className="flex items-center justify-between bg-slate-950/70 p-3 rounded-2xl border border-slate-800 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl animate-spin-slow">🪙</span>
            <div>
              <div className="text-base font-black text-amber-400">{coins} Virtual Coins</div>
              <div className="text-[10px] text-slate-400">Claim coins by mastering challenges</div>
            </div>
          </div>
          <div className="text-[10px] uppercase font-bold text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-full border border-slate-700">
            VIRTUAL REWARDS
          </div>
        </div>

        {/* Achievements List */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {achievements.map((ach) => {
            const progress = ach.progress ?? 0;
            const percent = Math.min(100, Math.floor((progress / ach.target) * 100));
            const canClaim = ach.unlocked && !ach.claimed;

            return (
              <div
                key={ach.id}
                className={`p-3.5 rounded-2xl border transition-all ${
                  ach.claimed
                    ? 'bg-slate-950/40 border-slate-800 opacity-80'
                    : canClaim
                    ? 'bg-gradient-to-r from-amber-500/10 via-yellow-500/10 to-amber-500/10 border-amber-500/50 shadow-lg shadow-amber-500/10 animate-pulse'
                    : 'bg-slate-950/60 border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-2xl shrink-0 shadow-inner">
                      {ach.icon}
                    </div>
                    <div>
                      <div className="font-bold text-slate-100 text-sm flex items-center gap-2">
                        <span>{ach.title}</span>
                        <span
                          className={`text-[9px] uppercase font-black px-1.5 py-0.5 rounded ${
                            ach.tier === 'easy'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : ach.tier === 'medium'
                              ? 'bg-sky-500/20 text-sky-300'
                              : ach.tier === 'hard'
                              ? 'bg-orange-500/20 text-orange-300'
                              : 'bg-purple-500/20 text-purple-300'
                          }`}
                        >
                          {ach.tier}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">{ach.description}</div>

                      {/* Progress bar */}
                      <div className="w-44 mt-2">
                        <div className="flex justify-between text-[10px] text-slate-500 mb-0.5 font-mono">
                          <span>
                            {progress} / {ach.target}
                          </span>
                          <span>{percent}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                          <div
                            className={`h-full transition-all duration-300 rounded-full ${
                              ach.unlocked ? 'bg-amber-400' : 'bg-sky-500'
                            }`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action / Status */}
                  <div className="shrink-0 pt-1">
                    {ach.claimed ? (
                      <div className="flex items-center gap-1 text-[11px] font-bold text-slate-500 bg-slate-900 px-2.5 py-1 rounded-xl border border-slate-800">
                        <Check className="w-3.5 h-3.5" />
                        <span>CLAIMED</span>
                      </div>
                    ) : canClaim ? (
                      <button
                        onClick={() => handleClaim(ach.id)}
                        className="py-1.5 px-3 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 cursor-pointer flex items-center gap-1 active:scale-95 transition-transform"
                      >
                        <Gift className="w-3.5 h-3.5" />
                        <span>CLAIM 🪙 {ach.rewardCoins}</span>
                      </button>
                    ) : (
                      <div className="text-[11px] font-bold text-slate-500 font-mono">
                        🪙 {ach.rewardCoins}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
