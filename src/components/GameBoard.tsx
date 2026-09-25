import React, { useRef, useState, useEffect } from 'react';
import {
  LevelDefinition,
  CreatureState,
  GoalState,
  Direction,
  MovingObstacle,
  SwitchGate,
  FadingTile,
  ColorPad,
} from '../types/game';
import { CreatureFace } from './CreatureFace';

interface GameBoardProps {
  level: LevelDefinition;
  creatures: CreatureState[];
  activeCreatureId: string;
  goals: GoalState[];
  movingObstacles: MovingObstacle[];
  switches: SwitchGate[];
  fadingTiles: FadingTile[];
  colorPads: ColorPad[];
  predictedTile: { x: number; y: number } | null;
  feintActive: boolean;
  onTileClick: (x: number, y: number) => void;
  onSwipe: (dir: Direction) => void;
  onSwitchCreature: (id: string) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  level,
  creatures,
  activeCreatureId,
  goals,
  movingObstacles,
  switches,
  fadingTiles,
  colorPads,
  predictedTile,
  feintActive,
  onTileClick,
  onSwipe,
  onSwitchCreature,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const activeCreature = creatures.find((c) => c.id === activeCreatureId) || creatures[0];

  // Touch Swipe Handling
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const endX = e.changedTouches[0].clientX;
    const endY = e.changedTouches[0].clientY;
    const dx = endX - touchStartRef.current.x;
    const dy = endY - touchStartRef.current.y;
    touchStartRef.current = null;

