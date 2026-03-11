import { ScrollView, Text, View, Pressable } from "react-native";
import { useState, useEffect } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";

interface Submission {
  id: number;
  artistName: string;
  title: string;
  genre: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  fileSize: string;
}

export default function AdminSubmissionsScreen() {
  const colors = useColors();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [filter, setFilter] = useState<"pending" | "approved" | "rejected">("pending");
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);

  // Mock data
  useEffect(() => {
    setSubmissions([
      {
        id: 1,
        artistName: "Alex Sound",
        title: "Summer Dreams",
        genre: "Electronic",
        status: "pending",
        createdAt: "2026-03-07",
        fileSize: "4.2 MB",
      },
      {
        id: 2,
        artistName: "Luna Beats",
        title: "Midnight Vibes",
        genre: "Hip-Hop",
        status: "pending",
        createdAt: "2026-03-06",
        fileSize: "3.8 MB",
      },
      {
        id: 3,
        artistName: "Jazz Master",
        title: "Smooth Jazz",
        genre: "Jazz",
        status: "approved",
        createdAt: "2026-03-05",
        fileSize: "5.1 MB",
      },
    ]);
  }, []);

  const filteredSubmissions = submissions.filter((s) => s.status === filter);

  const handleApproveSubmission = (submissionId: number) => {
    console.log(`Approve submission ${submissionId}`);
  };

  const handleRejectSubmission = (submissionId: number) => {
    console.log(`Reject submission ${submissionId}`);
  };

  const SubmissionCard = ({ submission }: { submission: Submission }) => (
    <Pressable
      onPress={() => setSelectedSubmission(submission)}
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
          <Text className="text-base font-semibold text-foreground">{submission.title}</Text>
          <Text className="text-sm text-muted">{submission.artistName}</Text>
        </View>
        <View
          className={cn(
            "px-3 py-1 rounded-full",
            submission.status === "pending" && "bg-warning",
            submission.status === "approved" && "bg-success",
            submission.status === "rejected" && "bg-error"
          )}
        >
          <Text className="text-xs font-semibold text-background capitalize">{submission.status}</Text>
        </View>
      </View>

      <View className="flex-row justify-between mb-3">
        <View>
          <Text className="text-xs text-muted">Genre</Text>
          <Text className="text-sm font-semibold text-foreground">{submission.genre}</Text>
        </View>
        <View>
          <Text className="text-xs text-muted">File Size</Text>
          <Text className="text-sm font-semibold text-foreground">{submission.fileSize}</Text>
        </View>
        <View>
          <Text className="text-xs text-muted">Submitted</Text>
          <Text className="text-sm font-semibold text-foreground">{submission.createdAt}</Text>
        </View>
      </View>

      {submission.status === "pending" && (
        <View className="flex-row gap-2">
          <Pressable
            onPress={() => handleApproveSubmission(submission.id)}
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
            onPress={() => handleRejectSubmission(submission.id)}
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
    </Pressable>
  );

  return (
    <ScreenContainer className="p-4">
      <Text className="text-2xl font-bold text-foreground mb-4">Submission Moderation</Text>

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

      {/* Submissions List */}
      <ScrollView showsVerticalScrollIndicator={false}>
        {filteredSubmissions.length > 0 ? (
          filteredSubmissions.map((submission) => (
            <SubmissionCard key={submission.id} submission={submission} />
          ))
        ) : (
          <View className="items-center justify-center py-8">
            <Text className="text-muted text-center">No submissions to moderate</Text>
          </View>
        )}
      </ScrollView>

      {/* Submission Detail Modal */}
      {selectedSubmission && (
        <View
          className="absolute inset-0 bg-black/50 flex items-center justify-center"
          style={{ zIndex: 1000 }}
        >
          <View
            className="bg-background rounded-2xl p-6 w-4/5 max-w-sm"
            style={{ backgroundColor: colors.background }}
          >
            <Text className="text-xl font-bold text-foreground mb-4">Submission Details</Text>

            <Text className="text-sm text-muted mb-1">Title</Text>
            <Text className="text-base text-foreground mb-4">{selectedSubmission.title}</Text>

            <Text className="text-sm text-muted mb-1">Artist</Text>
            <Text className="text-base text-foreground mb-4">{selectedSubmission.artistName}</Text>

            <Text className="text-sm text-muted mb-1">Genre</Text>
            <Text className="text-base text-foreground mb-4">{selectedSubmission.genre}</Text>

            <Text className="text-sm text-muted mb-1">File Size</Text>
            <Text className="text-base text-foreground mb-4">{selectedSubmission.fileSize}</Text>

            <Pressable
              onPress={() => setSelectedSubmission(null)}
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
