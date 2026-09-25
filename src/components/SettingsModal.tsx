import React from 'react';
import { X, Volume2, VolumeX, Smartphone, Eye, Sparkles, ShieldCheck } from 'lucide-react';
import { GameSettings } from '../types/game';
import { sound } from '../audio/audioEngine';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
  onResetProgress: () => void;
  onOpenAdmin?: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onResetProgress,
  onOpenAdmin,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = React.useState(false);
  const toggleSound = () => {
    const next = !settings.soundEnabled;
    sound.setSoundEnabled(next);
    onUpdateSettings({ soundEnabled: next });
    if (next) sound.playTap();
  };

  const toggleVibration = () => {
    onUpdateSettings({ vibrationEnabled: !settings.vibrationEnabled });
    if (!settings.vibrationEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(50);
    }
  };

  const toggleReducedMotion = () => {
    onUpdateSettings({ reducedMotion: !settings.reducedMotion });
  };

  const toggleHighContrast = () => {
    onUpdateSettings({ highContrast: !settings.highContrast });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl flex flex-col max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h2 className="text-base font-black text-slate-100 tracking-tight">SETTINGS</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Accessibility & Audio Controls */}
        <div className="flex flex-col gap-2 my-4">
          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            className="flex items-center justify-between p-3 rounded-2xl bg-slate-800/60 border border-slate-700/50 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              {settings.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-sky-400" />
              ) : (
                <VolumeX className="w-5 h-5 text-slate-500" />
              )}
              <div className="text-left">
                <div className="text-xs font-bold text-slate-200">Sound Effects</div>
                <div className="text-[10px] text-slate-400">Audio feedback</div>
              </div>
            </div>
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                settings.soundEnabled
                  ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40'
                  : 'bg-slate-700 text-slate-400'
              }`}
            >
              {settings.soundEnabled ? 'ON' : 'OFF'}
            </span>
          </button>

          {/* Vibration Toggle */}
          <button
            onClick={toggleVibration}
            className="flex items-center justify-between p-3 rounded-2xl bg-slate-800/60 border border-slate-700/50 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Smartphone
                className={`w-5 h-5 ${settings.vibrationEnabled ? 'text-amber-400' : 'text-slate-500'}`}
              />
              <div className="text-left">
                <div className="text-xs font-bold text-slate-200">Haptics</div>
                <div className="text-[10px] text-slate-400">Vibration feedback</div>
              </div>
            </div>
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                settings.vibrationEnabled
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                  : 'bg-slate-700 text-slate-400'
              }`}
            >
              {settings.vibrationEnabled ? 'ON' : 'OFF'}
            </span>
          </button>

          {/* Reduced Motion Toggle */}
          <button
            onClick={toggleReducedMotion}
            className="flex items-center justify-between p-3 rounded-2xl bg-slate-800/60 border border-slate-700/50 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Sparkles
                className={`w-5 h-5 ${settings.reducedMotion ? 'text-pink-400' : 'text-slate-500'}`}
              />
              <div className="text-left">
                <div className="text-xs font-bold text-slate-200">Reduced Motion</div>
                <div className="text-[10px] text-slate-400">Minimal animations</div>
              </div>
            </div>
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                settings.reducedMotion
                  ? 'bg-pink-500/20 text-pink-400 border border-pink-500/40'
                  : 'bg-slate-700 text-slate-400'
              }`}
            >
              {settings.reducedMotion ? 'ON' : 'OFF'}
            </span>
          </button>

          {/* High Contrast Toggle */}
          <button
            onClick={toggleHighContrast}
            className="flex items-center justify-between p-3 rounded-2xl bg-slate-800/60 border border-slate-700/50 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Eye className="w-5 h-5 text-emerald-400" />
              <div className="text-left">
                <div className="text-xs font-bold text-slate-200">High Contrast</div>
                <div className="text-[10px] text-slate-400">Accessible tile borders</div>
              </div>
            </div>
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                settings.highContrast
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                  : 'bg-slate-700 text-slate-400'
              }`}
            >
              {settings.highContrast ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="pt-3 border-t border-slate-800/80 space-y-2">
          {confirmReset ? (
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setConfirmReset(false);
                  onResetProgress();
                }}
                className="flex-1 py-2.5 px-2 rounded-xl bg-red-600 hover:bg-red-500 text-[11px] font-black text-white active:scale-98 cursor-pointer shadow-md"
              >
                CONFIRM ERASE ALL
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-300 border border-slate-700 active:scale-98 cursor-pointer"
              >
                CANCEL
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmReset(true)}
              className="w-full py-2.5 px-3 rounded-xl bg-slate-850 hover:bg-red-950/40 text-[11px] font-bold text-red-400 border border-slate-800 active:scale-98 cursor-pointer"
            >
              RESET PROGRESS
            </button>
          )}

          {onOpenAdmin && (
            <button
              onClick={() => {
                sound.playTap();
                onClose();
                onOpenAdmin();
              }}
              className="w-full py-2 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-[11px] font-bold text-slate-400 hover:text-slate-200 border border-slate-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Admin Console</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
