import { LevelDefinition, RuleType } from '../types/game';

/**
 * Generates a deterministic Daily Challenge puzzle based on date string (YYYY-MM-DD).
 */
export function generateDailyLevel(dateStr: string): LevelDefinition {
  // Simple deterministic hash
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) & 0xffffffff;
  }
  const seed = Math.abs(hash);

  const width = 6;
  const height = 6;
  const subIdx = seed % 15;

  const startX = 1;
  const startY = 1;
  const goalX = width - 2;
  const goalY = height - 2;

  const obstacles = [
    { x: 3, y: 1 },
    { x: 3, y: 4 },
  ];

  return {
    id: 999,
    chapter: 11,
    chapterTitle: 'DAILY SPECIAL',
    chapterSubtitle: dateStr,
    width,
    height,
    creatures: [
      {
        id: 'pip',
        x: startX,
        y: startY,
        color: '#38bdf8',
        personality: subIdx % 2 === 0 ? 'curious' : 'paranoid',
      },
    ],
    goals: [
      {
        id: 'daily_star',
        x: goalX,
        y: goalY,
        color: '#fbbf24',
      },
    ],
    obstacles,
    feintsAllowed: true,
    maxFeints: 2,
    ruleType: 'habit_exploit',
    parMoves: 10,
    tutorialCue: ['📅', '🧠', '⭐'],
    predictionStrength: 0.8,
  };
}

/**
 * Generates an Endless Mode round given the current wave number.
 */
export function generateEndlessLevel(wave: number): LevelDefinition {
  const width = Math.min(7, 5 + Math.floor(wave / 4));
  const height = Math.min(7, 5 + Math.floor(wave / 4));

  const startX = 1;
  const startY = 1;
  const goalX = width - 2;
  const goalY = height - 2;

  const rules: RuleType[] = ['memory_repeat', 'sequence_predict', 'habit_exploit', 'deception', 'adaptation'];
  const ruleType = rules[wave % rules.length];

  const obstacles: { x: number; y: number }[] = [];
  if (wave >= 2) {
    obstacles.push({ x: Math.floor(width / 2), y: Math.floor(height / 2) });
  }
  if (wave >= 4) {
    obstacles.push({ x: Math.floor(width / 2), y: 1 });
  }

  return {
    id: 1000 + wave,
    chapter: 12,
    chapterTitle: `ENDLESS ROUND ${wave}`,
    chapterSubtitle: `Wave ${wave}`,
    width,
    height,
    creatures: [
      {
        id: 'pip',
        x: startX,
        y: startY,
        color: '#38bdf8',
        personality: wave % 3 === 0 ? 'paranoid' : 'curious',
      },
    ],
    goals: [
      {
        id: `endless_star_${wave}`,
        x: goalX,
        y: goalY,
        color: '#fbbf24',
      },
    ],
    obstacles,
    feintsAllowed: wave >= 3,
    maxFeints: 2,
    ruleType,
    parMoves: 8 + wave,
    tutorialCue: ['♾️', '⚡', '⭐'],
    predictionStrength: Math.min(0.95, 0.5 + wave * 0.05),
  };
}
