/**
 * Creator Reputation System for NewMusoPlug
 * Calculates and tracks creator scores based on performance metrics
 */

// Database functions will be called via tRPC
const db = {} as any;

/**
 * Reputation score weights
 */
export const REPUTATION_WEIGHTS = {
  COMPLETION_RATE: 0.4, // 40% - How often they complete campaigns
  ENGAGEMENT: 0.4, // 40% - Engagement metrics (plays, downloads, shares)
  BRAND_RATING: 0.2, // 20% - Brand satisfaction ratings
};

/**
 * Reputation score ranges
 */
export enum ReputationTier {
  BEGINNER = 'beginner', // 0-20
  EMERGING = 'emerging', // 20-40
  ESTABLISHED = 'established', // 40-60
  PROFESSIONAL = 'professional', // 60-80
  ELITE = 'elite', // 80-100
}

/**
 * Get reputation tier from score
 */
export function getReputationTier(score: number): ReputationTier {
  if (score < 20) return ReputationTier.BEGINNER;
  if (score < 40) return ReputationTier.EMERGING;
  if (score < 60) return ReputationTier.ESTABLISHED;
  if (score < 80) return ReputationTier.PROFESSIONAL;
  return ReputationTier.ELITE;
}

/**
 * Get tier badge color
 */
export function getTierBadgeColor(tier: ReputationTier): string {
  const colors: Record<ReputationTier, string> = {
    [ReputationTier.BEGINNER]: '#9CA3AF', // Gray
    [ReputationTier.EMERGING]: '#3B82F6', // Blue
    [ReputationTier.ESTABLISHED]: '#10B981', // Green
    [ReputationTier.PROFESSIONAL]: '#F59E0B', // Amber
    [ReputationTier.ELITE]: '#EC4899', // Pink
  };
  return colors[tier];
}

/**
 * Calculate completion rate
 * Percentage of campaigns completed vs. accepted
 */
export async function calculateCompletionRate(userId: number): Promise<number> {
  const applications = await (db as any).getUserApplications(userId);

  if (applications.length === 0) {
    return 0; // No applications yet
  }

  const completed = applications.filter(
    (app: any) => (app as any).status === 'completed' || (app as any).status === 'approved'
  ).length;

  return (completed / applications.length) * 100;
}

/**
 * Calculate engagement score
 * Based on submission performance metrics
 */
export async function calculateEngagementScore(userId: number): Promise<number> {
  const submissions = await (db as any).getUserSubmissions(userId);

  if (submissions.length === 0) {
    return 0;
  }

  let totalEngagement = 0;

  for (const submission of submissions) {
    // Get analytics for this submission
    const analytics = await (db as any).getSubmissionAnalytics(submission.id);

    // Calculate engagement score (0-100)
    const plays = analytics?.plays || 0;
    const downloads = analytics?.downloads || 0;
    const shares = analytics?.shares || 0;

    // Weight engagement metrics
    const engagementScore =
      (plays * 0.1 + downloads * 0.3 + shares * 0.6) / 100;

    totalEngagement += Math.min(engagementScore, 100);
  }

  return Math.min(totalEngagement / submissions.length, 100);
}

/**
 * Calculate brand satisfaction rating
 * Average rating from brands who worked with the creator
 */
export async function calculateBrandRating(userId: number): Promise<number> {
  const applications = await (db as any).getUserApplications(userId);

  if (applications.length === 0) {
    return 0;
  }

  const completedApplications = applications.filter(
    (app: any) => (app as any).status === 'completed' || (app as any).status === 'approved'
  );

  if (completedApplications.length === 0) {
    return 0;
  }

  let totalRating = 0;

  for (const app of completedApplications) {
    const rating = (app as any).brandRating || 0;
    totalRating += (rating as any as number);
  }

  return totalRating / completedApplications.length;
}

/**
 * Calculate overall reputation score
 */
export async function calculateReputationScore(userId: number): Promise<number> {
  const completionRate = await calculateCompletionRate(userId);
  const engagementScore = await calculateEngagementScore(userId);
  const brandRating = await calculateBrandRating(userId);

  // Weighted calculation
  const reputationScore =
    completionRate * REPUTATION_WEIGHTS.COMPLETION_RATE +
    engagementScore * REPUTATION_WEIGHTS.ENGAGEMENT +
    brandRating * REPUTATION_WEIGHTS.BRAND_RATING;

  return Math.round(reputationScore);
}

/**
 * Get creator profile with reputation
 */
