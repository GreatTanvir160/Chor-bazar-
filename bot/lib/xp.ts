export const MILESTONE_LEVELS = [1, 5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as const;
export type MilestoneLevel = (typeof MILESTONE_LEVELS)[number];

export interface LevelInfo {
  level: number;
  currentXp: number;
  currentLevelXp: number;
  nextLevelXp: number;
  xpNeededForNext: number;
  progressPercent: number;
  highestMilestone: MilestoneLevel | null;
}

/**
 * Calculates total XP required to reach a specific level.
 * Scaling: XP(L) = floor(100 * L^1.9)
 */
export function getXpForLevel(level: number): number {
  if (level <= 0) return 0;
  if (level === 1) return 100;
  return Math.floor(100 * Math.pow(level, 1.9));
}

/**
 * Computes level from total accumulated XP using inverse curve L = floor((XP / 100)^(1 / 1.9))
 */
export function calculateLevel(xp: number): number {
  if (xp < 100) return 0;
  const level = Math.floor(Math.pow(xp / 100, 1 / 1.9));
  return Math.min(100, Math.max(0, level));
}

/**
 * Returns the highest milestone level unlocked (1, 5, 10, 20, ... 100)
 */
export function getHighestMilestone(level: number): MilestoneLevel | null {
  const milestones = [...MILESTONE_LEVELS].reverse();
  for (const m of milestones) {
    if (level >= m) return m;
  }
  return null;
}

/**
 * Calculates complete level information including current progress towards next level.
 */
export function getLevelInfo(totalXp: number): LevelInfo {
  const currentLevel = calculateLevel(totalXp);
  const currentLevelXp = getXpForLevel(currentLevel);
  const nextLevelXp = getXpForLevel(currentLevel + 1);

  const xpInCurrentLevel = Math.max(0, totalXp - currentLevelXp);
  const xpSpanForNext = Math.max(1, nextLevelXp - currentLevelXp);
  const progressPercent = Math.min(100, Math.floor((xpInCurrentLevel / xpSpanForNext) * 100));

  return {
    level: currentLevel,
    currentXp: totalXp,
    currentLevelXp,
    nextLevelXp,
    xpNeededForNext: Math.max(0, nextLevelXp - totalXp),
    progressPercent,
    highestMilestone: getHighestMilestone(currentLevel),
  };
}

/**
 * Converts order spend amount to awarded XP.
 * Standard rate: 100 XP per 1 USD (or 100 XP per 121 BDT)
 */
export function calculateXpForPurchase(amount: number, currency: string = "USD"): number {
  let usdEquivalent = amount;
  const cur = currency.toUpperCase();

  if (cur === "BDT") {
    usdEquivalent = amount / 121;
  } else if (cur === "EUR") {
    usdEquivalent = amount * 1.08;
  } else if (cur === "GBP") {
    usdEquivalent = amount * 1.28;
  }

  // Award 100 XP per $1 spent
  return Math.max(10, Math.round(usdEquivalent * 100));
}

