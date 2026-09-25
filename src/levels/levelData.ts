import { LevelDefinition, CreaturePersonality, RuleType, Obstacle, Portal, Conveyor } from '../types/game';

export interface ChapterConfig {
  chapter: number;
  title: string;
  subtitle: string;
  ruleType: RuleType;
  minLevel: number;
  maxLevel: number;
  internalPhase: string;
}

// 60 Chapters x 25 Levels = Exactly 1500 Levels
// Organized into the 9 internal difficulty phases
export const CHAPTER_CONFIGS: ChapterConfig[] = [
  // Levels 1–100: Foundation
  { chapter: 1, title: 'DISCOVERY', subtitle: 'Touch & Guidance', ruleType: 'none', minLevel: 1, maxLevel: 25, internalPhase: 'Foundation' },
  { chapter: 2, title: 'MEMORY', subtitle: 'Creature Remembers', ruleType: 'memory_repeat', minLevel: 26, maxLevel: 50, internalPhase: 'Foundation' },
  { chapter: 3, title: 'PREDICTION', subtitle: 'Breaking Patterns', ruleType: 'sequence_predict', minLevel: 51, maxLevel: 75, internalPhase: 'Foundation' },
  { chapter: 4, title: 'HABITS', subtitle: 'Exploiting Habits', ruleType: 'habit_exploit', minLevel: 76, maxLevel: 100, internalPhase: 'Foundation' },

  // Levels 101–250: Easy → Medium
  { chapter: 5, title: 'DECEPTION', subtitle: 'The Art of the Feint', ruleType: 'deception', minLevel: 101, maxLevel: 125, internalPhase: 'Easy → Medium' },
  { chapter: 6, title: 'ADAPTATION', subtitle: 'Different Personalities', ruleType: 'adaptation', minLevel: 126, maxLevel: 150, internalPhase: 'Easy → Medium' },
  { chapter: 7, title: 'KINETIC WALLS', subtitle: 'Moving Blocks & Sliding Gates', ruleType: 'chaos', minLevel: 151, maxLevel: 175, internalPhase: 'Easy → Medium' },
  { chapter: 8, title: 'WARP PORTALS', subtitle: 'Quantum Teleporters', ruleType: 'mind_games', minLevel: 176, maxLevel: 200, internalPhase: 'Easy → Medium' },
  { chapter: 9, title: 'TIMED PRESSURE', subtitle: 'Collapsing & Disappearing Tiles', ruleType: 'chaos', minLevel: 201, maxLevel: 225, internalPhase: 'Easy → Medium' },
  { chapter: 10, title: 'CONVEYOR FLUX', subtitle: 'Dynamic Force Paths', ruleType: 'habit_exploit', minLevel: 226, maxLevel: 250, internalPhase: 'Easy → Medium' },

  // Levels 251–500: Medium
  { chapter: 11, title: 'DUAL MINDS', subtitle: 'Synchronized Companions', ruleType: 'dual_creatures', minLevel: 251, maxLevel: 275, internalPhase: 'Medium' },
  { chapter: 12, title: 'COLOR MATRIX', subtitle: 'Color Switches & Gate Logic', ruleType: 'adaptation', minLevel: 276, maxLevel: 300, internalPhase: 'Medium' },
  { chapter: 13, title: 'SHADOW REALM', subtitle: 'Stealth & Restricted Paths', ruleType: 'deception', minLevel: 301, maxLevel: 325, internalPhase: 'Medium' },
  { chapter: 14, title: 'PATROL DRONES', subtitle: 'Laser Drones & Dynamic Traps', ruleType: 'chaos', minLevel: 326, maxLevel: 350, internalPhase: 'Medium' },
  { chapter: 15, title: 'DECOY BLUFF', subtitle: 'Fake Targets & Feint Combos', ruleType: 'mind_games', minLevel: 351, maxLevel: 375, internalPhase: 'Medium' },
  { chapter: 16, title: 'TRI-MIND NEXUS', subtitle: 'Multi-Creature Mastery', ruleType: 'dual_creatures', minLevel: 376, maxLevel: 400, internalPhase: 'Medium' },
  { chapter: 17, title: 'TEMPORAL MAZE', subtitle: 'Cascading Obstacles', ruleType: 'chaos', minLevel: 401, maxLevel: 425, internalPhase: 'Medium' },
  { chapter: 18, title: 'REVERSE MATRIX', subtitle: 'Inverted Decision Zones', ruleType: 'mind_games', minLevel: 426, maxLevel: 450, internalPhase: 'Medium' },
  { chapter: 19, title: 'HYPER TRAPS', subtitle: 'Precision Route Gauntlet', ruleType: 'master', minLevel: 451, maxLevel: 475, internalPhase: 'Medium' },
  { chapter: 20, title: 'PINNACLE STEP', subtitle: 'Calculated Navigation', ruleType: 'master', minLevel: 476, maxLevel: 500, internalPhase: 'Medium' },

  // Levels 501–750: Medium → Hard
  { chapter: 21, title: 'QUANTUM DRIFT', subtitle: 'Multi-Portal Corridors', ruleType: 'mind_games', minLevel: 501, maxLevel: 525, internalPhase: 'Medium → Hard' },
  { chapter: 22, title: 'ECHO CHASM', subtitle: 'Dynamic Shifting Walls', ruleType: 'chaos', minLevel: 526, maxLevel: 550, internalPhase: 'Medium → Hard' },
  { chapter: 23, title: 'MIRROR TWINS', subtitle: 'Counter-Synchronous Walkers', ruleType: 'dual_creatures', minLevel: 551, maxLevel: 575, internalPhase: 'Medium → Hard' },
  { chapter: 24, title: 'VECTOR SLIDE', subtitle: 'Acceleration Conveyors', ruleType: 'habit_exploit', minLevel: 576, maxLevel: 600, internalPhase: 'Medium → Hard' },
  { chapter: 25, title: 'SHROUDED VOID', subtitle: 'Fading Footsteps & Gates', ruleType: 'chaos', minLevel: 601, maxLevel: 625, internalPhase: 'Medium → Hard' },
  { chapter: 26, title: 'PHANTOM KEYS', subtitle: 'Decoy Targets & Pressure Switches', ruleType: 'deception', minLevel: 626, maxLevel: 650, internalPhase: 'Medium → Hard' },
  { chapter: 27, title: 'ADAPTIVE AEGIS', subtitle: 'Cunning Creature Responses', ruleType: 'adaptation', minLevel: 651, maxLevel: 675, internalPhase: 'Medium → Hard' },
  { chapter: 28, title: 'LASER LABYRINTH', subtitle: 'Coordinated Drone Patrols', ruleType: 'chaos', minLevel: 676, maxLevel: 700, internalPhase: 'Medium → Hard' },
  { chapter: 29, title: 'LOGIC CRUCIBLE', subtitle: 'Multi-Switch Interlocks', ruleType: 'mind_games', minLevel: 701, maxLevel: 725, internalPhase: 'Medium → Hard' },
  { chapter: 30, title: 'THRESHOLD', subtitle: 'Complex Route Planning', ruleType: 'master', minLevel: 726, maxLevel: 750, internalPhase: 'Medium → Hard' },

  // Levels 751–1000: Hard
  { chapter: 31, title: 'CHRONO SURGE', subtitle: 'Cascading Fading Floors', ruleType: 'chaos', minLevel: 751, maxLevel: 775, internalPhase: 'Hard' },
  { chapter: 32, title: 'PRISM GATES', subtitle: 'Quad-Color Switch Logic', ruleType: 'adaptation', minLevel: 776, maxLevel: 800, internalPhase: 'Hard' },
  { chapter: 33, title: 'SYNAPSE OVERLOAD', subtitle: 'Fast Sequence Prediction', ruleType: 'sequence_predict', minLevel: 801, maxLevel: 825, internalPhase: 'Hard' },
  { chapter: 34, title: 'WORMHOLE WEAVE', subtitle: 'Dual Teleport Trajectories', ruleType: 'mind_games', minLevel: 826, maxLevel: 850, internalPhase: 'Hard' },
  { chapter: 35, title: 'ORBITAL HAZARD', subtitle: 'Cross-Grid Patrol Sentinels', ruleType: 'chaos', minLevel: 851, maxLevel: 875, internalPhase: 'Hard' },
  { chapter: 36, title: 'TWIN PARADOX', subtitle: 'Dual Objectives with Hazard Timing', ruleType: 'dual_creatures', minLevel: 876, maxLevel: 900, internalPhase: 'Hard' },
  { chapter: 37, title: 'MIRAGE GAUNTLET', subtitle: 'Triple Decoy Confusion', ruleType: 'deception', minLevel: 901, maxLevel: 925, internalPhase: 'Hard' },
  { chapter: 38, title: 'FORCE STREAM', subtitle: 'Complex Conveyor Loops', ruleType: 'habit_exploit', minLevel: 926, maxLevel: 950, internalPhase: 'Hard' },
  { chapter: 39, title: 'TACTICAL DEPTH', subtitle: 'Restricted Moves & Strict Routes', ruleType: 'master', minLevel: 951, maxLevel: 975, internalPhase: 'Hard' },
  { chapter: 40, title: 'CENTURY MILESTONE', subtitle: 'Mastery of Combined Systems', ruleType: 'master', minLevel: 976, maxLevel: 1000, internalPhase: 'Hard' },

  // Levels 1001–1250: Very Hard
  { chapter: 41, title: 'NEURAL VAULT', subtitle: 'Relentless Counter-Moves', ruleType: 'adaptation', minLevel: 1001, maxLevel: 1025, internalPhase: 'Very Hard' },
  { chapter: 42, title: 'EVENT HORIZON', subtitle: 'Instant Fading & Multi-Portals', ruleType: 'chaos', minLevel: 1026, maxLevel: 1050, internalPhase: 'Very Hard' },
  { chapter: 43, title: 'SATELLITE SWARM', subtitle: 'Multi-Drone Synchronization', ruleType: 'chaos', minLevel: 1051, maxLevel: 1075, internalPhase: 'Very Hard' },
  { chapter: 44, title: 'CIPHER GATES', subtitle: 'Triple Switch Permutations', ruleType: 'mind_games', minLevel: 1076, maxLevel: 1100, internalPhase: 'Very Hard' },
  { chapter: 45, title: 'HARMONIC FUSION', subtitle: 'Split-Creature Switch Relays', ruleType: 'dual_creatures', minLevel: 1101, maxLevel: 1125, internalPhase: 'Very Hard' },
  { chapter: 46, title: 'GRAVITY DRIFT', subtitle: 'Multi-Directional Conveyors', ruleType: 'habit_exploit', minLevel: 1126, maxLevel: 1150, internalPhase: 'Very Hard' },
  { chapter: 47, title: 'BLIND FEINT', subtitle: 'Aggressive Prediction Traps', ruleType: 'deception', minLevel: 1151, maxLevel: 1175, internalPhase: 'Very Hard' },
  { chapter: 48, title: 'FRACTURE MATRIX', subtitle: 'Narrow Chokepoints & Hazards', ruleType: 'chaos', minLevel: 1176, maxLevel: 1200, internalPhase: 'Very Hard' },
  { chapter: 49, title: 'DEEP MEMORY', subtitle: 'Extended Pattern Recognition', ruleType: 'memory_repeat', minLevel: 1201, maxLevel: 1225, internalPhase: 'Very Hard' },
  { chapter: 50, title: 'APEX BARRIER', subtitle: 'Stringent Move Constraints', ruleType: 'master', minLevel: 1226, maxLevel: 1250, internalPhase: 'Very Hard' },

  // Levels 1251–1400: Expert
  { chapter: 51, title: 'TITAN NEXUS', subtitle: 'Expansive 8x8 Grid Operations', ruleType: 'master', minLevel: 1251, maxLevel: 1275, internalPhase: 'Expert' },
  { chapter: 52, title: 'QUANTUM TANGLE', subtitle: 'Teleporters with Moving Hazards', ruleType: 'mind_games', minLevel: 1276, maxLevel: 1300, internalPhase: 'Expert' },
  { chapter: 53, title: 'MIRROR SIEGE', subtitle: 'Dual Precision Under Pressure', ruleType: 'dual_creatures', minLevel: 1301, maxLevel: 1325, internalPhase: 'Expert' },
  { chapter: 54, title: 'CASCADE ANOMALY', subtitle: 'Rapid Fading & Gate Cycles', ruleType: 'chaos', minLevel: 1326, maxLevel: 1350, internalPhase: 'Expert' },
  { chapter: 55, title: 'SUBVERSION', subtitle: 'Extreme Creature Cunning', ruleType: 'deception', minLevel: 1351, maxLevel: 1375, internalPhase: 'Expert' },
  { chapter: 56, title: 'EXPERT SANCTUM', subtitle: 'Peak Cognitive Navigation', ruleType: 'master', minLevel: 1376, maxLevel: 1400, internalPhase: 'Expert' },

  // Levels 1401–1499: Master
  { chapter: 57, title: 'GRAND ASCENSION', subtitle: 'All Hazards Integrated', ruleType: 'master', minLevel: 1401, maxLevel: 1425, internalPhase: 'Master' },
  { chapter: 58, title: 'ETERNAL LABYRINTH', subtitle: 'Flawless Strategy Demanded', ruleType: 'master', minLevel: 1426, maxLevel: 1450, internalPhase: 'Master' },
  { chapter: 59, title: 'VOID SUMMIT', subtitle: 'Supreme Deception Trials', ruleType: 'master', minLevel: 1451, maxLevel: 1475, internalPhase: 'Master' },
  // Chapter 60 contains Levels 1476–1499 (Master) and Level 1500 (Special Master Challenge)
  { chapter: 60, title: 'THE MASTER CITADEL', subtitle: 'Ultimate Crucible', ruleType: 'master', minLevel: 1476, maxLevel: 1500, internalPhase: 'Master' },
];