export async function getCreatorProfile(userId: number) {
  const profile = await (db as any).getArtistProfile(userId);

  if (!profile) {
    return null;
  }

  const reputationScore = await calculateReputationScore(userId);
  const tier = getReputationTier(reputationScore);
  const completionRate = await calculateCompletionRate(userId);
  const engagementScore = await calculateEngagementScore(userId);
  const brandRating = await calculateBrandRating(userId);

  return {
    ...profile,
    reputation: {
      score: reputationScore,
      tier,
      tierColor: getTierBadgeColor(tier),
      completionRate: Math.round(completionRate),
      engagementScore: Math.round(engagementScore),
      brandRating: Math.round(brandRating * 10) / 10, // Round to 1 decimal
    },
  };
}

/**
 * Get top creators by reputation
 */
export async function getTopCreators(limit: number = 10) {
  const allArtists = await (db as any).getAllArtists();

  const creatorsWithReputation = await Promise.all(
    allArtists.map(async (artist: any) => ({
      ...artist,
      reputationScore: await calculateReputationScore(artist.userId),
    }))
  );

  return creatorsWithReputation
    .sort((a: any, b: any) => b.reputationScore - a.reputationScore)
    .slice(0, limit)
    .map((creator: any) => ({
      ...creator,
      tier: getReputationTier(creator.reputationScore),
      tierColor: getTierBadgeColor(getReputationTier(creator.reputationScore)),
    }));
}

/**
 * Update reputation score (called periodically or on events)
 */
export async function updateReputationScore(userId: number): Promise<number> {
  const score = await calculateReputationScore(userId);

  // Update in database (assuming we have a reputation_scores table)
  // await db.updateReputationScore(userId, score);

  return score;
}

/**
 * Get reputation history
 */
export async function getReputationHistory(userId: number, days: number = 30) {
  // This would require storing historical reputation data
  // For now, return current score
  const currentScore = await calculateReputationScore(userId);

  return {
    userId,
    currentScore,
    trend: 'stable', // Would be calculated from historical data
    history: [
      {
        date: new Date(),
        score: currentScore,
      },
    ],
  };
}

/**
 * Get reputation insights
 */
export async function getReputationInsights(userId: number) {
  const completionRate = await calculateCompletionRate(userId);
  const engagementScore = await calculateEngagementScore(userId);
  const brandRating = await calculateBrandRating(userId);
  const reputationScore = await calculateReputationScore(userId);

  const insights = [];

  // Completion rate insights
  if (completionRate < 50) {
    insights.push({
      type: 'warning',
      message: 'Improve your completion rate to increase reputation',
      action: 'Complete more campaigns',
    });
  } else if (completionRate > 80) {
    insights.push({
      type: 'success',
      message: 'Excellent completion rate!',
      action: 'Keep up the great work',
    });
  }

  // Engagement insights
  if (engagementScore < 30) {
    insights.push({
      type: 'info',
      message: 'Your submissions could get more engagement',
      action: 'Optimize your submission quality',
    });
  } else if (engagementScore > 70) {
    insights.push({
      type: 'success',
      message: 'Your submissions are highly engaging!',
      action: 'Continue creating quality content',
    });
  }

  // Brand rating insights
  if (brandRating < 4) {
    insights.push({
      type: 'warning',
      message: 'Improve your brand satisfaction rating',
      action: 'Focus on meeting brand expectations',
    });
  } else if (brandRating >= 4.5) {
    insights.push({
      type: 'success',
      message: 'Brands love working with you!',
      action: 'Request testimonials from satisfied brands',
    });
  }

  return {
    reputationScore,
    tier: getReputationTier(reputationScore),
    metrics: {
      completionRate: Math.round(completionRate),
      engagementScore: Math.round(engagementScore),
      brandRating: Math.round(brandRating * 10) / 10,
    },
    insights,
  };
}

/**
 * Calculate reputation boost from achievements
 */
export function calculateReputationBoost(achievement: string): number {
  const boosts: Record<string, number> = {
    first_submission: 5,
    first_campaign_completed: 10,
    plays_100: 2,
    plays_1000: 5,
    first_5_star_rating: 10,
    campaigns_5_completed: 15,
    campaigns_10_completed: 25,
    elite_tier_reached: 50,
  } as const;

  return boosts[achievement] || 0;
}

/**
 * Award reputation boost
 */
export async function awardReputationBoost(
  userId: number,
  achievement: string
): Promise<number> {
  const boost = calculateReputationBoost(achievement);

  if (boost > 0) {
    const currentScore = await calculateReputationScore(userId);
    const newScore = Math.min(currentScore + boost, 100);

    // Log achievement
    console.log(
      `[REPUTATION] User ${userId} earned ${boost} points for ${achievement}`
    );

    return newScore;
  }

  return await calculateReputationScore(userId);
}
