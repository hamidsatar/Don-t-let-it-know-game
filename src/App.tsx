import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  LevelDefinition,
  CreatureState,
  GoalState,
  Direction,
  MovingObstacle,
  SwitchGate,
  FadingTile,
  ColorPad,
  CreatureMood,
} from './types/game';
import { generateAllLevels, getLevel } from './levels/levelData';
import { generateDailyLevel, generateEndlessLevel } from './levels/specialLevels';
import { CreatureBrain } from './ai/creatureAI';
import { saveSystem } from './storage/saveSystem';
import { sound } from './audio/audioEngine';
import { GameBoard } from './components/GameBoard';
import { ControlsPad } from './components/ControlsPad';
import { CreatureMindBar } from './components/CreatureMindBar';
import { MainMenu } from './components/MainMenu';
import { LevelSelectModal } from './components/LevelSelectModal';
import { WinModal } from './components/WinModal';
import { FailModal } from './components/FailModal';
import { StatsModal } from './components/StatsModal';
import { SettingsModal } from './components/SettingsModal';
import { DailyModal } from './components/DailyModal';
import { EndlessModal } from './components/EndlessModal';
import { FinalCelebrationModal } from './components/FinalCelebrationModal';
import { multiplayer, ConnectionStatus } from './multiplayer/multiplayerClient';
import { MatchState, PlayerProfile } from './types/multiplayer';
import { MultiplayerDashboard } from './components/MultiplayerDashboard';
import { MultiplayerMatchScreen } from './components/MultiplayerMatchScreen';
import { TournamentModal } from './components/TournamentModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { ProfileEditModal } from './components/ProfileEditModal';
import { OfflineWarningModal } from './components/OfflineWarningModal';
import { ShopModal } from './components/ShopModal';
import { AchievementsModal } from './components/AchievementsModal';
import { MasterModeModal } from './components/MasterModeModal';
import { OutOfMovesModal } from './components/OutOfMovesModal';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { LevelResult, MasterChallenge, AdminGameConfig } from './types/game';
import { ArrowLeft, RotateCcw, Volume2, VolumeX, Menu, Star } from 'lucide-react';

