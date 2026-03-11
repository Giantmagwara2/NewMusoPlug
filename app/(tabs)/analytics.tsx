import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { AnalyticsChart } from "@/components/analytics-chart";
import { PeriodSelector, type TimePeriod } from "@/components/period-selector";
import { SkeletonCard } from "@/components/skeleton-loader";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";
import { useState } from "react";

export default function AnalyticsScreen() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"artist" | "brand">("artist");
  const [timePeriod, setTimePeriod] = useState<TimePeriod>("30d");

  // Fetch artist analytics
  const { data: artistStats, isLoading: artistLoading } = trpc.analytics.getArtistStats.useQuery(
    undefined,
    { enabled: !!user && activeTab === "artist" }
  );

  // Fetch brand analytics
  const { data: brandStats, isLoading: brandLoading } = trpc.analytics.getBrandStats.useQuery(
    undefined,
    { enabled: !!user && activeTab === "brand" }
  );

  if (!user) {
    return (
      <ScreenContainer className="justify-center items-center">
        <Text className="text-foreground text-lg">Please log in to view analytics</Text>
      </ScreenContainer>
    );
  }

  const isLoading = activeTab === "artist" ? artistLoading : brandLoading;

  return (
    <ScreenContainer className="p-4">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Analytics</Text>
            <Text className="text-sm text-muted">Track your performance</Text>
          </View>

          {/* Tab Selector */}
          <View className="flex-row gap-2 bg-surface rounded-2xl p-1 border border-border">
            <TouchableOpacity
              onPress={() => setActiveTab("artist")}
              className={`flex-1 py-3 rounded-xl items-center active:opacity-80 ${
                activeTab === "artist" ? "bg-primary" : ""
              }`}
            >
              <Text
                className={`font-semibold ${
                  activeTab === "artist" ? "text-white" : "text-foreground"
                }`}
              >
                Artist
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setActiveTab("brand")}
              className={`flex-1 py-3 rounded-xl items-center active:opacity-80 ${
                activeTab === "brand" ? "bg-primary" : ""
              }`}
            >
              <Text
                className={`font-semibold ${
                  activeTab === "brand" ? "text-white" : "text-foreground"
                }`}
              >
                Brand
              </Text>
            </TouchableOpacity>
          </View>

          {/* Time Period Selector */}
          <PeriodSelector value={timePeriod} onChange={setTimePeriod} />

          {/* Loading State */}
          {isLoading ? (
            <View className="gap-3">
              <SkeletonCard lines={2} />
              <SkeletonCard lines={3} />
              <SkeletonCard lines={2} />
            </View>
          ) : (
            <>
              {/* Artist Analytics */}
              {activeTab === "artist" && (
                <View className="gap-4">
                  <View className="gap-3">
                    <View className="flex-row gap-3">
                      <View className="flex-1 bg-surface rounded-2xl p-4 border border-border">
                        <Text className="text-xs text-muted mb-1">Submissions</Text>
                        <Text className="text-3xl font-bold text-foreground">
                          {artistStats?.submissions || 0}
                        </Text>
                      </View>
                      <View className="flex-1 bg-surface rounded-2xl p-4 border border-border">
                        <Text className="text-xs text-muted mb-1">Accepted</Text>
                        <Text className="text-3xl font-bold text-success">
                          {artistStats?.accepted || 0}
                        </Text>
                      </View>
                    </View>
                    <View className="bg-surface rounded-2xl p-4 border border-border">
                      <Text className="text-xs text-muted mb-1">Total Earnings</Text>
                      <Text className="text-3xl font-bold text-foreground">
                        ${artistStats?.earnings || 0}
                      </Text>
                    </View>
                  </View>

                  {/* Success Rate Chart */}
                  <AnalyticsChart
                    title="Success Rate"
                    type="progress"
                    data={[
                      {
                        label: 'Acceptance Rate',
                        value: artistStats?.accepted || 0,
                        color: '#22C55E',
                      },
                    ]}
                    maxValue={artistStats?.submissions || 1}
                  />

                  {/* Insights */}
                  <View className="bg-primary bg-opacity-10 rounded-2xl p-4 border border-primary gap-2">
                    <Text className="text-sm font-semibold text-primary">💡 Insight</Text>
                    <Text className="text-sm text-foreground leading-relaxed">
                      Your acceptance rate is{" "}
                      {artistStats?.submissions
                        ? Math.round(
                            ((artistStats?.accepted || 0) / artistStats.submissions) * 100
                          )
                        : 0}
                      %. Keep improving your submissions to increase your chances!
                    </Text>
                  </View>
                </View>
              )}

              {/* Brand Analytics */}
              {activeTab === "brand" && (
                <View className="gap-4">
                  <View className="gap-3">
                    <View className="flex-row gap-3">
                      <View className="flex-1 bg-surface rounded-2xl p-4 border border-border">
                        <Text className="text-xs text-muted mb-1">Campaigns</Text>
                        <Text className="text-3xl font-bold text-foreground">
                          {brandStats?.campaigns || 0}
                        </Text>
                      </View>
                      <View className="flex-1 bg-surface rounded-2xl p-4 border border-border">
                        <Text className="text-xs text-muted mb-1">Applications</Text>
                        <Text className="text-3xl font-bold text-primary">
                          {brandStats?.applications || 0}
                        </Text>
                      </View>
                    </View>
                    <View className="bg-surface rounded-2xl p-4 border border-border">
                      <Text className="text-xs text-muted mb-1">Total Spent</Text>
                      <Text className="text-3xl font-bold text-foreground">
                        ${brandStats?.spent || 0}
                      </Text>
                    </View>
                  </View>

                  {/* Campaign Performance Chart */}
                  <AnalyticsChart
                    title="Campaign Performance"
                    type="bar"
                    data={[
                      {
                        label: 'Avg Apps/Campaign',
                        value: brandStats?.campaigns
                          ? Math.round((brandStats?.applications || 0) / brandStats.campaigns)
                          : 0,
                        color: '#FF6B35',
                      },
                    ]}
                    maxValue={10}
                  />

                  {/* Insights */}
                  <View className="bg-primary bg-opacity-10 rounded-2xl p-4 border border-primary gap-2">
                    <Text className="text-sm font-semibold text-primary">💡 Insight</Text>
                    <Text className="text-sm text-foreground leading-relaxed">
                      Your campaigns are attracting an average of{" "}
                      {brandStats?.campaigns
                        ? Math.round((brandStats?.applications || 0) / brandStats.campaigns)
                        : 0}{" "}
                      applications. Consider increasing your budget to attract more artists!
                    </Text>
                  </View>
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
