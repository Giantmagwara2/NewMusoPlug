import { ScrollView, View, Text, Pressable, Image } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

interface OnboardingStep {
  id: number;
  icon: string;
  title: string;
  description: string;
  color: string;
}

const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 1,
    icon: '🎵',
    title: 'Submit Your Music',
    description: 'Upload your best tracks and let brands discover your talent',
    color: '#FF6B35',
  },
  {
    id: 2,
    icon: '🎯',
    title: 'Browse Campaigns',
    description: 'Find brand campaigns that match your style and apply directly',
    color: '#004E89',
  },
  {
    id: 3,
    icon: '💰',
    title: 'Earn Money',
    description: 'Get paid when your music is selected for brand campaigns',
    color: '#F7B801',
  },
  {
    id: 4,
    icon: '📊',
    title: 'Track Progress',
    description: 'Monitor your submissions, earnings, and success rate in real-time',
    color: '#22C55E',
  },
];

export default function OnboardingScreen() {
  const colors = useColors();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const scaleValue = useSharedValue(1);

  const handleNext = () => {
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      router.push('./(tabs)/');
    }
  };

  const handleSkip = () => {
    router.push('./(tabs)/');
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleValue.value }],
  }));

  const step = ONBOARDING_STEPS[currentStep];

  return (
    <ScreenContainer className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 justify-between px-6 py-8 gap-8">
          {/* Progress Indicator */}
          <View className="gap-4">
            <View className="flex-row gap-2">
              {ONBOARDING_STEPS.map((_, idx) => (
                <View
                  key={idx}
                  className="flex-1 h-1 rounded-full"
                  style={{
                    backgroundColor:
                      idx <= currentStep ? colors.primary : colors.border,
                  }}
                />
              ))}
            </View>

            <View className="flex-row justify-between items-center">
              <Text className="text-xs font-semibold text-muted">
                Step {currentStep + 1} of {ONBOARDING_STEPS.length}
              </Text>
              <Pressable onPress={handleSkip}>
                <Text className="text-xs font-semibold text-primary">Skip</Text>
              </Pressable>
            </View>
          </View>

          {/* Content */}
          <Animated.View style={animatedStyle} className="items-center gap-6">
            <Text className="text-7xl">{step.icon}</Text>

            <View className="gap-3 items-center">
              <Text className="text-3xl font-bold text-foreground text-center">
                {step.title}
              </Text>
              <Text className="text-base text-muted text-center leading-relaxed">
                {step.description}
              </Text>
            </View>
          </Animated.View>

          {/* Feature Highlights */}
          <View className="gap-3">
            {currentStep === 0 && (
              <>
                <View className="flex-row gap-3 p-3 bg-surface rounded-lg border" style={{ borderColor: colors.border }}>
                  <Text className="text-xl">📱</Text>
                  <View className="flex-1">
                    <Text className="text-sm font-semibold text-foreground">
                      Easy Upload
                    </Text>
                    <Text className="text-xs text-muted">
                      Drag & drop or tap to select files
                    </Text>
                  </View>
                </View>
                <View className="flex-row gap-3 p-3 bg-surface rounded-lg border" style={{ borderColor: colors.border }}>
                  <Text className="text-xl">🏷️</Text>
                  <View className="flex-1">
                    <Text className="text-sm font-semibold text-foreground">
                      Rich Metadata
                    </Text>
                    <Text className="text-xs text-muted">
                      Add genre, mood, and description
                    </Text>
                  </View>
                </View>
              </>
            )}

            {currentStep === 1 && (
              <>
                <View className="flex-row gap-3 p-3 bg-surface rounded-lg border" style={{ borderColor: colors.border }}>
                  <Text className="text-xl">🔍</Text>
                  <View className="flex-1">
                    <Text className="text-sm font-semibold text-foreground">
                      Smart Filters
                    </Text>
                    <Text className="text-xs text-muted">
                      Find campaigns matching your style
                    </Text>
                  </View>
                </View>
                <View className="flex-row gap-3 p-3 bg-surface rounded-lg border" style={{ borderColor: colors.border }}>
                  <Text className="text-xl">⚡</Text>
                  <View className="flex-1">
                    <Text className="text-sm font-semibold text-foreground">
                      One-Click Apply
                    </Text>
                    <Text className="text-xs text-muted">
                      Apply to campaigns instantly
                    </Text>
                  </View>
                </View>
              </>
            )}

            {currentStep === 2 && (
              <>
                <View className="flex-row gap-3 p-3 bg-surface rounded-lg border" style={{ borderColor: colors.border }}>
                  <Text className="text-xl">💳</Text>
                  <View className="flex-1">
                    <Text className="text-sm font-semibold text-foreground">
                      Secure Payments
                    </Text>
                    <Text className="text-xs text-muted">
                      Fast and secure payment processing
                    </Text>
                  </View>
                </View>
                <View className="flex-row gap-3 p-3 bg-surface rounded-lg border" style={{ borderColor: colors.border }}>
                  <Text className="text-xl">📈</Text>
                  <View className="flex-1">
                    <Text className="text-sm font-semibold text-foreground">
                      Grow Your Income
                    </Text>
                    <Text className="text-xs text-muted">
                      Earn more as you build your portfolio
                    </Text>
                  </View>
                </View>
              </>
            )}

            {currentStep === 3 && (
              <>
                <View className="flex-row gap-3 p-3 bg-surface rounded-lg border" style={{ borderColor: colors.border }}>
                  <Text className="text-xl">📊</Text>
                  <View className="flex-1">
                    <Text className="text-sm font-semibold text-foreground">
                      Real-Time Analytics
                    </Text>
                    <Text className="text-xs text-muted">
                      Track submissions and earnings
                    </Text>
                  </View>
                </View>
                <View className="flex-row gap-3 p-3 bg-surface rounded-lg border" style={{ borderColor: colors.border }}>
                  <Text className="text-xl">🎖️</Text>
                  <View className="flex-1">
                    <Text className="text-sm font-semibold text-foreground">
                      Build Your Reputation
                    </Text>
                    <Text className="text-xs text-muted">
                      Increase your visibility and trust
                    </Text>
                  </View>
                </View>
              </>
            )}
          </View>

          {/* Buttons */}
          <View className="gap-3">
            <Pressable
              onPress={handleNext}
              className="py-4 px-6 rounded-lg items-center active:opacity-80"
              style={{ backgroundColor: colors.primary }}
            >
              <Text className="text-white font-semibold text-center">
                {currentStep === ONBOARDING_STEPS.length - 1
                  ? 'Get Started'
                  : 'Next'}
              </Text>
            </Pressable>

            {currentStep > 0 && (
              <Pressable
                onPress={() => setCurrentStep(currentStep - 1)}
                className="py-3 px-6 rounded-lg items-center active:opacity-80 bg-surface border"
                style={{ borderColor: colors.border }}
              >
                <Text className="text-foreground font-semibold">Back</Text>
              </Pressable>
            )}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
