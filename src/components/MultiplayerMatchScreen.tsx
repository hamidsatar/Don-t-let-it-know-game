import React, { useState, useEffect, useCallback, useRef } from 'react';
import { MatchState, PlayerProfile } from '../types/multiplayer';
import { multiplayer } from '../multiplayer/multiplayerClient';
import { saveSystem } from '../storage/saveSystem';
import { sound } from '../audio/audioEngine';
import { Direction } from '../types/game';
import { Trophy, Clock, Footprints, AlertTriangle, ArrowLeft, WifiOff, Coins } from 'lucide-react';

interface MultiplayerMatchScreenProps {
  initialMatchState: MatchState;
  opponent: PlayerProfile;
  onExit: () => void;
}

export const MultiplayerMatchScreen: React.FC<MultiplayerMatchScreenProps> = ({
  initialMatchState,
  opponent,
  onExit,
}) => {
  const [matchState, setMatchState] = useState<MatchState>(initialMatchState);
  const [countdown, setCountdown] = useState<number | null>(3);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [myPos, setMyPos] = useState<{ x: number; y: number }>(initialMatchState.challenge.creatureStart);
  const [myMoves, setMyMoves] = useState<number>(0);
  const [myMistakes, setMyMistakes] = useState<number>(0);
  const [hasFinished, setHasFinished] = useState<boolean>(false);
  const [elapsedTimeMs, setElapsedTimeMs] = useState<number>(0);
  const [opponentProgress, setOpponentProgress] = useState<{
    progressPercent: number;
    movesCount: number;
    finished: boolean;
  }>({
    progressPercent: 0,
    movesCount: 0,
    finished: false,
  });
  const [opponentToast, setOpponentToast] = useState<string | null>(null);
  const [disconnectGrace, setDisconnectGrace] = useState<number | null>(null);
  const [isOutOfMoves, setIsOutOfMoves] = useState(false);
  const [finalResult, setFinalResult] = useState<{
    winnerId: string | 'draw';
    yourResult: 'win' | 'loss' | 'draw';
    ratingChange: number;
    coinsChange?: number;
    newCoinBalance?: number;
  } | null>(null);

  const myProfile = multiplayer.getProfile();
  const challenge = matchState.challenge;
  const maxMoves = (challenge.parMoves || 10) + 5;
  const remainingMoves = Math.max(0, maxMoves - myMoves);
  const startTimeRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const pathHistoryRef = useRef<{ x: number; y: number }[]>([challenge.creatureStart]);

  // Setup multiplayer socket event listeners
  useEffect(() => {
    multiplayer.onMatchCountdown = (cnt) => {
      setCountdown(cnt);
    };

    multiplayer.onMatchStart = (m) => {
      setMatchState(m);
      setCountdown(null);
      setIsPlaying(true);
      startTimeRef.current = Date.now();

      timerIntervalRef.current = setInterval(() => {
        if (startTimeRef.current) {
          setElapsedTimeMs(Date.now() - startTimeRef.current);
        }
      }, 100);
    };

    multiplayer.onOpponentProgress = (opp) => {
      setOpponentProgress((prev) => ({
        ...prev,
        progressPercent: opp.progressPercent,
        movesCount: opp.movesCount,
      }));
    };

    multiplayer.onOpponentFinished = (opp) => {
      setOpponentProgress((prev) => ({
        ...prev,
        progressPercent: 100,
        movesCount: opp.movesCount,
        finished: true,
      }));
      setOpponentToast('OPPONENT FINISHED!');
      setTimeout(() => setOpponentToast(null), 3500);
    };

    multiplayer.onMatchResult = (res) => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      setFinalResult(res);
      setIsPlaying(false);
      if (res.newCoinBalance !== undefined) {
        saveSystem.setCoins(res.newCoinBalance);
      }
    };

    multiplayer.onOpponentDisconnected = (grace) => {
      setDisconnectGrace(grace);
      const graceInterval = setInterval(() => {
        setDisconnectGrace((prev) => {
          if (prev === null || prev <= 1) {
            clearInterval(graceInterval);
            return null;
          }
          return prev - 1;
        });
      }, 1000);
    };

    multiplayer.onOpponentReconnected = () => {
      setDisconnectGrace(null);
      setOpponentToast('OPPONENT RECONNECTED!');
      setTimeout(() => setOpponentToast(null), 3000);
    };

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      multiplayer.onMatchCountdown = undefined;
      multiplayer.onMatchStart = undefined;
      multiplayer.onOpponentProgress = undefined;
      multiplayer.onOpponentFinished = undefined;
      multiplayer.onMatchResult = undefined;
      multiplayer.onOpponentDisconnected = undefined;
      multiplayer.onOpponentReconnected = undefined;
    };
  }, []);

  // Compute progress toward goal (Manhattan distance percentage)
  const computeProgress = (cur: { x: number; y: number }) => {
    const totalDist =
      Math.abs(challenge.goalPos.x - challenge.creatureStart.x) +
      Math.abs(challenge.goalPos.y - challenge.creatureStart.y);
    const remDist =
      Math.abs(challenge.goalPos.x - cur.x) + Math.abs(challenge.goalPos.y - cur.y);
    return Math.max(0, Math.min(100, Math.round(((totalDist - remDist) / totalDist) * 100)));
  };

  // Movement handler
  const handleMove = useCallback(
    (dir: Direction) => {
      if (!isPlaying || hasFinished) return;

      let nextX = myPos.x;
      let nextY = myPos.y;

      switch (dir) {
        case 'up':
          nextY--;
          break;
        case 'down':
          nextY++;
          break;
        case 'left':
          nextX--;
          break;
        case 'right':
          nextX++;
          break;
      }

      // Check bounds
      if (nextX < 0 || nextX >= challenge.width || nextY < 0 || nextY >= challenge.height) {
        return;
      }

      // Check obstacles
      const isObstacle = challenge.obstacles.some((o) => o.x === nextX && o.y === nextY);
      if (isObstacle) {
        setMyMistakes((m) => m + 1);
        return;
      }

      const newPos = { x: nextX, y: nextY };
      const newMoves = myMoves + 1;
      setMyPos(newPos);
      setMyMoves(newMoves);
      pathHistoryRef.current.push(newPos);

      const prog = computeProgress(newPos);

      // Send to server
      multiplayer.sendMove(matchState.matchId, dir, newPos, newMoves, myMistakes, prog);

      // Check if reached goal! (Requirement 20: Objective completion takes priority)
      if (nextX === challenge.goalPos.x && nextY === challenge.goalPos.y) {
        setHasFinished(true);
        const finalTime = startTimeRef.current ? Date.now() - startTimeRef.current : 0;
        multiplayer.sendFinish(
          matchState.matchId,
          newMoves,
          finalTime,
          myMistakes,
          pathHistoryRef.current
        );
        return;
      }

      // Check out of moves (Requirement 14, 25, 26)
      if (newMoves >= maxMoves) {
        setIsOutOfMoves(true);
        setHasFinished(true);
        sound.playFail();
        const finalTime = startTimeRef.current ? Date.now() - startTimeRef.current : 0;
        multiplayer.sendFinish(
          matchState.matchId,
          newMoves,
          finalTime,
          myMistakes,
          pathHistoryRef.current
        );
        return;
      }
    },
    [isPlaying, hasFinished, myPos, myMoves, myMistakes, challenge, matchState.matchId, maxMoves]
  );

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const active = document.activeElement as HTMLElement | null;
      const isInput = (el: HTMLElement | null) => {
        if (!el) return false;
        const tag = el.tagName.toUpperCase();
        return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
      };
      if (isInput(target) || isInput(active)) return;
      if (!isPlaying || hasFinished) return;

      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') handleMove('up');
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') handleMove('down');
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') handleMove('left');
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') handleMove('right');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleMove, isPlaying, hasFinished]);

  const myProgress = computeProgress(myPos);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950 text-slate-100 select-none">
      {/* Top Match Bar */}
      <div className="w-full bg-slate-900 border-b border-slate-800 px-4 py-2.5 flex items-center justify-between">
        <button
          onClick={onExit}
          className="text-slate-400 hover:text-slate-200 p-1 flex items-center gap-1 text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Leave
        </button>

        <div className="text-center">
          <div className="text-xs font-bold text-slate-300 uppercase tracking-widest">
            {matchState.mode === 'ranked' ? '🏆 RANKED MATCH' : '⚔ CASUAL MATCH'}
          </div>
          <div className="text-xs font-mono text-sky-400">
            {Math.floor(elapsedTimeMs / 1000)}s / {challenge.timeLimitSeconds}s
          </div>
        </div>

        <div className="text-xs text-slate-400 font-mono">
          MOVES: <span className="text-amber-400 font-black">{remainingMoves}</span>
        </div>
      </div>

      {/* Out of moves alert banner */}
      {isOutOfMoves && !finalResult && (
        <div className="w-full bg-rose-500/25 border-b border-rose-500/60 text-rose-300 text-xs font-black px-4 py-2 text-center animate-pulse flex items-center justify-center gap-1.5">
          <span>❌</span>
          <span>OUT OF MOVES — You used all your moves. Resolving match result...</span>
        </div>
      )}

      {/* Opponent Disconnect Alert */}
      {disconnectGrace !== null && (
        <div className="w-full bg-rose-500/20 border-b border-rose-500/40 text-rose-300 text-xs px-4 py-2 flex items-center justify-center gap-2 animate-pulse">
          <WifiOff className="w-4 h-4" />
          Opponent disconnected. Forfeiting in {disconnectGrace}s...
        </div>
      )}

      {/* Opponent Toast */}
      {opponentToast && (
        <div className="w-full bg-amber-500/20 border-b border-amber-500/40 text-amber-300 text-xs font-bold px-4 py-1.5 text-center animate-bounce">
          {opponentToast}
        </div>
      )}

      {/* Player Progress Compare Bar (Part 23) */}
      <div className="w-full max-w-md mx-auto px-4 pt-3 space-y-2">
        {/* You */}
        <div>
          <div className="flex justify-between text-xs font-bold mb-1">
            <span className="flex items-center gap-1.5 text-sky-300">
              <span>{myProfile.avatar}</span>
              <span>{myProfile.displayName || myProfile.username} (@{myProfile.username})</span>
            </span>
            <span className="text-sky-400 font-mono">{hasFinished ? 'FINISHED! 🌟' : `${myProgress}%`}</span>
          </div>
          <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
            <div
              className="h-full bg-sky-500 transition-all duration-300 rounded-full"
              style={{ width: `${hasFinished ? 100 : myProgress}%` }}
            />
          </div>
        </div>

        {/* Opponent */}
        <div>
          <div className="flex justify-between items-center text-xs font-bold mb-1">
            <span className="flex items-center gap-1.5 text-rose-300">
              <span>{opponent.avatar}</span>
              <span className="truncate max-w-[150px] font-bold">
                {opponent.isBot
                  ? `🤖 ${opponent.displayName || opponent.username}`
                  : `${opponent.displayName || opponent.username} (@${opponent.username})`}
              </span>
              {opponent.isBot ? (
                <span className="text-[9px] font-black uppercase bg-amber-500/25 text-amber-300 border border-amber-500/50 px-1.5 py-0.5 rounded">
                  🤖 BOT
                </span>
              ) : (
                <span className="text-[9px] font-black uppercase bg-emerald-500/25 text-emerald-300 border border-emerald-500/50 px-1.5 py-0.5 rounded">
                  ● REAL PLAYER
                </span>
              )}
            </span>
            <span className="text-rose-400 font-mono">
              {opponentProgress.finished ? 'FINISHED! 🌟' : `${opponentProgress.progressPercent}%`}
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
            <div
              className="h-full bg-rose-500 transition-all duration-300 rounded-full"
              style={{ width: `${opponentProgress.progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Playfield Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-3 relative">
        {/* Countdown Overlay (3, 2, 1, GO!) */}
        {countdown !== null && (
          <div className="absolute inset-0 z-40 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center animate-fade-in">
            <div className="flex items-center gap-6 mb-6">
              <div className="text-center">
                <div className="text-4xl mb-1">{myProfile.avatar}</div>
                <div className="font-bold text-sm text-sky-400">{myProfile.displayName || myProfile.username}</div>
                <div className="text-xs text-sky-300/70 font-mono">@{myProfile.username}</div>
                <div className="text-xs text-slate-500 mt-0.5">{myProfile.rating} Rating</div>
                <div className="mt-1">
                  <span className="text-[9px] font-bold text-sky-400 bg-sky-500/20 px-2 py-0.5 rounded-full">
                    👤 YOU
                  </span>
                </div>
              </div>

              <div className="text-2xl font-black text-slate-400">VS</div>

              <div className="text-center">
                <div className="text-4xl mb-1">{opponent.avatar}</div>
                <div className="font-bold text-sm text-rose-400">
                  {opponent.isBot ? `🤖 ${opponent.displayName || opponent.username}` : (opponent.displayName || opponent.username)}
                </div>
                {!opponent.isBot && (
                  <div className="text-xs text-rose-300/70 font-mono">@{opponent.username}</div>
                )}
                <div className="text-xs text-slate-500 mt-0.5">{opponent.rating} Rating</div>
                <div className="mt-1">
                  {opponent.isBot ? (
                    <span className="text-[9px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full">
                      🤖 BOT OPPONENT
                    </span>
                  ) : (
                    <span className="text-[9px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full">
                      ● REAL PLAYER
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="text-6xl font-black text-amber-400 animate-ping">
              {countdown === 0 ? 'GO!' : countdown}
            </div>
          </div>
        )}

        {/* Out of Moves waiting overlay (Requirement 26) */}
        {isOutOfMoves && !finalResult && (
          <div className="absolute inset-0 z-40 bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-4 animate-fade-in text-center">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border-2 border-rose-500/50 text-rose-400 flex items-center justify-center text-3xl mb-3 shadow-xl shadow-rose-950/50">
              ❌
            </div>
            <h3 className="text-xl font-black text-rose-400 tracking-wide mb-1">
              OUT OF MOVES
            </h3>
            <p className="text-xs text-slate-300 font-semibold mb-4">
              You used all your moves.
            </p>
            <div className="text-xs text-slate-400 flex items-center gap-2 bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-800">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              <span>Determining match results...</span>
            </div>
          </div>
        )}

        {/* Interactive Puzzle Grid */}
        <div
          className="grid gap-1.5 p-3 bg-slate-900/80 border border-slate-800 rounded-2xl shadow-2xl relative"
          style={{
            gridTemplateColumns: `repeat(${challenge.width}, minmax(0, 1fr))`,
            width: 'min(86vw, 360px)',
            height: 'min(86vw, 360px)',
          }}
        >
          {Array.from({ length: challenge.height }).map((_, y) =>
            Array.from({ length: challenge.width }).map((__, x) => {
              const isPlayer = myPos.x === x && myPos.y === y;
              const isGoal = challenge.goalPos.x === x && challenge.goalPos.y === y;
              const isObstacle = challenge.obstacles.some((o) => o.x === x && o.y === y);

              // Adjacent check for tap to move
              const isAdjacent =
                (Math.abs(myPos.x - x) === 1 && myPos.y === y) ||
                (Math.abs(myPos.y - y) === 1 && myPos.x === x);

              let dirToTap: Direction | null = null;
              if (isAdjacent) {
                if (x > myPos.x) dirToTap = 'right';
                else if (x < myPos.x) dirToTap = 'left';
                else if (y > myPos.y) dirToTap = 'down';
                else if (y < myPos.y) dirToTap = 'up';
              }

              return (
                <div
                  key={`${x}-${y}`}
                  onClick={() => dirToTap && handleMove(dirToTap)}
                  className={`rounded-xl flex items-center justify-center relative transition-all duration-150 select-none ${
                    isObstacle
                      ? 'bg-slate-800/80 border border-slate-700/50'
                      : isPlayer
                      ? 'bg-sky-500/30 border-2 border-sky-400 shadow-md shadow-sky-500/30'
                      : isGoal
                      ? 'bg-amber-500/20 border-2 border-amber-400/80 shadow-md shadow-amber-500/20'
                      : isAdjacent
                      ? 'bg-slate-800/40 border border-slate-700/60 hover:bg-slate-800 cursor-pointer active:scale-95'
                      : 'bg-slate-950/40 border border-slate-900/80'
                  }`}
                >
                  {isObstacle && <span className="text-sm opacity-50">⬛</span>}
                  {isGoal && !isPlayer && <span className="text-xl animate-pulse">⭐</span>}
                  {isPlayer && (
                    <div className="w-7 h-7 rounded-lg bg-sky-400 text-slate-950 flex items-center justify-center font-bold text-sm shadow">
                      {myProfile.avatar}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* On-Screen D-Pad for Mobile */}
        <div className="mt-4 flex flex-col items-center gap-1.5 sm:hidden">
          <button
            onClick={() => handleMove('up')}
            className="w-12 h-11 bg-slate-800 hover:bg-slate-700 rounded-xl flex items-center justify-center text-lg active:scale-95 border border-slate-700 font-bold"
          >
            ▲
          </button>
          <div className="flex gap-4">
            <button
              onClick={() => handleMove('left')}
              className="w-12 h-11 bg-slate-800 hover:bg-slate-700 rounded-xl flex items-center justify-center text-lg active:scale-95 border border-slate-700 font-bold"
            >
              ◀
            </button>
            <button
              onClick={() => handleMove('down')}
              className="w-12 h-11 bg-slate-800 hover:bg-slate-700 rounded-xl flex items-center justify-center text-lg active:scale-95 border border-slate-700 font-bold"
            >
              ▼
            </button>
            <button
              onClick={() => handleMove('right')}
              className="w-12 h-11 bg-slate-800 hover:bg-slate-700 rounded-xl flex items-center justify-center text-lg active:scale-95 border border-slate-700 font-bold"
            >
              ▶
            </button>
          </div>
        </div>
      </div>

      {/* Match Result Overlay Modal (Part 24) */}
      {finalResult && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-700 rounded-2xl p-6 text-center shadow-2xl">
            <div className="w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center text-3xl shadow-lg border">
              {finalResult.yourResult === 'win' ? (
                <div className="bg-amber-500/20 border-amber-400 text-amber-400 w-full h-full rounded-full flex items-center justify-center">
                  🏆
                </div>
              ) : finalResult.yourResult === 'draw' ? (
                <div className="bg-slate-800 border-slate-600 text-slate-300 w-full h-full rounded-full flex items-center justify-center">
                  🤝
                </div>
              ) : (
                <div className="bg-rose-500/20 border-rose-400 text-rose-400 w-full h-full rounded-full flex items-center justify-center">
                  ⚔
                </div>
              )}
            </div>

            <h3 className="text-2xl font-black tracking-wide mb-1">
              {finalResult.yourResult === 'win'
                ? 'YOU WIN!'
                : finalResult.yourResult === 'draw'
                ? 'DRAW!'
                : 'GOOD GAME'}
            </h3>

            {isOutOfMoves && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-2 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/40 text-xs font-black">
                <span>❌</span>
                <span>OUT OF MOVES</span>
              </div>
            )}

            <p className="text-xs text-slate-400 mb-5">
              {finalResult.yourResult === 'win'
                ? 'You solved the challenge first!'
                : isOutOfMoves
                ? 'You ran out of moves.'
                : 'Well played! Check out your performance below.'}
            </p>

            {/* Performance Stats */}
            <div className="grid grid-cols-3 gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800 mb-4 text-xs">
              <div>
                <div className="text-slate-500 text-[10px] uppercase">Time</div>
                <div className="font-bold text-slate-200">
                  {(elapsedTimeMs / 1000).toFixed(1)}s
                </div>
              </div>
              <div>
                <div className="text-slate-500 text-[10px] uppercase">Moves</div>
                <div className="font-bold text-slate-200">{myMoves}</div>
              </div>
              <div>
                <div className="text-slate-500 text-[10px] uppercase">Mistakes</div>
                <div className="font-bold text-slate-200">{myMistakes}</div>
              </div>
            </div>

            {/* Virtual Coin Reward or Loss Settlement */}
            {finalResult.coinsChange !== undefined && (
              <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 mb-4 text-center">
                <div className="text-[10px] uppercase font-black text-slate-400 mb-1 flex items-center justify-center gap-1">
                  <Coins className="w-3.5 h-3.5 text-amber-400" />
                  <span>Virtual Coins Settlement</span>
                </div>
                <div
                  className={`text-lg font-black ${
                    finalResult.coinsChange > 0
                      ? 'text-amber-400'
                      : finalResult.coinsChange < 0
                      ? 'text-rose-400'
                      : 'text-slate-300'
                  }`}
                >
                  🪙 {finalResult.coinsChange > 0 ? `+${finalResult.coinsChange}` : finalResult.coinsChange} Coins
                </div>
                {finalResult.newCoinBalance !== undefined && (
                  <div className="text-xs text-slate-400 mt-1">
                    Balance: <span className="text-amber-300 font-bold">🪙 {finalResult.newCoinBalance}</span>
                  </div>
                )}
                <div className="text-[9px] text-slate-500 mt-1">
                  Virtual in-game currency only • No real money wagering
                </div>
              </div>
            )}

            {/* Ranked Rating Delta */}
            {matchState.mode === 'ranked' && (
              <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800 mb-5 text-center">
                <div className="text-xs text-slate-400 mb-0.5">Rating Adjustment</div>
                <div
                  className={`text-lg font-black ${
                    finalResult.ratingChange > 0
                      ? 'text-emerald-400'
                      : finalResult.ratingChange < 0
                      ? 'text-rose-400'
                      : 'text-slate-300'
                  }`}
                >
                  {finalResult.ratingChange > 0
                    ? `+${finalResult.ratingChange}`
                    : finalResult.ratingChange}
                </div>
              </div>
            )}

            <button
              onClick={onExit}
              className="w-full py-3 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-sky-500/20 active:scale-95 cursor-pointer transition-all"
            >
              RETURN TO LOBBY
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
