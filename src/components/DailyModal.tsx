import React from 'react';
import { X, Calendar, Play, CheckCircle2, Flame, Award } from 'lucide-react';
import { CreatureFace } from './CreatureFace';

interface DailyModalProps {
  dateStr: string;
  isCompletedToday: boolean;
  todayMoves?: number;
  streak: number;
  onPlayDaily: () => void;
  onClose: () => void;
}

export const DailyModal: React.FC<DailyModalProps> = ({
  dateStr,
  isCompletedToday,
  todayMoves,
  streak,
  onPlayDaily,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl flex flex-col text-center">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-black text-slate-100 tracking-tight">DAILY CHALLENGE</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Date and Creature */}
        <div className="my-4 flex flex-col items-center">
          <CreatureFace mood={isCompletedToday ? 'happy' : 'predicting'} size={60} thoughtSymbol="📅" />
          <div className="text-xs font-mono text-amber-400 mt-2 font-bold">{dateStr}</div>
          <h3 className="text-base font-black text-slate-100 mt-0.5">The Daily Conundrum</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-[260px]">
            A unique deterministic puzzle calibrated for today. Everyone gets the exact same layout!
          </p>
        </div>

        {/* Streak and Completion card */}
        <div className="w-full grid grid-cols-2 gap-2 my-2 text-xs">
          <div className="p-3 bg-slate-800/60 rounded-2xl border border-slate-700/50 flex flex-col items-center">
            <div className="flex items-center gap-1 text-orange-400 mb-1 font-bold">
              <Flame className="w-4 h-4" />
              <span>Streak</span>
            </div>
            <span className="text-lg font-black text-slate-100">{streak} Days</span>
          </div>

          <div className="p-3 bg-slate-800/60 rounded-2xl border border-slate-700/50 flex flex-col items-center">
            <div className="flex items-center gap-1 text-sky-400 mb-1 font-bold">
              <Award className="w-4 h-4" />
              <span>Status</span>
            </div>
            <span className="text-xs font-bold text-slate-200 mt-1">
              {isCompletedToday ? `✅ Solved (${todayMoves} moves)` : '⏳ Unsolved'}
            </span>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={onPlayDaily}
          className="mt-4 w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-900/40 active:scale-98 transition-transform"
        >
          {isCompletedToday ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>PLAY AGAIN</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-white" />
              <span>START CHALLENGE</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
