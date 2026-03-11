import { ScrollView, Text, View, Pressable } from "react-native";
import { useState, useEffect } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";

interface Campaign {
  id: number;
  name: string;
  budget: number;
  spent: number;
  status: "active" | "paused" | "completed";
  creators: number;
  reach: number;
  engagement: number;
  createdAt: string;
}

export default function BrandCampaignsScreen() {
  const colors = useColors();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [filter, setFilter] = useState<"active" | "paused" | "completed">("active");

  useEffect(() => {
    setCampaigns([
      {
        id: 1,
        name: "Summer Vibes 2026",
        budget: 5000,
        spent: 3500,
        status: "active",
        creators: 7,
        reach: 850000,
        engagement: 3.2,
        createdAt: "2026-03-01",
      },
      {
        id: 2,
        name: "Indie Showcase",
        budget: 3000,
        spent: 2100,
        status: "active",
        creators: 4,
        reach: 420000,
        engagement: 4.1,
        createdAt: "2026-02-20",
      },
      {
        id: 3,
        name: "Electronic Beats",
        budget: 2000,
        spent: 2000,
        status: "completed",
        creators: 3,
        reach: 280000,
        engagement: 2.8,
        createdAt: "2026-02-01",
      },
    ]);
  }, []);

  const filteredCampaigns = campaigns.filter((c) => c.status === filter);

  const handlePauseCampaign = (campaignId: number) => {
    console.log(`Pause campaign ${campaignId}`);
  };

  const handleResumeCampaign = (campaignId: number) => {
    console.log(`Resume campaign ${campaignId}`);
  };

  const CampaignCard = ({ campaign }: { campaign: Campaign }) => {
    const budgetPercentage = (campaign.spent / campaign.budget) * 100;

    return (
      <View
        className="rounded-lg p-4 mb-4"
        style={{ backgroundColor: colors.surface }}
      >
        <View className="flex-row justify-between items-start mb-3">
          <View className="flex-1">
            <Text className="text-base font-semibold text-foreground">{campaign.name}</Text>
            <Text className="text-sm text-muted">Created: {campaign.createdAt}</Text>
          </View>
          <View
            className={cn(
              "px-3 py-1 rounded-full",
              campaign.status === "active" && "bg-success",
              campaign.status === "paused" && "bg-warning",
              campaign.status === "completed" && "bg-muted"
            )}
          >
            <Text className="text-xs font-semibold text-background capitalize">{campaign.status}</Text>
          </View>
        </View>

        {/* Budget Progress */}
        <View className="mb-3">
          <View className="flex-row justify-between mb-1">
            <Text className="text-xs text-muted">Budget</Text>
            <Text className="text-xs font-semibold text-foreground">
              ${campaign.spent} / ${campaign.budget}
            </Text>
          </View>
          <View
            className="h-2 rounded-full"
            style={{ backgroundColor: colors.border }}
          >
            <View
              className="h-2 rounded-full"
              style={{
                width: `${Math.min(budgetPercentage, 100)}%`,
                backgroundColor: budgetPercentage > 90 ? colors.error : colors.success,
              }}
            />
          </View>
        </View>

        {/* Stats */}
        <View className="flex-row justify-between mb-3 pb-3 border-b" style={{ borderColor: colors.border }}>
          <View>
            <Text className="text-xs text-muted">Creators</Text>
            <Text className="text-sm font-semibold text-foreground">{campaign.creators}</Text>
          </View>
          <View>
            <Text className="text-xs text-muted">Reach</Text>
            <Text className="text-sm font-semibold text-foreground">{(campaign.reach / 1000).toFixed(0)}K</Text>
          </View>
          <View>
            <Text className="text-xs text-muted">Engagement</Text>
            <Text className="text-sm font-semibold text-foreground">{campaign.engagement}%</Text>
          </View>
        </View>

        {/* Action Buttons */}
        {campaign.status === "active" && (
          <Pressable
            onPress={() => handlePauseCampaign(campaign.id)}
            style={({ pressed }) => [
              {
                backgroundColor: colors.warning,
                paddingVertical: 10,
                borderRadius: 8,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text className="text-white text-center text-sm font-semibold">Pause Campaign</Text>
          </Pressable>
        )}

        {campaign.status === "paused" && (
          <Pressable
            onPress={() => handleResumeCampaign(campaign.id)}
            style={({ pressed }) => [
              {
                backgroundColor: colors.success,
                paddingVertical: 10,
                borderRadius: 8,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text className="text-white text-center text-sm font-semibold">Resume Campaign</Text>
          </Pressable>
        )}
      </View>
    );
  };

  return (
    <ScreenContainer className="p-4">
      <Text className="text-2xl font-bold text-foreground mb-4">Manage Campaigns</Text>

      {/* Filter Tabs */}
      <View className="flex-row gap-2 mb-4">
        {(["active", "paused", "completed"] as const).map((f) => (
          <Pressable
            key={f}
            onPress={() => setFilter(f)}
            style={({ pressed }) => [
              {
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 20,
                backgroundColor: filter === f ? colors.primary : colors.surface,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text
              className={cn(
                "text-sm font-semibold capitalize",
                filter === f ? "text-background" : "text-foreground"
              )}
            >
              {f}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Campaigns List */}
      <ScrollView showsVerticalScrollIndicator={false}>
        {filteredCampaigns.length > 0 ? (
          filteredCampaigns.map((campaign) => <CampaignCard key={campaign.id} campaign={campaign} />)
        ) : (
          <View className="items-center justify-center py-8">
            <Text className="text-muted text-center">No campaigns</Text>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
