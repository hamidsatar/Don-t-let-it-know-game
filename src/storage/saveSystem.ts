import { GameSettings, PlayerStats, CosmeticItem, Achievement, MasterChallenge, AdminGameConfig } from '../types/game';

const STORAGE_KEY_SAVE = 'DLIK_SAVE_DATA_V1';
const STORAGE_KEY_STATS = 'DLIK_PLAYER_STATS_V1';
const STORAGE_KEY_SETTINGS = 'DLIK_SETTINGS_V1';

export const DEFAULT_ADMIN_CONFIG: AdminGameConfig = {
  minRegularMatchEntryFee: 50,
  regularMatchReward: 100,
  rankedMatchEntryFee: 100,
  rankedMatchReward: 200,
  maxMovePurchasesPerLevel: 3,
  movePrices: {
    tier1: { moves: 3, price: 25 },
    tier2: { moves: 5, price: 40 },
    tier3: { moves: 10, price: 75 },
  },
  priceEscalationPerPurchase: 20,
  totalPublishedLevels: 1500,
};

export const DEFAULT_COSMETICS_CATALOG: CosmeticItem[] = [
  // Creatures
  { id: 'skin_cyan', name: 'Classic Cyan', category: 'skin', type: 'skin', cost: 0, icon: '👾', description: 'Original mischievous companion' },
  { id: 'skin_amber', name: 'Golden Fox', category: 'skin', type: 'skin', cost: 100, icon: '🦊', description: 'Warm amber glow creature' },
  { id: 'skin_emerald', name: 'Forest Sprite', category: 'skin', type: 'skin', cost: 200, icon: '🐸', description: 'Vibrant moss green traveler' },
  { id: 'skin_purple', name: 'Void Phantom', category: 'skin', type: 'skin', cost: 350, icon: '🔮', description: 'Cosmic deep violet aura' },

  // Trails
  { id: 'trail_none', name: 'Clean Step', category: 'trail', type: 'trail', cost: 0, icon: '👣', description: 'No particle trail behind steps' },
  { id: 'trail_sparkles', name: 'Stardust Sparkles', category: 'trail', type: 'trail', cost: 120, icon: '✨', description: 'Shimmering glittering stars' },
  { id: 'trail_flame', name: 'Blazing Heat', category: 'trail', type: 'trail', cost: 250, icon: '🔥', description: 'Fiery streaks as you trick the enemy' },
  { id: 'trail_bubbles', name: 'Magic Orbs', category: 'trail', type: 'trail', cost: 300, icon: '🫧', description: 'Floating iridescent bubbles' },

  // Avatars
  { id: 'avatar_fox', name: 'Sly Fox', category: 'avatar', type: 'avatar', cost: 0, icon: '🦊', description: 'Default cunning trickster' },
  { id: 'avatar_ninja', name: 'Shadow Shinobi', category: 'avatar', type: 'avatar', cost: 150, icon: '🥷', description: 'Silent unpredictable steps' },
  { id: 'avatar_robot', name: 'Bot Buster', category: 'avatar', type: 'avatar', cost: 250, icon: '🤖', description: 'Deceive even the sharpest circuits' },
  { id: 'avatar_wizard', name: 'Mind Magician', category: 'avatar', type: 'avatar', cost: 400, icon: '🧙', description: 'Master of mindgames and feints' },

  // Grids / Themes
  { id: 'theme_slate', name: 'Midnight Slate', category: 'theme', type: 'theme', cost: 0, icon: '⬛', description: 'Deep slate neon playfield' },
  { id: 'theme_cyber', name: 'Cyber Neon', category: 'theme', type: 'theme', cost: 180, icon: '🟦', description: 'Futuristic electric blue grid' },
  { id: 'theme_sunset', name: 'Sunset Horizon', category: 'theme', type: 'theme', cost: 300, icon: '🟪', description: 'Warm twilight violet palette' },
];