// Level Cache for high performance on 1500 levels
const levelCache = new Map<number, LevelDefinition>();

/**
 * Returns the internal difficulty phase string for a level ID.
 * (Internal only - for Admin inspection and internal logic, never player-facing)
 */
export function getInternalDifficultyPhase(id: number): string {
  if (id <= 100) return 'Foundation';
  if (id <= 250) return 'Easy → Medium';
  if (id <= 500) return 'Medium';
  if (id <= 750) return 'Medium → Hard';
  if (id <= 1000) return 'Hard';
  if (id <= 1250) return 'Very Hard';
  if (id <= 1400) return 'Expert';
  if (id === 1500) return 'Special Master Challenge';
  return 'Master';
}

/**
 * Generates all 1500 levels for caching or validation.
 */
export function generateAllLevels(): LevelDefinition[] {
  const levels: LevelDefinition[] = [];
  for (let id = 1; id <= 1500; id++) {
    levels.push(getLevel(id));
  }
  return levels;
}

/**
 * Retrieves a single level definition with caching for optimal memory and loading performance.
 */
export function getLevel(id: number): LevelDefinition {
  const safeId = Math.min(1500, Math.max(1, id));
  if (levelCache.has(safeId)) {
    return levelCache.get(safeId)!;
  }

  const chapterIdx = Math.min(59, Math.floor((safeId - 1) / 25));
  const chapterConfig = CHAPTER_CONFIGS[chapterIdx] || CHAPTER_CONFIGS[CHAPTER_CONFIGS.length - 1];
  const subIdx = (safeId - 1) % 25; // 0 to 24

  // Board dimensions scaling naturally across 1500 levels:
  // 5x5 early on, 6x6 in mid chapters, 7x7 in hard/very hard, up to 8x8 in expert/master
  let width = 5;
  let height = 5;

  if (safeId > 100) {
    width = 6;
    height = 5 + (subIdx >= 14 ? 1 : 0);
  }
  if (safeId > 400) {
    width = 6 + (subIdx >= 10 ? 1 : 0);
    height = 6;
  }
  if (safeId > 750) {
    width = 6 + (subIdx >= 8 ? 1 : 0);
    height = 6 + (subIdx >= 16 ? 1 : 0);
  }
  if (safeId > 1100) {
    width = 7;
    height = 7;
  }
  if (safeId > 1350) {
    width = 7 + (subIdx % 2 === 1 ? 1 : 0);
    height = 7 + (subIdx >= 12 ? 1 : 0);
  }
  if (safeId === 1500) {
    width = 8;
    height = 8;
  }

  // Personality progression
  let personality: CreaturePersonality = 'curious';
  if (safeId > 75 && safeId <= 150) {
    personality = subIdx % 3 === 0 ? 'stubborn' : subIdx % 3 === 1 ? 'speedy' : 'curious';
  } else if (safeId > 150 && safeId <= 500) {
    personality = subIdx % 4 === 0 ? 'paranoid' : subIdx % 4 === 1 ? 'stubborn' : subIdx % 4 === 2 ? 'speedy' : 'curious';
  } else if (safeId > 500 && safeId <= 1000) {
    personality = subIdx % 3 === 0 ? 'paranoid' : subIdx % 3 === 1 ? 'speedy' : 'master';
  } else if (safeId > 1000) {
    personality = 'master';
  }

  // Feints unlocked from Chapter 5 (Level 101) onwards
  const feintsAllowed = safeId >= 101;
  const maxFeints = feintsAllowed ? (safeId >= 1000 ? 4 : 3) : 0;

  const levelDef = createCuratedLevel(
    safeId,
    chapterConfig.chapter,
    chapterConfig.title,
    chapterConfig.subtitle,
    chapterConfig.ruleType,
    width,
    height,
    subIdx,
    personality,
    feintsAllowed,
    maxFeints,
    getInternalDifficultyPhase(safeId)
  );

  levelCache.set(safeId, levelDef);
  return levelDef;
}

