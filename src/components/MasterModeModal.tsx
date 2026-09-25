import React, { useState } from 'react';
import { X, Sparkles, Lock, Trophy, Play, CheckCircle2 } from 'lucide-react';
import { MasterChallenge } from '../types/game';
import { saveSystem } from '../storage/saveSystem';
import { sound } from '../audio/audioEngine';

interface MasterModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectChallenge: (challenge: MasterChallenge) => void;
}

export const MasterModeModal: React.FC<MasterModeModalProps> = ({
  isOpen,
  onClose,
  onSelectChallenge,
}) => {
  const [challenges, setChallenges] = useState<MasterChallenge[]>(() =>
    saveSystem.getMasterChallenges()
  );
  const highestLevel = saveSystem.getHighestUnlockedLevel();

  if (!isOpen) return null;

  const completedCount = challenges.filter((c) => c.completed).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/85 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-lg bg-slate-900 border border-purple-500/40 rounded-3xl p-5 sm:p-6 shadow-2xl relative flex flex-col max-h-[90vh]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800/80 hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-purple-500/20">
            <Sparkles className="w-6 h-6 text-purple-200" />
          </div>
          <div>
            <h2 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-300 to-indigo-300 tracking-tight">
              MASTER CHALLENGES
            </h2>
            <p className="text-xs text-slate-400">
              Endgame trials for seasoned tricksters • {completedCount}/10 Mastered
            </p>
          </div>
        </div>

        {/* Master info header banner */}
        <div className="bg-purple-950/40 p-3 rounded-2xl border border-purple-500/30 mb-4 flex items-center justify-between text-xs">
          <div>
            <div className="font-bold text-purple-200">Expert Master Trials</div>
            <div className="text-[10px] text-purple-400">
              Unique modifier rules & massive coin rewards (+150 🪙 each)
            </div>
          </div>
          <div className="text-right">
            <div className="font-black text-amber-400 text-sm">🪙 1,500 Coins</div>
            <div className="text-[9px] text-slate-400">Prize Pool</div>
          </div>
        </div>

        {/* Challenges List */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {challenges.map((c, idx) => {
            const isUnlocked = highestLevel >= 50 || c.unlocked; // Available to intermediate & advanced players

            return (
              <div
                key={c.id}
                className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                  c.completed
                    ? 'bg-emerald-950/20 border-emerald-500/40'
                    : isUnlocked
                    ? 'bg-slate-950/60 border-purple-500/30 hover:border-purple-500/60'
                    : 'bg-slate-950/30 border-slate-800 opacity-60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center font-black text-sm border shadow-inner ${
                      c.completed
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : isUnlocked
                        ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                        : 'bg-slate-800 text-slate-500 border-slate-700'
                    }`}
                  >
                    {c.completed ? '✓' : `M${idx + 1}`}
                  </div>
                  <div>
                    <div className="font-bold text-slate-100 text-sm flex items-center gap-2">
                      <span>{c.title}</span>
                      <span className="text-[9px] uppercase font-black bg-purple-500/20 text-purple-300 border border-purple-500/30 px-1.5 py-0.5 rounded">
                        {c.badge}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">{c.description}</div>
                    <div className="text-[10px] text-amber-400 font-bold mt-1">
                      Reward: 🪙 {c.rewardCoins} Virtual Coins
                    </div>
                  </div>
                </div>

                <div>
                  {c.completed ? (
                    <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-xl border border-emerald-500/30">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>CLEAR</span>
                    </div>
                  ) : isUnlocked ? (
                    <button
                      onClick={() => {
                        sound.playTap();
                        onSelectChallenge(c);
                        onClose();
                      }}
                      className="py-2 px-3.5 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-extrabold text-xs rounded-xl shadow-md shadow-purple-600/20 cursor-pointer flex items-center gap-1 active:scale-95 transition-transform"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>START</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1 text-[10px] text-slate-500">
                      <Lock className="w-3.5 h-3.5" />
                      <span>LOCKED</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
