import React, { useState, useEffect, useRef } from 'react';
import { PlayerProfile } from '../types/multiplayer';
import { multiplayer } from '../multiplayer/multiplayerClient';
import { X, Check, AlertCircle, Loader2, Edit3, Coins, Trophy, Flame } from 'lucide-react';

interface ProfileEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProfileUpdated: (p: PlayerProfile) => void;
}

const AVATARS = ['🦊', '🐱', '🐸', '👾', '⚡', '🌸', '👑', '🔮', '🎭', '👻', '🤖', '🌟'];

// Rank tier calculator from rating
function getRankTitle(rating: number): string {
  if (rating >= 1500) return 'Grandmaster I';
  if (rating >= 1400) return 'Master II';
  if (rating >= 1300) return 'Diamond III';
  if (rating >= 1200) return 'Platinum I';
  if (rating >= 1100) return 'Gold III';
  if (rating >= 1000) return 'Silver II';
  return 'Bronze I';
}

export const ProfileEditModal: React.FC<ProfileEditModalProps> = ({
  isOpen,
  onClose,
  onProfileUpdated,
}) => {
  const current = multiplayer.getProfile();

  const [displayName, setDisplayName] = useState(current.displayName || current.username || 'Player');
  const [username, setUsername] = useState(
    current.username.startsWith('@') ? current.username.slice(1) : current.username
  );
  const [avatar, setAvatar] = useState(current.avatar || '🦊');

  // Availability & validation states
  const [isChecking, setIsChecking] = useState(false);
  const [availabilityStatus, setAvailabilityStatus] = useState<{
    checked: boolean;
    available: boolean;
    reason: string;
  }>({
    checked: true,
    available: true,
    reason: 'Current username',
  });

  const checkDebounceRef = useRef<NodeJS.Timeout | null>(null);

  // Listen to check results from server
  useEffect(() => {
    multiplayer.onUsernameCheckResult = (res) => {
      setIsChecking(false);
      setAvailabilityStatus({
        checked: true,
        available: res.available,
        reason: res.reason || (res.available ? 'Username available.' : 'Username not available.'),
      });
    };
  }, []);

  // Validate and debounce check on username change
  const handleUsernameChange = (val: string) => {
    // Strip leading @ if entered
    const clean = val.startsWith('@') ? val.slice(1) : val;
    // Disallow spaces immediately
    const noSpaces = clean.replace(/\s+/g, '');
    setUsername(noSpaces);

    if (checkDebounceRef.current) clearTimeout(checkDebounceRef.current);

    // Client-side quick checks
    if (noSpaces.length < 3) {
      setAvailabilityStatus({
        checked: true,
        available: false,
        reason: 'Username must be at least 3 characters.',
      });
      setIsChecking(false);
      return;
    }

    if (noSpaces.length > 16) {
      setAvailabilityStatus({
        checked: true,
        available: false,
        reason: 'Username must be at most 16 characters.',
      });
      setIsChecking(false);
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(noSpaces)) {
      setAvailabilityStatus({
        checked: true,
        available: false,
        reason: 'Letters, numbers, and underscores only.',
      });
      setIsChecking(false);
      return;
    }

    // If unchanged from current profile username
    const curClean = current.username.startsWith('@') ? current.username.slice(1) : current.username;
    if (noSpaces.toLowerCase() === curClean.toLowerCase()) {
      setAvailabilityStatus({
        checked: true,
        available: true,
        reason: 'Your current username.',
      });
      setIsChecking(false);
      return;
    }

    setIsChecking(true);
    checkDebounceRef.current = setTimeout(() => {
      multiplayer.checkUsername(noSpaces);
    }, 400);
  };

  if (!isOpen) return null;

  const handleSave = () => {
    if (!availabilityStatus.available && availabilityStatus.checked) {
      return;
    }

    const trimmedDisplay = displayName.trim() || 'Player';
    const cleanUsername = username.trim() || `player_${Math.floor(1000 + Math.random() * 9000)}`;

    const updated = multiplayer.updateProfile({
      displayName: trimmedDisplay,
      username: cleanUsername,
      avatar,
    });
    onProfileUpdated(updated);
    onClose();
  };

  const rankTitle = getRankTitle(current.rating);
  const canSave = availabilityStatus.available && !isChecking && displayName.trim().length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/85 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl p-5 sm:p-6 shadow-2xl relative max-h-[95vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 p-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 transition-colors"
          title="Cancel"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <Edit3 className="w-5 h-5 text-sky-400" />
          <h2 className="text-xl font-black text-slate-100 tracking-tight">PLAYER PROFILE</h2>
        </div>

        {/* Identity Cards Header */}
        <div className="flex items-center gap-4 bg-slate-950/70 p-4 rounded-2xl border border-slate-800 mb-5">
          <div className="w-16 h-16 rounded-2xl bg-slate-800/90 border-2 border-sky-400 flex items-center justify-center text-3xl shadow-lg shrink-0">
            {avatar}
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-extrabold text-base text-slate-100 truncate">
              {displayName || 'Display Name'}
            </div>
            <div className="text-xs font-mono text-sky-400 truncate">
              @{username || 'username'}
            </div>
            <div className="inline-flex items-center gap-1.5 mt-1 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold text-[10px] border border-amber-500/30">
              <Trophy className="w-3 h-3" />
              <span>{rankTitle} ({current.rating})</span>
            </div>
          </div>
        </div>

        {/* Avatar Selection */}
        <div className="mb-4">
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            Select Avatar
          </label>
          <div className="grid grid-cols-6 gap-2">
            {AVATARS.map((av) => (
              <button
                key={av}
                type="button"
                onClick={() => setAvatar(av)}
                className={`h-10 rounded-xl flex items-center justify-center text-xl transition-all border ${
                  avatar === av
                    ? 'bg-sky-500/25 border-sky-400 scale-105 shadow-md shadow-sky-500/20'
                    : 'bg-slate-800/50 border-slate-700/60 hover:bg-slate-800 hover:border-slate-600'
                }`}
              >
                {av}
              </button>
            ))}
          </div>
        </div>

        {/* Display Name Input */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Display Name
            </label>
            <span className="text-[10px] text-slate-500 font-medium">Shown to players</span>
          </div>
          <input
            type="text"
            maxLength={24}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 font-bold focus:outline-none focus:border-sky-400 text-sm"
            placeholder="e.g. Hamid Khan"
          />
        </div>

        {/* Username Input with Live Availability Check */}
        <div className="mb-5">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Username <span className="text-slate-500 font-normal">(Unique ID)</span>
            </label>
            <span className="text-[10px] text-slate-500 font-mono">3–16 chars, no spaces</span>
          </div>

          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-mono font-bold">
              @
            </span>
            <input
              type="text"
              maxLength={16}
              value={username}
              onChange={(e) => handleUsernameChange(e.target.value)}
              className={`w-full pl-8 pr-10 py-2.5 bg-slate-950 border rounded-xl text-slate-100 font-mono font-bold text-sm focus:outline-none transition-colors ${
                availabilityStatus.available
                  ? 'border-slate-700 focus:border-emerald-400'
                  : 'border-rose-500/80 focus:border-rose-400'
              }`}
              placeholder="hamid_786"
            />

            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
              {isChecking ? (
                <Loader2 className="w-4 h-4 text-sky-400 animate-spin" />
              ) : availabilityStatus.available ? (
                <span className="text-emerald-400 font-bold text-sm">✓</span>
              ) : (
                <span className="text-rose-400 font-bold text-sm">✕</span>
              )}
            </div>
          </div>

          {/* Validation Feedback Message */}
          <div className="mt-1.5 flex items-center gap-1.5 text-xs">
            {availabilityStatus.available ? (
              <span className="text-emerald-400 font-medium flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                {availabilityStatus.reason || 'Username available'}
              </span>
            ) : (
              <span className="text-rose-400 font-medium flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {availabilityStatus.reason}
              </span>
            )}
          </div>
        </div>

        {/* Stats Grid: Virtual Coins, Record, Streak, Tournaments */}
        <div className="bg-slate-950/80 rounded-2xl p-3.5 border border-slate-800 mb-5 grid grid-cols-4 gap-2 text-center">
          <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/60">
            <div className="text-slate-500 text-[10px] uppercase font-bold flex items-center justify-center gap-0.5 mb-1">
              <Coins className="w-3 h-3 text-amber-400" />
              Coins
            </div>
            <div className="font-extrabold text-amber-400 text-xs sm:text-sm">
              🪙 {current.coins ?? 250}
            </div>
          </div>

          <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/60">
            <div className="text-slate-500 text-[10px] uppercase font-bold mb-1">
              Record
            </div>
            <div className="font-extrabold text-slate-200 text-xs sm:text-sm">
              <span className="text-emerald-400">{current.wins}W</span>
              <span className="text-slate-600"> / </span>
              <span className="text-rose-400">{current.losses}L</span>
            </div>
          </div>

          <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/60">
            <div className="text-slate-500 text-[10px] uppercase font-bold flex items-center justify-center gap-0.5 mb-1">
              <Flame className="w-3 h-3 text-amber-500" />
              Streak
            </div>
            <div className="font-extrabold text-orange-400 text-xs sm:text-sm">
              {current.winStreak ?? 0}🔥
            </div>
          </div>

          <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/60">
            <div className="text-slate-500 text-[10px] uppercase font-bold flex items-center justify-center gap-0.5 mb-1">
              <Trophy className="w-3 h-3 text-yellow-400" />
              Tourneys
            </div>
            <div className="font-extrabold text-sky-400 text-xs sm:text-sm">
              {current.tournamentsWon} 🏆
            </div>
          </div>
        </div>

        {/* Buttons: Save & Cancel */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl border border-slate-700 transition-all active:scale-95 cursor-pointer text-sm"
          >
            CANCEL
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave}
            className={`flex-1 py-3 px-4 font-black rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95 text-sm ${
              canSave
                ? 'bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-sky-500/25 cursor-pointer'
                : 'bg-slate-800 text-slate-500 border border-slate-700/50 cursor-not-allowed'
            }`}
          >
            <Check className="w-4 h-4 stroke-[3]" />
            SAVE PROFILE
          </button>
        </div>
      </div>
    </div>
  );
};
