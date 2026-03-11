import { ScrollView, Text, View, Pressable } from "react-native";
import { useState, useEffect } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";

interface Campaign {
  id: number;
  name: string;
  brandName: string;
  budget: number;
  status: "pending" | "approved" | "rejected" | "active" | "completed";
  submissionCount: number;
  createdAt: string;
}

export default function AdminCampaignsScreen() {
  const colors = useColors();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [filter, setFilter] = useState<"pending" | "approved" | "rejected" | "active">("pending");
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);

  // Mock data
  useEffect(() => {
    setCampaigns([
      {
        id: 1,
        name: "Summer Vibes 2026",
        brandName: "Cool Brand Co",
        budget: 5000,
        status: "pending",
        submissionCount: 12,
        createdAt: "2026-03-05",
      },
      {
        id: 2,
        name: "Indie Music Showcase",
        brandName: "Indie Records",
        budget: 3000,
        status: "approved",
        submissionCount: 8,
        createdAt: "2026-03-01",
      },
      {
        id: 3,
        name: "Electronic Beats",
        brandName: "DJ Collective",
        budget: 2000,
        status: "active",
        submissionCount: 15,
        createdAt: "2026-02-20",
      },
    ]);
  }, []);

  const filteredCampaigns = campaigns.filter((c) => c.status === filter);

  const handleApproveCampaign = (campaignId: number) => {
    console.log(`Approve campaign ${campaignId}`);
  };

  const handleRejectCampaign = (campaignId: number) => {
    console.log(`Reject campaign ${campaignId}`);
  };

  const handlePauseCampaign = (campaignId: number) => {
    console.log(`Pause campaign ${campaignId}`);
  };

  const CampaignCard = ({ campaign }: { campaign: Campaign }) => (
    <Pressable
      onPress={() => setSelectedCampaign(campaign)}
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
          <Text className="text-base font-semibold text-foreground">{campaign.name}</Text>
          <Text className="text-sm text-muted">{campaign.brandName}</Text>
        </View>
        <View
          className={cn(
            "px-3 py-1 rounded-full",
            campaign.status === "pending" && "bg-warning",
            campaign.status === "approved" && "bg-success",
            campaign.status === "rejected" && "bg-error",
            campaign.status === "active" && "bg-primary"
          )}
        >
          <Text className="text-xs font-semibold text-background capitalize">{campaign.status}</Text>
        </View>
      </View>

      <View className="flex-row justify-between mb-3">
        <View>
          <Text className="text-xs text-muted">Budget</Text>
          <Text className="text-sm font-semibold text-foreground">${campaign.budget}</Text>
        </View>
        <View>
          <Text className="text-xs text-muted">Submissions</Text>
          <Text className="text-sm font-semibold text-foreground">{campaign.submissionCount}</Text>
        </View>
        <View>
          <Text className="text-xs text-muted">Created</Text>
          <Text className="text-sm font-semibold text-foreground">{campaign.createdAt}</Text>
        </View>
      </View>

      {campaign.status === "pending" && (
        <View className="flex-row gap-2">
          <Pressable
            onPress={() => handleApproveCampaign(campaign.id)}
            style={({ pressed }) => [
              {
                flex: 1,
                backgroundColor: colors.success,
                paddingVertical: 8,
                borderRadius: 8,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text className="text-white text-center text-sm font-semibold">Approve</Text>
          </Pressable>

          <Pressable
            onPress={() => handleRejectCampaign(campaign.id)}
            style={({ pressed }) => [
              {
                flex: 1,
                backgroundColor: colors.error,
                paddingVertical: 8,
                borderRadius: 8,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text className="text-white text-center text-sm font-semibold">Reject</Text>
          </Pressable>
        </View>
      )}

      {campaign.status === "active" && (
        <Pressable
          onPress={() => handlePauseCampaign(campaign.id)}
          style={({ pressed }) => [
            {
              backgroundColor: colors.warning,
              paddingVertical: 8,
              borderRadius: 8,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Text className="text-white text-center text-sm font-semibold">Pause</Text>
        </Pressable>
      )}
    </Pressable>
  );

  return (
    <ScreenContainer className="p-4">
      <Text className="text-2xl font-bold text-foreground mb-4">Campaign Moderation</Text>

      {/* Filter Tabs */}
      <View className="flex-row gap-2 mb-4">
        {(["pending", "approved", "rejected", "active"] as const).map((f) => (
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
            <Text className="text-muted text-center">No campaigns to moderate</Text>
          </View>
        )}
      </ScrollView>

      {/* Campaign Detail Modal */}
      {selectedCampaign && (
        <View
          className="absolute inset-0 bg-black/50 flex items-center justify-center"
          style={{ zIndex: 1000 }}
        >
          <View
            className="bg-background rounded-2xl p-6 w-4/5 max-w-sm"
            style={{ backgroundColor: colors.background }}
          >
            <Text className="text-xl font-bold text-foreground mb-4">Campaign Details</Text>

            <Text className="text-sm text-muted mb-1">Name</Text>
            <Text className="text-base text-foreground mb-4">{selectedCampaign.name}</Text>

            <Text className="text-sm text-muted mb-1">Brand</Text>
            <Text className="text-base text-foreground mb-4">{selectedCampaign.brandName}</Text>

            <Text className="text-sm text-muted mb-1">Budget</Text>
            <Text className="text-base text-foreground mb-4">${selectedCampaign.budget}</Text>

            <Text className="text-sm text-muted mb-1">Submissions</Text>
            <Text className="text-base text-foreground mb-4">{selectedCampaign.submissionCount}</Text>

            <Pressable
              onPress={() => setSelectedCampaign(null)}
              style={({ pressed }) => [
                {
                  backgroundColor: colors.primary,
                  paddingVertical: 12,
                  borderRadius: 8,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text className="text-white text-center font-semibold">Close</Text>
            </Pressable>
          </View>
        </View>
      )}
    </ScreenContainer>
  );
}
