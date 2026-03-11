import { ScrollView, Text, View, Pressable } from "react-native";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useRouter } from "expo-router";

interface BrandStats {
  activeCampaigns: number;
  totalApplications: number;
  totalSpent: number;
  pendingPayouts: number;
}

export default function BrandHomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const [stats] = useState<BrandStats>({
    activeCampaigns: 3,
    totalApplications: 24,
    totalSpent: 12500,
    pendingPayouts: 3500,
  });

  const StatCard = ({ label, value, color }: { label: string; value: string | number; color: string }) => (
    <View
      className="flex-1 rounded-lg p-4 mr-3"
      style={{ backgroundColor: color }}
    >
      <Text className="text-sm text-white/80 mb-1">{label}</Text>
      <Text className="text-2xl font-bold text-white">{value}</Text>
    </View>
  );

  return (
    <ScreenContainer className="p-4">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="mb-6">
          <Text className="text-3xl font-bold text-foreground mb-2">Brand Dashboard</Text>
          <Text className="text-sm text-muted">Manage campaigns and creators</Text>
        </View>

        {/* Quick Stats */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-foreground mb-3">Overview</Text>
          <View className="flex-row mb-3">
            <StatCard label="Active Campaigns" value={stats.activeCampaigns} color={colors.primary} />
            <StatCard label="Applications" value={stats.totalApplications} color="#FF6B35" />
          </View>
          <View className="flex-row">
            <StatCard label="Total Spent" value={`$${stats.totalSpent}`} color="#004E89" />
            <StatCard label="Pending Payouts" value={`$${stats.pendingPayouts}`} color="#F77F00" />
          </View>
        </View>

        {/* Action Buttons */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-foreground mb-3">Quick Actions</Text>

          <Pressable
            onPress={() => router.push("./brand-create-campaign")}
            style={({ pressed }) => [
              {
                backgroundColor: colors.primary,
                paddingVertical: 16,
                borderRadius: 12,
                marginBottom: 12,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text className="text-white text-center font-semibold text-base">+ Create Campaign</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push("./brand-applications")}
            style={({ pressed }) => [
              {
                backgroundColor: colors.surface,
                paddingVertical: 16,
                borderRadius: 12,
                marginBottom: 12,
                borderWidth: 1,
                borderColor: colors.border,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text className="text-foreground text-center font-semibold text-base">Review Applications</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push("./brand-campaigns")}
            style={({ pressed }) => [
              {
                backgroundColor: colors.surface,
                paddingVertical: 16,
                borderRadius: 12,
                marginBottom: 12,
                borderWidth: 1,
                borderColor: colors.border,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text className="text-foreground text-center font-semibold text-base">Manage Campaigns</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push("./brand-payouts")}
            style={({ pressed }) => [
              {
                backgroundColor: colors.surface,
                paddingVertical: 16,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: colors.border,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text className="text-foreground text-center font-semibold text-base">Payout Tracking</Text>
          </Pressable>
        </View>

        {/* Recent Campaigns */}
        <View>
          <Text className="text-lg font-semibold text-foreground mb-3">Recent Campaigns</Text>

          {[1, 2, 3].map((i) => (
            <Pressable
              key={i}
              style={({ pressed }) => [
                {
                  backgroundColor: colors.surface,
                  borderRadius: 12,
                  padding: 12,
                  marginBottom: 12,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <View className="flex-row justify-between items-start mb-2">
                <View className="flex-1">
                  <Text className="text-base font-semibold text-foreground">Campaign {i}</Text>
                  <Text className="text-sm text-muted">5 applications • $1,000 budget</Text>
                </View>
                <View
                  className="px-3 py-1 rounded-full"
                  style={{ backgroundColor: colors.success }}
                >
                  <Text className="text-xs font-semibold text-background">Active</Text>
                </View>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-xs text-muted">Reach: 50K</Text>
                <Text className="text-xs text-muted">Engagement: 2.5%</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
