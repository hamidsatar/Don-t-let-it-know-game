import React from 'react';
import { X, Award, Zap, Compass, Sparkles, Brain, Eye } from 'lucide-react';
import { PlayerStats } from '../types/game';
import { CreatureFace } from './CreatureFace';

interface StatsModalProps {
  stats: PlayerStats;
  onClose: () => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({ stats, onClose }) => {
  // Calculate dominant direction
  const dirs = stats.directions;
  const totalDirs = dirs.up + dirs.down + dirs.left + dirs.right || 1;
  let dominantDir = 'Right';
  let maxDirCount = dirs.right;

  if (dirs.left > maxDirCount) {
    dominantDir = 'Left';
    maxDirCount = dirs.left;
  }
  if (dirs.up > maxDirCount) {
    dominantDir = 'Up';
    maxDirCount = dirs.up;
  }
  if (dirs.down > maxDirCount) {
    dominantDir = 'Down';
    maxDirCount = dirs.down;
  }

  const dominantPercent = Math.round((maxDirCount / totalDirs) * 100);

  // Trickster Rating
  const trickRate =
    stats.tricksPulled + stats.timesPredicted > 0
      ? Math.round(
          (stats.tricksPulled / (stats.tricksPulled + stats.timesPredicted)) * 100
        )
      : 50;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl flex flex-col max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-pink-400" />
            <h2 className="text-base font-black text-slate-100 tracking-tight">
              CREATURE'S BEHAVIOR DOSSIER
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cute Observer Avatar */}
        <div className="flex items-center gap-3 my-4 p-3 bg-slate-800/40 rounded-2xl border border-slate-700/50">
          <CreatureFace mood="thinking" size={48} thoughtSymbol="📊" />
          <div>
            <div className="text-xs font-bold text-slate-200">The Creature's Assessment:</div>
            <div className="text-xs text-sky-400 font-mono">
              {trickRate > 65
                ? 'Elusive Trickster (Hard to predict)'
                : trickRate < 35
                ? 'Habitual Nomad (Very predictable)'
                : 'Balanced Explorer (Adapting nicely)'}
            </div>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          {/* Dominant Direction */}
          <div className="p-3 bg-slate-800/50 rounded-2xl border border-slate-700/40">
            <div className="flex items-center gap-1.5 text-slate-400 mb-1">
              <Compass className="w-3.5 h-3.5 text-sky-400" />
              <span>Favorite Vector</span>
            </div>
            <div className="text-base font-black text-slate-100">{dominantDir}</div>
            <div className="text-[10px] text-slate-400">{dominantPercent}% of total steps</div>
          </div>

          {/* Deception Rate */}
          <div className="p-3 bg-slate-800/50 rounded-2xl border border-slate-700/40">
            <div className="flex items-center gap-1.5 text-slate-400 mb-1">
              <Sparkles className="w-3.5 h-3.5 text-pink-400" />
              <span>Trick Success</span>
            </div>
            <div className="text-base font-black text-pink-400">{trickRate}%</div>
            <div className="text-[10px] text-slate-400">{stats.tricksPulled} total bamboozles</div>
          </div>

          {/* Reaction Rhythm */}
          <div className="p-3 bg-slate-800/50 rounded-2xl border border-slate-700/40">
            <div className="flex items-center gap-1.5 text-slate-400 mb-1">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Speed Bias</span>
            </div>
            <div className="text-sm font-bold text-slate-100">
              {stats.fastTapsCount > stats.slowTapsCount ? '⚡ Rapid Tapper' : '🧘 Methodical Thinker'}
            </div>
            <div className="text-[10px] text-slate-400">
              {stats.fastTapsCount} sprints / {stats.slowTapsCount} pauses
            </div>
          </div>

          {/* Creature Predictions */}
          <div className="p-3 bg-slate-800/50 rounded-2xl border border-slate-700/40">
            <div className="flex items-center gap-1.5 text-slate-400 mb-1">
              <Eye className="w-3.5 h-3.5 text-violet-400" />
              <span>Predicted</span>
            </div>
            <div className="text-base font-black text-violet-300">
              {stats.timesPredicted}
            </div>
            <div className="text-[10px] text-slate-400">Times creature anticipated you</div>
          </div>
        </div>

        {/* Overall Completion */}
        <div className="mt-3 p-3 bg-slate-800/50 rounded-2xl border border-slate-700/40 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            <span className="text-slate-300 font-bold">Campaign Progress</span>
          </div>
          <div className="font-mono text-amber-300 font-bold">
            {stats.levelsCompleted} Completed · ⭐ {stats.starsEarned}
          </div>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="mt-4 w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 active:scale-98"
        >
          CLOSE
        </button>
      </div>
    </div>
  );
};
