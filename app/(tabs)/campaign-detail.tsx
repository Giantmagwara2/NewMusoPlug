import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";

export default function CampaignDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const campaignId = id ? parseInt(id, 10) : null;

  const [selectedSubmissionId, setSelectedSubmissionId] = useState<number | null>(null);

  // Fetch campaign details
  const { data: campaign, isLoading: campaignLoading } = trpc.campaigns.get.useQuery(
    { id: campaignId! },
    { enabled: !!campaignId }
  );

  // Fetch user's submissions
  const { data: userSubmissions = [] } = trpc.submissions.mySubmissions.useQuery(undefined, {
    enabled: !!user,
  });

  const createApplicationMutation = trpc.applications.create.useMutation();

  const handleApply = async () => {
    if (!selectedSubmissionId || !campaign) {
      Alert.alert("Error", "Please select a submission to apply with");
      return;
    }

    try {
      await createApplicationMutation.mutateAsync({
        campaignId: campaign.id,
        submissionId: selectedSubmissionId,
      });

      Alert.alert("Success", "Your application has been submitted!", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch {
      Alert.alert("Error", "Failed to submit application. Please try again.");
    }
  };

  if (campaignLoading) {
    return (
      <ScreenContainer className="justify-center items-center">
        <ActivityIndicator size="large" color="#FF6B35" />
      </ScreenContainer>
    );
  }

  if (!campaign) {
    return (
      <ScreenContainer className="justify-center items-center">
        <Text className="text-foreground text-lg">Campaign not found</Text>
      </ScreenContainer>
    );
  }

  const daysUntilDeadline = Math.ceil(
    (new Date(campaign.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  const spotsRemaining = campaign.spotsAvailable - campaign.spotsFilled;

  return (
    <ScreenContainer className="p-4">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        <View className="gap-6">
          {/* Header with Back Button */}
          <View className="flex-row items-center gap-3">
            <TouchableOpacity onPress={() => router.back()} className="active:opacity-80">
              <Text className="text-2xl">←</Text>
            </TouchableOpacity>
            <View className="flex-1">
              <Text className="text-2xl font-bold text-foreground" numberOfLines={2}>
                {campaign.title}
              </Text>
            </View>
          </View>

          {/* Campaign Status */}
          <View className="flex-row gap-3">
            <View className="flex-1 bg-surface rounded-2xl p-3 border border-border items-center">
              <Text className="text-xs text-muted mb-1">Budget</Text>
              <Text className="text-lg font-bold text-foreground">${campaign.budget}</Text>
            </View>
            <View className="flex-1 bg-surface rounded-2xl p-3 border border-border items-center">
              <Text className="text-xs text-muted mb-1">Spots Left</Text>
              <Text className="text-lg font-bold text-foreground">{spotsRemaining}</Text>
            </View>
            <View className="flex-1 bg-surface rounded-2xl p-3 border border-border items-center">
              <Text className="text-xs text-muted mb-1">Deadline</Text>
              <Text className="text-lg font-bold text-foreground">{daysUntilDeadline}d</Text>
            </View>
          </View>

          {/* Campaign Description */}
          <View className="bg-surface rounded-2xl p-4 border border-border gap-3">
            <Text className="text-sm font-semibold text-foreground">About</Text>
            <Text className="text-foreground leading-relaxed">{campaign.description}</Text>
          </View>

          {/* Requirements */}
          {campaign.requirements && (
            <View className="bg-surface rounded-2xl p-4 border border-border gap-3">
              <Text className="text-sm font-semibold text-foreground">Requirements</Text>
              <Text className="text-foreground leading-relaxed">{campaign.requirements}</Text>
            </View>
          )}

          {/* Select Submission */}
          {user && (
            <View className="gap-3">
              <Text className="text-sm font-semibold text-foreground">Select Your Track</Text>

              {userSubmissions.length === 0 ? (
                <View className="bg-surface rounded-2xl p-4 border border-border items-center gap-2">
                  <Text className="text-muted text-center">No submissions found</Text>
                  <TouchableOpacity
                    onPress={() => router.push("./submit-music")}
                    className="mt-2 bg-primary rounded-lg px-4 py-2 active:opacity-80"
                  >
                    <Text className="text-white text-sm font-semibold">Submit Music First</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View className="gap-2">
                  {userSubmissions.map((submission) => (
                    <TouchableOpacity
                      key={submission.id}
                      onPress={() => setSelectedSubmissionId(submission.id)}
                      className={`rounded-2xl p-4 border-2 ${
                        selectedSubmissionId === submission.id
                          ? "bg-primary border-primary"
                          : "bg-surface border-border"
                      } active:opacity-80`}
                    >
                      <View className="flex-row justify-between items-start gap-2">
                        <View className="flex-1">
                          <Text
                            className={`font-semibold ${
                              selectedSubmissionId === submission.id
                                ? "text-white"
                                : "text-foreground"
                            }`}
                          >
                            {submission.title}
                          </Text>
                          <Text
                            className={`text-sm mt-1 ${
                              selectedSubmissionId === submission.id
                                ? "text-white text-opacity-80"
                                : "text-muted"
                            }`}
                          >
                            {submission.genre}
                          </Text>
                        </View>
                        {selectedSubmissionId === submission.id && (
                          <Text className="text-white text-lg">✓</Text>
                        )}
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* Apply Button */}
          {user && userSubmissions.length > 0 && (
            <TouchableOpacity
              onPress={handleApply}
              disabled={!selectedSubmissionId}
              className={`rounded-2xl p-4 ${
                selectedSubmissionId ? "bg-primary" : "bg-gray-400"
              } active:opacity-80`}
            >
              <Text className="text-white font-semibold text-center">Apply to Campaign</Text>
            </TouchableOpacity>
          )}

          {!user && (
            <View className="bg-warning bg-opacity-20 rounded-2xl p-4 border border-warning">
              <Text className="text-warning font-semibold text-center">
                Please log in to apply for this campaign
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
