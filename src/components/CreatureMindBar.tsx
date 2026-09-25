import React from 'react';
import { CreatureFace } from './CreatureFace';
import { CreatureMood, CreaturePersonality, LevelDefinition } from '../types/game';

interface CreatureMindBarProps {
  level: LevelDefinition;
  mood: CreatureMood;
  personality?: CreaturePersonality;
  thoughtSymbol: string | null;
  tricksInLevel: number;
  recentMoves: string[];
}

export const CreatureMindBar: React.FC<CreatureMindBarProps> = ({
  level,
  mood,
  personality = 'curious',
  thoughtSymbol,
  tricksInLevel,
  recentMoves,
}) => {
  const getMoodTitle = () => {
    switch (mood) {
      case 'predicting':
        return 'PREDICTING';
      case 'tricked':
        return 'TRICKED!';
      case 'thinking':
        return 'OBSERVING';
      case 'happy':
        return 'DELIGHTED';
      case 'surprised':
        return 'CONFUSED!';
      default:
        return 'AWARE';
    }
  };

  return (
    <div className="w-full max-w-[420px] mx-auto mb-2 px-3 py-1.5 bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800 shadow-lg flex items-center justify-between">
      {/* Left: Avatar with animated face */}
      <div className="flex items-center gap-2">
        <CreatureFace
          mood={mood}
          personality={personality}
          thoughtSymbol={thoughtSymbol}
          size={42}
        />
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span
              className={`text-xs font-black tracking-wider uppercase transition-colors ${
                mood === 'tricked'
                  ? 'text-pink-400'
                  : mood === 'predicting'
                  ? 'text-violet-400'
                  : 'text-sky-400'
              }`}
            >
              {getMoodTitle()}
            </span>
            {tricksInLevel > 0 && (
              <span className="text-[10px] font-bold text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded-full">
                ✨ x{tricksInLevel}
              </span>
            )}
          </div>

          {/* Visual memory trail (last 3-4 moves as arrows) */}
          <div className="flex items-center gap-1 mt-0.5 min-h-[16px]">
            {recentMoves.length === 0 ? (
              <span className="text-[10px] text-slate-500 font-mono">No moves yet</span>
            ) : (
              recentMoves.slice(-4).map((dir, i) => (
                <span
                  key={i}
                  className="text-xs text-slate-300 bg-slate-800/80 px-1 rounded border border-slate-700/50"
                >
                  {dir === 'up'
                    ? '⬆️'
                    : dir === 'down'
                    ? '⬇️'
                    : dir === 'left'
                    ? '⬅️'
                    : '➡️'}
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Right: Tutorial Cue / Chapter Rule Hint (Language-light) */}
      <div className="flex flex-col items-end">
        {level.tutorialCue ? (
          <div className="flex items-center gap-1 bg-slate-800/80 px-2 py-1 rounded-xl border border-slate-700/60 shadow-sm animate-pulse">
            {level.tutorialCue.map((icon, idx) => (
              <span key={idx} className="text-sm">
                {icon}
              </span>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-1 text-[11px] font-mono text-slate-400">
            <span className="w-2 h-2 rounded-full bg-violet-400 animate-ping inline-block" />
            <span>CREATURE ACTIVE</span>
          </div>
        )}
      </div>
    </div>
  );
};
