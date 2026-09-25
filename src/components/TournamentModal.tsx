import React, { useState, useEffect } from 'react';
import { TournamentState, PlayerProfile } from '../types/multiplayer';
import { multiplayer } from '../multiplayer/multiplayerClient';
import { Trophy, X, Users, Clock, Award, Play } from 'lucide-react';

interface TournamentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartTournamentMatch?: (tId: string, matchId: string, opponent: PlayerProfile) => void;
}

export const TournamentModal: React.FC<TournamentModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [tournament, setTournament] = useState<TournamentState | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const myProfile = multiplayer.getProfile();

  useEffect(() => {
    if (!isOpen) return;

    multiplayer.onTournamentUpdate = (t) => {
      setTournament(t);
    };

    // Request initial list/state
    multiplayer.joinTournament('check'); // Server sends tournament_update

    return () => {
      multiplayer.onTournamentUpdate = undefined;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!tournament) return;

    const interval = setInterval(() => {
      const diff = Math.max(0, Math.floor((tournament.startTime - Date.now()) / 1000));
      setRemainingSeconds(diff);
    }, 1000);

    return () => clearInterval(interval);
  }, [tournament]);

  if (!isOpen) return null;

  const isRegistered = tournament?.registeredPlayers.some((p) => p.id === myProfile.id);

  const handleJoin = () => {
    if (!tournament) return;
    if (isRegistered) {
      multiplayer.leaveTournament(tournament.id);
    } else {
      multiplayer.joinTournament(tournament.id);
    }
  };

  const formatCountdown = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const renderSlot = (player: PlayerProfile | null, isWinner: boolean, fallbackText: string) => {
    const isMe = player?.id === myProfile.id;
    return (
      <div
        className={`flex items-center justify-between text-xs p-1.5 rounded-lg ${
          isMe
            ? 'bg-sky-500/20 text-sky-200 border border-sky-400/40 font-bold'
            : 'bg-slate-900/60 text-slate-300'
        }`}
      >
        <span className="truncate flex items-center gap-1.5">
          <span>{player?.avatar || '❓'}</span>
          <span className="truncate max-w-[90px]">{player?.username || fallbackText}</span>
          {player && (
            player.isBot ? (
              <span className="text-[8px] font-black uppercase text-amber-300 bg-amber-500/20 border border-amber-500/30 px-1 py-0.5 rounded">
                🤖 BOT
              </span>
            ) : (
              <span className="text-[8px] font-black uppercase text-emerald-300 bg-emerald-500/20 border border-emerald-500/30 px-1 py-0.5 rounded">
                👤
              </span>
            )
          )}
        </span>
        {isWinner && player && (
          <span className="text-[9px] font-bold text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded">
            WIN 🏆
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-2xl p-4 sm:p-6 shadow-2xl relative flex flex-col max-h-[92vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-100 tracking-wider">
                {tournament?.title || '8-PLAYER BRAIN CLASH'}
              </h3>
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  {tournament?.registeredPlayers.length || 0}/8 Registered
                </span>
                {tournament?.status === 'upcoming' && (
                  <span className="flex items-center gap-1 text-sky-400 font-semibold">
                    <Clock className="w-3.5 h-3.5" />
                    STARTS IN {formatCountdown(remainingSeconds)}
                  </span>
                )}
                {tournament?.status === 'live' && (
                  <span className="flex items-center gap-1 text-emerald-400 font-bold animate-pulse">
                    ● TOURNAMENT LIVE
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Join / Action bar */}
        <div className="my-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-950/70 p-3 rounded-xl border border-slate-800">
          <div>
            <div className="text-xs text-slate-300">
              <span className="font-semibold text-slate-100">Entry: </span>
              <span className="text-amber-400 font-bold">🪙 50 Coins</span> •
              <span className="font-semibold text-slate-100 ml-1">Champion: </span>
              <span className="text-emerald-400 font-bold">🪙 500 + 🏆 Crown</span>
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">
              Virtual currency only. No cash-out, no real-money gambling.
            </div>
          </div>

          {tournament?.status === 'upcoming' && (
            <button
              onClick={handleJoin}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                isRegistered
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20'
              }`}
            >
              {isRegistered ? 'LEAVE TOURNAMENT' : 'JOIN (🪙 50 ENTRY)'}
            </button>
          )}
        </div>

        {/* 8-Player Bracket Visualization (Responsive) */}
        <div className="flex-1 overflow-x-auto overflow-y-auto pr-1 py-2">
          <div className="min-w-[520px] grid grid-cols-3 gap-3">
            {/* ROUND 1: QUARTERFINALS (4 matches) */}
            <div className="space-y-2.5">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center pb-1 border-b border-slate-800">
                Round 1 (Quarterfinals)
              </div>
              {tournament?.bracket.round1.map((m, idx) => (
                <div
                  key={m.matchId}
                  className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-2.5 space-y-1.5"
                >
                  <div className="text-[10px] text-slate-500 font-semibold">Match {idx + 1}</div>
                  {renderSlot(m.player1, m.winner?.id === m.player1?.id, 'Waiting...')}
                  {renderSlot(m.player2, m.winner?.id === m.player2?.id, 'Waiting...')}
                </div>
              ))}
            </div>

            {/* ROUND 2: SEMIFINALS (2 matches) */}
            <div className="space-y-4 pt-6">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center pb-1 border-b border-slate-800">
                Semifinals
              </div>
              {tournament?.bracket.round2.map((m, idx) => (
                <div
                  key={m.matchId}
                  className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-2.5 space-y-1.5 my-6"
                >
                  <div className="text-[10px] text-slate-500 font-semibold">Semi {idx + 1}</div>
                  {renderSlot(m.player1, m.winner?.id === m.player1?.id, 'TBD')}
                  {renderSlot(m.player2, m.winner?.id === m.player2?.id, 'TBD')}
                </div>
              ))}
            </div>

            {/* ROUND 3: FINAL (1 match) & CHAMPION */}
            <div className="space-y-4 pt-12">
              <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider text-center pb-1 border-b border-amber-500/30">
                Grand Final
              </div>
              {tournament?.bracket.round3.map((m) => (
                <div
                  key={m.matchId}
                  className="bg-slate-950 border-2 border-amber-500/40 rounded-xl p-3 space-y-2 shadow-lg shadow-amber-500/10"
                >
                  <div className="text-[10px] text-amber-400 font-bold uppercase text-center">
                    Championship Match
                  </div>
                  {renderSlot(m.player1, m.winner?.id === m.player1?.id, 'Finalist 1')}
                  {renderSlot(m.player2, m.winner?.id === m.player2?.id, 'Finalist 2')}
                </div>
              ))}

              {/* Champion Box */}
              <div className="bg-gradient-to-b from-amber-500/20 to-slate-950 p-3 rounded-xl border border-amber-500/40 text-center">
                <Award className="w-6 h-6 text-amber-400 mx-auto mb-1" />
                <div className="text-[10px] font-bold text-amber-300 uppercase tracking-widest">
                  TOURNAMENT CHAMPION
                </div>
                <div className="text-sm font-black text-slate-100 mt-1">
                  {tournament?.champion
                    ? `${tournament.champion.avatar} ${tournament.champion.username}`
                    : 'Awaiting Champion...'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
