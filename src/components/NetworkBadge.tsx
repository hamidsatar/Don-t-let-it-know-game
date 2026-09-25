import React from 'react';
import { ConnectionStatus } from '../multiplayer/multiplayerClient';

interface NetworkBadgeProps {
  status: ConnectionStatus;
  onClick?: () => void;
}

export const NetworkBadge: React.FC<NetworkBadgeProps> = ({ status, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-sm border transition-all cursor-pointer bg-slate-900/60 border-slate-700/50 hover:border-slate-500/50"
      title={status === 'connected' ? 'Connected to live multiplayer' : 'Offline mode'}
    >
      {status === 'connected' && (
        <>
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-emerald-400">ONLINE</span>
        </>
      )}

      {status === 'connecting' && (
        <>
          <span className="relative flex h-2 w-2">
            <span className="animate-pulse relative inline-flex rounded-full h-2 w-2 bg-amber-400"></span>
          </span>
          <span className="text-amber-400">CONNECTING...</span>
        </>
      )}

      {status === 'disconnected' && (
        <>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
          <span className="text-rose-400">OFFLINE</span>
        </>
      )}
    </button>
  );
};