export const DEFAULT_ACHIEVEMENTS_CATALOG: Achievement[] = [
  { id: 'first_trick', title: 'First Deception', description: 'Bait the creature into a wrong tile', icon: '✨', rewardCoins: 50, target: 1, type: 'perfect', tier: 'easy' },
  { id: 'reach_lvl10', title: 'Novice Journey', description: 'Complete 10 campaign levels', icon: '🎯', rewardCoins: 100, target: 10, type: 'levels', tier: 'easy' },
  { id: 'stars_30', title: 'Constellation', description: 'Earn 30 total stars across levels', icon: '⭐', rewardCoins: 120, target: 30, type: 'stars', tier: 'easy' },
  { id: 'win_streak_5', title: 'Unstoppable', description: 'Win 5 levels or matches in a row', icon: '🔥', rewardCoins: 150, target: 5, type: 'streak', tier: 'medium' },
  { id: 'reach_lvl50', title: 'Mind Reader', description: 'Complete 50 campaign levels', icon: '🧠', rewardCoins: 200, target: 50, type: 'levels', tier: 'medium' },
  { id: 'reach_lvl100', title: 'Veteran Deceiver', description: 'Reach Level 100 in Campaign', icon: '👑', rewardCoins: 350, target: 100, type: 'levels', tier: 'medium' },
  { id: 'stars_150', title: 'Star Collector', description: 'Accumulate 150 stars', icon: '🌟', rewardCoins: 250, target: 150, type: 'stars', tier: 'medium' },
  { id: 'reach_lvl250', title: 'Kinetic Adept', description: 'Conquer 250 campaign levels', icon: '⚡', rewardCoins: 500, target: 250, type: 'levels', tier: 'hard' },
  { id: 'tourney_winner', title: 'Arena Champion', description: 'Win any 8-player tournament bracket', icon: '🏆', rewardCoins: 500, target: 1, type: 'tournament', tier: 'hard' },
  { id: 'reach_lvl400', title: 'Grand Strategist', description: 'Reach Level 400 in Campaign', icon: '🔮', rewardCoins: 750, target: 400, type: 'levels', tier: 'hard' },
  { id: 'master_500', title: 'The Supreme Grandmaster', description: 'Conquer 500 campaign challenges', icon: '🎖️', rewardCoins: 2000, target: 500, type: 'levels', tier: 'master' },
];

export const DEFAULT_MASTER_CHALLENGES: MasterChallenge[] = [
  { id: 1, title: 'Reverse Deception', mechanics: ['inverted_controls', 'predict_trap'], parMoves: 8, unlocked: true, targetLevel: 150, badge: 'TRIAL I', description: 'Reach the goal while controls reverse dynamically every 2 steps', rewardCoins: 150 },
  { id: 2, title: 'Zero Margin Speedrun', mechanics: ['fast_timer', 'no_feints'], parMoves: 10, unlocked: true, targetLevel: 145, badge: 'TRIAL II', description: 'Complete the grid with exact par moves and zero mistakes', rewardCoins: 150 },
  { id: 3, title: 'Dark Fog Grid', mechanics: ['fog_of_war'], parMoves: 12, unlocked: true, targetLevel: 140, badge: 'TRIAL III', description: 'Tiles vanish into the fog after being revealed', rewardCoins: 150 },
  { id: 4, title: 'Mind Fortress', mechanics: ['hyper_anticipation'], parMoves: 14, unlocked: true, targetLevel: 135, badge: 'TRIAL IV', description: 'Creature sets 2 trap gates based on your past steps', rewardCoins: 150 },
  { id: 5, title: 'Mirror Mirage', mechanics: ['dual_creature_mirror'], parMoves: 11, unlocked: true, targetLevel: 130, badge: 'TRIAL V', description: 'Two creatures moving in inverted tandem', rewardCoins: 150 },
  { id: 6, title: 'Shadow Step', mechanics: ['fading_paths'], parMoves: 9, unlocked: true, targetLevel: 125, badge: 'TRIAL VI', description: 'Every visited tile collapses into the void', rewardCoins: 150 },
  { id: 7, title: 'Triple Gambit', mechanics: ['three_goals'], parMoves: 15, unlocked: true, targetLevel: 120, badge: 'TRIAL VII', description: 'Capture 3 rotating keys before entering the gate', rewardCoins: 150 },
  { id: 8, title: 'Temporal Echo', mechanics: ['ghost_echo'], parMoves: 13, unlocked: true, targetLevel: 115, badge: 'TRIAL VIII', description: 'Avoid walking over your past position shadow', rewardCoins: 150 },
  { id: 9, title: 'Hyper Reflex', mechanics: ['moving_obstacles_fast'], parMoves: 12, unlocked: true, targetLevel: 110, badge: 'TRIAL IX', description: 'Multiple patrol drones moving at accelerated tempo', rewardCoins: 150 },
  { id: 10, title: 'Grandmaster Final Trial', mechanics: ['all_hazards'], parMoves: 16, unlocked: true, targetLevel: 150, badge: 'SUPREME', description: 'The ultimate mind trial combining all game mechanics', rewardCoins: 300 },
];

