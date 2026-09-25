import React, { useState, useEffect } from 'react';
import { LeaderboardEntry } from '../types/multiplayer';
import { multiplayer } from '../multiplayer/multiplayerClient';
import { Trophy, X, Globe, Calendar, Award } from 'lucide-react';

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ isOpen, onClose }) => {
  const [timeframe, setTimeframe] = useState<'global' | 'weekly' | 'monthly'>('global');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen) return;

    setLoading(true);
    multiplayer.onLeaderboardData = (data) => {
      setEntries(data);
      setLoading(false);
    };

    multiplayer.fetchLeaderboard(timeframe);

    return () => {
      multiplayer.onLeaderboardData = undefined;
    };
  }, [isOpen, timeframe]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-2xl p-5 shadow-2xl relative flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-bold text-slate-100 tracking-wider">
              LEADERBOARDS
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Timeframe Tabs */}
        <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl my-3 border border-slate-800">
          <button
            onClick={() => setTimeframe('global')}
            className={`py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              timeframe === 'global'
                ? 'bg-sky-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            GLOBAL
          </button>
          <button
            onClick={() => setTimeframe('weekly')}
            className={`py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              timeframe === 'weekly'
                ? 'bg-sky-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            WEEKLY
          </button>
          <button
            onClick={() => setTimeframe('monthly')}
            className={`py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              timeframe === 'monthly'
                ? 'bg-sky-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            MONTHLY
          </button>
        </div>

        {/* Entries List */}
        <div className="overflow-y-auto flex-1 pr-1 space-y-2">
          {loading ? (
            <div className="py-12 text-center text-slate-400 text-sm animate-pulse">
              Loading rankings...
            </div>
          ) : entries.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              No entries found.
            </div>
          ) : (
            entries.map((entry) => {
              const isTop3 = entry.rank <= 3;
              const rankColor =
                entry.rank === 1
                  ? 'text-amber-400 bg-amber-400/10 border-amber-400/30'
                  : entry.rank === 2
                  ? 'text-slate-300 bg-slate-300/10 border-slate-300/30'
                  : entry.rank === 3
                  ? 'text-amber-600 bg-amber-600/10 border-amber-600/30'
                  : 'text-slate-400 bg-slate-800/40 border-slate-800';

              return (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                    entry.id === multiplayer.getProfile().id
                      ? 'bg-sky-500/10 border-sky-400/40'
                      : 'bg-slate-950/40 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-7 h-7 rounded-lg border font-bold text-xs flex items-center justify-center ${rankColor}`}
                    >
                      {entry.rank}
                    </div>
                    <span className="text-xl">{entry.avatar}</span>
                    <div>
                      <div className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                        {entry.username}
                        {entry.tournamentsWon > 0 && (
                          <span className="text-xs text-amber-400" title={`${entry.tournamentsWon} Tournament Wins`}>
                            🏆{entry.tournamentsWon}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {entry.wins}W - {entry.losses}L
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-sm font-bold text-amber-400">{entry.rating}</div>
                    <div className="text-[10px] text-slate-500 uppercase tracking-wider">Rating</div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
