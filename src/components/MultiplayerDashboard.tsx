import React, { useState, useEffect } from 'react';
import { multiplayer } from '../multiplayer/multiplayerClient';
import { PlayerProfile, MatchMode } from '../types/multiplayer';
import {
  Swords,
  Trophy,
  Users,
  Globe,
  User,
  X,
  Radio,
  Coins,
  Bot,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { sound } from '../audio/audioEngine';
import { saveSystem } from '../storage/saveSystem';
import { RegularMatchEntryModal } from './RegularMatchEntryModal';

interface MultiplayerDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenTournaments: () => void;
  onOpenLeaderboard: () => void;
  onOpenProfile: () => void;
  onGoToCampaign?: () => void;
}

const SEARCH_STATUS_MESSAGES = [
  'Finding a real player...',
  'Searching nearby players...',
  'Searching worldwide...',
  'Looking for an opponent...',
  'Almost there...',
];

export const MultiplayerDashboard: React.FC<MultiplayerDashboardProps> = ({
  isOpen,
  onClose,
  onOpenTournaments,
  onOpenLeaderboard,
  onOpenProfile,
  onGoToCampaign,
}) => {
  const [profile, setProfile] = useState<PlayerProfile>(() => multiplayer.getProfile());
  const [isSearching, setIsSearching] = useState(false);
  const [searchMode, setSearchMode] = useState<MatchMode>('casual');
  const [queueLength, setQueueLength] = useState(0);
  const [searchElapsedSeconds, setSearchElapsedSeconds] = useState(0);

  // Modals & States
  const [noPlayerFoundModalVisible, setNoPlayerFoundModalVisible] = useState(false);
  const [insufficientCoinsModal, setInsufficientCoinsModal] = useState<{
    visible: boolean;
    required: number;
    mode: MatchMode;
  }>({ visible: false, required: 50, mode: 'casual' });

  const [botConfirmModal, setBotConfirmModal] = useState<{
    visible: boolean;
    botName: string;
    botAvatar: string;
    fee: number;
  }>({ visible: false, botName: 'Shadow Bot', botAvatar: '🤖', fee: 50 });

  const [entryModal, setEntryModal] = useState<{
    visible: boolean;
    mode: MatchMode;
    fee: number;
    reward: number;
    title: string;
  }>({
    visible: false,
    mode: 'casual',
    fee: 50,
    reward: 100,
    title: 'REGULAR MATCH',
  });

  const [createdRoomCode, setCreatedRoomCode] = useState<string | null>(null);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joinError, setJoinError] = useState<string | null>(null);
  const [onlineStats, setOnlineStats] = useState({ onlinePlayers: 1, activeMatches: 0 });

  // Refresh profile whenever modal opens or changes
  useEffect(() => {
    if (!isOpen) return;

    setProfile(multiplayer.getProfile());

    multiplayer.onMatchmakingStatus = (status, qLen) => {
      setIsSearching(status === 'searching');
      setQueueLength(qLen);
      if (status === 'searching') {
        setSearchElapsedSeconds(0);
      }
    };

    multiplayer.onMatchmakingNoPlayer = () => {
      setIsSearching(false);
      setNoPlayerFoundModalVisible(true);
    };

    multiplayer.onRoomCreated = (code) => {
      setCreatedRoomCode(code);
    };

    multiplayer.onRoomError = (err) => {
      setJoinError(err);
      setTimeout(() => setJoinError(null), 4000);
    };

    multiplayer.onOnlineStats = (stats) => {
      setOnlineStats(stats);
    };

    return () => {
      multiplayer.onMatchmakingStatus = undefined;
      multiplayer.onMatchmakingNoPlayer = undefined;
      multiplayer.onRoomCreated = undefined;
      multiplayer.onRoomError = undefined;
      multiplayer.onOnlineStats = undefined;
    };
  }, [isOpen]);

  // Elapsed search seconds ticker
  useEffect(() => {
    if (!isSearching) {
      setSearchElapsedSeconds(0);
      return;
    }
    const interval = setInterval(() => {
      setSearchElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isSearching]);

  if (!isOpen) return null;

  const currentCoins = profile.coins ?? 250;

  const handleStartQuickMatch = (mode: MatchMode) => {
    const adminConfig = saveSystem.getAdminConfig();
    const fee = mode === 'ranked' ? adminConfig.rankedMatchEntryFee : adminConfig.minRegularMatchEntryFee;
    const reward = mode === 'ranked' ? adminConfig.rankedMatchReward : adminConfig.regularMatchReward;
    const title = mode === 'ranked' ? 'RANKED MATCH' : 'REGULAR MATCH';

    // Show Entry Fee Confirmation Modal (Requirement 12)
    setEntryModal({
      visible: true,
      mode,
      fee,
      reward,
      title,
    });
  };

  const handleConfirmEnterMatch = () => {
    const fee = entryModal.fee;
    // Verify player coins >= entry fee (Requirement 11)
    if (currentCoins < fee) {
      setEntryModal((p) => ({ ...p, visible: false }));
      setInsufficientCoinsModal({ visible: true, required: fee, mode: entryModal.mode });
      return;
    }

    setEntryModal((p) => ({ ...p, visible: false }));
    setSearchMode(entryModal.mode);
    setIsSearching(true);
    setSearchElapsedSeconds(0);
    multiplayer.findMatch(entryModal.mode);
  };

  const handleCancelMatch = () => {
    setIsSearching(false);
    multiplayer.cancelFindMatch();
  };

  const handlePromptPlayWithBot = () => {
    setNoPlayerFoundModalVisible(false);
    // Show clear bot confirmation screen
    const botNames = ['Shadow Bot', 'Quick Bot', 'Master Bot', 'Nova Bot'];
    const chosenBot = botNames[Math.floor(Math.random() * botNames.length)];
    const fee = searchMode === 'ranked' ? 100 : 50;

    setBotConfirmModal({
      visible: true,
      botName: chosenBot,
      botAvatar: '🤖',
      fee,
    });
  };

  const handleConfirmBotStart = () => {
    setBotConfirmModal((prev) => ({ ...prev, visible: false }));
    multiplayer.startBotMatch(searchMode, 'normal');
  };

  const handlePromptKeepSearching = () => {
    setNoPlayerFoundModalVisible(false);
    setIsSearching(true);
    setSearchElapsedSeconds(0);
    multiplayer.findMatch(searchMode);
  };

  const handlePromptCancel = () => {
    setNoPlayerFoundModalVisible(false);
    multiplayer.cancelFindMatch();
  };

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCodeInput.trim()) return;
    multiplayer.joinRoom(joinCodeInput.trim().toUpperCase());
  };

  const searchMsgIndex = Math.min(
    SEARCH_STATUS_MESSAGES.length - 1,
    Math.floor(searchElapsedSeconds / 3.5)
  );
  const currentSearchMessage = SEARCH_STATUS_MESSAGES[searchMsgIndex];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl p-5 sm:p-6 shadow-2xl relative max-h-[95vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Swords className="w-5 h-5 text-sky-400" />
            <h3 className="text-base font-black text-slate-100 tracking-wider">
              MULTIPLAYER ARENA
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Player Profile & Coin Bar */}
        <div className="my-4 p-3 bg-slate-950/80 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-slate-800 border-2 border-sky-400/80 flex items-center justify-center text-2xl shadow shrink-0">
              {profile.avatar}
            </div>
            <div className="min-w-0">
              <div className="font-extrabold text-slate-100 text-sm truncate">
                {profile.displayName || profile.username}
              </div>
              <div className="text-[11px] font-mono text-sky-400 truncate">
                @{profile.username}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Rating <span className="text-amber-400 font-bold">{profile.rating}</span> •{' '}
                <span className="text-emerald-400 font-semibold">{profile.wins}W</span>-
                <span className="text-rose-400 font-semibold">{profile.losses}L</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 shrink-0">
            {/* Virtual Coin Badge */}
            <div className="px-2.5 py-1 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 font-extrabold text-xs flex items-center gap-1 shadow-sm">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span>🪙 {currentCoins}</span>
            </div>

            <button
              onClick={onOpenProfile}
              className="px-2.5 py-1 text-[11px] font-bold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg flex items-center gap-1 transition-all border border-slate-700/60"
            >
              <User className="w-3 h-3 text-sky-400" />
              Profile
            </button>
          </div>
        </div>

        {/* 1. ANIMATED MATCHMAKING SCREEN */}
        {isSearching ? (
          <div className="py-7 px-4 bg-slate-950/90 rounded-2xl border border-sky-500/40 text-center my-4 relative overflow-hidden shadow-2xl">
            {/* Radar Circular Pulse Background */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
              <div className="w-48 h-48 rounded-full border border-sky-400 animate-ping" />
              <div className="w-32 h-32 rounded-full border-2 border-sky-400/60 animate-pulse" />
              <div className="w-16 h-16 rounded-full bg-sky-500/20" />
            </div>

            {/* Top Scanning Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/40 text-sky-300 text-xs font-bold uppercase tracking-wider mb-5">
              <Radio className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
              <span>MATCHING...</span>
            </div>

            {/* VS Scanning Layout */}
            <div className="flex items-center justify-center gap-6 mb-5 relative z-10">
              {/* Player Slot */}
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-sky-500/20 border-2 border-sky-400 flex items-center justify-center text-3xl mx-auto mb-2 shadow-lg shadow-sky-500/20 animate-bounce">
                  {profile.avatar}
                </div>
                <div className="font-extrabold text-xs text-slate-100 max-w-[90px] truncate">
                  {profile.displayName || profile.username}
                </div>
                <div className="text-[10px] text-emerald-400 font-bold mt-0.5">
                  ● YOU
                </div>
              </div>

              {/* Center Radar / VS Indicator */}
              <div className="flex flex-col items-center">
                <div className="text-xl font-black text-slate-500 mb-1">VS</div>
                <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-sky-400">
                  <Globe className="w-4 h-4 animate-spin" />
                </div>
                <div className="text-[11px] font-mono text-slate-400 font-bold mt-1">
                  {searchElapsedSeconds}s
                </div>
              </div>

              {/* Opponent Slot Searching */}
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-slate-800/80 border-2 border-dashed border-slate-600 flex items-center justify-center text-2xl mx-auto mb-2 animate-pulse text-slate-500">
                  ?
                </div>
                <div className="font-bold text-xs text-slate-400 animate-pulse">
                  Searching...
                </div>
                <div className="text-[10px] text-sky-400 font-bold mt-0.5">
                  REAL HUMAN
                </div>
              </div>
            </div>

            {/* Dynamic Search Status Text */}
            <div className="text-sm font-black text-slate-100 mb-1">
              🔎 {currentSearchMessage}
            </div>
            <div className="text-xs text-slate-400 mb-5">
              Mode: <span className="text-sky-400 font-bold uppercase">{searchMode}</span> (Entry: 🪙 {searchMode === 'ranked' ? 100 : 50} Coins)
            </div>

            {/* Cancel Button */}
            <button
              onClick={handleCancelMatch}
              className="px-6 py-2.5 text-xs font-extrabold text-rose-300 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 rounded-xl transition-all cursor-pointer active:scale-95 shadow-md"
            >
              ✕ CANCEL MATCHMAKING
            </button>
          </div>
        ) : null}

        {/* 2. NO PLAYER FOUND MODAL (Explicit User Choice Required) */}
        {noPlayerFoundModalVisible && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fade-in select-none">
            <div className="w-full max-w-sm bg-slate-900 border border-amber-500/50 rounded-3xl p-6 text-center shadow-2xl">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-3xl mx-auto mb-3 shadow-lg">
                🤖
              </div>

              <h2 className="text-xl font-black text-amber-300 mb-1 tracking-wide">
                NO PLAYER FOUND
              </h2>

              <p className="text-xs text-slate-300 mb-2 font-medium">
                We couldn't find a real player right now.
              </p>
              <p className="text-xs text-slate-400 mb-5">
                Would you like to play against a Bot?
              </p>

              {/* Options */}
              <div className="space-y-2.5">
                <button
                  onClick={handlePromptPlayWithBot}
                  className="w-full py-3 px-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/25 cursor-pointer active:scale-98 transition-all flex items-center justify-center gap-2"
                >
                  <Bot className="w-4 h-4 text-slate-950" />
                  [ PLAY WITH BOT ]
                </button>

                <button
                  onClick={handlePromptKeepSearching}
                  className="w-full py-3 px-4 bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 font-black text-xs rounded-xl border border-sky-500/40 cursor-pointer active:scale-98 transition-all flex items-center justify-center gap-2"
                >
                  <Radio className="w-4 h-4 text-sky-400" />
                  [ KEEP SEARCHING ]
                </button>

                <button
                  onClick={handlePromptCancel}
                  className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 font-bold text-xs rounded-xl border border-slate-700 cursor-pointer active:scale-98 transition-all"
                >
                  [ CANCEL ]
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 3. BOT OPPONENT CONFIRMATION SCREEN */}
        {botConfirmModal.visible && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fade-in select-none">
            <div className="w-full max-w-sm bg-slate-900 border border-amber-500/40 rounded-3xl p-6 text-center shadow-2xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase tracking-wider mb-4 border border-amber-500/40">
                <span>🤖 BOT OPPONENT</span>
              </div>

              <div className="flex items-center justify-center gap-4 mb-4">
                <div className="text-center">
                  <div className="w-14 h-14 rounded-2xl bg-sky-500/20 border-2 border-sky-400 flex items-center justify-center text-2xl mx-auto mb-1">
                    {profile.avatar}
                  </div>
                  <div className="text-xs font-bold text-slate-200 truncate max-w-[80px]">
                    {profile.displayName || profile.username}
                  </div>
                  <div className="text-[9px] text-sky-400 font-bold">YOU</div>
                </div>

                <div className="text-lg font-black text-slate-500">VS</div>

                <div className="text-center">
                  <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-2xl mx-auto mb-1 shadow-md">
                    {botConfirmModal.botAvatar}
                  </div>
                  <div className="text-xs font-bold text-amber-300 truncate max-w-[90px]">
                    {botConfirmModal.botName}
                  </div>
                  <div className="text-[9px] text-amber-400 font-black uppercase tracking-wider">
                    🤖 BOT
                  </div>
                </div>
              </div>

              {/* Bot Match Virtual Coin Rules (Section 8) */}
              <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 mb-5 text-xs text-slate-300">
                <div className="font-bold text-amber-300 mb-1 flex items-center justify-center gap-1">
                  <Coins className="w-3.5 h-3.5 text-amber-400" />
                  Bot match entry: 🪙 {botConfirmModal.fee} coins
                </div>
                <div className="text-[11px] text-slate-400 flex justify-around mt-1 font-mono">
                  <span className="text-emerald-400 font-bold">Win: +{botConfirmModal.fee * 2} 🪙</span>
                  <span className="text-rose-400 font-bold">Lose: -{botConfirmModal.fee} 🪙</span>
                </div>
                <div className="text-[10px] text-slate-500 mt-1">
                  Virtual coins only. No real money wagering.
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setBotConfirmModal((p) => ({ ...p, visible: false }))}
                  className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl border border-slate-700 active:scale-95"
                >
                  CANCEL
                </button>
                <button
                  onClick={handleConfirmBotStart}
                  className="py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/25 active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <span>START MATCH</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 4. NOT ENOUGH COINS MODAL (Section 6) */}
        {insufficientCoinsModal.visible && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fade-in select-none">
            <div className="w-full max-w-sm bg-slate-900 border border-rose-500/50 rounded-3xl p-6 text-center shadow-2xl">
              <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/40 flex items-center justify-center text-3xl mx-auto mb-3">
                🪙
              </div>

              <h2 className="text-xl font-black text-rose-300 mb-1">
                NOT ENOUGH COINS
              </h2>

              <p className="text-xs text-slate-300 mb-1">
                Entry fee requires 🪙 {insufficientCoinsModal.required} Virtual Coins.
              </p>
              <p className="text-xs text-slate-400 mb-5">
                Your current balance: 🪙 {currentCoins}
              </p>

              <div className="space-y-2.5">
                <button
                  onClick={() => {
                    setInsufficientCoinsModal({ visible: false, required: 50, mode: 'casual' });
                    onClose();
                    if (onGoToCampaign) onGoToCampaign();
                  }}
                  className="w-full py-3 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/25 cursor-pointer active:scale-98 transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  [ EARN COINS IN CAMPAIGN ]
                </button>

                <button
                  onClick={() => {
                    setInsufficientCoinsModal({ visible: false, required: 50, mode: 'casual' });
                    // Start free practice / bot mode without fee
                    multiplayer.startBotMatch('casual', 'beginner');
                  }}
                  className="w-full py-3 px-4 bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 font-black text-xs rounded-xl border border-sky-500/40 cursor-pointer active:scale-98 transition-all"
                >
                  [ PLAY FREE PRACTICE MODE ]
                </button>

                <button
                  onClick={() =>
                    setInsufficientCoinsModal({ visible: false, required: 50, mode: 'casual' })
                  }
                  className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-400 font-bold text-xs rounded-xl border border-slate-700 cursor-pointer active:scale-98"
                >
                  CANCEL
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Normal Lobby Modes (when not actively searching) */}
        {!isSearching && (
          <div className="space-y-3 my-4">
            {/* Quick Regular Match (Casual) */}
            <div className="p-4 bg-gradient-to-r from-sky-950/60 to-blue-950/40 border border-sky-500/30 rounded-2xl hover:border-sky-400/60 transition-all group">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-400 group-hover:scale-105 transition-transform">
                    <Swords className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-black text-slate-100 text-sm">
                      REGULAR MATCH
                    </div>
                    <div className="text-[11px] text-sky-300 font-semibold">
                      Human Matchmaking • Worldwide
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs font-black text-amber-300">
                    🪙 50 Coins
                  </div>
                  <div className="text-[10px] text-emerald-400 font-bold">
                    Win: +100 🪙
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 mb-3">
                Find a real player worldwide. If none is found within 16s, you can choose to face a bot.
              </p>

              <button
                onClick={() => handleStartQuickMatch('casual')}
                className="w-full py-2.5 px-4 bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-sky-500/20 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>FIND REAL OPPONENT</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Ranked Competitive Match */}
            <div className="p-4 bg-gradient-to-r from-amber-950/60 to-yellow-950/40 border border-amber-500/30 rounded-2xl hover:border-amber-400/60 transition-all group">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-black text-slate-100 text-sm">
                      RANKED MATCH
                    </div>
                    <div className="text-[11px] text-amber-300 font-semibold">
                      Competitive Elo Rating + Badges
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs font-black text-amber-300">
                    🪙 100 Coins
                  </div>
                  <div className="text-[10px] text-emerald-400 font-bold">
                    Win: +200 🪙
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 mb-3">
                Stake virtual coins and climb competitive tiers from Bronze up to Grandmaster.
              </p>

              <button
                onClick={() => handleStartQuickMatch('ranked')}
                className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>ENTER RANKED QUEUE</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Tournaments Button */}
            <button
              onClick={() => {
                onClose();
                onOpenTournaments();
              }}
              className="w-full p-3.5 bg-slate-950/80 hover:bg-slate-800/80 border border-purple-500/30 hover:border-purple-400/50 rounded-2xl flex items-center justify-between text-left transition-all active:scale-[0.99] cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-purple-400">
                  <Trophy className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-extrabold text-slate-200 text-xs">
                    8-PLAYER TOURNAMENTS
                  </div>
                  <div className="text-[10px] text-purple-300">
                    Bracket elimination • 🪙 500 Coin Grand Prize
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-purple-400" />
            </button>

            {/* Custom Room Join Form */}
            <div className="pt-2 border-t border-slate-800">
              <form onSubmit={handleJoinRoom} className="flex gap-2">
                <input
                  type="text"
                  maxLength={8}
                  value={joinCodeInput}
                  onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                  placeholder="ROOM CODE (e.g. AB12CD)"
                  className="flex-1 px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-mono font-bold text-slate-100 uppercase tracking-widest focus:outline-none focus:border-sky-400"
                />
                <button
                  type="submit"
                  disabled={!joinCodeInput.trim()}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 cursor-pointer"
                >
                  JOIN
                </button>
              </form>
              {joinError && (
                <div className="text-[11px] text-rose-400 mt-1 font-semibold">
                  {joinError}
                </div>
              )}
            </div>

            {/* Live Arena Status & Non-gambling disclaimer */}
            <div className="pt-2 flex items-center justify-between text-[10px] text-slate-500">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>{onlineStats.onlinePlayers} Players Online</span>
              </div>
              <div className="flex items-center gap-1 text-slate-400">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                <span>Virtual coins only • No real money wagering</span>
              </div>
            </div>
          </div>
        )}

        {/* Regular / Ranked Match Entry Fee Confirmation Dialog (Requirement 12) */}
        <RegularMatchEntryModal
          isOpen={entryModal.visible}
          matchTitle={entryModal.title}
          entryFee={entryModal.fee}
          playerCoins={currentCoins}
          winnerReward={entryModal.reward}
          onConfirm={handleConfirmEnterMatch}
          onCancel={() => setEntryModal((p) => ({ ...p, visible: false }))}
          onEarnCoins={() => {
            setEntryModal((p) => ({ ...p, visible: false }));
            onClose();
            onGoToCampaign?.();
          }}
        />
      </div>
    </div>
  );
};