export interface SaveData {
  unlockedLevel: number;
  completedLevels: Record<number, { stars: number; bestMoves: number }>;
  endlessHighScore: number;
  dailyStatus: Record<string, { completed: boolean; moves: number }>;
  coins: number;
  winStreak: number;
  highestWinStreak: number;
  equippedCosmetics: {
    avatar: string;
    skin: string;
    theme: string;
    trail: string;
  };
  unlockedCosmetics: string[];
  unlockedAchievements: string[];
  claimedAchievements: string[];
  isMasterUnlocked: boolean;
  masterChallengesCompleted: Record<number, { stars: number; bestMoves: number }>;
  firstWinOfDayDate: string;
  weeklyBestScore: number;
  adminConfig?: AdminGameConfig;
}

const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  vibrationEnabled: true,
  reducedMotion: false,
  highContrast: false,
};

const DEFAULT_STATS: PlayerStats = {
  directions: {
    up: 0,
    down: 0,
    left: 0,
    right: 0,
  },
  totalSteps: 0,
  fastTapsCount: 0,
  slowTapsCount: 0,
  tricksPulled: 0,
  timesPredicted: 0,
  levelsCompleted: 0,
  starsEarned: 0,
  bestDailyStreak: 0,
  endlessHighScore: 0,
};

const DEFAULT_SAVE_DATA: SaveData = {
  unlockedLevel: 1,
  completedLevels: {},
  endlessHighScore: 0,
  dailyStatus: {},
  coins: 150, // Starting bonus virtual currency
  winStreak: 0,
  highestWinStreak: 0,
  equippedCosmetics: {
    avatar: '🦊',
    skin: 'cyan',
    theme: 'slate',
    trail: 'none',
  },
  unlockedCosmetics: ['avatar_fox', 'skin_cyan', 'theme_slate', 'trail_none'],
  unlockedAchievements: [],
  claimedAchievements: [],
  isMasterUnlocked: false,
  masterChallengesCompleted: {},
  firstWinOfDayDate: '',
  weeklyBestScore: 0,
};

class SaveSystem {
  private saveData: SaveData = DEFAULT_SAVE_DATA;
  private playerStats: PlayerStats = DEFAULT_STATS;
  private settings: GameSettings = DEFAULT_SETTINGS;

  constructor() {
    this.loadAll();
  }

  private loadAll() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const rawSave = localStorage.getItem(STORAGE_KEY_SAVE);
        if (rawSave) {
          this.saveData = { ...DEFAULT_SAVE_DATA, ...JSON.parse(rawSave) };
        }

        const rawStats = localStorage.getItem(STORAGE_KEY_STATS);
        if (rawStats) {
          this.playerStats = { ...DEFAULT_STATS, ...JSON.parse(rawStats) };
        }

