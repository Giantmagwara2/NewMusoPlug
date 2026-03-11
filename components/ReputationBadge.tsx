import { View, Text } from 'react-native';
import { useColors } from '@/hooks/use-colors';

interface ReputationBadgeProps {
  score: number;
  size?: 'small' | 'medium' | 'large';
  showLabel?: boolean;
}

export function ReputationBadge({
  score,
  size = 'medium',
  showLabel = true,
}: ReputationBadgeProps) {
  const colors = useColors();

  // Determine tier based on score
  const getTier = (score: number) => {
    if (score >= 500) return { tier: 'Elite', color: '#FFD700', icon: '👑' };
    if (score >= 400) return { tier: 'Expert', color: '#C0C0C0', icon: '⭐' };
    if (score >= 300) return { tier: 'Advanced', color: '#CD7F32', icon: '🎯' };
    if (score >= 150) return { tier: 'Intermediate', color: '#4169E1', icon: '📈' };
    return { tier: 'Beginner', color: '#90EE90', icon: '🌱' };
  };

  const tierInfo = getTier(score);

  const sizeConfig = {
    small: { container: 'w-8 h-8', text: 'text-xs', badge: 'w-6 h-6' },
    medium: { container: 'w-12 h-12', text: 'text-sm', badge: 'w-8 h-8' },
    large: { container: 'w-16 h-16', text: 'text-lg', badge: 'w-10 h-10' },
  };

  const config = sizeConfig[size];

  return (
    <View className="items-center gap-1">
      <View
        className={`${config.container} rounded-full items-center justify-center border-2`}
        style={{
          backgroundColor: tierInfo.color,
          borderColor: colors.primary,
        }}
      >
        <Text className={`${config.text} font-bold`}>{score}</Text>
      </View>

      {showLabel && size !== 'small' && (
        <View className="items-center">
          <Text className="text-xs font-semibold text-foreground">
            {tierInfo.tier}
          </Text>
          <Text className="text-xs text-muted">{tierInfo.icon}</Text>
        </View>
      )}
    </View>
  );
}

interface ReputationStatsProps {
  completionRate: number;
  engagementScore: number;
  brandRating: number;
  size?: 'small' | 'medium';
}

export function ReputationStats({
  completionRate,
  engagementScore,
  brandRating,
  size = 'medium',
}: ReputationStatsProps) {
  const colors = useColors();

  const stats = [
    {
      label: 'Completion',
      value: Math.round(completionRate),
      icon: '✅',
      color: colors.success,
    },
    {
      label: 'Engagement',
      value: Math.round(engagementScore),
      icon: '📊',
      color: colors.primary,
    },
    {
      label: 'Rating',
      value: Math.round(brandRating * 10) / 10,
      icon: '⭐',
      color: '#FFD700',
    },
  ];

  const textSize = size === 'small' ? 'text-xs' : 'text-sm';
  const containerPadding = size === 'small' ? 'p-2' : 'p-3';

  return (
    <View className="flex-row gap-2">
      {stats.map((stat) => (
        <View
          key={stat.label}
          className={`flex-1 ${containerPadding} bg-surface rounded-lg border items-center`}
          style={{ borderColor: colors.border }}
        >
          <Text className="text-lg mb-1">{stat.icon}</Text>
          <Text className={`${textSize} font-bold text-foreground`}>
            {stat.value}
            {stat.label === 'Rating' ? '★' : '%'}
          </Text>
          <Text className="text-xs text-muted">{stat.label}</Text>
        </View>
      ))}
    </View>
  );
}

interface ReputationProgressProps {
  score: number;
  nextTierScore: number;
  currentTier: string;
}

export function ReputationProgress({
  score,
  nextTierScore,
  currentTier,
}: ReputationProgressProps) {
  const colors = useColors();
  const progress = Math.min((score / nextTierScore) * 100, 100);

  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between">
        <Text className="text-sm font-semibold text-foreground">
          {currentTier}
        </Text>
        <Text className="text-sm text-muted">
          {score} / {nextTierScore}
        </Text>
      </View>

      <View
        className="h-2 bg-surface rounded-full overflow-hidden border"
        style={{ borderColor: colors.border }}
      >
        <View
          className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
          style={{
            width: `${progress}%`,
            backgroundColor: colors.primary,
          }}
        />
      </View>

      <Text className="text-xs text-muted">
        {Math.round(nextTierScore - score)} points to next tier
      </Text>
    </View>
  );
}
