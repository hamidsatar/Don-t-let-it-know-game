import React, { useState } from 'react';
import { RotateCcw, LogOut, PlusCircle, AlertCircle, Coins, Sparkles } from 'lucide-react';
import { CreatureFace } from './CreatureFace';
import { sound } from '../audio/audioEngine';
import { AdminGameConfig } from '../types/game';

interface OutOfMovesModalProps {
  isOpen: boolean;
  playerCoins: number;
  purchasesCount: number;
  config: AdminGameConfig;
  onBuyMoves: (movesToAdd: number, cost: number) => void;
  onRetry: () => void;
  onExit: () => void;
  onOpenShopOrDaily?: () => void;
}

export const OutOfMovesModal: React.FC<OutOfMovesModalProps> = ({
  isOpen,
  playerCoins,
  purchasesCount,
  config,
  onBuyMoves,
  onRetry,
  onExit,
  onOpenShopOrDaily,
}) => {
  const [insufficientDetails, setInsufficientDetails] = useState<{ needed: number } | null>(null);

  if (!isOpen) return null;

  const maxPurchases = config.maxMovePurchasesPerLevel ?? 3;
  const escalation = config.priceEscalationPerPurchase ?? 20;
  const priceBump = purchasesCount * escalation;

  const tier1Moves = config.movePrices.tier1.moves;
  const tier1Price = config.movePrices.tier1.price + priceBump;

  const tier2Moves = config.movePrices.tier2.moves;
  const tier2Price = config.movePrices.tier2.price + priceBump;

  const tier3Moves = config.movePrices.tier3.moves;
  const tier3Price = config.movePrices.tier3.price + priceBump;

  const canBuyMore = purchasesCount < maxPurchases;

  const handlePurchase = (moves: number, price: number) => {
    if (playerCoins < price) {
      sound.playFail();
      setInsufficientDetails({ needed: price });
      return;
    }

    sound.playCoin();
    setInsufficientDetails(null);
    onBuyMoves(moves, price);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-sm bg-slate-900 border-2 border-rose-500/70 rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center">
        {/* Animated creature face */}
        <div className="mb-2">
          <CreatureFace mood="surprised" size={68} thoughtSymbol="⏳" />
        </div>

        {/* Title */}
        <h2 className="text-2xl font-black text-rose-400 tracking-tight flex items-center gap-1.5">
          <span>❌</span>
          <span>OUT OF MOVES</span>
        </h2>
        <p className="text-xs text-slate-300 mt-1 font-semibold">
          You used all your moves.
        </p>

        {/* Player coin balance */}
        <div className="w-full mt-3 mb-2 flex items-center justify-between bg-slate-950/70 px-3.5 py-2 rounded-2xl border border-slate-800 text-xs">
          <span className="text-slate-400 font-bold flex items-center gap-1.5">
            <Coins className="w-4 h-4 text-amber-400" />
            <span>Your Balance:</span>
          </span>
          <span className="text-amber-400 font-black text-sm">
            🪙 {playerCoins} Coins
          </span>
        </div>

        {/* Insufficient Coins Alert State */}
        {insufficientDetails ? (
          <div className="w-full bg-rose-950/40 border border-rose-500/40 rounded-2xl p-3.5 my-2.5 text-center">
            <div className="flex items-center justify-center gap-1.5 text-rose-300 font-black text-sm mb-1">
              <AlertCircle className="w-4 h-4 text-rose-400" />
              <span>NOT ENOUGH COINS</span>
            </div>
            <div className="text-xs text-slate-300 space-y-0.5">
              <div>You need: <span className="font-bold text-amber-300">🪙 {insufficientDetails.needed}</span></div>
              <div>Your balance: <span className="font-bold text-slate-400">🪙 {playerCoins}</span></div>
            </div>
            <div className="mt-3 flex gap-2">
              {onOpenShopOrDaily && (
                <button
                  onClick={() => {
                    sound.playTap();
                    onOpenShopOrDaily();
                  }}
                  className="flex-1 py-2 px-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs rounded-xl shadow-md cursor-pointer active:scale-95"
                >
                  EARN COINS
                </button>
              )}
              <button
                onClick={() => {
                  sound.playTap();
                  setInsufficientDetails(null);
                  onRetry();
                }}
                className="flex-1 py-2 px-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 active:scale-95"
              >
                RETRY
              </button>
            </div>
          </div>
        ) : (
          /* Extra Moves Purchase Section */
          <div className="w-full my-2.5 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-slate-400 px-1 font-bold">
              <span>BUY EXTRA MOVES</span>
              <span className="text-slate-500 text-[10px]">
                {purchasesCount}/{maxPurchases} Used
              </span>
            </div>

            {canBuyMore ? (
              <div className="grid grid-cols-1 gap-2">
                <button
                  onClick={() => handlePurchase(tier1Moves, tier1Price)}
                  className="w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-sky-500/20 via-sky-500/10 to-indigo-500/20 hover:from-sky-500/30 hover:to-indigo-500/30 border border-sky-400/40 text-sky-200 font-black text-xs flex items-center justify-between transition-all active:scale-98 cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <PlusCircle className="w-4 h-4 text-sky-400" />
                    <span>+{tier1Moves} MOVES</span>
                  </span>
                  <span className="text-amber-300 font-extrabold bg-slate-900/80 px-2.5 py-1 rounded-xl border border-slate-700">
                    🪙 {tier1Price}
                  </span>
                </button>

                <button
                  onClick={() => handlePurchase(tier2Moves, tier2Price)}
                  className="w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-amber-500/20 via-yellow-500/10 to-amber-500/20 hover:from-amber-500/30 hover:to-amber-500/30 border border-amber-400/50 text-amber-200 font-black text-xs flex items-center justify-between transition-all active:scale-98 cursor-pointer shadow-sm shadow-amber-500/10"
                >
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>+{tier2Moves} MOVES (Recommended)</span>
                  </span>
                  <span className="text-amber-300 font-extrabold bg-slate-900/80 px-2.5 py-1 rounded-xl border border-slate-700">
                    🪙 {tier2Price}
                  </span>
                </button>

                <button
                  onClick={() => handlePurchase(tier3Moves, tier3Price)}
                  className="w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-purple-500/20 via-fuchsia-500/10 to-purple-500/20 hover:from-purple-500/30 hover:to-purple-500/30 border border-purple-400/40 text-purple-200 font-black text-xs flex items-center justify-between transition-all active:scale-98 cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <PlusCircle className="w-4 h-4 text-purple-400" />
                    <span>+{tier3Moves} MOVES</span>
                  </span>
                  <span className="text-amber-300 font-extrabold bg-slate-900/80 px-2.5 py-1 rounded-xl border border-slate-700">
                    🪙 {tier3Price}
                  </span>
                </button>
              </div>
            ) : (
              <div className="p-2.5 bg-slate-950/60 rounded-xl border border-slate-800 text-[11px] text-slate-400">
                Max extra move purchases reached for this level.
              </div>
            )}
          </div>
        )}

        {/* Action Buttons: Retry and Exit */}
        <div className="w-full grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-800">
          <button
            onClick={() => {
              sound.playTap();
              onRetry();
            }}
            className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-700 active:scale-98 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>RETRY</span>
          </button>

          <button
            onClick={() => {
              sound.playTap();
              onExit();
            }}
            className="py-2.5 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-800 active:scale-98 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>EXIT</span>
          </button>
        </div>
      </div>
    </div>
  );
};
