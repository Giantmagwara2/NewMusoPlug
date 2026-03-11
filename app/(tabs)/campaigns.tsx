import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  TextInput,
} from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";

export default function CampaignsScreen() {
  const router = useRouter();
  const [searchText, setSearchText] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);

  // Fetch active campaigns
  const { data: campaigns = [], isLoading } = trpc.campaigns.list.useQuery({
    limit: 50,
    offset: 0,
  });

  const genres = ["All", "Hip-Hop", "Pop", "Rock", "Electronic", "R&B", "Jazz", "Country"];

  // Filter campaigns based on search and genre
  const filteredCampaigns = campaigns.filter((campaign) => {
    const matchesSearch =
      campaign.title.toLowerCase().includes(searchText.toLowerCase()) ||
      campaign.description.toLowerCase().includes(searchText.toLowerCase());
    return matchesSearch;
  });

  const renderCampaignCard = ({ item }: { item: (typeof campaigns)[0] }) => (
    <TouchableOpacity
      onPress={() => router.push(`./campaign-detail?id=${item.id}`)}
      className="bg-surface rounded-2xl p-4 border border-border mb-3 active:opacity-80"
    >
      <View className="gap-2">
        <View className="flex-row justify-between items-start gap-2">
          <View className="flex-1">
            <Text className="text-lg font-semibold text-foreground">{item.title}</Text>
            <Text className="text-sm text-muted mt-1" numberOfLines={2}>
              {item.description}
            </Text>
          </View>
          <View className="bg-primary px-3 py-1 rounded-full">
            <Text className="text-white text-xs font-semibold">Active</Text>
          </View>
        </View>

        <View className="flex-row justify-between items-center mt-2 pt-2 border-t border-border">
          <View>
            <Text className="text-xs text-muted">Budget</Text>
            <Text className="text-sm font-semibold text-foreground">${item.budget}</Text>
          </View>
          <View>
            <Text className="text-xs text-muted">Spots</Text>
            <Text className="text-sm font-semibold text-foreground">
              {item.spotsFilled}/{item.spotsAvailable}
            </Text>
          </View>
          <View>
            <Text className="text-xs text-muted">Deadline</Text>
            <Text className="text-sm font-semibold text-foreground">
              {new Date(item.deadline).toLocaleDateString()}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <ScreenContainer className="p-4">
      <View className="gap-4 flex-1">
        {/* Header */}
        <View className="gap-2">
          <Text className="text-3xl font-bold text-foreground">Campaigns</Text>
          <Text className="text-sm text-muted">Browse available brand partnerships</Text>
        </View>

        {/* Search Bar */}
        <View className="bg-surface border border-border rounded-2xl px-4 py-3 flex-row items-center gap-2">
          <Text className="text-muted">🔍</Text>
          <TextInput
            placeholder="Search campaigns..."
            placeholderTextColor="#6B7280"
            value={searchText}
            onChangeText={setSearchText}
            className="flex-1 text-foreground"
          />
        </View>

        {/* Genre Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="gap-2">
          <View className="flex-row gap-2">
            {genres.map((genre) => (
              <TouchableOpacity
                key={genre}
                onPress={() => setSelectedGenre(genre === "All" ? null : genre)}
                className={`px-4 py-2 rounded-full border ${
                  selectedGenre === genre || (genre === "All" && !selectedGenre)
                    ? "bg-primary border-primary"
                    : "bg-surface border-border"
                }`}
              >
                <Text
                  className={`text-sm font-semibold ${
                    selectedGenre === genre || (genre === "All" && !selectedGenre)
                      ? "text-white"
                      : "text-foreground"
                  }`}
                >
                  {genre}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* Campaigns List */}
        {isLoading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#FF6B35" />
          </View>
        ) : filteredCampaigns.length === 0 ? (
          <View className="flex-1 justify-center items-center gap-2">
            <Text className="text-lg font-semibold text-foreground">No campaigns found</Text>
            <Text className="text-sm text-muted text-center">
              Try adjusting your search or check back later
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredCampaigns}
            renderItem={renderCampaignCard}
            keyExtractor={(item) => item.id.toString()}
            scrollEnabled={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}
      </View>
    </ScreenContainer>
  );
}
