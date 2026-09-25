import React, { useEffect } from 'react';
import { Star, ArrowRight, RotateCcw, Flame, Sparkles } from 'lucide-react';
import { CreatureFace } from './CreatureFace';
import { sound } from '../audio/audioEngine';

interface WinModalProps {
  levelId: number;
  stars: number;
  moves: number;
  parMoves: number;
  tricks: number;
  isLastLevel: boolean;
  coinsEarned?: number;
  streak?: number;
  streakBonus?: number;
  isFirstWinOfDay?: boolean;
  onNext: () => void;
  onReplay: () => void;
  onMenu: () => void;
}

export const WinModal: React.FC<WinModalProps> = ({
  levelId,
  stars,
  moves,
  parMoves,
  tricks,
  isLastLevel,
  coinsEarned = 20,
  streak = 1,
  streakBonus = 0,
  isFirstWinOfDay = false,
  onNext,
  onReplay,
  onMenu,
}) => {
  useEffect(() => {
    sound.playVictory();
    setTimeout(() => sound.playCoin(), 300);
    if (stars >= 3) {
      setTimeout(() => sound.playStar(3), 500);
    }
  }, [stars]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-700/80 rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center">
        {/* Cute happy creature */}
        <div className="mb-2">
          <CreatureFace mood="happy" size={72} color="#38bdf8" />
        </div>

        {/* Level Clear header */}
        <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 tracking-tight">
          LEVEL {levelId} COMPLETE
        </h2>

        {/* 3 Stars with glow */}
        <div className="flex items-center gap-2 my-3">
          {[1, 2, 3].map((starNum) => (
            <Star
              key={starNum}
              className={`w-10 h-10 transition-all duration-500 ${
                starNum <= stars
                  ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_14px_rgba(251,191,36,0.9)] scale-110 animate-bounce'
                  : 'text-slate-700 fill-slate-800'
              }`}
            />
          ))}
        </div>

        {/* Star Criteria Breakdown */}
        <div className="w-full bg-slate-950/70 p-2.5 rounded-2xl border border-slate-800 space-y-1 text-left text-xs mb-3">
          <div className="flex items-center justify-between text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className={stars >= 1 ? 'text-amber-400' : 'text-slate-600'}>⭐</span>
              <span>Reached Goal</span>
            </span>
            <span className="text-[10px] text-emerald-400 font-bold">✓</span>
          </div>

          <div className="flex items-center justify-between text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className={stars >= 2 ? 'text-amber-400' : 'text-slate-600'}>⭐</span>
              <span>Target Moves ({moves} / {parMoves})</span>
            </span>
            <span className="text-[10px] font-bold">
              {moves <= parMoves ? <span className="text-emerald-400">✓</span> : <span className="text-slate-500">-</span>}
            </span>
          </div>

          <div className="flex items-center justify-between text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className={stars >= 3 ? 'text-amber-400' : 'text-slate-600'}>⭐</span>
              <span>Zero Creature Anticipation</span>
            </span>
            <span className="text-[10px] font-bold">
              {stars >= 3 ? <span className="text-emerald-400">✓</span> : <span className="text-slate-500">-</span>}
            </span>
          </div>
        </div>

        {/* Virtual Coins & Streaks Reward Card */}
        <div className="w-full bg-gradient-to-r from-amber-500/10 via-yellow-500/15 to-amber-500/10 p-3 rounded-2xl border border-amber-500/30 flex items-center justify-between mb-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-2xl animate-spin-slow">🪙</span>
            <div className="text-left">
              <div className="font-black text-amber-300 text-sm">+{coinsEarned} Virtual Coins</div>
              <div className="text-[10px] text-slate-400">
                {isFirstWinOfDay ? 'First win bonus (+50)!' : 'Level completion reward'}
              </div>
            </div>
          </div>

          {streak > 1 && (
            <div className="flex items-center gap-1 bg-orange-500/20 px-2 py-1 rounded-xl border border-orange-500/40 text-orange-300 font-black text-xs">
              <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400" />
              <span>x{streak} STREAK</span>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="w-full flex flex-col gap-2 mt-1">
          <button
            onClick={onNext}
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-sky-600/30 active:scale-98 transition-transform cursor-pointer"
          >
            <span>CONTINUE</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="w-full grid grid-cols-2 gap-2">
            <button
              onClick={onReplay}
              className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-700 active:scale-98 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>REPLAY</span>
            </button>

            <button
              onClick={onMenu}
              className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center border border-slate-700 active:scale-98 cursor-pointer"
            >
              LEVELS
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