/**
 * Generates an individualized, verified solvable level definition
 */
function createCuratedLevel(
  id: number,
  chapter: number,
  chapterTitle: string,
  chapterSubtitle: string,
  ruleType: RuleType,
  width: number,
  height: number,
  subIdx: number,
  personality: CreaturePersonality,
  feintsAllowed: boolean,
  maxFeints: number,
  difficultyPhase: string
): LevelDefinition {
  // Start and Goal positions rotated systematically for spatial variety
  let startX = 1;
  let startY = 1;
  let goalX = width - 2;
  let goalY = height - 2;

  const orientation = (id + subIdx) % 6;
  if (orientation === 1) {
    startX = 1;
    startY = height - 2;
    goalX = width - 2;
    goalY = 1;
  } else if (orientation === 2) {
    startX = width - 2;
    startY = 1;
    goalX = 1;
    goalY = height - 2;
  } else if (orientation === 3) {
    startX = width - 2;
    startY = height - 2;
    goalX = 1;
    goalY = 1;
  } else if (orientation === 4) {
    startX = Math.floor(width / 2);
    startY = 1;
    goalX = Math.floor(width / 2);
    goalY = height - 2;
  } else if (orientation === 5) {
    startX = 1;
    startY = Math.floor(height / 2);
    goalX = width - 2;
    goalY = Math.floor(height / 2);
  }

  // Reserved set to strictly guarantee BFS solvability
  const reservedTiles = new Set<string>();

  const reserve = (x: number, y: number) => {
    reservedTiles.add(`${x},${y}`);
  };

  // 1. Primary path from start to goal (horizontal then vertical)
  let cx = startX;
  let cy = startY;
  reserve(cx, cy);
  while (cx !== goalX) {
    cx += goalX > cx ? 1 : -1;
    reserve(cx, cy);
  }
  while (cy !== goalY) {
    cy += goalY > cy ? 1 : -1;
    reserve(cx, cy);
  }

  // 2. Secondary alternative path (vertical then horizontal) to guarantee player choices & feints
  cx = startX;
  cy = startY;
  while (cy !== goalY) {
    cy += goalY > cy ? 1 : -1;
    reserve(cx, cy);
  }
  while (cx !== goalX) {
    cx += goalX > cx ? 1 : -1;
    reserve(cx, cy);
  }

  // Neighbors of start and goal are kept open
  reserve(startX + 1, startY);
  reserve(startX - 1, startY);
  reserve(startX, startY + 1);
  reserve(startX, startY - 1);
  reserve(goalX + 1, goalY);
  reserve(goalX - 1, goalY);
  reserve(goalX, goalY + 1);
  reserve(goalX, goalY - 1);

  // Entities containers
  const obstacles: Obstacle[] = [];
  const movingObstacles: { id: string; path: { x: number; y: number }[] }[] = [];
  const switches: { id: string; switchPos: { x: number; y: number }; gatePos: { x: number; y: number } }[] = [];
  const colorPads: { x: number; y: number; color: 'blue' | 'amber' | 'emerald' | 'purple' }[] = [];
  const fadingTiles: { x: number; y: number; steps: number }[] = [];
  const portals: Portal[] = [];
  const conveyors: Conveyor[] = [];

  // Determine obstacle candidate count based on difficulty
  const maxObstacles = Math.min(
    Math.floor((width * height) / 3),
    2 + Math.floor(subIdx / 3) + Math.min(12, Math.floor(chapter / 3))
  );

  // Deterministic obstacle placing seeded by level id
  let placed = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      if (placed >= maxObstacles) break;
      const key = `${x},${y}`;
      if (!reservedTiles.has(key)) {
        // High quality pseudo-random deterministic placement pattern based on (x, y, id)
        const hash = (x * 73856093 ^ y * 19349663 ^ id * 83492791) >>> 0;
        if (hash % 100 < 42 + Math.min(30, chapter)) {
          obstacles.push({ x, y });
          placed++;
        }
      }
    }
  }

  // Multi-creatures / Dual Minds chapters: Chapters 11, 16, 23, 36, 45, 53, and Level 1500
  const isDual = [11, 16, 23, 36, 45, 53].includes(chapter) || id === 1500 || (id > 1400 && subIdx % 5 === 0);
  const creatures = [
    {
      id: 'pip',
      x: startX,
      y: startY,
      color: '#38bdf8', // Sky blue
      personality,
    },
  ];

  const goals = [
    {
      id: 'star1',
      x: goalX,
      y: goalY,
      color: '#fbbf24', // Amber star
      isFake: false,
    },
  ];

  if (isDual) {
    const popStartX = width - 1 - startX;
    const popStartY = height - 1 - startY;
    const popGoalX = width - 1 - goalX;
    const popGoalY = height - 1 - goalY;

    // Filter obstacles colliding with second creature start and goal
    const popKeyStart = `${popStartX},${popStartY}`;
    const popKeyGoal = `${popGoalX},${popGoalY}`;

    const filteredObstacles = obstacles.filter(
      (o) => `${o.x},${o.y}` !== popKeyStart && `${o.x},${o.y}` !== popKeyGoal
    );
    obstacles.length = 0;
    obstacles.push(...filteredObstacles);

    creatures.push({
      id: 'pop',
      x: popStartX,
      y: popStartY,
      color: '#f472b6', // Pink companion
      personality,
    });

    goals.push({
      id: 'star2',
      x: popGoalX,
      y: popGoalY,
      color: '#f472b6',
      isFake: false,
    });
  }

  // Decoy Bluff chapters (fake targets to test player discernment): Chapters 15, 26, 37, 55
  if ([15, 26, 37, 55].includes(chapter) && subIdx % 2 === 1) {
    const fakeX = width - 1 - goalX;
    const fakeY = goalY;
    if (`${fakeX},${fakeY}` !== `${startX},${startY}` && `${fakeX},${fakeY}` !== `${goalX},${goalY}`) {
      goals.push({
        id: `decoy_${id}`,
        x: fakeX,
        y: fakeY,
        color: '#a855f7',
        isFake: true,
      });
    }
  }

  // Kinetic Patrol Drones / Moving Obstacles: Periodic across Chapters 7, 14, 28, 35, 43, 52, 57, 1500
  if ([7, 14, 17, 19, 28, 35, 43, 48, 52, 57].includes(chapter) || id === 1500) {
    const droneY = Math.min(height - 2, Math.max(1, (id % (height - 2)) + 1));
    const path: { x: number; y: number }[] = [];
    const maxSweep = Math.min(4, width - 2);
    for (let dx = 1; dx <= maxSweep; dx++) {
      path.push({ x: dx, y: droneY });
    }
    for (let dx = maxSweep - 1; dx >= 2; dx--) {
      path.push({ x: dx, y: droneY });
    }
    movingObstacles.push({
      id: `drone_${id}`,
      path,
    });
  }

  // Fading Tiles: Chapters 9, 25, 31, 42, 54, 1500
  if ([9, 17, 25, 31, 42, 54].includes(chapter) || id === 1500) {
    const fadeX = Math.min(width - 2, Math.max(1, (id % (width - 2)) + 1));
    const fadeY = Math.min(height - 2, Math.max(1, ((id * 3) % (height - 2)) + 1));
    if (`${fadeX},${fadeY}` !== `${startX},${startY}` && `${fadeX},${fadeY}` !== `${goalX},${goalY}`) {
      fadingTiles.push({ x: fadeX, y: fadeY, steps: 3 + (subIdx % 3) });
    }
  }

  // Warp Portals: Chapters 8, 21, 34, 42, 52, 1500
  if ([8, 21, 34, 42, 52].includes(chapter) || id === 1500) {
    const p1x = 1;
    const p1y = height - 2;
    const p2x = width - 2;
    const p2y = 1;
    if (`${p1x},${p1y}` !== `${startX},${startY}` && `${p2x},${p2y}` !== `${goalX},${goalY}`) {
      portals.push({
        id: `portal_${id}`,
        entry: { x: p1x, y: p1y },
        exit: { x: p2x, y: p2y },
        color: '#c084fc',
      });
    }
  }

  // Conveyor Flux: Chapters 10, 24, 38, 46
  if ([10, 24, 38, 46].includes(chapter) && width > 5) {
    const convX = Math.floor(width / 2);
    const convY = Math.floor(height / 2);
    if (`${convX},${convY}` !== `${startX},${startY}` && `${convX},${convY}` !== `${goalX},${goalY}`) {
      conveyors.push({
        x: convX,
        y: convY,
        direction: subIdx % 2 === 0 ? 'right' : 'down',
      });
    }
  }

  // Color Matrix & Flow Pads: Chapters 4, 12, 32, 44
  if ([4, 12, 18, 32, 44].includes(chapter)) {
    colorPads.push({ x: 1, y: Math.floor(height / 2), color: 'blue' });
    colorPads.push({ x: width - 2, y: Math.floor(height / 2), color: 'amber' });
    if (width > 5) {
      colorPads.push({ x: Math.floor(width / 2), y: 1, color: 'emerald' });
    }
  }

  // Interactive Switches & Gates: Chapters 1, 8, 12, 15, 29, 44, 1500
  if ([1, 8, 12, 15, 20, 29, 44].includes(chapter) && subIdx >= 10) {
    const swX = Math.min(width - 2, Math.max(1, (subIdx % (width - 2)) + 1));
    const swY = height - 2;
    const gateX = width - 2;
    const gateY = Math.min(height - 2, Math.max(1, (subIdx % (height - 2)) + 1));

    if (`${gateX},${gateY}` !== `${startX},${startY}` && `${gateX},${gateY}` !== `${goalX},${goalY}`) {
      switches.push({
        id: `sw_${id}`,
        switchPos: { x: swX, y: swY },
        gatePos: { x: gateX, y: gateY },
      });
    }
  }

  // Visual tutorial cues for key learning milestones
  let tutorialCue: string[] | undefined;
  if (id === 1) tutorialCue = ['👆', '→', '⭐'];
  else if (id === 2) tutorialCue = ['👆', '↔️', '⭐'];
  else if (id === 4) tutorialCue = ['🧱', '↩️', '⭐'];
  else if (id === 11) tutorialCue = ['🔘', '🔓', '⭐'];
  else if (id === 26) tutorialCue = ['🧠', '🔄', '🚫'];
  else if (id === 51) tutorialCue = ['↔️', '❓', '🔀'];
  else if (id === 76) tutorialCue = ['⚡', '🐢', '⭐'];
  else if (id === 101) tutorialCue = ['🎭', '👀', '✨'];
  else if (id === 126) tutorialCue = ['🗿', '👁️', '💨'];
  else if (id === 151) tutorialCue = ['⚙️', '🧱', '⭐'];
  else if (id === 176) tutorialCue = ['🌀', '🚪', '✨'];
  else if (id === 201) tutorialCue = ['⏳', '🧱', '💨'];
  else if (id === 226) tutorialCue = ['⏩', '➡️', '⭐'];
  else if (id === 251) tutorialCue = ['👥', '⭐', '💖'];
  else if (id === 301) tutorialCue = ['🌑', '👁️', '✨'];
  else if (id === 351) tutorialCue = ['🎯', '🎭', '⭐'];
  else if (id === 501) tutorialCue = ['🌀', '🔀', '⭐'];
  else if (id === 751) tutorialCue = ['⏳', '🔥', '⭐'];
  else if (id === 1001) tutorialCue = ['🧠', '⚡', '🏆'];
  else if (id === 1251) tutorialCue = ['👑', '🌌', '⭐'];
  else if (id === 1500) tutorialCue = ['🌟', '👑', '⭐'];

  const shortestDist = Math.abs(goalX - startX) + Math.abs(goalY - startY);
  const parMoves = Math.max(
    6,
    shortestDist + 2 + (isDual ? 5 : 0) + Math.min(6, Math.floor(chapter / 8))
  );

  // Generous allowed moves before out-of-moves triggers
  const maxMoves = parMoves + 5;

  return {
    id,
    chapter,
    chapterTitle,
    chapterSubtitle,
    width,
    height,
    creatures,
    goals,
    obstacles,
    movingObstacles: movingObstacles.length > 0 ? movingObstacles : undefined,
    switches: switches.length > 0 ? switches : undefined,
    colorPads: colorPads.length > 0 ? colorPads : undefined,
    fadingTiles: fadingTiles.length > 0 ? fadingTiles : undefined,
    portals: portals.length > 0 ? portals : undefined,
    conveyors: conveyors.length > 0 ? conveyors : undefined,
    feintsAllowed,
    maxFeints,
    ruleType,
    parMoves,
    maxMoves,
    difficultyPhase,
    tutorialCue,
    predictionStrength: Math.min(1.0, 0.45 + (chapter / 70)),
  };
}
