export type Direction = 'up' | 'down' | 'left' | 'right';

export type CreatureMood = 
  | 'idle' 
  | 'observing' 
  | 'thinking' 
  | 'predicting' 
  | 'predicted' 
  | 'tricked' 
  | 'happy' 
  | 'surprised' 
  | 'confused';

export type CreaturePersonality = 
  | 'curious' 
  | 'stubborn' 
  | 'speedy' 
  | 'paranoid' 
  | 'moody' 
  | 'master'
  | 'cautious'
  | 'aggressive'
  | 'confused';

export interface CreatureState {
  id: string;
  x: number;
  y: number;
  targetX?: number;
  targetY?: number;
  color: string;
  personality: CreaturePersonality;
  facing: Direction;
  mood: CreatureMood;
  isStunned?: boolean;
}

export interface GoalState {
  id: string;
  x: number;
  y: number;
  color?: string;
  collected?: boolean;
  isFake?: boolean;
}

export interface Obstacle {
  x: number;
  y: number;
  type?: 'wall' | 'rock' | 'pit';
}

export interface MovingObstacle {
  id: string;
  path: { x: number; y: number }[];
  currentIdx: number;
  direction: 1 | -1;
}

export interface Portal {
  id: string;
  entry: { x: number; y: number };
  exit: { x: number; y: number };
  color?: string;
}

export interface Conveyor {
  x: number;
  y: number;
  direction: Direction;
}

export interface SwitchGate {
  id: string;
  switchPos: { x: number; y: number };
  gatePos: { x: number; y: number };
  isOpen: boolean;
}

export interface ColorPad {
  x: number;
  y: number;
  color: 'blue' | 'amber' | 'emerald' | 'purple';
}

export interface FadingTile {
  x: number;
  y: number;
  remainingSteps: number;
  initialSteps: number;
}

export type RuleType = 
  | 'none'              // Chapter 1: Basic mechanics
  | 'memory_repeat'     // Chapter 2: Predicts if player repeats same direction
  | 'sequence_predict'  // Chapter 3: Predicts sequences like L-R-L -> R
  | 'habit_exploit'     // Chapter 4: Exploits habits (always left, shortest path, fast taps)
  | 'deception'         // Chapter 5: Requires feint/distraction or baiting
  | 'adaptation'        // Chapter 6: Adaptive rules and personalities
  | 'dual_creatures'    // Chapter 7: 2 creatures to coordinate
  | 'chaos'             // Chapter 8: Moving hazards, shifting gates
  | 'mind_games'        // Chapter 9: Double bluffs and counter-prediction
  | 'master';           // Chapter 10: Master combinations

export interface LevelDefinition {
  id: number;
  chapter: number;
  chapterTitle: string;
  chapterSubtitle: string;
  width: number;
  height: number;
  creatures: {
    id: string;
    x: number;
    y: number;
    color: string;
    personality?: CreaturePersonality;
  }[];
  goals: {
    id: string;
    x: number;
    y: number;
    color?: string;
    isFake?: boolean;
  }[];
  obstacles: Obstacle[];
  movingObstacles?: {
    id: string;
    path: { x: number; y: number }[];
  }[];
  switches?: {
    id: string;
    switchPos: { x: number; y: number };
    gatePos: { x: number; y: number };
  }[];
  colorPads?: ColorPad[];
  fadingTiles?: { x: number; y: number; steps: number }[];
  portals?: Portal[];
  conveyors?: Conveyor[];
  feintsAllowed?: boolean;
  maxFeints?: number;
  ruleType: RuleType;
  parMoves: number;
  maxMoves?: number;
  difficultyPhase?: string;
  tutorialCue?: string[]; // Visual icons for language-free instruction e.g. ['👆', '→', '⭐']
  predictionStrength?: number; // 0 to 1
}

export interface AdminGameConfig {
  minRegularMatchEntryFee: number; // default 50 virtual coins (min 50, never 0)
  regularMatchReward: number; // default 100 virtual coins
  rankedMatchEntryFee: number; // default 100 virtual coins
  rankedMatchReward: number; // default 200 virtual coins
  maxMovePurchasesPerLevel: number; // default 3
  movePrices: {
    tier1: { moves: number; price: number }; // +3 moves: 25 coins
    tier2: { moves: number; price: number }; // +5 moves: 40 coins
    tier3: { moves: number; price: number }; // +10 moves: 75 coins
  };
  priceEscalationPerPurchase: number; // default 20
  totalPublishedLevels: number; // 1500
}

export interface PlayerStats {
  directions: {
    up: number;
    down: number;
    left: number;
    right: number;
  };
  totalSteps: number;
  fastTapsCount: number; // taps < 400ms
  slowTapsCount: number; // taps > 1000ms
  tricksPulled: number;
  timesPredicted: number;
  levelsCompleted: number;
  starsEarned: number;
  bestDailyStreak: number;
  endlessHighScore: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
}

export interface LevelResult {
  completed?: boolean;
  stars?: number;
  moves?: number;
  tricks?: number;
  predictionsAvoided?: number;
  coinsEarned: number;
  streak: number;
  streakBonus: number;
  isFirstWinOfDay: boolean;
  unlockedNewLevel?: boolean;
}

export interface CosmeticItem {
  id: string;
  name: string;
  category: 'avatar' | 'skin' | 'theme' | 'trail';
  type: 'avatar' | 'skin' | 'theme' | 'trail';
  cost: number;
  icon: string;
  previewColor?: string;
  description: string;
  unlocked?: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  rewardCoins: number;
  target: number;
  type: 'wins' | 'streak' | 'stars' | 'levels' | 'tournament' | 'perfect' | 'coins';
  tier?: 'easy' | 'medium' | 'hard' | 'master';
  progress?: number;
  unlocked?: boolean;
  claimed?: boolean;
}

export interface MasterChallenge {
  id: number;
  title: string;
  mechanics: string[];
  parMoves: number;
  unlocked: boolean;
  targetLevel?: number;
  badge?: string;
  description?: string;
  rewardCoins?: number;
  completed?: boolean;
}

export interface SpecialChallengeConfig {
  id: string;
  title: string;
  description: string;
  entryFee: number;
  possibleReward: number;
  targetMoves: number;
  levelId: number;
}
