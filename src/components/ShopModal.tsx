import React, { useState } from 'react';
import { X, Sparkles, Check, Lock, Palette } from 'lucide-react';
import { CosmeticItem } from '../types/game';
import { saveSystem } from '../storage/saveSystem';
import { sound } from '../audio/audioEngine';

interface ShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCoinsUpdated?: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({ isOpen, onClose, onCoinsUpdated }) => {
  const [activeTab, setActiveTab] = useState<'creature' | 'trail' | 'avatar' | 'grid'>('creature');
  const [coins, setCoins] = useState(() => saveSystem.getCoins());
  const [cosmetics, setCosmetics] = useState<CosmeticItem[]>(() => saveSystem.getCosmetics());
  const [activeCosmetics, setActiveCosmetics] = useState(() => saveSystem.getActiveCosmetics());

  if (!isOpen) return null;

  const filteredItems = cosmetics.filter((item) => item.type === activeTab);

  const handleBuy = (item: CosmeticItem) => {
    if (coins < item.cost) return;
    const success = saveSystem.unlockCosmetic(item.id);
    if (success) {
      sound.playCoin();
      setCoins(saveSystem.getCoins());
      setCosmetics(saveSystem.getCosmetics());
      // Auto-equip newly bought item
      saveSystem.setActiveCosmetic(item.type, item.id);
      setActiveCosmetics(saveSystem.getActiveCosmetics());
      onCoinsUpdated?.();
    }
  };

  const handleEquip = (item: CosmeticItem) => {
    sound.playTap();
    saveSystem.setActiveCosmetic(item.type, item.id);
    setActiveCosmetics(saveSystem.getActiveCosmetics());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/85 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-3xl p-5 sm:p-6 shadow-2xl relative flex flex-col max-h-[90vh]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800/80 hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/20">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-100 tracking-tight">COSMETIC SHOP</h2>
            <p className="text-xs text-slate-400">Unlock cute styles & trails with earned coins</p>
          </div>
        </div>

        {/* Coin balance & virtual disclaimer */}
        <div className="flex items-center justify-between bg-slate-950/70 p-3 rounded-2xl border border-slate-800 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl animate-spin-slow">🪙</span>
            <div>
              <div className="text-base font-black text-amber-400">{coins} Virtual Coins</div>
              <div className="text-[10px] text-slate-400">Earned exclusively by playing levels & matches</div>
            </div>
          </div>
          <div className="text-[10px] uppercase font-bold text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-full border border-slate-700">
            NO REAL MONEY
          </div>
        </div>

        {/* Category Tabs */}
        <div className="grid grid-cols-4 gap-1.5 p-1 bg-slate-950/50 rounded-2xl border border-slate-800 mb-4">
          {(
            [
              { key: 'creature', label: 'Creatures', icon: '🦊' },
              { key: 'trail', label: 'Trails', icon: '✨' },
              { key: 'avatar', label: 'Avatars', icon: '🎭' },
              { key: 'grid', label: 'Grids', icon: '🎨' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              onClick={() => {
                sound.playTap();
                setActiveTab(tab.key);
              }}
              className={`py-2 px-1 rounded-xl text-xs font-bold transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                activeTab === tab.key
                  ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <span className="text-base">{tab.icon}</span>
              <span className="text-[10px]">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {filteredItems.map((item) => {
            const isEquipped = activeCosmetics[item.type] === item.id;
            const canAfford = coins >= item.cost;

            return (
              <div
                key={item.id}
                className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                  isEquipped
                    ? 'bg-sky-500/10 border-sky-400/50'
                    : item.unlocked
                    ? 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
                    : 'bg-slate-950/30 border-slate-850 opacity-90'
                }`}
              >
                {/* Visual Icon / Preview */}
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-2xl relative shadow-inner">
                    {item.icon}
                    {isEquipped && (
                      <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-sky-500 text-white rounded-full flex items-center justify-center text-[10px] font-bold shadow-md">
                        ✓
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="font-bold text-slate-100 text-sm flex items-center gap-1.5">
                      <span>{item.name}</span>
                      {isEquipped && (
                        <span className="text-[9px] uppercase font-black bg-sky-500/20 text-sky-300 border border-sky-500/30 px-1.5 py-0.5 rounded">
                          ACTIVE
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-400">{item.description}</div>
                  </div>
                </div>

                {/* Buy or Equip Button */}
                <div>
                  {item.unlocked ? (
                    <button
                      onClick={() => handleEquip(item)}
                      disabled={isEquipped}
                      className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                        isEquipped
                          ? 'bg-slate-800 text-slate-400 cursor-default'
                          : 'bg-slate-800 hover:bg-slate-700 text-sky-400 border border-slate-700'
                      }`}
                    >
                      {isEquipped ? 'EQUIPPED' : 'EQUIP'}
                    </button>
                  ) : (
                    <button
                      onClick={() => handleBuy(item)}
                      disabled={!canAfford}
                      className={`px-3.5 py-1.5 rounded-xl font-black text-xs flex items-center gap-1 transition-all cursor-pointer ${
                        canAfford
                          ? 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 shadow-md shadow-amber-500/20'
                          : 'bg-slate-800/80 text-slate-500 border border-slate-700/50 cursor-not-allowed'
                      }`}
                    >
                      <Lock className="w-3 h-3" />
                      <span>🪙 {item.cost}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
