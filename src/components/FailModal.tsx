import React from 'react';
import { RotateCcw } from 'lucide-react';
import { CreatureFace } from './CreatureFace';

interface FailModalProps {
  reason?: string;
  onRetry: () => void;
  onMenu: () => void;
}

export const FailModal: React.FC<FailModalProps> = ({
  reason = 'CREATURE PREDICTED YOU',
  onRetry,
  onMenu,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in select-none">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center">
        {/* Smug predicting creature */}
        <div className="mb-3">
          <CreatureFace mood="predicting" size={68} thoughtSymbol="👁️" />
        </div>

        {/* Title */}
        <h2 className="text-xl font-black text-rose-400 tracking-tight">
          {reason}
        </h2>

        {/* Visual tip (Language light: e.g. 🔀 🎭 ⚡) */}
        <div className="my-4 flex items-center gap-2 px-3 py-1.5 bg-slate-800/80 rounded-xl border border-slate-700/60 text-slate-400 text-xs">
          <span>💡</span>
          <span>Trick its memory with a different pattern!</span>
        </div>

        {/* Buttons */}
        <div className="w-full flex flex-col gap-2">
          <button
            onClick={onRetry}
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-rose-900/40 active:scale-98 transition-transform"
          >
            <RotateCcw className="w-4 h-4" />
            <span>TRY AGAIN</span>
          </button>

          <button
            onClick={onMenu}
            className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs border border-slate-700 active:scale-98"
          >
            LEVELS
          </button>
        </div>
      </div>
    </div>
  );
};
