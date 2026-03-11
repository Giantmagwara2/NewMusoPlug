import { ScrollView, Text, View, Pressable } from "react-native";
import { useState, useEffect } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";

interface Application {
  id: number;
  artistName: string;
  campaignName: string;
  followers: number;
  engagementRate: number;
  pastCampaigns: number;
  creatorScore: number;
  status: "pending" | "approved" | "rejected";
  submittedAt: string;
}

export default function BrandApplicationsScreen() {
  const colors = useColors();
  const [applications, setApplications] = useState<Application[]>([]);
  const [filter, setFilter] = useState<"pending" | "approved" | "rejected">("pending");

  useEffect(() => {
    setApplications([
      {
        id: 1,
        artistName: "Luna Beats",
        campaignName: "Summer Vibes",
        followers: 125000,
        engagementRate: 4.2,
        pastCampaigns: 8,
        creatorScore: 92,
        status: "pending",
        submittedAt: "2026-03-07",
      },
      {
        id: 2,
        artistName: "Alex Sound",
        campaignName: "Summer Vibes",
        followers: 85000,
        engagementRate: 3.8,
        pastCampaigns: 5,
        creatorScore: 88,
        status: "pending",
        submittedAt: "2026-03-06",
      },
      {
        id: 3,
        artistName: "Jazz Master",
        campaignName: "Indie Showcase",
        followers: 45000,
        engagementRate: 5.1,
        pastCampaigns: 12,
        creatorScore: 95,
        status: "approved",
        submittedAt: "2026-03-05",
      },
    ]);
  }, []);

  const filteredApplications = applications.filter((a) => a.status === filter);

  const handleApprove = (applicationId: number) => {
    console.log(`Approve application ${applicationId}`);
  };

  const handleReject = (applicationId: number) => {
    console.log(`Reject application ${applicationId}`);
  };

  const ApplicationCard = ({ app }: { app: Application }) => (
    <View
      className="rounded-lg p-4 mb-4"
      style={{ backgroundColor: colors.surface }}
    >
      <View className="flex-row justify-between items-start mb-3">
        <View className="flex-1">
          <Text className="text-base font-semibold text-foreground">{app.artistName}</Text>
          <Text className="text-sm text-muted">{app.campaignName}</Text>
        </View>
        <View
          className="px-3 py-1 rounded-full"
          style={{ backgroundColor: colors.primary }}
        >
          <Text className="text-xs font-semibold text-background">Score: {app.creatorScore}</Text>
        </View>
      </View>

      {/* Stats */}
      <View className="flex-row justify-between mb-3 pb-3 border-b" style={{ borderColor: colors.border }}>
        <View>
          <Text className="text-xs text-muted">Followers</Text>
          <Text className="text-sm font-semibold text-foreground">{(app.followers / 1000).toFixed(0)}K</Text>
        </View>
        <View>
          <Text className="text-xs text-muted">Engagement</Text>
          <Text className="text-sm font-semibold text-foreground">{app.engagementRate}%</Text>
        </View>
        <View>
          <Text className="text-xs text-muted">Past Campaigns</Text>
          <Text className="text-sm font-semibold text-foreground">{app.pastCampaigns}</Text>
        </View>
      </View>

      {/* Action Buttons */}
      {app.status === "pending" && (
        <View className="flex-row gap-2">
          <Pressable
            onPress={() => handleApprove(app.id)}
            style={({ pressed }) => [
              {
                flex: 1,
                backgroundColor: colors.success,
                paddingVertical: 10,
                borderRadius: 8,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text className="text-white text-center text-sm font-semibold">Approve</Text>
          </Pressable>

          <Pressable
            onPress={() => handleReject(app.id)}
            style={({ pressed }) => [
              {
                flex: 1,
                backgroundColor: colors.error,
                paddingVertical: 10,
                borderRadius: 8,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text className="text-white text-center text-sm font-semibold">Reject</Text>
          </Pressable>
        </View>
      )}

      {app.status === "approved" && (
        <View
          className="px-3 py-2 rounded-lg"
          style={{ backgroundColor: colors.success + "20" }}
        >
          <Text className="text-sm font-semibold text-success text-center">Approved</Text>
        </View>
      )}
    </View>
  );

  return (
    <ScreenContainer className="p-4">
      <Text className="text-2xl font-bold text-foreground mb-4">Creator Applications</Text>

      {/* Filter Tabs */}
      <View className="flex-row gap-2 mb-4">
        {(["pending", "approved", "rejected"] as const).map((f) => (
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

      {/* Applications List */}
      <ScrollView showsVerticalScrollIndicator={false}>
        {filteredApplications.length > 0 ? (
          filteredApplications.map((app) => <ApplicationCard key={app.id} app={app} />)
        ) : (
          <View className="items-center justify-center py-8">
            <Text className="text-muted text-center">No applications</Text>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