    const minSwipeDist = 28;
    if (Math.abs(dx) > Math.abs(dy)) {
      if (Math.abs(dx) > minSwipeDist) {
        onSwipe(dx > 0 ? 'right' : 'left');
      }
    } else {
      if (Math.abs(dy) > minSwipeDist) {
        onSwipe(dy > 0 ? 'down' : 'up');
      }
    }
  };

  // Determine if a tile is orthogonally adjacent to active creature
  const isAdjacent = (x: number, y: number) => {
    if (!activeCreature) return false;
    const dx = Math.abs(x - activeCreature.x);
    const dy = Math.abs(y - activeCreature.y);
    return (dx === 1 && dy === 0) || (dx === 0 && dy === 1);
  };

  // Obstacle lookup map
  const obstacleMap = new Set(level.obstacles.map((o) => `${o.x},${o.y}`));

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full aspect-square max-w-[420px] max-h-[420px] mx-auto p-2 bg-slate-900/80 backdrop-blur-md rounded-2xl border border-slate-800 shadow-2xl flex items-center justify-center select-none"
    >
      {/* Dynamic Grid */}
      <div
        className="w-full h-full grid gap-1.5 p-1"
        style={{
          gridTemplateColumns: `repeat(${level.width}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${level.height}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: level.height }).map((_, y) =>
          Array.from({ length: level.width }).map((_, x) => {
            const isObstacle = obstacleMap.has(`${x},${y}`);
            const adj = isAdjacent(x, y);

            // Check switch and gate
            const sw = switches.find((s) => s.switchPos.x === x && s.switchPos.y === y);
            const gate = switches.find((s) => s.gatePos.x === x && s.gatePos.y === y);
            const isGateClosed = gate && !gate.isOpen;

            // Check fading tile
            const fade = fadingTiles.find((f) => f.x === x && f.y === y);
            const isFadedOut = fade && fade.remainingSteps <= 0;

            // Check color pad
            const colorPad = colorPads.find((cp) => cp.x === x && cp.y === y);

            // Check moving drone
            const drone = movingObstacles.find(
              (mo) => mo.path[mo.currentIdx]?.x === x && mo.path[mo.currentIdx]?.y === y
            );

            // Check goal
            const goal = goals.find((g) => g.x === x && g.y === y && !g.collected);

            // Check portals
            const portal = level.portals?.find(
              (p) => (p.entry.x === x && p.entry.y === y) || (p.exit.x === x && p.exit.y === y)
            );

            // Check conveyors
            const conveyor = level.conveyors?.find((c) => c.x === x && c.y === y);

            // Check creatures on this tile
            const occupantCreature = creatures.find((c) => c.x === x && c.y === y);

            // Check if predicted by creature
            const isPredicted = predictedTile && predictedTile.x === x && predictedTile.y === y;

            return (
              <div
                key={`${x}-${y}`}
                onClick={() => onTileClick(x, y)}
                className={`relative rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer overflow-hidden ${
                  isObstacle
                    ? 'bg-slate-800/90 border border-slate-700/60 shadow-inner'
                    : isFadedOut
                    ? 'bg-slate-950/60 border border-red-950/40 opacity-30 cursor-not-allowed'
                    : isGateClosed
                    ? 'bg-red-950/40 border-2 border-red-500/80 shadow-[0_0_12px_rgba(239,68,68,0.3)]'
                    : colorPad
                    ? colorPad.color === 'blue'
                      ? 'bg-sky-950/40 border border-sky-500/40 hover:border-sky-400'
                      : 'bg-amber-950/40 border border-amber-500/40 hover:border-amber-400'
                    : 'bg-slate-800/40 hover:bg-slate-800/70 border border-slate-700/40'
                } ${
                  adj && !isObstacle && !isGateClosed && !isFadedOut
                    ? 'ring-1 ring-sky-400/40 shadow-[0_0_8px_rgba(56,189,248,0.2)]'
                    : ''
                }`}
              >
                {/* Tile floor subtle dot */}
                {!isObstacle && !isFadedOut && (
                  <div className="absolute w-1.5 h-1.5 rounded-full bg-slate-700/40" />
                )}

                {/* Obstacle Visual (Rock/Pillar) */}
                {isObstacle && (
                  <div className="w-full h-full p-1.5 flex flex-col items-center justify-center">
                    <div className="w-full h-full rounded-lg bg-gradient-to-br from-slate-700 to-slate-800 border border-slate-600/50 flex items-center justify-center shadow-md">
                      <span className="text-slate-400/60 text-xs font-mono">🧱</span>
                    </div>
                  </div>
                )}

                {/* Switch Pressure Plate */}
                {sw && (
                  <div
                    className={`w-6 h-6 rounded-lg flex items-center justify-center transition-transform ${
                      sw.isOpen
                        ? 'bg-emerald-500/30 border border-emerald-400 scale-95 shadow-[0_0_8px_rgba(52,211,153,0.5)]'
                        : 'bg-amber-500/20 border border-amber-400 animate-pulse'
                    }`}
                  >
                    <span className="text-xs">{sw.isOpen ? '🟢' : '🔘'}</span>
                  </div>
                )}

                {/* Closed Gate Visual */}
                {isGateClosed && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-full h-1 bg-red-500 shadow-[0_0_8px_#ef4444]" />
                    <span className="absolute text-xs">🔒</span>
                  </div>
                )}

                {/* Fading Tile step counter */}
                {fade && fade.remainingSteps > 0 && (
                  <span className="absolute bottom-1 right-1 text-[10px] font-mono text-amber-400/80 font-bold">
                    {fade.remainingSteps}
                  </span>
                )}

                {/* Goal Star or Decoy */}
                {goal && (
                  <div className="relative z-10 flex items-center justify-center animate-pulse">
                    <div className={`w-8 h-8 rounded-full absolute blur-sm ${goal.isFake ? 'bg-purple-400/20' : 'bg-amber-400/20'}`} />
                    <span className="text-2xl drop-shadow-[0_0_10px_rgba(251,191,36,0.8)] transform transition-transform hover:scale-125">
                      {goal.isFake ? '🔮' : '⭐'}
                    </span>
                  </div>
                )}

                {/* Quantum Warp Portal */}
                {portal && !goal && (
                  <div className="relative z-10 flex items-center justify-center">
                    <div className="w-7 h-7 rounded-full bg-purple-500/25 border border-purple-400/80 flex items-center justify-center shadow-[0_0_8px_rgba(192,132,252,0.6)] animate-pulse">
                      <span className="text-xs">🌀</span>
                    </div>
                  </div>
                )}

                {/* Force Conveyor */}
                {conveyor && !goal && !portal && (
                  <div className="relative z-10 flex items-center justify-center text-xs opacity-75">
                    <span>
                      {conveyor.direction === 'right'
                        ? '➡️'
                        : conveyor.direction === 'down'
                        ? '⬇️'
                        : conveyor.direction === 'left'
                        ? '⬅️'
                        : '⬆️'}
                    </span>
                  </div>
                )}

                {/* Moving Drone Hazard */}
                {drone && (
                  <div className="relative z-10 flex items-center justify-center animate-bounce">
                    <div className="w-7 h-7 rounded-full bg-red-500/30 border border-red-500 flex items-center justify-center shadow-[0_0_10px_rgba(239,68,68,0.8)]">
                      <span className="text-xs">🤖</span>
                    </div>
                  </div>
                )}

                {/* Predicted Shield Overlay */}
                {isPredicted && (
                  <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center bg-violet-600/25 border-2 border-violet-400/90 rounded-xl animate-pulse shadow-[0_0_14px_rgba(168,85,247,0.5)]">
                    <div className="flex flex-col items-center">
                      <span className="text-xs drop-shadow-md">👁️</span>
                      <span className="text-[9px] font-bold text-violet-200 uppercase tracking-tighter">
                        GUARD
                      </span>
                    </div>
                  </div>
                )}

                {/* Feint Decoy Indicator */}
                {feintActive && isPredicted && (
                  <div className="absolute -top-1 -right-1 text-sm animate-ping">✨</div>
                )}

                {/* Creature Avatar on this tile */}
                {occupantCreature && (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      onSwitchCreature(occupantCreature.id);
                    }}
                    className={`relative z-20 flex items-center justify-center transition-transform ${
                      occupantCreature.id === activeCreatureId
                        ? 'scale-110 drop-shadow-[0_0_10px_rgba(56,189,248,0.6)]'
                        : 'opacity-85 hover:opacity-100'
                    }`}
                  >
                    <CreatureFace
                      mood={occupantCreature.mood}
                      personality={occupantCreature.personality}
                      color={occupantCreature.color}
                      size={44}
                      isStunned={occupantCreature.isStunned}
                    />
                    {creatures.length > 1 && (
                      <span
                        className={`absolute -bottom-1 text-[9px] font-bold px-1 rounded-full ${
                          occupantCreature.id === activeCreatureId
                            ? 'bg-sky-500 text-white'
                            : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {occupantCreature.id === 'pip' ? '1' : '2'}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
