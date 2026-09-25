import React from 'react';
import { WifiOff, Play, RefreshCw, X } from 'lucide-react';

interface OfflineWarningModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPlayOffline: () => void;
  onRetry: () => void;
}

export const OfflineWarningModal: React.FC<OfflineWarningModalProps> = ({
  isOpen,
  onClose,
  onPlayOffline,
  onRetry,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-700/80 rounded-2xl p-6 shadow-2xl text-center relative overflow-hidden">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 p-1"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
          <WifiOff className="w-7 h-7" />
        </div>

        <h3 className="text-lg font-bold text-slate-100 tracking-wider mb-2">
          🌐 INTERNET CONNECTION REQUIRED
        </h3>

        <p className="text-sm text-slate-400 mb-6 leading-relaxed">
          Real-time matchmaking, head-to-head multiplayer, tournaments, and global leaderboards require an active internet connection.
        </p>

        <div className="flex flex-col gap-2.5">
          <button
            onClick={onPlayOffline}
            className="w-full py-3 px-4 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-sky-500/20 flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            <Play className="w-4 h-4 fill-current" />
            PLAY OFFLINE
          </button>

          <button
            onClick={onRetry}
            className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl border border-slate-700 flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            <RefreshCw className="w-4 h-4" />
            RETRY CONNECTION
          </button>
        </div>
      </div>
    </div>
  );
};
