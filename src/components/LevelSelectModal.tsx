import React, { useState } from 'react';
import { X, Lock, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { LevelDefinition } from '../types/game';
import { CHAPTER_CONFIGS, getLevel } from '../levels/levelData';
import { sound } from '../audio/audioEngine';

interface LevelSelectModalProps {
  levels?: LevelDefinition[];
  currentLevelId: number;
  unlockedLevel: number;
  completedLevels: Record<number, { stars: number; bestMoves: number }>;
  onSelectLevel: (id: number) => void;
  onClose: () => void;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  currentLevelId,
  unlockedLevel,
  completedLevels,
  onSelectLevel,
  onClose,
}) => {
  // Current active chapter (0-indexed)
  const currentChapterIdx = Math.floor((currentLevelId - 1) / 25);
  const maxUnlockedChapterIdx = Math.floor((unlockedLevel - 1) / 25);

  const [activeChapter, setActiveChapter] = useState(() => currentChapterIdx);

  const chapterConfig = CHAPTER_CONFIGS[activeChapter] || {
    chapter: activeChapter + 1,
    title: `SECTOR ${activeChapter + 1}`,
    subtitle: 'Tactical Mind Trials',
  };

  const startLevel = activeChapter * 25 + 1;
  const chapterLevels: LevelDefinition[] = [];
  for (let i = 0; i < 25; i++) {
    chapterLevels.push(getLevel(startLevel + i));
  }

  // Next is available if next chapter has been reached by the player
  const canGoNext = activeChapter < maxUnlockedChapterIdx;
  const canGoPrev = activeChapter > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h2 className="text-lg font-black text-slate-100 tracking-tight">LEVEL SELECT</h2>
            <div className="text-xs text-sky-400 font-semibold uppercase">
              CHAPTER {chapterConfig.chapter} · {chapterConfig.title}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chapter Carousel Navigator - NO TOTAL DISPLAYED */}
        <div className="flex items-center justify-between py-2 px-1 text-xs">
          <button
            onClick={() => {
              if (canGoPrev) {
                sound.playTap();
                setActiveChapter((c) => c - 1);
              }
            }}
            disabled={!canGoPrev}
            className={`p-1.5 rounded-lg border flex items-center gap-1 ${
              canGoPrev
                ? 'bg-slate-800 border-slate-700 text-slate-200 active:scale-95 cursor-pointer'
                : 'opacity-30 border-transparent text-slate-600 cursor-not-allowed'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>PREV</span>
          </button>

          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            CHAPTER {activeChapter + 1}
          </span>

          <button
            onClick={() => {
              if (canGoNext) {
                sound.playTap();
                setActiveChapter((c) => c + 1);
              }
            }}
            disabled={!canGoNext}
            className={`p-1.5 rounded-lg border flex items-center gap-1 ${
              canGoNext
                ? 'bg-slate-800 border-slate-700 text-slate-200 active:scale-95 cursor-pointer'
                : 'opacity-30 border-transparent text-slate-600 cursor-not-allowed'
            }`}
          >
            <span>NEXT</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* 25 Level Buttons Grid */}
        <div className="grid grid-cols-5 gap-2.5 py-3 overflow-y-auto">
          {chapterLevels.map((lvl) => {
            const isUnlocked = lvl.id <= unlockedLevel;
            const completion = completedLevels[lvl.id];
            const isCurrent = lvl.id === currentLevelId;

            return (
              <button
                key={lvl.id}
                onClick={() => {
                  if (isUnlocked) {
                    sound.playTap();
                    onSelectLevel(lvl.id);
                  }
                }}
                disabled={!isUnlocked}
                className={`relative aspect-square rounded-2xl flex flex-col items-center justify-center p-1 transition-all ${
                  isCurrent
                    ? 'ring-2 ring-sky-400 bg-sky-500/20 border border-sky-400'
                    : isUnlocked
                    ? 'bg-slate-800 hover:bg-slate-700 active:scale-95 border border-slate-700 text-slate-100 shadow-md cursor-pointer'
                    : 'bg-slate-950/60 border border-slate-800/40 text-slate-600 cursor-not-allowed'
                }`}
              >
                {!isUnlocked ? (
                  <Lock className="w-4 h-4 text-slate-600" />
                ) : (
                  <>
                    <span className="text-sm font-black">{lvl.id}</span>
                    <div className="flex items-center gap-0.5 mt-1">
                      {[1, 2, 3].map((starIdx) => (
                        <Star
                          key={starIdx}
                          className={`w-2.5 h-2.5 ${
                            completion && starIdx <= completion.stars
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
