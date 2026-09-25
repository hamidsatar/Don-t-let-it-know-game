import React from 'react';
import { Direction } from '../types/game';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, RotateCcw, Sparkles, Users } from 'lucide-react';
import { sound } from '../audio/audioEngine';

interface ControlsPadProps {
  onMove: (dir: Direction) => void;
  onFeint?: () => void;
  onSwitchCreature?: () => void;
  onRestart: () => void;
  onUndo?: () => void;
  feintsAllowed?: boolean;
  feintsRemaining?: number;
  hasMultipleCreatures?: boolean;
  activeCreatureName?: string;
  canUndo?: boolean;
}

export const ControlsPad: React.FC<ControlsPadProps> = ({
  onMove,
  onFeint,
  onSwitchCreature,
  onRestart,
  onUndo,
  feintsAllowed = false,
  feintsRemaining = 0,
  hasMultipleCreatures = false,
  activeCreatureName = 'Pip',
  canUndo = false,
}) => {
  const handleDirClick = (dir: Direction) => {
    sound.playTap();
    onMove(dir);
  };

  return (
    <div className="w-full max-w-[420px] mx-auto mt-2 px-3 flex flex-col items-center select-none">
      {/* Top action row: Feint, Switch Creature, Undo, Restart */}
      <div className="w-full flex items-center justify-between mb-2">
        {/* Feint / Trick Button */}
        {feintsAllowed ? (
          <button
            onClick={() => {
              if (feintsRemaining > 0 && onFeint) {
                sound.playFeint();
                onFeint();
              }
            }}
            disabled={feintsRemaining <= 0}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
              feintsRemaining > 0
                ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-lg shadow-violet-900/30 active:scale-95'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>FEINT</span>
            <span className="ml-1 bg-black/30 px-1.5 py-0.5 rounded-full text-[10px]">
              {feintsRemaining}
            </span>
          </button>
        ) : (
          <div className="w-20" />
        )}

        {/* Switch Creature if Dual */}
        {hasMultipleCreatures && onSwitchCreature && (
          <button
            onClick={() => {
              sound.playTap();
              onSwitchCreature();
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-sky-300 shadow-md active:scale-95"
          >
            <Users className="w-4 h-4" />
            <span>{activeCreatureName}</span>
          </button>
        )}

        {/* Undo and Restart buttons */}
        <div className="flex items-center gap-1.5">
          {onUndo && (
            <button
              onClick={() => {
                if (canUndo) {
                  sound.playTap();
                  onUndo();
                }
              }}
              disabled={!canUndo}
              aria-label="Undo"
              className={`p-2 rounded-xl border transition-all ${
                canUndo
                  ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200 active:scale-95'
                  : 'bg-slate-900/60 border-slate-800 text-slate-600 cursor-not-allowed'
              }`}
            >
              <RotateCcw className="w-4 h-4 scale-x-[-1]" />
            </button>
          )}

          <button
            onClick={() => {
              sound.playTap();
              onRestart();
            }}
            aria-label="Restart Level"
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 active:scale-95 shadow-md"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Cross D-Pad */}
      <div className="relative w-44 h-36 flex flex-col items-center justify-between">
        {/* UP */}
        <button
          onClick={() => handleDirClick('up')}
          className="w-13 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 active:bg-sky-600 border border-slate-700/80 shadow-md flex items-center justify-center text-slate-100 transition-transform active:scale-95 touch-manipulation"
          aria-label="Move Up"
        >
          <ArrowUp className="w-5 h-5" />
        </button>

        {/* MIDDLE ROW: LEFT, CENTER (REST), RIGHT */}
        <div className="w-full flex items-center justify-between px-1">
          <button
            onClick={() => handleDirClick('left')}
            className="w-13 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 active:bg-sky-600 border border-slate-700/80 shadow-md flex items-center justify-center text-slate-100 transition-transform active:scale-95 touch-manipulation"
            aria-label="Move Left"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          {/* Center decorative hub */}
          <div className="w-9 h-9 rounded-full bg-slate-900/80 border border-slate-800 flex items-center justify-center shadow-inner">
            <div className="w-2.5 h-2.5 rounded-full bg-sky-400/40" />
          </div>

          <button
            onClick={() => handleDirClick('right')}
            className="w-13 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 active:bg-sky-600 border border-slate-700/80 shadow-md flex items-center justify-center text-slate-100 transition-transform active:scale-95 touch-manipulation"
            aria-label="Move Right"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>

        {/* DOWN */}
        <button
          onClick={() => handleDirClick('down')}
          className="w-13 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 active:bg-sky-600 border border-slate-700/80 shadow-md flex items-center justify-center text-slate-100 transition-transform active:scale-95 touch-manipulation"
          aria-label="Move Down"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
      </div>

      {/* Tiny keyboard hints for desktop users */}
      <div className="mt-2 text-[10px] text-slate-500 flex items-center gap-2 select-none">
        <span>WASD / Arrow Keys</span>
        <span>·</span>
        <span>Space: Feint</span>
        <span>·</span>
        <span>R: Restart</span>
      </div>
    </div>
  );
};
