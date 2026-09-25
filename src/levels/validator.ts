import { generateAllLevels } from './levelData';
import { LevelDefinition } from '../types/game';

export interface ValidationReport {
  isValid: boolean;
  totalLevels: number;
  passedCount: number;
  failures: { levelId: number; reason: string }[];
  summary: string;
}

/**
 * Validates all 1500 levels using BFS solver to verify no level is impossible or corrupted.
 */
export function validateAllLevels(): ValidationReport {
  const levels = generateAllLevels();
  const failures: { levelId: number; reason: string }[] = [];

  // 1. Verify exactly 1500 levels exist
  if (levels.length !== 1500) {
    failures.push({
      levelId: 0,
      reason: `Expected exactly 1500 levels, but found ${levels.length}.`,
    });
  }

  const seenIds = new Set<number>();

  for (let i = 0; i < levels.length; i++) {
    const lvl = levels[i];
    const expectedId = i + 1;

    // 2. ID check
    if (lvl.id !== expectedId) {
      failures.push({
        levelId: lvl.id,
        reason: `Level at index ${i} has ID ${lvl.id}, expected ${expectedId}.`,
      });
    }

    if (seenIds.has(lvl.id)) {
      failures.push({
        levelId: lvl.id,
        reason: `Duplicate level ID ${lvl.id} detected.`,
      });
    }
    seenIds.add(lvl.id);

    // 3. Grid size checks
    if (lvl.width < 4 || lvl.height < 4 || lvl.width > 12 || lvl.height > 12) {
      failures.push({
        levelId: lvl.id,
        reason: `Invalid grid size ${lvl.width}x${lvl.height}.`,
      });
    }

    // 4. Starting conditions & creatures check
    if (!lvl.creatures || lvl.creatures.length === 0) {
      failures.push({
        levelId: lvl.id,
        reason: `No creatures defined for level.`,
      });
      continue;
    }

    // 5. Goals check
    if (!lvl.goals || lvl.goals.length === 0) {
      failures.push({
        levelId: lvl.id,
        reason: `No goals defined for level.`,
      });
      continue;
    }

    // Verify creature & goal bounds
    for (const c of lvl.creatures) {
      if (c.x < 0 || c.x >= lvl.width || c.y < 0 || c.y >= lvl.height) {
        failures.push({
          levelId: lvl.id,
          reason: `Creature ${c.id} start position (${c.x}, ${c.y}) is out of bounds for grid ${lvl.width}x${lvl.height}.`,
        });
      }
    }

    for (const g of lvl.goals) {
      if (g.x < 0 || g.x >= lvl.width || g.y < 0 || g.y >= lvl.height) {
        failures.push({
          levelId: lvl.id,
          reason: `Goal ${g.id} position (${g.x}, ${g.y}) is out of bounds for grid ${lvl.width}x${lvl.height}.`,
        });
      }
    }

    // Check collisions with static obstacles at start
    const obstacleSet = new Set(lvl.obstacles.map((o) => `${o.x},${o.y}`));
    for (const c of lvl.creatures) {
      if (obstacleSet.has(`${c.x},${c.y}`)) {
        failures.push({
          levelId: lvl.id,
          reason: `Creature ${c.id} spawns on top of an obstacle (${c.x}, ${c.y}).`,
        });
      }
    }
    for (const g of lvl.goals) {
      if (obstacleSet.has(`${g.x},${g.y}`)) {
        failures.push({
          levelId: lvl.id,
          reason: `Goal ${g.id} is placed on an obstacle (${g.x}, ${g.y}).`,
        });
      }
    }

    // 6. BFS Solvability Verification
    // Check that every creature has a clear solvable path to a corresponding goal!
    const solvable = verifySolvable(lvl, obstacleSet);
    if (!solvable.isSolvable) {
      failures.push({
        levelId: lvl.id,
        reason: `BFS solver failed: ${solvable.reason}`,
      });
    }
  }

  const isValid = failures.length === 0;
  const passedCount = levels.length - failures.length;
  const summary = isValid
    ? `All ${levels.length} levels verified successfully! Every level has unique ID, valid goals, and verified BFS solution paths.`
    : `Validation failed: ${failures.length} issues found across levels.`;

  return {
    isValid,
    totalLevels: levels.length,
    passedCount,
    failures,
    summary,
  };
}

/**
 * Fast BFS solver verifying reachable path between each creature and its goal.
 */
function verifySolvable(
  level: LevelDefinition,
  obstacleSet: Set<string>
): { isSolvable: boolean; reason?: string } {
  // For each creature, test if it can reach at least one goal
  for (let cIdx = 0; cIdx < level.creatures.length; cIdx++) {
    const creature = level.creatures[cIdx];
    const targetGoal = level.goals[cIdx % level.goals.length];

    const queue: { x: number; y: number }[] = [{ x: creature.x, y: creature.y }];
    const visited = new Set<string>();
    visited.add(`${creature.x},${creature.y}`);

    let reached = false;

    while (queue.length > 0) {
      const cur = queue.shift()!;
      if (cur.x === targetGoal.x && cur.y === targetGoal.y) {
        reached = true;
        break;
      }

      const neighbors = [
        { x: cur.x + 1, y: cur.y },
        { x: cur.x - 1, y: cur.y },
        { x: cur.x, y: cur.y + 1 },
        { x: cur.x, y: cur.y - 1 },
      ];

      for (const n of neighbors) {
        if (n.x >= 0 && n.x < level.width && n.y >= 0 && n.y < level.height) {
          const key = `${n.x},${n.y}`;
          if (!visited.has(key) && !obstacleSet.has(key)) {
            visited.add(key);
            queue.push(n);
          }
        }
      }
    }

    if (!reached) {
      return {
        isSolvable: false,
        reason: `Creature ${creature.id} at (${creature.x}, ${creature.y}) cannot reach goal at (${targetGoal.x}, ${targetGoal.y}).`,
      };
    }
  }

  return { isSolvable: true };
}
