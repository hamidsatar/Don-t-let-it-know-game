import React, { useState } from 'react';
import { Play, Grid, Calendar, Infinity as InfinityIcon, Brain, Settings, Sparkles, Swords, Trophy, ShoppingBag, Award, Crown, Flame } from 'lucide-react';
import { CreatureFace } from './CreatureFace';
import { NetworkBadge } from './NetworkBadge';
import { sound } from '../audio/audioEngine';
import { CreatureMood } from '../types/game';
import { ConnectionStatus } from '../multiplayer/multiplayerClient';

interface MainMenuProps {
  unlockedLevel: number;
  starsEarned: number;
  coins: number;
  streak: number;
  networkStatus: ConnectionStatus;
  onPlay: () => void;
  onOpenLevelSelect: () => void;
  onOpenMultiplayer: () => void;
  onOpenTournaments: () => void;
  onOpenDaily: () => void;
  onOpenEndless: () => void;
  onOpenStats: () => void;
  onOpenSettings: () => void;
  onOpenShop: () => void;
  onOpenAchievements: () => void;
  onOpenMasterMode: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  unlockedLevel,
  starsEarned,
  coins,
  streak,
  networkStatus,
  onPlay,
  onOpenLevelSelect,
  onOpenMultiplayer,
  onOpenTournaments,
  onOpenDaily,
  onOpenEndless,
  onOpenStats,
  onOpenSettings,
  onOpenShop,
  onOpenAchievements,
  onOpenMasterMode,
}) => {
  const [creatureMood, setCreatureMood] = useState<CreatureMood>('idle');
  const [creatureThought, setCreatureThought] = useState<string | null>('👀');

  const handleCreatureTap = () => {
    sound.playTricked();
    const moods: CreatureMood[] = ['happy', 'surprised', 'confused', 'predicting'];
    const thoughts = ['✨', '❓', '💖', '💭', '👁️'];
    setCreatureMood(moods[Math.floor(Math.random() * moods.length)]);
    setCreatureThought(thoughts[Math.floor(Math.random() * thoughts.length)]);
    setTimeout(() => {
      setCreatureMood('idle');
      setCreatureThought(null);
    }, 1200);
  };

  return (
    <div className="w-full h-full max-w-[420px] mx-auto flex flex-col justify-between items-center p-3 select-none animate-fade-in overflow-y-auto">
      {/* Top Bar with Network Status, Coins, Stars, and Settings */}
      <div className="w-full flex items-center justify-between pt-1">
        {/* Network status indicator */}
        <NetworkBadge status={networkStatus} onClick={onOpenMultiplayer} />

        <div className="flex items-center gap-1.5">
          {/* Virtual Coins Button */}
          <button
            onClick={() => {
              sound.playTap();
              onOpenShop();
            }}
            className="flex items-center gap-1 text-xs font-bold text-amber-300 bg-slate-900/90 hover:bg-slate-800 px-2.5 py-1 rounded-2xl border border-amber-500/30 active:scale-95 transition-transform cursor-pointer"
            title="Open Shop"
          >
            <span>🪙</span>
            <span>{coins}</span>
          </button>

          {/* Stars & Level */}
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400 bg-slate-900/80 px-2.5 py-1 rounded-2xl border border-slate-800">
            <span>⭐</span>
            <span>{starsEarned}</span>
            <span className="text-slate-500 font-normal">·</span>
            <span className="text-slate-300">L{unlockedLevel}</span>
          </div>

          {/* Win Streak Indicator */}
          {streak > 1 && (
            <div className="flex items-center gap-1 text-[11px] font-black text-orange-400 bg-orange-500/20 px-2 py-1 rounded-2xl border border-orange-500/40">
              <Flame className="w-3.5 h-3.5 fill-orange-400" />
              <span>{streak}</span>
            </div>
          )}

          <button
            onClick={() => {
              sound.playTap();
              onOpenAchievements();
            }}
            aria-label="Achievements"
            className="p-2 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-amber-400 active:scale-95 transition-transform cursor-pointer"
            title="Achievements"
          >
            <Award className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              sound.playTap();
              onOpenSettings();
            }}
            aria-label="Settings"
            className="p-2 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 active:scale-95 transition-transform cursor-pointer"
          >
            <Settings className="w-4 h-4 text-slate-300" />
          </button>
        </div>
      </div>

      {/* Hero Center Section: Game Title & Interactive Creature */}
      <div className="flex flex-col items-center text-center my-auto py-2">
        <div
          onClick={handleCreatureTap}
          className="relative cursor-pointer mb-3 transform transition-transform hover:scale-105 active:scale-95"
          title="Tap me!"
        >
          <div className="absolute inset-0 bg-sky-500/20 rounded-full blur-xl animate-pulse" />
          <CreatureFace
            mood={creatureMood}
            thoughtSymbol={creatureThought}
            size={96}
            color="#38bdf8"
          />
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-100 to-slate-400 tracking-tight leading-none mb-1">
          DON'T LET IT KNOW
        </h1>

        <p className="text-[11px] text-sky-400 font-semibold tracking-wide flex items-center justify-center gap-1.5 mt-0.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>IT WATCHES · IT LEARNS · YOU TRICK IT</span>
        </p>

        {/* Visual Language-free demo icons */}
        <div className="mt-2.5 flex items-center justify-center gap-1.5 text-xs bg-slate-900/60 px-3 py-1 rounded-full border border-slate-800 text-slate-300">
          <span>👆</span>
          <span>→</span>
          <span>👀</span>
          <span>→</span>
          <span>⭐</span>
        </div>
      </div>

      {/* Main Buttons Section */}
      <div className="w-full flex flex-col gap-2 pb-2">
        {/* PLAY CAMPAIGN */}
        <button
          onClick={() => {
            sound.playTap();
            onPlay();
          }}
          className="w-full py-3 px-5 rounded-2xl bg-gradient-to-r from-sky-500 via-indigo-500 to-sky-600 hover:from-sky-400 hover:to-indigo-400 text-white font-black text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-lg shadow-sky-600/30 active:scale-98 transition-all cursor-pointer"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>{unlockedLevel === 1 ? 'PLAY CAMPAIGN' : `CONTINUE (LEVEL ${unlockedLevel})`}</span>
        </button>

        {/* Real-time Multiplayer & Tournaments row */}
        <div className="grid grid-cols-2 gap-2">
          {/* Multiplayer */}
          <button
            onClick={() => {
              sound.playTap();
              onOpenMultiplayer();
            }}
            className="py-2.5 px-3 rounded-2xl bg-gradient-to-r from-sky-950/70 to-blue-900/60 hover:from-sky-900/70 hover:to-blue-800/60 border border-sky-500/40 flex items-center justify-center gap-2 text-sky-200 active:scale-95 transition-all cursor-pointer shadow"
          >
            <Swords className="w-4 h-4 text-sky-400" />
            <span className="text-xs font-bold tracking-wide">MULTIPLAYER</span>
          </button>

          {/* Tournaments */}
          <button
            onClick={() => {
              sound.playTap();
              onOpenTournaments();
            }}
            className="py-2.5 px-3 rounded-2xl bg-gradient-to-r from-amber-950/70 to-orange-900/60 hover:from-amber-900/70 hover:to-orange-800/60 border border-amber-500/40 flex items-center justify-center gap-2 text-amber-200 active:scale-95 transition-all cursor-pointer shadow"
          >
            <Trophy className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold tracking-wide">TOURNAMENTS</span>
          </button>
        </div>

        {/* Secondary Navigation Row: Shop & Master Mode */}
        <div className="grid grid-cols-2 gap-2">
          {/* Shop */}
          <button
            onClick={() => {
              sound.playTap();
              onOpenShop();
            }}
            className="py-2 px-3 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-amber-500/30 flex items-center justify-center gap-2 text-amber-200 active:scale-95 transition-all cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs font-bold">SHOP 🛍️</span>
          </button>

          {/* Master Mode */}
          <button
            onClick={() => {
              sound.playTap();
              onOpenMasterMode();
            }}
            className="py-2 px-3 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-purple-500/30 flex items-center justify-center gap-2 text-purple-200 active:scale-95 transition-all cursor-pointer"
          >
            <Crown className="w-3.5 h-3.5 text-purple-400" />
            <span className="text-xs font-bold">MASTER TRIALS 👑</span>
          </button>
        </div>

        {/* 3 Secondary Offline Modes: Level Select, Daily, Endless */}
        <div className="grid grid-cols-3 gap-1.5">
          {/* Level Select */}
          <button
            onClick={() => {
              sound.playTap();
              onOpenLevelSelect();
            }}
            className="py-2 px-2 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 flex flex-col items-center justify-center gap-0.5 text-slate-200 active:scale-95 transition-transform cursor-pointer"
          >
            <Grid className="w-3.5 h-3.5 text-sky-400" />
            <span className="text-[10px] font-bold">CHAPTERS</span>
          </button>

          {/* Daily Challenge */}
          <button
            onClick={() => {
              sound.playTap();
              onOpenDaily();
            }}
            className="py-2 px-2 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 flex flex-col items-center justify-center gap-0.5 text-slate-200 active:scale-95 transition-transform cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-[10px] font-bold">DAILY</span>
          </button>

          {/* Endless Mode */}
          <button
            onClick={() => {
              sound.playTap();
              onOpenEndless();
            }}
            className="py-2 px-2 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 flex flex-col items-center justify-center gap-0.5 text-slate-200 active:scale-95 transition-transform cursor-pointer"
          >
            <InfinityIcon className="w-3.5 h-3.5 text-fuchsia-400" />
            <span className="text-[10px] font-bold">ENDLESS</span>
          </button>
        </div>
      </div>
    </div>
  );
};