        const rawSettings = localStorage.getItem(STORAGE_KEY_SETTINGS);
        if (rawSettings) {
          this.settings = { ...DEFAULT_SETTINGS, ...JSON.parse(rawSettings) };
        }
      }
    } catch {
      // Fallback in-memory
    }
  }

  public getSaveData(): SaveData {
    return this.saveData;
  }

  public getSettings(): GameSettings {
    return this.settings;
  }

  public getStats(): PlayerStats {
    return this.playerStats;
  }

  public saveSettings(newSettings: Partial<GameSettings>) {
    this.settings = { ...this.settings, ...newSettings };
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(this.settings));
    } catch {}
  }

  public recordStep(direction: 'up' | 'down' | 'left' | 'right', elapsedMs: number) {
    this.playerStats.directions[direction] = (this.playerStats.directions[direction] || 0) + 1;
    this.playerStats.totalSteps += 1;
    if (elapsedMs < 350) {
      this.playerStats.fastTapsCount += 1;
    } else if (elapsedMs > 1000) {
      this.playerStats.slowTapsCount += 1;
    }
    this.persistStats();
  }

  public recordTrick() {
    this.playerStats.tricksPulled += 1;
    this.persistStats();
  }

  public recordPredicted() {
    this.playerStats.timesPredicted += 1;
    this.persistStats();
  }

  public addCoins(amount: number): number {
    this.saveData.coins = Math.max(0, (this.saveData.coins || 0) + amount);
    this.persistSave();
    return this.saveData.coins;
  }

  public setCoins(amount: number): number {
    this.saveData.coins = Math.max(0, amount);
    this.persistSave();
    return this.saveData.coins;
  }

  public deductCoins(amount: number): boolean {
    if ((this.saveData.coins || 0) < amount) {
      return false;
    }
    this.saveData.coins -= amount;
    this.persistSave();
    return true;
  }

  public recordLoss() {
    this.saveData.winStreak = 0;
    this.persistSave();
  }

  public completeLevel(levelId: number, moves: number, stars: number) {
    const existing = this.saveData.completedLevels[levelId];
    const prevStars = existing ? existing.stars : 0;
    const bestStars = Math.max(prevStars, stars);
    const bestMoves = existing ? Math.min(existing.bestMoves, moves) : moves;

    this.saveData.completedLevels[levelId] = {
      stars: bestStars,
      bestMoves: bestMoves,
    };

    if (levelId >= this.saveData.unlockedLevel && levelId < 1500) {
      this.saveData.unlockedLevel = levelId + 1;
    }

    // Check master mode unlock when 250 is reached
    if (levelId >= 250 || this.saveData.unlockedLevel >= 250) {
      this.saveData.isMasterUnlocked = true;
    }

    // Win Streak
    this.saveData.winStreak = (this.saveData.winStreak || 0) + 1;
    this.saveData.highestWinStreak = Math.max(this.saveData.highestWinStreak || 0, this.saveData.winStreak);

    // Coin Rewards Calculation
    // Base complete: 20 coins
    let coinsEarned = 20;
    if (stars === 2) coinsEarned += 10;
    if (stars === 3) coinsEarned += 25;

    // First Win of Day Bonus (+50)
    const todayStr = new Date().toISOString().slice(0, 10);
    let isFirstWinOfDay = false;
    if (this.saveData.firstWinOfDayDate !== todayStr) {
      this.saveData.firstWinOfDayDate = todayStr;
      coinsEarned += 50;
      isFirstWinOfDay = true;
    }

    // Streak Bonus
    let streakBonus = 0;
    if (this.saveData.winStreak === 3) streakBonus = 30;
    else if (this.saveData.winStreak === 5) streakBonus = 75;
    else if (this.saveData.winStreak === 10) streakBonus = 200;
    else if (this.saveData.winStreak > 10 && this.saveData.winStreak % 5 === 0) streakBonus = 100;

    coinsEarned += streakBonus;
    this.saveData.coins = (this.saveData.coins || 0) + coinsEarned;

    // Recalculate stats
    const allCompleted = Object.values(this.saveData.completedLevels);
    this.playerStats.levelsCompleted = allCompleted.length;
    this.playerStats.starsEarned = allCompleted.reduce((acc, curr) => acc + curr.stars, 0);

    this.persistSave();
    this.persistStats();

    return {
      coinsEarned,
      streak: this.saveData.winStreak,
      streakBonus,
      isFirstWinOfDay,
    };
  }

  public getCoins(): number {
    return this.saveData.coins || 0;
  }

  public getHighestUnlockedLevel(): number {
    return this.saveData.unlockedLevel || 1;
  }

  public getCosmetics(): CosmeticItem[] {
    return DEFAULT_COSMETICS_CATALOG.map((item) => ({
      ...item,
      unlocked: this.saveData.unlockedCosmetics.includes(item.id),
    }));
  }

  public getActiveCosmetics() {
    return {
      creature: this.saveData.equippedCosmetics?.skin || 'skin_cyan',
      skin: this.saveData.equippedCosmetics?.skin || 'skin_cyan',
      trail: this.saveData.equippedCosmetics?.trail || 'trail_none',
      avatar: this.saveData.equippedCosmetics?.avatar || 'avatar_fox',
      grid: this.saveData.equippedCosmetics?.theme || 'theme_slate',
      theme: this.saveData.equippedCosmetics?.theme || 'theme_slate',
    };
  }

  public setActiveCosmetic(category: string, id: string) {
    if (!this.saveData.equippedCosmetics) {
      this.saveData.equippedCosmetics = { ...DEFAULT_SAVE_DATA.equippedCosmetics };
    }
    const cat = category === 'creature' ? 'skin' : category === 'grid' ? 'theme' : category;
    if (cat === 'avatar' || cat === 'skin' || cat === 'theme' || cat === 'trail') {
      this.saveData.equippedCosmetics[cat] = id;
    }
    this.persistSave();
  }

  public getAchievements(): Achievement[] {
    const stars = this.playerStats.starsEarned;
    const completed = this.playerStats.levelsCompleted;
    const streak = this.saveData.highestWinStreak || 0;
    const claimed = this.saveData.claimedAchievements || [];

    return DEFAULT_ACHIEVEMENTS_CATALOG.map((ach) => {
      let progress = 0;
      if (ach.id === 'first_trick') progress = this.playerStats.tricksPulled >= 1 ? 1 : 0;
      else if (ach.id === 'reach_lvl10') progress = Math.min(10, completed);
      else if (ach.id === 'stars_30') progress = Math.min(30, stars);
      else if (ach.id === 'win_streak_5') progress = Math.min(5, streak);
      else if (ach.id === 'reach_lvl50') progress = Math.min(50, completed);
      else if (ach.id === 'stars_150') progress = Math.min(150, stars);
      else if (ach.id === 'reach_lvl100') progress = Math.min(100, completed);
      else if (ach.id === 'master_150') progress = Math.min(150, completed);
      else progress = Math.min(ach.target, completed);

      const unlocked = progress >= ach.target;
      const isClaimed = claimed.includes(ach.id);

      return {
        ...ach,
        progress,
        unlocked,
        claimed: isClaimed,
      };
    });
  }

  public getMasterChallenges(): MasterChallenge[] {
    const completedMap = this.saveData.masterChallengesCompleted || {};
    return DEFAULT_MASTER_CHALLENGES.map((challenge) => ({
      ...challenge,
      completed: !!completedMap[challenge.id],
    }));
  }

  public unlockCosmetic(id: string, cost?: number): boolean {
    if (this.saveData.unlockedCosmetics.includes(id)) return true;
    const found = DEFAULT_COSMETICS_CATALOG.find((c) => c.id === id);
    const itemCost = cost ?? found?.cost ?? 0;
    if (!this.deductCoins(itemCost)) return false;
    this.saveData.unlockedCosmetics.push(id);
    this.persistSave();
    return true;
  }

  public equipCosmetic(category: 'avatar' | 'skin' | 'theme' | 'trail', id: string) {
    if (!this.saveData.equippedCosmetics) {
      this.saveData.equippedCosmetics = { ...DEFAULT_SAVE_DATA.equippedCosmetics };
    }
    this.saveData.equippedCosmetics[category] = id;
    this.persistSave();
  }

  public claimAchievement(id: string, rewardCoins?: number): boolean {
    if (!this.saveData.claimedAchievements) this.saveData.claimedAchievements = [];
    if (this.saveData.claimedAchievements.includes(id)) return false;
    this.saveData.claimedAchievements.push(id);
    const found = DEFAULT_ACHIEVEMENTS_CATALOG.find((a) => a.id === id);
    const coins = rewardCoins ?? found?.rewardCoins ?? 50;
    this.addCoins(coins);
    this.persistSave();
    return true;
  }

  public completeMasterChallenge(id: number, moves: number, stars: number) {
    if (!this.saveData.masterChallengesCompleted) this.saveData.masterChallengesCompleted = {};
    const existing = this.saveData.masterChallengesCompleted[id];
    const bestStars = Math.max(existing ? existing.stars : 0, stars);
    const bestMoves = existing ? Math.min(existing.bestMoves, moves) : moves;
    this.saveData.masterChallengesCompleted[id] = { stars: bestStars, bestMoves };
    this.addCoins(40 + stars * 15);
    this.persistSave();
  }

  public recordWeeklyScore(score: number) {
    this.saveData.weeklyBestScore = Math.max(this.saveData.weeklyBestScore || 0, score);
    this.persistSave();
  }

  public saveEndlessScore(score: number) {
    if (score > this.saveData.endlessHighScore) {
      this.saveData.endlessHighScore = score;
      this.playerStats.endlessHighScore = score;
      this.persistSave();
      this.persistStats();
    }
  }

  public completeDaily(dateStr: string, moves: number) {
    this.saveData.dailyStatus[dateStr] = { completed: true, moves };
    // update streak
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      if (this.saveData.dailyStatus[key]?.completed) {
        streak++;
      } else {
        break;
      }
    }
    this.playerStats.bestDailyStreak = Math.max(this.playerStats.bestDailyStreak, streak);
    this.persistSave();
    this.persistStats();
  }

  public resetAllProgress() {
    this.saveData = { ...DEFAULT_SAVE_DATA };
    this.playerStats = { ...DEFAULT_STATS };
    try {
      localStorage.removeItem(STORAGE_KEY_SAVE);
      localStorage.removeItem(STORAGE_KEY_STATS);
    } catch {}
  }

  public getAdminConfig(): AdminGameConfig {
    return { ...DEFAULT_ADMIN_CONFIG, ...(this.saveData.adminConfig || {}) };
  }

  public saveAdminConfig(cfg: Partial<AdminGameConfig>): AdminGameConfig {
    const current = this.getAdminConfig();
    this.saveData.adminConfig = {
      ...current,
      ...cfg,
      minRegularMatchEntryFee: Math.max(50, cfg.minRegularMatchEntryFee ?? current.minRegularMatchEntryFee),
      regularMatchReward: Math.max(50, cfg.regularMatchReward ?? current.regularMatchReward),
    };
    this.persistSave();
    return this.saveData.adminConfig;
  }

  // Developer tool to unlock all levels for inspection
  public unlockAllLevels() {
    this.saveData.unlockedLevel = 1500;
    this.persistSave();
  }

  private persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY_SAVE, JSON.stringify(this.saveData));
    } catch {}
  }

  private persistStats() {
    try {
      localStorage.setItem(STORAGE_KEY_STATS, JSON.stringify(this.playerStats));
    } catch {}
  }
}

export const saveSystem = new SaveSystem();