export default function App() {
  // Initial level
  const [currentLevelId, setCurrentLevelId] = useState<number>(() => saveSystem.getSaveData().unlockedLevel || 1);

  // Save data state
  const [saveData, setSaveData] = useState(() => saveSystem.getSaveData());
  const [playerStats, setPlayerStats] = useState(() => saveSystem.getStats());
  const [settings, setSettings] = useState(() => saveSystem.getSettings());
  const [adminConfig, setAdminConfig] = useState<AdminGameConfig>(() => saveSystem.getAdminConfig());

  // Current Screen
  const [screen, setScreen] = useState<'splash' | 'menu' | 'game'>('splash');
  const [gameMode, setGameMode] = useState<'campaign' | 'daily' | 'endless'>('campaign');
  const [endlessWave, setEndlessWave] = useState(1);

  // Active level definition
  const [currentLevel, setCurrentLevel] = useState<LevelDefinition>(() => getLevel(saveSystem.getSaveData().unlockedLevel || 1));

  // Dynamic Level Entities State
  const [creatures, setCreatures] = useState<CreatureState[]>([]);
  const [activeCreatureId, setActiveCreatureId] = useState<string>('pip');
  const [goals, setGoals] = useState<GoalState[]>([]);
  const [movingObstacles, setMovingObstacles] = useState<MovingObstacle[]>([]);
  const [switches, setSwitches] = useState<SwitchGate[]>([]);
  const [fadingTiles, setFadingTiles] = useState<FadingTile[]>([]);
  const [colorPads, setColorPads] = useState<ColorPad[]>([]);

  // Turn, Move & Scoring Stats
  const [movesCount, setMovesCount] = useState(0);
  const [tricksCount, setTricksCount] = useState(0);
  const [recentMoves, setRecentMoves] = useState<Direction[]>([]);
  const [feintsRemaining, setFeintsRemaining] = useState(0);
  const [feintActive, setFeintActive] = useState(false);
  const [lastStepTime, setLastStepTime] = useState<number>(Date.now());

  // Creature AI Brain & Prediction State
  const brainRef = useRef<CreatureBrain>(new CreatureBrain());
  const [creatureMood, setCreatureMood] = useState<CreatureMood>('idle');
  const [thoughtSymbol, setThoughtSymbol] = useState<string | null>(null);
  const [predictedTile, setPredictedTile] = useState<{ x: number; y: number } | null>(null);

  // Modals state
  const [isLevelSelectOpen, setIsLevelSelectOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDailyOpen, setIsDailyOpen] = useState(false);
  const [isEndlessOpen, setIsEndlessOpen] = useState(false);
  const [isWinModalOpen, setIsWinModalOpen] = useState(false);
  const [isFailModalOpen, setIsFailModalOpen] = useState(false);
  const [failReason, setFailReason] = useState('CREATURE PREDICTED YOU');
  const [isCelebrationOpen, setIsCelebrationOpen] = useState(false);
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false);
  const [isMasterModeOpen, setIsMasterModeOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isOutOfMovesOpen, setIsOutOfMovesOpen] = useState(false);
  const [extraMovesPurchasesCount, setExtraMovesPurchasesCount] = useState(0);
  const [extraMovesAdded, setExtraMovesAdded] = useState(0);
  const [lastLevelResult, setLastLevelResult] = useState<LevelResult | null>(null);

  // Real-time Multiplayer & Tournament state
  const [networkStatus, setNetworkStatus] = useState<ConnectionStatus>(() => multiplayer.getStatus());
  const [isMultiplayerOpen, setIsMultiplayerOpen] = useState(false);
  const [isTournamentsOpen, setIsTournamentsOpen] = useState(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isOfflineWarningOpen, setIsOfflineWarningOpen] = useState(false);
  const [activeMultiplayerMatch, setActiveMultiplayerMatch] = useState<{
    matchState: MatchState;
    opponent: PlayerProfile;
  } | null>(null);

  // Initialize multiplayer connection and match listener
  useEffect(() => {
    const unsub = multiplayer.addStatusListener(setNetworkStatus);
    multiplayer.connect();

    multiplayer.onMatchFound = ({ matchState, opponent }) => {
      setActiveMultiplayerMatch({ matchState, opponent });
      setIsMultiplayerOpen(false);
      setIsTournamentsOpen(false);
    };

    return () => {
      unsub();
      multiplayer.onMatchFound = undefined;
    };
  }, []);

  const handleOpenMultiplayer = () => {
    if (networkStatus === 'disconnected') {
      setIsOfflineWarningOpen(true);
    } else {
      setIsMultiplayerOpen(true);
    }
  };

  const handleOpenTournaments = () => {
    if (networkStatus === 'disconnected') {
      setIsOfflineWarningOpen(true);
    } else {
      setIsTournamentsOpen(true);
    }
  };

  // History for undo
  interface HistorySnapshot {
    creatures: CreatureState[];
    goals: GoalState[];
    switches: SwitchGate[];
    movesCount: number;
    feintsRemaining: number;
  }
  const [historyStack, setHistoryStack] = useState<HistorySnapshot[]>([]);

  // Splash auto-transition or tap
  useEffect(() => {
    const timer = setTimeout(() => {
      setScreen('menu');
    }, 1400);
    return () => clearTimeout(timer);
  }, []);

  // Sync sound settings with audio engine
  useEffect(() => {
    sound.setSoundEnabled(settings.soundEnabled);
  }, [settings.soundEnabled]);

  // Load level into game state
  const loadLevel = useCallback(
    (lvl: LevelDefinition) => {
      setCurrentLevel(lvl);
      setMovesCount(0);
      setExtraMovesAdded(0);
      setExtraMovesPurchasesCount(0);
      setIsOutOfMovesOpen(false);
      setTricksCount(0);
      setRecentMoves([]);
      setFeintsRemaining(lvl.feintsAllowed ? lvl.maxFeints || 3 : 0);
      setFeintActive(false);
      setHistoryStack([]);
      setLastStepTime(Date.now());

      brainRef.current.resetLevel();

      // Initialize creatures
      const initCreatures: CreatureState[] = lvl.creatures.map((c) => ({
        id: c.id,
        x: c.x,
        y: c.y,
        color: c.color,
        personality: c.personality || 'curious',
        facing: 'right',
        mood: 'idle',
      }));
      setCreatures(initCreatures);
      setActiveCreatureId(initCreatures[0].id);

      // Initialize goals
      setGoals(lvl.goals.map((g) => ({ ...g, collected: false })));

      // Initialize moving obstacles
      if (lvl.movingObstacles) {
        setMovingObstacles(
          lvl.movingObstacles.map((mo) => ({
            id: mo.id,
            path: mo.path,
            currentIdx: 0,
            direction: 1,
          }))
        );
      } else {
        setMovingObstacles([]);
      }

      // Initialize switches
      if (lvl.switches) {
        setSwitches(
          lvl.switches.map((s) => ({
            id: s.id,
            switchPos: s.switchPos,
            gatePos: s.gatePos,
            isOpen: false,
          }))
        );
      } else {
        setSwitches([]);
      }

      // Initialize fading tiles
      if (lvl.fadingTiles) {
        setFadingTiles(
          lvl.fadingTiles.map((f) => ({
            x: f.x,
            y: f.y,
            remainingSteps: f.steps,
            initialSteps: f.steps,
          }))
        );
      } else {
        setFadingTiles([]);
      }

      // Initialize color pads
      setColorPads(lvl.colorPads || []);

      // Calculate initial prediction
      const initPred = brainRef.current.getPrediction(
        { x: initCreatures[0].x, y: initCreatures[0].y },
        lvl,
        initCreatures[0].personality
      );
      setCreatureMood(initPred.mood);
      setThoughtSymbol(initPred.thoughtSymbol);
      setPredictedTile(initPred.predictedTile);

      setIsWinModalOpen(false);
      setIsFailModalOpen(false);
    },
    []
  );

  // Switch to specific campaign level
  const startCampaignLevel = (levelId: number) => {
    const target = getLevel(levelId);
    setCurrentLevelId(target.id);
    setGameMode('campaign');
    loadLevel(target);
    setScreen('game');
  };

  // Switch to daily level
  const startDailyLevel = () => {
    const today = new Date().toISOString().slice(0, 10);
    const dailyLvl = generateDailyLevel(today);
    setGameMode('daily');
    loadLevel(dailyLvl);
    setIsDailyOpen(false);
    setScreen('game');
  };

  // Switch to endless mode
  const startEndlessMode = (wave: number = 1) => {
    setEndlessWave(wave);
    const endlessLvl = generateEndlessLevel(wave);
    setGameMode('endless');
    loadLevel(endlessLvl);
    setIsEndlessOpen(false);
    setIsCelebrationOpen(false);
    setScreen('game');
  };

  // Perform movement turn
  const handleMove = useCallback(
    (dir: Direction) => {
      if (screen !== 'game' || isWinModalOpen || isFailModalOpen || isOutOfMovesOpen) return;

      const activeIdx = creatures.findIndex((c) => c.id === activeCreatureId);
      if (activeIdx === -1) return;

      const active = creatures[activeIdx];
      let targetX = active.x;
      let targetY = active.y;

      if (dir === 'up') targetY -= 1;
      else if (dir === 'down') targetY += 1;
      else if (dir === 'left') targetX -= 1;
      else if (dir === 'right') targetX += 1;

      // 1. Check bounds
      if (targetX < 0 || targetX >= currentLevel.width || targetY < 0 || targetY >= currentLevel.height) {
        sound.playFail();
        return;
      }

      // 2. Check static obstacles
      const isObs = currentLevel.obstacles.some((o) => o.x === targetX && o.y === targetY);
      if (isObs) {
        sound.playFail();
        return;
      }

      // 3. Check closed gates
      const gate = switches.find((s) => s.gatePos.x === targetX && s.gatePos.y === targetY);
      if (gate && !gate.isOpen) {
        sound.playFail();
        return;
      }

      // 4. Check faded out tile
      const fade = fadingTiles.find((f) => f.x === targetX && f.y === targetY);
      if (fade && fade.remainingSteps <= 0) {
        sound.playFail();
        return;
      }

      // Check warp portals
      const portal = currentLevel.portals?.find((p) => p.entry.x === targetX && p.entry.y === targetY);
      if (portal) {
        sound.playStarCollect();
        targetX = portal.exit.x;
        targetY = portal.exit.y;
      }

      // Check force conveyors
      const conveyor = currentLevel.conveyors?.find((c) => c.x === targetX && c.y === targetY);
      if (conveyor) {
        if (conveyor.direction === 'right' && targetX + 1 < currentLevel.width) targetX += 1;
        else if (conveyor.direction === 'left' && targetX - 1 >= 0) targetX -= 1;
        else if (conveyor.direction === 'down' && targetY + 1 < currentLevel.height) targetY += 1;
        else if (conveyor.direction === 'up' && targetY - 1 >= 0) targetY -= 1;
      }

      // 5. Check prediction collision!
      // If the tile is guarded by the creature and no feint is active:
      const isShielded = predictedTile && predictedTile.x === targetX && predictedTile.y === targetY;

      if (isShielded && !feintActive && currentLevel.ruleType !== 'none') {
        // Creature caught you!
        sound.playPredicted();
        saveSystem.recordPredicted();
        setPlayerStats(saveSystem.getStats());
        brainRef.current.notifyPredicted();

        // Stun / fail
        setFailReason('CREATURE PREDICTED YOU');
        setIsFailModalOpen(true);
        if (settings.vibrationEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate([100, 50, 100]);
        }
        return;
      }

      // Save snapshot for undo before mutating
      setHistoryStack((prev) => [
        ...prev.slice(-8),
        {
          creatures: JSON.parse(JSON.stringify(creatures)),
          goals: JSON.parse(JSON.stringify(goals)),
          switches: JSON.parse(JSON.stringify(switches)),
          movesCount,
          feintsRemaining,
        },
      ]);

      // If creature was predicting a DIFFERENT tile and was confident, player tricked it!
      let justTricked = false;
      if (predictedTile && !isShielded && currentLevel.ruleType !== 'none') {
        sound.playTricked();
        saveSystem.recordTrick();
        setPlayerStats(saveSystem.getStats());
        brainRef.current.notifyTricked();
        setTricksCount((t) => t + 1);
        justTricked = true;
      } else {
        sound.playStep(movesCount);
      }

      // Track player step stats
      const now = Date.now();
      const elapsed = now - lastStepTime;
      setLastStepTime(now);
      saveSystem.recordStep(dir, elapsed);
      setPlayerStats(saveSystem.getStats());
      brainRef.current.recordAction(dir);

      // Clear feint state
      if (feintActive) {
        setFeintActive(false);
        brainRef.current.clearFeint();
      }

      // Update active creature position
      const updatedCreatures = [...creatures];
      updatedCreatures[activeIdx] = {
        ...active,
        x: targetX,
        y: targetY,
        facing: dir,
        mood: justTricked ? 'tricked' : 'idle',
      };
      setCreatures(updatedCreatures);

      // Update moves and recent history
      const newMoves = movesCount + 1;
      setMovesCount(newMoves);
      setRecentMoves((prev) => [...prev.slice(-6), dir]);

      // Check switches
      let updatedSwitches = [...switches];
      const steppedSwitch = switches.find((s) => s.switchPos.x === targetX && s.switchPos.y === targetY);
      if (steppedSwitch) {
        sound.playStarCollect();
        updatedSwitches = updatedSwitches.map((s) =>
          s.id === steppedSwitch.id ? { ...s, isOpen: true } : s
        );
        setSwitches(updatedSwitches);
      }

      // Check fading tiles
      if (fade) {
        setFadingTiles((prev) =>
          prev.map((f) =>
            f.x === targetX && f.y === targetY
              ? { ...f, remainingSteps: f.remainingSteps - 1 }
              : f
          )
        );
      }

      // Update moving obstacles (drones step)
      let droneHit = false;
      if (movingObstacles.length > 0) {
        const updatedDrones = movingObstacles.map((mo) => {
          let nextIdx = mo.currentIdx + mo.direction;
          let nextDir = mo.direction;
          if (nextIdx >= mo.path.length) {
            nextIdx = mo.path.length - 2;
            nextDir = -1;
          } else if (nextIdx < 0) {
            nextIdx = 1;
            nextDir = 1;
          }
          const pt = mo.path[nextIdx];
          if (pt && pt.x === targetX && pt.y === targetY) {
            droneHit = true;
          }
          return {
            ...mo,
            currentIdx: Math.max(0, nextIdx),
            direction: nextDir,
          };
        });
        setMovingObstacles(updatedDrones);
      }

      if (droneHit) {
        sound.playFail();
        setFailReason('HAZARD DRONE INTERCEPT');
        setIsFailModalOpen(true);
        return;
      }

      // Check goals collection
      let updatedGoals = goals.map((g) => {
        if (!g.collected && g.x === targetX && g.y === targetY) {
          if (g.isFake) {
            sound.playFail();
            return { ...g, collected: true };
          }
          sound.playStarCollect();
          return { ...g, collected: true };
        }
        return g;
      });
      setGoals(updatedGoals);

      // Check win condition (REQUIREMENT 20: Objective completion MUST take priority over out-of-moves!)
      const allCollected = updatedGoals.filter((g) => !g.isFake).every((g) => g.collected);
      if (allCollected) {
        // VICTORY!
        handleLevelVictory(newMoves);
        return;
      }

      // Check out of moves (REQUIREMENTS 14, 15, 20)
      const maxAllowed = (currentLevel.maxMoves || (currentLevel.parMoves + 5)) + extraMovesAdded;
      if (newMoves >= maxAllowed) {
        sound.playFail();
        setIsOutOfMovesOpen(true);
        return;
      }

      // Re-evaluate creature AI prediction for the next turn
      const nextPrediction = brainRef.current.getPrediction(
        { x: targetX, y: targetY },
        currentLevel,
        active.personality
      );

      setCreatureMood(justTricked ? 'tricked' : nextPrediction.mood);
      setThoughtSymbol(nextPrediction.thoughtSymbol);
      setPredictedTile(nextPrediction.predictedTile);
    },
    [
      screen,
      isWinModalOpen,
      isFailModalOpen,
      isOutOfMovesOpen,
      creatures,
      activeCreatureId,
      currentLevel,
      switches,
      fadingTiles,
      predictedTile,
      feintActive,
      movesCount,
      extraMovesAdded,
      lastStepTime,
      goals,
      movingObstacles,
      settings.vibrationEnabled,
    ]
  );

  // Victory processing
  const handleLevelVictory = (finalMoves: number) => {
    sound.playLevelWin();

    // Calculate stars: 3 stars if <= par, 2 stars if <= par + 3, else 1 star
    let stars = 1;
    if (finalMoves <= currentLevel.parMoves) stars = 3;
    else if (finalMoves <= currentLevel.parMoves + 3) stars = 2;

    if (gameMode === 'campaign') {
      const result = saveSystem.completeLevel(currentLevel.id, finalMoves, stars);
      setLastLevelResult({
        ...result,
        completed: true,
        stars,
        moves: finalMoves,
        tricks: tricksCount,
        predictionsAvoided: 0,
      });
      setSaveData({ ...saveSystem.getSaveData() });
      setPlayerStats({ ...saveSystem.getStats() });
    } else if (gameMode === 'daily') {
      const today = new Date().toISOString().slice(0, 10);
      saveSystem.completeDaily(today, finalMoves);
      setSaveData({ ...saveSystem.getSaveData() });
      setPlayerStats({ ...saveSystem.getStats() });
    } else if (gameMode === 'endless') {
      saveSystem.saveEndlessScore(endlessWave);
      setSaveData({ ...saveSystem.getSaveData() });
      setPlayerStats({ ...saveSystem.getStats() });
    }

    setIsWinModalOpen(true);
  };

  const handleBuyExtraMoves = (movesToAdd: number, cost: number) => {
    saveSystem.addCoins(-cost);
    setSaveData({ ...saveSystem.getSaveData() });
    setExtraMovesAdded((prev) => prev + movesToAdd);
    setExtraMovesPurchasesCount((prev) => prev + 1);
    setIsOutOfMovesOpen(false);
  };

  const handleStartMasterChallenge = (challenge: MasterChallenge) => {
    // Load target master level
    const baseLevel = getLevel(challenge.targetLevel || 100);
    setCurrentLevelId(baseLevel.id);
    setGameMode('campaign');
    loadLevel(baseLevel);
    setScreen('game');
  };

  // Feint handler
  const handleFeint = () => {
    if (feintsRemaining <= 0 || feintActive) return;

    // Pick an adjacent tile as decoy bait
    const active = creatures.find((c) => c.id === activeCreatureId);
    if (!active) return;

    const decoy = { x: active.x + 1, y: active.y };
    brainRef.current.triggerFeint(decoy);

    setFeintActive(true);
    setFeintsRemaining((f) => f - 1);
    setCreatureMood('surprised');
    setThoughtSymbol('🎭');
    setPredictedTile(decoy);
  };

  // Switch creature handler (Dual creatures)
  const handleSwitchCreature = (explicitId?: string) => {
    if (creatures.length <= 1) return;
    if (explicitId) {
      setActiveCreatureId(explicitId);
    } else {
      const other = creatures.find((c) => c.id !== activeCreatureId);
      if (other) setActiveCreatureId(other.id);
    }
  };

  // Undo step
  const handleUndo = () => {
    if (historyStack.length === 0) return;
    const prev = historyStack[historyStack.length - 1];
    setHistoryStack((h) => h.slice(0, -1));
    setCreatures(prev.creatures);
    setGoals(prev.goals);
    setSwitches(prev.switches);
    setMovesCount(prev.movesCount);
    setFeintsRemaining(prev.feintsRemaining);
    setFeintActive(false);

    // Reset prediction for current position
    const active = prev.creatures.find((c) => c.id === activeCreatureId) || prev.creatures[0];
    const pred = brainRef.current.getPrediction(
      { x: active.x, y: active.y },
      currentLevel,
      active.personality
    );
    setCreatureMood(pred.mood);
    setThoughtSymbol(pred.thoughtSymbol);
    setPredictedTile(pred.predictedTile);
  };

  // Restart level
  const handleRestart = () => {
    loadLevel(currentLevel);
  };

  // Next level handler
  const handleNextLevel = () => {
    setIsWinModalOpen(false);
    if (gameMode === 'campaign') {
      if (currentLevel.id < 1500) {
        startCampaignLevel(currentLevel.id + 1);
      } else {
        startCampaignLevel(1500);
      }
    } else if (gameMode === 'endless') {
      startEndlessMode(endlessWave + 1);
    } else {
      setScreen('menu');
    }
  };

  // Direct tile click on GameBoard
  const handleTileClick = (x: number, y: number) => {
    const active = creatures.find((c) => c.id === activeCreatureId);
    if (!active) return;
    const dx = x - active.x;
    const dy = y - active.y;

    if (dx === 1 && dy === 0) handleMove('right');
    else if (dx === -1 && dy === 0) handleMove('left');
    else if (dx === 0 && dy === 1) handleMove('down');
    else if (dx === 0 && dy === -1) handleMove('up');
  };

  // Keyboard controls listener with strict text input & modal guards
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 1. Never intercept when user is typing in ANY input, textarea, select or editable element
      const target = e.target as HTMLElement | null;
      const active = document.activeElement as HTMLElement | null;
      const isInput = (el: HTMLElement | null) => {
        if (!el) return false;
        const tag = el.tagName.toUpperCase();
        return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
      };
      if (isInput(target) || isInput(active)) {
        return;
      }

      // 2. Only allow gameplay controls when on the actual game screen
      if (screen !== 'game') {
        return;
      }

      // 3. Don't trigger if any modal or match overlay is open
      if (
        isLevelSelectOpen ||
        isStatsOpen ||
        isSettingsOpen ||
        isDailyOpen ||
        isEndlessOpen ||
        isWinModalOpen ||
        isFailModalOpen ||
        isCelebrationOpen ||
        isShopOpen ||
        isAchievementsOpen ||
        isMasterModeOpen ||
        isProfileOpen ||
        isMultiplayerOpen ||
        isTournamentsOpen ||
        isLeaderboardOpen ||
        isOfflineWarningOpen ||
        activeMultiplayerMatch !== null
      ) {
        return;
      }

      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        handleMove('up');
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        handleMove('down');
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        handleMove('left');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        handleMove('right');
      } else if (e.key === ' ' || e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleFeint();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleRestart();
      } else if (e.key === 'u' || e.key === 'U' || (e.ctrlKey && e.key === 'z')) {
        e.preventDefault();
        handleUndo();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        handleSwitchCreature();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    screen,
    handleMove,
    handleFeint,
    handleRestart,
    handleUndo,
    handleSwitchCreature,
    isLevelSelectOpen,
    isStatsOpen,
    isSettingsOpen,
    isDailyOpen,
    isEndlessOpen,
    isWinModalOpen,
    isFailModalOpen,
    isCelebrationOpen,
    isShopOpen,
    isAchievementsOpen,
    isMasterModeOpen,
    isProfileOpen,
    isMultiplayerOpen,
    isTournamentsOpen,
    isLeaderboardOpen,
    isOfflineWarningOpen,
    activeMultiplayerMatch,
  ]);

  // Today date string
  const todayStr = new Date().toISOString().slice(0, 10);
  const isDailySolved = !!saveData.dailyStatus[todayStr]?.completed;
  const todayMoves = saveData.dailyStatus[todayStr]?.moves;

  // Active creature name
  const activeCreature = creatures.find((c) => c.id === activeCreatureId);
  const activeCreatureName = activeCreature?.id === 'pop' ? 'Pop (Pink)' : 'Pip (Blue)';

  return (
    <main className="w-full h-screen overflow-hidden bg-slate-950 text-slate-100 flex flex-col justify-between items-center touch-none select-none">
      {/* 1. Splash Screen */}
      {screen === 'splash' && (
        <div
          onClick={() => setScreen('menu')}
          className="w-full h-full flex flex-col items-center justify-center cursor-pointer animate-fade-in"
        >
          <div className="relative mb-4">
            <div className="w-24 h-24 rounded-full bg-sky-500/20 blur-xl absolute inset-0 animate-pulse" />
            <div className="text-6xl animate-bounce">👀</div>
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white mb-1">
            DON'T LET IT KNOW
          </h1>
          <p className="text-xs text-sky-400 font-bold tracking-widest uppercase">
            Tap anywhere to begin
          </p>
        </div>
      )}

      {/* 2. Main Menu Screen */}
      {screen === 'menu' && (
        <MainMenu
          unlockedLevel={saveData.unlockedLevel}
          starsEarned={playerStats.starsEarned}
          coins={saveData.coins || 0}
          streak={saveData.winStreak || 1}
          networkStatus={networkStatus}
          onPlay={() => startCampaignLevel(saveData.unlockedLevel)}
          onOpenLevelSelect={() => setIsLevelSelectOpen(true)}
          onOpenMultiplayer={handleOpenMultiplayer}
          onOpenTournaments={handleOpenTournaments}
          onOpenDaily={() => setIsDailyOpen(true)}
          onOpenEndless={() => setIsEndlessOpen(true)}
          onOpenStats={() => setIsStatsOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenShop={() => setIsShopOpen(true)}
          onOpenAchievements={() => setIsAchievementsOpen(true)}
          onOpenMasterMode={() => setIsMasterModeOpen(true)}
        />
      )}

      {/* 3. Gameplay Screen */}
      {screen === 'game' && (
        <div className="w-full h-full max-w-[430px] mx-auto flex flex-col justify-between px-3 py-2">
          {/* Header Bar */}
          <div className="w-full flex items-center justify-between pb-1 select-none">
            {/* Back to menu */}
            <button
              onClick={() => {
                sound.playTap();
                setScreen('menu');
              }}
              className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 active:scale-95"
              aria-label="Back to Menu"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            {/* Level & Chapter info */}
            <div className="flex flex-col items-center">
              <span className="text-[11px] font-bold text-sky-400 uppercase tracking-wider">
                {gameMode === 'campaign'
                  ? `CH ${currentLevel.chapter} · ${currentLevel.chapterTitle}`
                  : gameMode === 'daily'
                  ? 'DAILY CHALLENGE'
                  : `ENDLESS ROUND ${endlessWave}`}
              </span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-sm font-black text-slate-100 uppercase tracking-tight">
                  {gameMode === 'campaign' ? `LEVEL ${currentLevel.id}` : ''}
                </span>
                <span className="text-xs text-amber-400 font-black flex items-center gap-1 font-mono bg-slate-900/90 px-2 py-0.5 rounded-lg border border-amber-500/30">
                  <span>MOVES:</span>
                  <span className="text-amber-300 font-bold">
                    {Math.max(0, (currentLevel.maxMoves || (currentLevel.parMoves + 5)) + extraMovesAdded - movesCount)}
                  </span>
                </span>
              </div>
            </div>

            {/* Quick Actions (Sound & Level list) */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  const next = !settings.soundEnabled;
                  sound.setSoundEnabled(next);
                  setSettings((s) => ({ ...s, soundEnabled: next }));
                  saveSystem.saveSettings({ soundEnabled: next });
                }}
                className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 active:scale-95"
                aria-label="Toggle Sound"
              >
                {settings.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-sky-400" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-500" />
                )}
              </button>

              <button
                onClick={() => {
                  sound.playTap();
                  setIsLevelSelectOpen(true);
                }}
                className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 active:scale-95"
                aria-label="Select Level"
              >
                <Menu className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Creature Mind Status Bar */}
          <CreatureMindBar
            level={currentLevel}
            mood={creatureMood}
            personality={activeCreature?.personality}
            thoughtSymbol={thoughtSymbol}
            tricksInLevel={tricksCount}
            recentMoves={recentMoves}
          />

          {/* 2D Interactive Playfield Grid */}
          <GameBoard
            level={currentLevel}
            creatures={creatures}
            activeCreatureId={activeCreatureId}
            goals={goals}
            movingObstacles={movingObstacles}
            switches={switches}
            fadingTiles={fadingTiles}
            colorPads={colorPads}
            predictedTile={predictedTile}
            feintActive={feintActive}
            onTileClick={handleTileClick}
            onSwipe={handleMove}
            onSwitchCreature={handleSwitchCreature}
          />

          {/* Responsive Touch / D-Pad Controls */}
          <ControlsPad
            onMove={handleMove}
            onFeint={handleFeint}
            onSwitchCreature={handleSwitchCreature}
            onRestart={handleRestart}
            onUndo={handleUndo}
            feintsAllowed={currentLevel.feintsAllowed}
            feintsRemaining={feintsRemaining}
            hasMultipleCreatures={creatures.length > 1}
            activeCreatureName={activeCreatureName}
            canUndo={historyStack.length > 0}
          />
        </div>
      )}

      {/* Modals & Overlays */}
      {isLevelSelectOpen && (
        <LevelSelectModal
          currentLevelId={currentLevelId}
          unlockedLevel={saveData.unlockedLevel}
          completedLevels={saveData.completedLevels}
          onSelectLevel={(id) => {
            setIsLevelSelectOpen(false);
            startCampaignLevel(id);
          }}
          onClose={() => setIsLevelSelectOpen(false)}
        />
      )}

      {isStatsOpen && (
        <StatsModal
          stats={playerStats}
          onClose={() => setIsStatsOpen(false)}
        />
      )}

      {isSettingsOpen && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={(newSettings) => {
            setSettings((s) => ({ ...s, ...newSettings }));
            saveSystem.saveSettings(newSettings);
          }}
          onResetProgress={() => {
            saveSystem.resetAllProgress();
            setSaveData({ ...saveSystem.getSaveData() });
            setPlayerStats({ ...saveSystem.getStats() });
            setIsSettingsOpen(false);
            setScreen('menu');
          }}
          onOpenAdmin={() => setIsAdminOpen(true)}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}

      {isDailyOpen && (
        <DailyModal
          dateStr={todayStr}
          isCompletedToday={isDailySolved}
          todayMoves={todayMoves}
          streak={playerStats.bestDailyStreak}
          onPlayDaily={startDailyLevel}
          onClose={() => setIsDailyOpen(false)}
        />
      )}

      {isEndlessOpen && (
        <EndlessModal
          highScore={saveData.endlessHighScore}
          isUnlocked={true}
          onStart={() => startEndlessMode(1)}
          onClose={() => setIsEndlessOpen(false)}
        />
      )}

      {isWinModalOpen && (
        <WinModal
          levelId={currentLevel.id}
          stars={movesCount <= currentLevel.parMoves ? 3 : movesCount <= currentLevel.parMoves + 3 ? 2 : 1}
          moves={movesCount}
          parMoves={currentLevel.parMoves}
          tricks={tricksCount}
          isLastLevel={false}
          coinsEarned={lastLevelResult?.coinsEarned ?? 20}
          streak={lastLevelResult?.streak ?? saveData.winStreak ?? 1}
          streakBonus={lastLevelResult?.streakBonus ?? 0}
          isFirstWinOfDay={lastLevelResult?.isFirstWinOfDay ?? false}
          onNext={handleNextLevel}
          onReplay={handleRestart}
          onMenu={() => {
            setIsWinModalOpen(false);
            setScreen('menu');
          }}
        />
      )}

      {isFailModalOpen && (
        <FailModal
          reason={failReason}
          onRetry={() => {
            setIsFailModalOpen(false);
            handleRestart();
          }}
          onMenu={() => {
            setIsFailModalOpen(false);
            setScreen('menu');
          }}
        />
      )}

      {/* Out of Moves Modal (Requirement 14-19) */}
      <OutOfMovesModal
        isOpen={isOutOfMovesOpen}
        playerCoins={saveData.coins || 0}
        purchasesCount={extraMovesPurchasesCount}
        config={adminConfig}
        onBuyMoves={handleBuyExtraMoves}
        onRetry={() => {
          setIsOutOfMovesOpen(false);
          handleRestart();
        }}
        onExit={() => {
          setIsOutOfMovesOpen(false);
          setScreen('menu');
        }}
        onOpenShopOrDaily={() => {
          setIsOutOfMovesOpen(false);
          setIsShopOpen(true);
        }}
      />

      {/* Protected Admin Dashboard Console (Requirement 2) */}
      <AdminDashboardModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        config={adminConfig}
        onUpdateConfig={(newCfg) => {
          saveSystem.saveAdminConfig(newCfg);
          setAdminConfig(newCfg);
        }}
        playerStats={playerStats}
        unlockedLevel={saveData.unlockedLevel}
        completedLevelsCount={Object.keys(saveData.completedLevels).length}
        totalCoins={saveData.coins || 0}
        onJumpToLevel={(lvlId) => {
          startCampaignLevel(lvlId);
        }}
      />

      {isCelebrationOpen && (
        <FinalCelebrationModal
          onStartEndless={() => startEndlessMode(1)}
          onClose={() => {
            setIsCelebrationOpen(false);
            setScreen('menu');
          }}
        />
      )}

      {/* Real-time Multiplayer & Tournament Modals */}
      {isMultiplayerOpen && (
        <MultiplayerDashboard
          isOpen={isMultiplayerOpen}
          onClose={() => setIsMultiplayerOpen(false)}
          onOpenTournaments={() => {
            setIsMultiplayerOpen(false);
            setIsTournamentsOpen(true);
          }}
          onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
          onOpenProfile={() => setIsProfileOpen(true)}
          onGoToCampaign={() => {
            setIsMultiplayerOpen(false);
            startCampaignLevel(saveData.unlockedLevel);
          }}
        />
      )}

      {isTournamentsOpen && (
        <TournamentModal
          isOpen={isTournamentsOpen}
          onClose={() => setIsTournamentsOpen(false)}
        />
      )}

      {isLeaderboardOpen && (
        <LeaderboardModal
          isOpen={isLeaderboardOpen}
          onClose={() => setIsLeaderboardOpen(false)}
        />
      )}

      {isProfileOpen && (
        <ProfileEditModal
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          onProfileUpdated={() => {
            setSaveData({ ...saveSystem.getSaveData() });
          }}
        />
      )}

      {isOfflineWarningOpen && (
        <OfflineWarningModal
          isOpen={isOfflineWarningOpen}
          onClose={() => setIsOfflineWarningOpen(false)}
          onPlayOffline={() => {
            setIsOfflineWarningOpen(false);
            if (screen !== 'game') {
              startCampaignLevel(saveData.unlockedLevel);
            }
          }}
          onRetry={() => {
            multiplayer.connect();
            setIsOfflineWarningOpen(false);
          }}
        />
      )}

      {/* Head-to-Head Real-time Multiplayer Match Overlay */}
      {activeMultiplayerMatch && (
        <MultiplayerMatchScreen
          initialMatchState={activeMultiplayerMatch.matchState}
          opponent={activeMultiplayerMatch.opponent}
          onExit={() => setActiveMultiplayerMatch(null)}
        />
      )}

      {/* Shop Modal */}
      {isShopOpen && (
        <ShopModal
          isOpen={isShopOpen}
          onClose={() => setIsShopOpen(false)}
          onCoinsUpdated={() => setSaveData({ ...saveSystem.getSaveData() })}
        />
      )}

      {/* Achievements Modal */}
      {isAchievementsOpen && (
        <AchievementsModal
          isOpen={isAchievementsOpen}
          onClose={() => setIsAchievementsOpen(false)}
          onClaimed={() => setSaveData({ ...saveSystem.getSaveData() })}
        />
      )}

      {/* Master Mode Trials Modal */}
      {isMasterModeOpen && (
        <MasterModeModal
          isOpen={isMasterModeOpen}
          onClose={() => setIsMasterModeOpen(false)}
          onSelectChallenge={handleStartMasterChallenge}
        />
      )}
    </main>
  );
}
