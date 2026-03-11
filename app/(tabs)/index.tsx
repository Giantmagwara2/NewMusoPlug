import { ScrollView, Text, View, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();

  // Fetch artist profile and submissions
  const { data: artistProfile } = trpc.profile.getArtist.useQuery(undefined, {
    enabled: !!user,
  });
  const { data: submissions = [] } = trpc.submissions.mySubmissions.useQuery(undefined, {
    enabled: !!user,
  });

  if (!user) {
    return (
      <ScreenContainer className="justify-center items-center">
        <Text className="text-foreground text-lg">Please log in to continue</Text>
      </ScreenContainer>
    );
  }

  const totalSubmissions = submissions.length;
  const acceptedCount = submissions.filter((s) => s.status === "accepted").length;
  const totalEarnings = typeof artistProfile?.totalEarnings === 'string' ? parseFloat(artistProfile.totalEarnings) : (artistProfile?.totalEarnings || 0);

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="gap-6">
          {/* Header */}
          <View className="items-start gap-2">
            <Text className="text-3xl font-bold text-foreground">Welcome</Text>
            <Text className="text-base text-muted">{user?.name || "Artist"}</Text>
          </View>

          {/* Stats Cards */}
          <View className="gap-3">
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface rounded-2xl p-4 border border-border">
                <Text className="text-sm text-muted mb-1">Submissions</Text>
                <Text className="text-2xl font-bold text-foreground">{totalSubmissions}</Text>
              </View>
              <View className="flex-1 bg-surface rounded-2xl p-4 border border-border">
                <Text className="text-sm text-muted mb-1">Accepted</Text>
                <Text className="text-2xl font-bold text-success">{acceptedCount}</Text>
              </View>
            </View>
            <View className="bg-surface rounded-2xl p-4 border border-border">
              <Text className="text-sm text-muted mb-1">Total Earnings</Text>
              <Text className="text-2xl font-bold text-foreground">${totalEarnings.toFixed(2)}</Text>
            </View>
          </View>

          {/* Quick Actions */}
          <View className="gap-3">
            <TouchableOpacity
              onPress={() => router.push("./submit-music")}
              className="bg-primary rounded-2xl p-4 active:opacity-80"
            >
              <Text className="text-white font-semibold text-center">Submit Music</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push("./campaigns")}
              className="bg-surface border border-border rounded-2xl p-4 active:opacity-80"
            >
              <Text className="text-foreground font-semibold text-center">Browse Campaigns</Text>
            </TouchableOpacity>
          </View>

          {/* Recent Submissions */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Recent Submissions</Text>
            {submissions.length === 0 ? (
              <View className="bg-surface rounded-2xl p-6 items-center gap-2 border border-border">
                <Text className="text-muted text-center">No submissions yet</Text>
                <Text className="text-sm text-muted text-center">
                  Start by uploading your first track
                </Text>
              </View>
            ) : (
              submissions.slice(0, 3).map((submission) => (
                <TouchableOpacity
                  key={submission.id}
                  onPress={() => router.push(`./submission-detail?id=${submission.id}`)}
                  className="bg-surface rounded-2xl p-4 border border-border active:opacity-80"
                >
                  <View className="flex-row justify-between items-start gap-3">
                    <View className="flex-1">
                      <Text className="text-foreground font-semibold">{submission.title}</Text>
                      <Text className="text-sm text-muted mt-1">{submission.genre}</Text>
                    </View>
                    <View
                      className={`px-3 py-1 rounded-full ${
                        submission.status === "accepted"
                          ? "bg-success"
                          : submission.status === "rejected"
                            ? "bg-error"
                            : "bg-warning"
                      }`}
                    >
                      <Text className="text-white text-xs font-semibold capitalize">
                        {submission.status}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
