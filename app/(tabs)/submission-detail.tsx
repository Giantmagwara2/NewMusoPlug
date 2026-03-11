import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Pressable,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";

export default function SubmissionDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const submissionId = id ? parseInt(id, 10) : null;

  const [isPlaying, setIsPlaying] = useState(false);

  // Fetch submission details
  const { data: submission, isLoading } = trpc.submissions.get.useQuery(
    { id: submissionId! },
    { enabled: !!submissionId }
  );

  const updateSubmissionMutation = trpc.submissions.update.useMutation();

  const handleWithdraw = async () => {
    if (!submission) return;

    Alert.alert("Withdraw Submission", "Are you sure you want to withdraw this submission?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Withdraw",
        style: "destructive",
        onPress: async () => {
          try {
            await updateSubmissionMutation.mutateAsync({
              id: submission.id,
              status: "withdrawn",
            });
            Alert.alert("Success", "Submission withdrawn", [
              {
                text: "OK",
                onPress: () => router.back(),
              },
            ]);
          } catch {
            Alert.alert("Error", "Failed to withdraw submission");
          }
        },
      },
    ]);
  };

  if (isLoading) {
    return (
      <ScreenContainer className="justify-center items-center">
        <ActivityIndicator size="large" color="#FF6B35" />
      </ScreenContainer>
    );
  }

  if (!submission) {
    return (
      <ScreenContainer className="justify-center items-center">
        <Text className="text-foreground text-lg">Submission not found</Text>
      </ScreenContainer>
    );
  }

  const statusColor =
    submission.status === "accepted"
      ? "bg-success"
      : submission.status === "rejected"
        ? "bg-error"
        : "bg-warning";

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
              <Text className="text-2xl font-bold text-foreground">Submission Details</Text>
            </View>
          </View>

          {/* Status Badge */}
          <View className={`${statusColor} rounded-2xl p-4 items-center`}>
            <Text className="text-white text-sm font-semibold capitalize">
              Status: {submission.status}
            </Text>
          </View>

          {/* Track Information */}
          <View className="bg-surface rounded-2xl p-4 border border-border gap-4">
            <View className="gap-2">
              <Text className="text-xs text-muted uppercase font-semibold">Track Title</Text>
              <Text className="text-xl font-bold text-foreground">{submission.title}</Text>
            </View>

            <View className="gap-2">
              <Text className="text-xs text-muted uppercase font-semibold">Genre</Text>
              <Text className="text-foreground">{submission.genre}</Text>
            </View>

            {submission.moods && (
              <View className="gap-2">
                <Text className="text-xs text-muted uppercase font-semibold">Moods</Text>
                <Text className="text-foreground">{submission.moods}</Text>
              </View>
            )}

            {submission.description && (
              <View className="gap-2">
                <Text className="text-xs text-muted uppercase font-semibold">Description</Text>
                <Text className="text-foreground">{submission.description}</Text>
              </View>
            )}
          </View>

          {/* Audio Player */}
          <View className="bg-surface rounded-2xl p-4 border border-border gap-3">
            <Text className="text-sm font-semibold text-foreground">Preview</Text>
            <Pressable
              onPress={() => setIsPlaying(!isPlaying)}
              className="flex-row items-center justify-center gap-3 bg-primary rounded-xl p-4 active:opacity-80"
            >
              <Text className="text-2xl">{isPlaying ? "⏸" : "▶"}</Text>
              <Text className="text-white font-semibold">
                {isPlaying ? "Pause" : "Play Track"}
              </Text>
            </Pressable>

            {submission.duration && (
              <View className="gap-1">
                <View className="bg-border rounded-full h-1" />
                <View className="flex-row justify-between">
                  <Text className="text-xs text-muted">0:00</Text>
                  <Text className="text-xs text-muted">
                    {Math.floor(submission.duration / 60)}:
                    {String(submission.duration % 60).padStart(2, "0")}
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Submission Metadata */}
          <View className="bg-surface rounded-2xl p-4 border border-border gap-3">
            <View className="flex-row justify-between">
              <View>
                <Text className="text-xs text-muted mb-1">Submitted</Text>
                <Text className="text-sm font-semibold text-foreground">
                  {new Date(submission.createdAt).toLocaleDateString()}
                </Text>
              </View>
              {submission.fileSize && (
                <View>
                  <Text className="text-xs text-muted mb-1">File Size</Text>
                  <Text className="text-sm font-semibold text-foreground">
                    {(submission.fileSize / 1024 / 1024).toFixed(2)} MB
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Actions */}
          {submission.status === "pending" && (
            <TouchableOpacity
              onPress={handleWithdraw}
              className="bg-error rounded-2xl p-4 active:opacity-80"
            >
              <Text className="text-white font-semibold text-center">Withdraw Submission</Text>
            </TouchableOpacity>
          )}

          {submission.status === "accepted" && (
            <View className="bg-success bg-opacity-20 rounded-2xl p-4 border border-success">
              <Text className="text-success font-semibold text-center">
                🎉 Congratulations! Your submission was accepted.
              </Text>
            </View>
          )}

          {submission.status === "rejected" && (
            <View className="bg-error bg-opacity-20 rounded-2xl p-4 border border-error">
              <Text className="text-error font-semibold text-center">
                This submission was not selected for this campaign.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
