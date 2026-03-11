import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  ProgressBarAndroid,
  Platform,
} from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";

export default function SubmitMusicScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("");
  const [moods, setMoods] = useState("");
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    size: number;
    uri: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const createSubmissionMutation = trpc.submissions.create.useMutation();
  const generateUploadUrlMutation = trpc.files.generateUploadUrl.useMutation();
  const verifyUploadMutation = trpc.files.verifyUpload.useMutation();

  const genres = [
    "Hip-Hop",
    "Pop",
    "Rock",
    "Electronic",
    "R&B",
    "Jazz",
    "Country",
    "Indie",
    "Classical",
    "Other",
  ];
  const moodOptions = ["Happy", "Sad", "Energetic", "Calm", "Aggressive", "Romantic"];

  const handlePickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["audio/mpeg", "audio/wav", "audio/flac"],
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        
        // Basic validation
        const maxSize = 25 * 1024 * 1024; // 25MB
        if ((asset.size || 0) > maxSize) {
          Alert.alert("Invalid File", "File size exceeds 25MB limit");
          return;
        }

        setSelectedFile({
          name: asset.name,
          size: asset.size || 0,
          uri: asset.uri,
        });
      }
    } catch (error) {
      Alert.alert("Error", "Failed to pick file");
    }
  };

  const uploadFileToS3 = async (fileUri: string, presignedUrl: string, fileType: string) => {
    try {
      // Read file as base64
      const base64 = await FileSystem.readAsStringAsync(fileUri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Convert base64 to blob
      const binaryString = atob(base64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: fileType });

      // Upload to S3 using presigned URL
      const response = await fetch(presignedUrl, {
        method: "PUT",
        headers: {
          "Content-Type": fileType,
        },
        body: blob,
      });

      if (!response.ok) {
        throw new Error(`Upload failed with status ${response.status}`);
      }

      setUploadProgress(100);
      return true;
    } catch (error) {
      console.error("S3 upload error:", error);
      throw error;
    }
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert("Error", "Please enter a track title");
      return;
    }
    if (!genre) {
      Alert.alert("Error", "Please select a genre");
      return;
    }
    if (!selectedFile) {
      Alert.alert("Error", "Please select an audio file");
      return;
    }

    setIsSubmitting(true);
    setUploadProgress(0);
    
    try {
      // Step 1: Generate presigned URL
      setUploadProgress(20);
      const uploadUrlResult = await generateUploadUrlMutation.mutateAsync({
        fileName: selectedFile.name,
        fileType: "audio/mpeg",
        fileSize: selectedFile.size,
      });

      // Step 2: Upload file to S3
      setUploadProgress(40);
      await uploadFileToS3(selectedFile.uri, uploadUrlResult.uploadUrl, "audio/mpeg");

      // Step 3: Verify upload
      setUploadProgress(80);
      await verifyUploadMutation.mutateAsync({
        fileKey: uploadUrlResult.fileKey,
      });

      // Step 4: Create submission record
      setUploadProgress(90);
      await createSubmissionMutation.mutateAsync({
        title,
        genre,
        moods,
        description,
        trackFile: uploadUrlResult.fileKey,
      });

      setUploadProgress(100);
      Alert.alert("Success", "Your music has been submitted!");
      router.push("/(tabs)");
    } catch (error) {
      Alert.alert("Error", error instanceof Error ? error.message : "Failed to submit music");
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Submit Music</Text>
            <Text className="text-base text-muted">Share your track with brands</Text>
          </View>

          {/* Title Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Track Title *</Text>
            <TextInput
              className="border border-border rounded-lg px-4 py-3 text-foreground bg-surface"
              placeholder="Enter track title"
              placeholderTextColor="#687076"
              value={title}
              onChangeText={setTitle}
              editable={!isSubmitting}
            />
          </View>

          {/* Genre Selection */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Genre *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="gap-2">
              {genres.map((g) => (
                <TouchableOpacity
                  key={g}
                  onPress={() => setGenre(g)}
                  disabled={isSubmitting}
                  className={`px-4 py-2 rounded-full ${
                    genre === g ? "bg-primary" : "bg-surface border border-border"
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      genre === g ? "text-background" : "text-foreground"
                    }`}
                  >
                    {g}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Moods Selection */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Moods</Text>
            <View className="flex-row flex-wrap gap-2">
              {moodOptions.map((mood) => (
                <TouchableOpacity
                  key={mood}
                  onPress={() => {
                    const moodArray = moods.split(",").filter(Boolean);
                    if (moodArray.includes(mood)) {
                      setMoods(moodArray.filter((m) => m !== mood).join(","));
                    } else {
                      setMoods([...moodArray, mood].join(","));
                    }
                  }}
                  disabled={isSubmitting}
                  className={`px-3 py-2 rounded-full ${
                    moods.includes(mood) ? "bg-primary" : "bg-surface border border-border"
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      moods.includes(mood) ? "text-background" : "text-foreground"
                    }`}
                  >
                    {mood}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Description */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Description</Text>
            <TextInput
              className="border border-border rounded-lg px-4 py-3 text-foreground bg-surface h-24"
              placeholder="Describe your track"
              placeholderTextColor="#687076"
              value={description}
              onChangeText={setDescription}
              multiline
              editable={!isSubmitting}
            />
          </View>

          {/* File Selection */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Audio File *</Text>
            {selectedFile ? (
              <View className="bg-surface border border-primary rounded-lg p-4">
                <Text className="text-sm font-medium text-foreground">{selectedFile.name}</Text>
                <Text className="text-xs text-muted mt-1">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                </Text>
                <TouchableOpacity
                  onPress={() => setSelectedFile(null)}
                  disabled={isSubmitting}
                  className="mt-2"
                >
                  <Text className="text-sm text-primary font-medium">Change File</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                onPress={handlePickFile}
                disabled={isSubmitting}
                className="border-2 border-dashed border-primary rounded-lg p-6 items-center justify-center"
              >
                <Text className="text-base font-semibold text-primary">Select Audio File</Text>
                <Text className="text-xs text-muted mt-2">MP3, WAV, FLAC (Max 25MB)</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Upload Progress */}
          {isSubmitting && uploadProgress > 0 && (
            <View className="gap-2">
              <View className="flex-row justify-between items-center">
                <Text className="text-sm font-medium text-foreground">Uploading...</Text>
                <Text className="text-sm font-medium text-primary">{Math.round(uploadProgress)}%</Text>
              </View>
              {Platform.OS === "android" ? (
                <ProgressBarAndroid
                  styleAttr="Horizontal"
                  indeterminate={false}
                  progress={uploadProgress / 100}
                  color="#00D9FF"
                />
              ) : (
                <View className="h-2 bg-surface rounded-full overflow-hidden">
                  <View
                    className="h-full bg-primary"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </View>
              )}
            </View>
          )}

          {/* Submit Button */}
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={isSubmitting}
            className={`py-4 rounded-lg items-center justify-center ${
              isSubmitting ? "bg-muted" : "bg-primary"
            }`}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-base font-bold text-background">Submit Music</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
