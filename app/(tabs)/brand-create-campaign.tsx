import { ScrollView, Text, View, Pressable, TextInput } from "react-native";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

export default function BrandCreateCampaignScreen() {
  const colors = useColors();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    genre: "Electronic",
    contentType: "Reel",
    budget: "",
    paymentPerCreator: "",
    deadline: "",
    audience: "",
    country: "US",
  });

  const handleCreateCampaign = () => {
    console.log("Creating campaign:", formData);
  };

  const FormField = ({ label, value, onChangeText, placeholder }: any) => (
    <View className="mb-4">
      <Text className="text-sm font-semibold text-foreground mb-2">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        style={{
          backgroundColor: colors.surface,
          color: colors.foreground,
          borderRadius: 8,
          paddingHorizontal: 12,
          paddingVertical: 10,
          borderWidth: 1,
          borderColor: colors.border,
        }}
      />
    </View>
  );

  const SelectField = ({ label, options, value, onSelect }: any) => (
    <View className="mb-4">
      <Text className="text-sm font-semibold text-foreground mb-2">{label}</Text>
      <View className="flex-row gap-2 flex-wrap">
        {options.map((option: string) => (
          <Pressable
            key={option}
            onPress={() => onSelect(option)}
            style={({ pressed }) => [
              {
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 20,
                backgroundColor: value === option ? colors.primary : colors.surface,
                borderWidth: 1,
                borderColor: value === option ? colors.primary : colors.border,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text
              className={`text-sm font-semibold ${
                value === option ? "text-background" : "text-foreground"
              }`}
            >
              {option}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  return (
    <ScreenContainer className="p-4">
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text className="text-2xl font-bold text-foreground mb-6">Create Campaign</Text>

        {/* Campaign Info */}
        <Text className="text-lg font-semibold text-foreground mb-4">Campaign Information</Text>

        <FormField
          label="Campaign Name"
          value={formData.name}
          onChangeText={(text: string) => setFormData({ ...formData, name: text })}
          placeholder="e.g., Summer Vibes 2026"
        />

        <FormField
          label="Description"
          value={formData.description}
          onChangeText={(text: string) => setFormData({ ...formData, description: text })}
          placeholder="Describe your campaign..."
        />

        {/* Music Preferences */}
        <Text className="text-lg font-semibold text-foreground mb-4 mt-6">Music Preferences</Text>

        <SelectField
          label="Genre"
          options={["Electronic", "Hip-Hop", "Pop", "Rock", "Jazz", "Indie", "Other"]}
          value={formData.genre}
          onSelect={(genre: string) => setFormData({ ...formData, genre })}
        />

        {/* Content Type */}
        <Text className="text-lg font-semibold text-foreground mb-4 mt-6">Content Type</Text>

        <SelectField
          label="Select Format"
          options={["Reel", "TikTok", "Story", "Video"]}
          value={formData.contentType}
          onSelect={(contentType: string) => setFormData({ ...formData, contentType })}
        />

        {/* Budget */}
        <Text className="text-lg font-semibold text-foreground mb-4 mt-6">Budget</Text>

        <FormField
          label="Total Budget"
          value={formData.budget}
          onChangeText={(text: string) => setFormData({ ...formData, budget: text })}
          placeholder="e.g., 5000"
        />

        <FormField
          label="Payment Per Creator"
          value={formData.paymentPerCreator}
          onChangeText={(text: string) => setFormData({ ...formData, paymentPerCreator: text })}
          placeholder="e.g., 500"
        />

        {/* Timeline */}
        <Text className="text-lg font-semibold text-foreground mb-4 mt-6">Timeline</Text>

        <FormField
          label="Submission Deadline"
          value={formData.deadline}
          onChangeText={(text: string) => setFormData({ ...formData, deadline: text })}
          placeholder="e.g., 2026-04-15"
        />

        {/* Targeting */}
        <Text className="text-lg font-semibold text-foreground mb-4 mt-6">Targeting</Text>

        <FormField
          label="Audience Requirements"
          value={formData.audience}
          onChangeText={(text: string) => setFormData({ ...formData, audience: text })}
          placeholder="e.g., 18-35, Urban, Music Enthusiasts"
        />

        <SelectField
          label="Country"
          options={["US", "UK", "Canada", "Australia", "Global"]}
          value={formData.country}
          onSelect={(country: string) => setFormData({ ...formData, country })}
        />

        {/* Create Button */}
        <Pressable
          onPress={handleCreateCampaign}
          style={({ pressed }) => [
            {
              backgroundColor: colors.primary,
              paddingVertical: 16,
              borderRadius: 12,
              marginTop: 8,
              marginBottom: 24,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Text className="text-white text-center font-semibold text-base">Create Campaign</Text>
        </Pressable>
      </ScrollView>
    </ScreenContainer>
  );
}
