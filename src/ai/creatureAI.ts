import { CreatureMood, CreaturePersonality, Direction, LevelDefinition } from '../types/game';

export interface ActionRecord {
  direction: Direction;
  timestamp: number;
}

export type ConfidenceBand = 'very_low' | 'low' | 'medium' | 'high';

export interface PredictionResult {
  predictedDirection: Direction | null;
  predictedTile: { x: number; y: number } | null;
  mood: CreatureMood;
  thoughtSymbol: string | null;
  confidence: number; // 0 to 0.75 maximum (never exceeds 0.75)
  confidenceBand: ConfidenceBand;
  reason: 'repeat' | 'sequence' | 'habit_direction' | 'habit_speed' | 'personality' | 'feint_baited' | null;
}

export class CreatureBrain {
  private history: ActionRecord[] = [];
  private feintActive: boolean = false;
  private feintTarget: { x: number; y: number } | null = null;
  private consecutiveTricks: number = 0;
  private consecutivePredictions: number = 0; // Fairness counter
  private turnsInLevel: number = 0;

  constructor() {}

  public resetLevel() {
    this.history = [];
    this.feintActive = false;
    this.feintTarget = null;
    this.consecutiveTricks = 0;
    this.consecutivePredictions = 0;
    this.turnsInLevel = 0;
  }

  public recordAction(direction: Direction) {
    this.history.push({
      direction,
      timestamp: Date.now(),
    });
    this.turnsInLevel++;
  }

  public triggerFeint(targetTile: { x: number; y: number }) {
    this.feintActive = true;
    this.feintTarget = targetTile;
  }

  public clearFeint() {
    this.feintActive = false;
    this.feintTarget = null;
  }

  public notifyTricked() {
    this.consecutiveTricks++;
    this.consecutivePredictions = 0; // Reset fairness counter on trick
  }

  public notifyPredicted() {
    this.consecutiveTricks = 0;
    this.consecutivePredictions++; // Increment consecutive correct predictions
  }

  /**
   * Determine max allowed confidence and memory window size based on Level Tier.
   */
  private getTierConfig(levelId: number) {
    if (levelId <= 30) {
      // Levels 1-30: Almost no prediction
      return { maxConfidence: 0.15, memoryWindow: 3, tierName: 'dormant' };
    } else if (levelId <= 45) {
      // Levels 31-45: Very weak prediction
      return { maxConfidence: 0.35, memoryWindow: 3, tierName: 'very_weak' };
    } else if (levelId <= 60) {
      // Levels 46-60: Weak prediction
      return { maxConfidence: 0.48, memoryWindow: 3, tierName: 'weak' };
    } else if (levelId <= 90) {
      // Levels 61-90: Moderate prediction (Level 61 specifically here)
      return { maxConfidence: 0.60, memoryWindow: 4, tierName: 'moderate' };
    } else if (levelId <= 120) {
      // Levels 91-120: Moderate-to-strong prediction
      return { maxConfidence: 0.68, memoryWindow: 5, tierName: 'moderate_strong' };
    } else {
      // Levels 121-150: Strong but still imperfect (Capped at 0.75, NEVER 1.0)
      return { maxConfidence: 0.75, memoryWindow: 6, tierName: 'strong_imperfect' };
    }
  }

  /**
   * Prune history according to the level's memory window size.
   */
  private getPrunedHistory(windowSize: number): ActionRecord[] {
    return this.history.slice(-windowSize);
  }

