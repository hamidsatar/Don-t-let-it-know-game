import React from 'react';
import { X, Infinity as InfinityIcon, Play, Trophy } from 'lucide-react';
import { CreatureFace } from './CreatureFace';

interface EndlessModalProps {
  highScore: number;
  isUnlocked: boolean;
  onStart: () => void;
  onClose: () => void;
}

export const EndlessModal: React.FC<EndlessModalProps> = ({
  highScore,
  isUnlocked,
  onStart,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl flex flex-col text-center">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <InfinityIcon className="w-5 h-5 text-fuchsia-400" />
            <h2 className="text-base font-black text-slate-100 tracking-tight">ENDLESS MODE</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Endless Creature */}
        <div className="my-4 flex flex-col items-center">
          <CreatureFace mood="predicting" size={64} thoughtSymbol="♾️" color="#a855f7" />
          <h3 className="text-base font-black text-slate-100 mt-2">Infinite Psychological Gauntlet</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-[260px]">
            Survive as many procedurally shifting puzzles as you can while the creature accumulates memory of your exact playstyle!
          </p>
        </div>

        {/* High Score Card */}
        <div className="p-3 bg-slate-800/60 rounded-2xl border border-slate-700/50 flex items-center justify-between my-2 text-xs">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <span className="text-slate-300 font-bold">Personal Record</span>
          </div>
          <span className="text-lg font-black text-amber-300 font-mono">
            {highScore} {highScore === 1 ? 'Round' : 'Rounds'}
          </span>
        </div>

        {/* Action button */}
        <button
          onClick={onStart}
          className="mt-4 w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-violet-900/40 active:scale-98 transition-transform"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>START ENDLESS RUN</span>
        </button>
      </div>
    </div>
  );
};
