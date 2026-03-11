import { ScrollView, View, Text, Pressable, Image } from 'react-native';
import { useState, useEffect } from 'react';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import {
  ReputationBadge,
  ReputationStats,
  ReputationProgress,
} from '@/components/ReputationBadge';

interface CreatorProfile {
  id: number;
  name: string;
  bio: string;
  avatar?: string;
  genre: string[];
  reputationScore: number;
  tier: string;
  completionRate: number;
  engagementScore: number;
  brandRating: number;
  submissionsCount: number;
  applicationsCount: number;
  completedCampaigns: number;
  followers: number;
  following: number;
  joinedDate: Date;
}

export default function CreatorProfileScreen() {
  const colors = useColors();
  const [profile, setProfile] = useState<CreatorProfile>({
    id: 1,
    name: 'Alex Producer',
    bio: 'Electronic music producer | 5+ years experience | Specializing in EDM',
    avatar: 'https://via.placeholder.com/120',
    genre: ['Electronic', 'EDM', 'House'],
    reputationScore: 385,
    tier: 'Advanced',
    completionRate: 92,
    engagementScore: 78,
    brandRating: 4.8,
    submissionsCount: 24,
    applicationsCount: 18,
    completedCampaigns: 12,
    followers: 342,
    following: 156,
    joinedDate: new Date('2023-01-15'),
  });

  const [isFollowing, setIsFollowing] = useState(false);

  const getTierColor = (tier: string) => {
    const tierColors: Record<string, string> = {
      Elite: '#FFD700',
      Expert: '#C0C0C0',
      Advanced: '#CD7F32',
      Intermediate: '#4169E1',
      Beginner: '#90EE90',
    };
    return tierColors[tier] || colors.primary;
  };

  const getNextTierScore = (currentScore: number) => {
    if (currentScore >= 500) return 600;
    if (currentScore >= 400) return 500;
    if (currentScore >= 300) return 400;
    if (currentScore >= 150) return 300;
    return 150;
  };

  return (
    <ScreenContainer className="flex-1 bg-background">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header Background */}
        <View
          className="h-32 bg-gradient-to-b"
          style={{ backgroundColor: colors.primary }}
        />

        {/* Profile Info */}
        <View className="px-6 pb-6">
          {/* Avatar and Name */}
          <View className="items-center -mt-16 mb-4">
            <View
              className="w-32 h-32 rounded-full border-4 items-center justify-center bg-surface"
              style={{ borderColor: colors.background }}
            >
              {profile.avatar ? (
                <Image
                  source={{ uri: profile.avatar }}
                  className="w-full h-full rounded-full"
                />
              ) : (
                <Text className="text-5xl">👤</Text>
              )}
            </View>

            <Text className="text-2xl font-bold text-foreground mt-4 text-center">
              {profile.name}
            </Text>

            {/* Tier Badge */}
            <View
              className="mt-2 px-3 py-1 rounded-full"
              style={{ backgroundColor: getTierColor(profile.tier) }}
            >
              <Text className="text-sm font-bold text-white">
                {profile.tier} Creator
              </Text>
            </View>
          </View>

          {/* Bio */}
          <Text className="text-sm text-muted text-center mb-4">
            {profile.bio}
          </Text>

          {/* Genres */}
          <View className="flex-row flex-wrap gap-2 justify-center mb-6">
            {profile.genre.map((g) => (
              <View
                key={g}
                className="px-3 py-1 rounded-full border"
                style={{ borderColor: colors.primary }}
              >
                <Text className="text-xs font-semibold text-primary">
                  {g}
                </Text>
              </View>
            ))}
          </View>

          {/* Action Buttons */}
          <View className="flex-row gap-2 mb-6">
            <Pressable
              className="flex-1 py-3 px-4 rounded-lg items-center"
              style={{ backgroundColor: colors.primary }}
              onPress={() => setIsFollowing(!isFollowing)}
            >
              <Text className="text-white font-semibold">
                {isFollowing ? 'Following' : 'Follow'}
              </Text>
            </Pressable>

            <Pressable
              className="flex-1 py-3 px-4 rounded-lg items-center border"
              style={{ borderColor: colors.primary }}
            >
              <Text className="font-semibold text-primary">Message</Text>
            </Pressable>
          </View>

          {/* Reputation Score */}
          <View className="bg-surface rounded-lg p-4 border mb-6" style={{
            borderColor: colors.border,
          }}>
            <View className="items-center mb-4">
              <ReputationBadge
                score={profile.reputationScore}
                size="large"
                showLabel={true}
              />
            </View>

            <ReputationProgress
              score={profile.reputationScore}
              nextTierScore={getNextTierScore(profile.reputationScore)}
              currentTier={profile.tier}
            />
          </View>

          {/* Stats */}
          <ReputationStats
            completionRate={profile.completionRate}
            engagementScore={profile.engagementScore}
            brandRating={profile.brandRating}
            size="medium"
          />

          {/* Activity Stats */}
          <View className="grid grid-cols-3 gap-3 mt-6">
            {[
              {
                label: 'Submissions',
                value: profile.submissionsCount,
                icon: '📝',
              },
              {
                label: 'Applications',
                value: profile.applicationsCount,
                icon: '📋',
              },
              {
                label: 'Completed',
                value: profile.completedCampaigns,
                icon: '✅',
              },
              {
                label: 'Followers',
                value: profile.followers,
                icon: '👥',
              },
              {
                label: 'Following',
                value: profile.following,
                icon: '🔗',
              },
              {
                label: 'Member Since',
                value: profile.joinedDate.getFullYear(),
                icon: '📅',
              },
            ].map((stat, idx) => (
              <View
                key={idx}
                className="bg-surface rounded-lg p-3 border items-center"
                style={{ borderColor: colors.border }}
              >
                <Text className="text-xl mb-1">{stat.icon}</Text>
                <Text className="text-sm font-bold text-foreground">
                  {stat.value}
                </Text>
                <Text className="text-xs text-muted text-center">
                  {stat.label}
                </Text>
              </View>
            ))}
          </View>

          {/* Achievements */}
          <View className="mt-6">
            <Text className="text-lg font-bold text-foreground mb-3">
              Achievements
            </Text>

            <View className="gap-2">
              {[
                { icon: '🎯', title: 'First Submission', desc: 'Submitted first music' },
                {
                  icon: '🏆',
                  title: 'Campaign Master',
                  desc: 'Completed 10 campaigns',
                },
                { icon: '⭐', title: 'Top Rated', desc: 'Maintained 4.5+ rating' },
                {
                  icon: '🚀',
                  title: 'Rising Star',
                  desc: 'Reached Advanced tier',
                },
              ].map((achievement, idx) => (
                <View
                  key={idx}
                  className="flex-row items-center gap-3 p-3 bg-surface rounded-lg border"
                  style={{ borderColor: colors.border }}
                >
                  <Text className="text-2xl">{achievement.icon}</Text>
                  <View className="flex-1">
                    <Text className="font-semibold text-foreground">
                      {achievement.title}
                    </Text>
                    <Text className="text-xs text-muted">
                      {achievement.desc}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