  /**
   * Evaluates the player's behavior with controlled uncertainty, fairness dampening,
   * level-tier caps, and human-like imperfection.
   */
  public getPrediction(
    currentPos: { x: number; y: number },
    level: LevelDefinition,
    personality: CreaturePersonality = 'curious'
  ): PredictionResult {
    // 1. If a feint was just deployed, creature is easily baited!
    if (this.feintActive && this.feintTarget) {
      return {
        predictedDirection: null,
        predictedTile: this.feintTarget,
        mood: 'surprised',
        thoughtSymbol: '🎭',
        confidence: 0.75,
        confidenceBand: 'high',
        reason: 'feint_baited',
      };
    }

    const { maxConfidence, memoryWindow } = this.getTierConfig(level.id);
    const recent = this.getPrunedHistory(memoryWindow);
    const n = recent.length;

    // Levels 1-30 or Chapter 1: Almost no prediction
    if (level.ruleType === 'none' || level.id <= 30) {
      return {
        predictedDirection: null,
        predictedTile: null,
        mood: this.turnsInLevel > 1 ? 'observing' : 'idle',
        thoughtSymbol: this.turnsInLevel > 1 ? '👀' : null,
        confidence: 0.1,
        confidenceBand: 'very_low',
        reason: null,
      };
    }

    // Fairness System:
    // If creature successfully predicted player 3 times in a row, dampen confidence.
    // If creature predicted player 4+ times, force an incorrect prediction or hesitation.
    const isOverPredicting = this.consecutivePredictions >= 3;
    const forceMistake = this.consecutivePredictions >= 4;

    if (forceMistake) {
      // Force hesitation / bamboozled mood to prevent frustration streaks
      return {
        predictedDirection: null,
        predictedTile: null,
        mood: 'confused',
        thoughtSymbol: '🌀',
        confidence: 0.2,
        confidenceBand: 'very_low',
        reason: null,
      };
    }

    let rawDirection: Direction | null = null;
    let rawConfidence = 0.2;
    let reason: PredictionResult['reason'] = null;
    let symbol: string | null = '👀';

    // Chapter 2 / Levels 16-30: Memory Repeat
    if (level.ruleType === 'memory_repeat') {
      if (n >= 2) {
        const last1 = recent[n - 1].direction;
        const last2 = recent[n - 2].direction;
        if (last1 === last2) {
          rawDirection = last1;
          rawConfidence = 0.45;
          reason = 'repeat';
          symbol = this.getDirArrow(last1);
        }
      }
    }

    // Chapter 3: Sequence Prediction (Alternation rhythm: e.g. L -> R -> L => R)
    else if (level.ruleType === 'sequence_predict') {
      if (n >= 3) {
        const a = recent[n - 3].direction;
        const b = recent[n - 2].direction;
        const c = recent[n - 1].direction;
        if (a === c && a !== b) {
          rawDirection = b;
          rawConfidence = 0.55;
          reason = 'sequence';
          symbol = this.getDirArrow(b);
        }
      } else if (n >= 2) {
        const last = recent[n - 1].direction;
        rawDirection = last;
        rawConfidence = 0.35;
        reason = 'sequence';
        symbol = '❓';
      }
    }

    // Chapter 4: Habit Exploitation (Speed bias, Dominant vector)
    else if (level.ruleType === 'habit_exploit') {
      // Speed habit check
      if (n >= 2) {
        const lastElapsed = recent[n - 1].timestamp - recent[n - 2].timestamp;
        if (lastElapsed < 320) {
          const lastDir = recent[n - 1].direction;
          rawDirection = lastDir;
          rawConfidence = 0.52;
          reason = 'habit_speed';
          symbol = '⚡';
        }
      }

      if (!rawDirection && n >= 2) {
        // Dominant direction in recent memory
        const dirCounts: Record<Direction, number> = { up: 0, down: 0, left: 0, right: 0 };
        recent.forEach((h) => dirCounts[h.direction]++);
        let dominantDir: Direction = 'right';
        let maxC = 0;
        (Object.keys(dirCounts) as Direction[]).forEach((d) => {
          if (dirCounts[d] > maxC) {
            maxC = dirCounts[d];
            dominantDir = d;
          }
        });

        if (maxC >= 2) {
          rawDirection = dominantDir;
          rawConfidence = 0.48;
          reason = 'habit_direction';
          symbol = this.getDirArrow(dominantDir);
        }
      }
    }

    // Chapter 5: Deception (Level 61-75)
    // REBALANCED: The creature does NOT unconditionally shield the goal path!
    // It only suspects it if player took steps directly towards it, with moderate confidence.
    else if (level.ruleType === 'deception') {
      if (level.goals.length > 0 && n >= 1) {
        const g = level.goals[0];
        const dx = g.x - currentPos.x;
        const dy = g.y - currentPos.y;
        let directDir: Direction = 'right';
        if (Math.abs(dx) >= Math.abs(dy)) {
          directDir = dx > 0 ? 'right' : 'left';
        } else {
          directDir = dy > 0 ? 'down' : 'up';
        }

        const lastMove = recent[n - 1].direction;
        // Only suspect direct path if player has actually been moving towards the goal!
        if (lastMove === directDir) {
          rawDirection = directDir;
          rawConfidence = 0.50; // Moderate confidence, well below tier cap
          reason = 'sequence';
          symbol = '🛡️';
        } else {
          // Player took an off-axis move! Creature is curious/uncertain
          rawDirection = null;
          rawConfidence = 0.25;
          symbol = '💭';
        }
      }
    }

    // Chapter 6: Adaptive Personalities
    else if (level.ruleType === 'adaptation' || personality !== 'curious') {
      if (personality === 'stubborn' && n >= 1) {
        const firstDir = recent[0].direction;
        rawDirection = firstDir;
        rawConfidence = 0.50;
        reason = 'personality';
        symbol = '🗿';
      } else if (personality === 'paranoid' && n >= 1) {
        const lastDir = recent[n - 1].direction;
        const opp = this.getOppositeDir(lastDir);
        rawDirection = opp;
        rawConfidence = 0.52;
        reason = 'personality';
        symbol = '👁️';
      } else if (personality === 'speedy' && n >= 1) {
        const lastDir = recent[n - 1].direction;
        rawDirection = lastDir;
        rawConfidence = 0.52;
        reason = 'personality';
        symbol = '💨';
      } else if (personality === 'cautious') {
        // Cautious: lower confidence, predicts less
        rawDirection = null;
        rawConfidence = 0.25;
        symbol = '🧘';
      } else if (personality === 'confused' && n >= 1) {
        // Confused: randomly picks wrong direction
        const dirs: Direction[] = ['up', 'down', 'left', 'right'];
        const randomDir = dirs[Math.floor(Math.random() * dirs.length)];
        rawDirection = randomDir;
        rawConfidence = 0.30;
        symbol = '❓';
      }
    }

    // Chapter 7: Dual Creatures
    else if (level.ruleType === 'dual_creatures' && n >= 1) {
      const lastDir = recent[n - 1].direction;
      rawDirection = lastDir;
      rawConfidence = 0.45;
      reason = 'repeat';
      symbol = '👥';
    }

    // Chapter 8, 9, 10: Mind Games & Master
    else if (level.ruleType === 'mind_games' || level.ruleType === 'master' || level.ruleType === 'chaos') {
      if (n >= 2) {
        const l1 = recent[n - 1].direction;
        const l2 = recent[n - 2].direction;
        if (l1 === l2) {
          const turnDir = l1 === 'left' || l1 === 'right' ? 'down' : 'right';
          rawDirection = turnDir;
          rawConfidence = 0.65;
          reason = 'sequence';
          symbol = '🧠';
        }
      }
      if (!rawDirection && n >= 1) {
        const lastDir = recent[n - 1].direction;
        rawDirection = lastDir;
        rawConfidence = 0.55;
        reason = 'sequence';
        symbol = '🔮';
      }
    }

    // Apply Personality Multipliers (Part 4)
    if (personality === 'cautious') {
      rawConfidence *= 0.70;
    } else if (personality === 'aggressive') {
      rawConfidence = Math.min(maxConfidence, rawConfidence * 1.15);
    } else if (personality === 'confused') {
      rawConfidence *= 0.60;
    } else if (personality === 'curious') {
      // 35% chance to wonder about an alternate perpendicular direction
      if (rawDirection && Math.random() < 0.35) {
        rawDirection = rawDirection === 'left' || rawDirection === 'right' ? 'up' : 'right';
        symbol = '✨';
      }
    }

    // Fairness dampening (Part 5)
    if (isOverPredicting) {
      rawConfidence *= 0.55;
    }

    // Hard ceiling: NEVER exceed maxConfidence (and never exceed 0.75 anywhere in game)
    const finalConfidence = Math.min(maxConfidence, Math.max(0.1, rawConfidence));

    // Controlled Uncertainty (Part 1):
    // Roll against finalConfidence. If roll fails, creature hesitates and does NOT set a barrier!
    const roll = Math.random();
    const shouldPredict = rawDirection !== null && roll < finalConfidence && finalConfidence >= 0.35;

    // Determine confidence band
    let confidenceBand: ConfidenceBand = 'very_low';
    if (finalConfidence >= 0.65) confidenceBand = 'high';
    else if (finalConfidence >= 0.50) confidenceBand = 'medium';
    else if (finalConfidence >= 0.30) confidenceBand = 'low';

    if (!shouldPredict) {
      return {
        predictedDirection: null,
        predictedTile: null,
        mood: n > 1 ? 'thinking' : 'observing',
        thoughtSymbol: n > 1 ? (Math.random() < 0.5 ? '💭' : '❓') : '👀',
        confidence: finalConfidence,
        confidenceBand,
        reason: null,
      };
    }

    const predictedTile = this.getTileInDirection(currentPos, rawDirection!);

    return {
      predictedDirection: rawDirection,
      predictedTile,
      mood: 'predicting',
      thoughtSymbol: symbol,
      confidence: finalConfidence,
      confidenceBand,
      reason,
    };
  }

  private getTileInDirection(pos: { x: number; y: number }, dir: Direction): { x: number; y: number } {
    switch (dir) {
      case 'up':
        return { x: pos.x, y: pos.y - 1 };
      case 'down':
        return { x: pos.x, y: pos.y + 1 };
      case 'left':
        return { x: pos.x - 1, y: pos.y };
      case 'right':
        return { x: pos.x + 1, y: pos.y };
    }
  }

  private getOppositeDir(dir: Direction): Direction {
    switch (dir) {
      case 'up':
        return 'down';
      case 'down':
        return 'up';
      case 'left':
        return 'right';
      case 'right':
        return 'left';
    }
  }

  private getDirArrow(dir: Direction): string {
    switch (dir) {
      case 'up':
        return '⬆️';
      case 'down':
        return '⬇️';
      case 'left':
        return '⬅️';
      case 'right':
        return '➡️';
    }
  }
}
