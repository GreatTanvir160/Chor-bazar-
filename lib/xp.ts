import { prisma } from "@/lib/prisma";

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
 * Level 1: 100 XP
 * Level 5: ~2,126 XP
 * Level 10: ~7,943 XP
 * Level 20: ~29,678 XP
 * Level 30: ~64,286 XP
 * Level 40: ~111,466 XP
 * Level 50: ~171,283 XP
 * Level 60: ~243,598 XP
 * Level 70: ~328,318 XP
 * Level 80: ~425,364 XP
 * Level 90: ~534,670 XP
 * Level 100: ~656,192 XP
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
  const achieved = MILESTONE_LEVELS.filter((m) => level >= m);
  return achieved.length > 0 ? achieved[achieved.length - 1] : null;
}

export function getLevelInfo(xp: number): LevelInfo {
  const level = calculateLevel(xp);
  const currentLevelXp = getXpForLevel(level);
  const nextLevelXp = getXpForLevel(level + 1);
  const span = Math.max(1, nextLevelXp - currentLevelXp);
  const progressInLevel = Math.max(0, xp - currentLevelXp);
  const progressPercent = Math.min(100, Math.max(0, Math.round((progressInLevel / span) * 100)));
  const xpNeededForNext = Math.max(0, nextLevelXp - xp);
  const highestMilestone = getHighestMilestone(level);

  return {
    level,
    currentXp: xp,
    currentLevelXp,
    nextLevelXp,
    xpNeededForNext,
    progressPercent,
    highestMilestone,
  };
}

export interface AwardXpResult {
  success: boolean;
  reason?: string;
  orderId?: string;
  customerId?: string;
  xpAwarded?: number;
  newXp?: number;
  previousLevel?: number;
  newLevel?: number;
  leveledUp?: boolean;
  milestoneReached?: MilestoneLevel | null;
}

/**
 * Awards XP for a completed StoreOrder.
 * Idempotent: safe against race conditions and duplicates via StoreOrder.xpAwardedAt.
 */
export async function awardOrderXP(orderId: string): Promise<AwardXpResult> {
  try {
    return await prisma.$transaction(async (tx) => {
      const order = await tx.storeOrder.findUnique({
        where: { id: orderId },
        include: { customer: true },
      });

      if (!order) {
        return { success: false, reason: "ORDER_NOT_FOUND" };
      }

      if (order.xpAwardedAt) {
        return {
          success: false,
          reason: "ALREADY_AWARDED",
          orderId: order.id,
          customerId: order.customerId,
          xpAwarded: order.xpAwarded,
        };
      }

      if (order.status !== "COMPLETED") {
        return { success: false, reason: "ORDER_NOT_COMPLETED" };
      }

      // 10 XP per currency unit, minimum 1 XP for any paid order
      const xpToAward = Math.max(1, Math.floor((order.total || 0) * 10));
      const currentXp = order.customer?.xp ?? 0;
      const newXp = currentXp + xpToAward;
      const previousLevel = order.customer?.level ?? calculateLevel(currentXp);
      const newLevel = calculateLevel(newXp);
      const leveledUp = newLevel > previousLevel;

      // Check if crossed into a new milestone level (1, 5, 10, 20, etc.)
      const prevMilestone = getHighestMilestone(previousLevel);
      const newMilestone = getHighestMilestone(newLevel);
      const milestoneReached = newMilestone && newMilestone !== prevMilestone ? newMilestone : null;

      await tx.storeOrder.update({
        where: { id: order.id },
        data: {
          xpAwarded: xpToAward,
          xpAwardedAt: new Date(),
        },
      });

      await tx.storeCustomer.update({
        where: { id: order.customerId },
        data: {
          xp: newXp,
          level: newLevel,
        },
      });

      return {
        success: true,
        orderId: order.id,
        customerId: order.customerId,
        xpAwarded: xpToAward,
        newXp,
        previousLevel,
        newLevel,
        leveledUp,
        milestoneReached,
      };
    }, { timeout: 10000, maxWait: 5000 });
  } catch (error) {
    console.error(`[XP] Error awarding XP for order ${orderId}:`, error);
    return {
      success: false,
      reason: error instanceof Error ? error.message : "UNKNOWN_ERROR",
    };
  }
}
