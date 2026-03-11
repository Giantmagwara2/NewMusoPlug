import { View, Text, Switch, Pressable } from 'react-native';
import { useColors } from '@/hooks/use-colors';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

interface NotificationPreferenceCardProps {
  icon: string;
  label: string;
  description: string;
  value: boolean;
  onToggle: () => void;
  category?: string;
}

export function NotificationPreferenceCard({
  icon,
  label,
  description,
  value,
  onToggle,
  category,
}: NotificationPreferenceCardProps) {
  const colors = useColors();
  const scaleValue = useSharedValue(1);

  const handlePress = () => {
    scaleValue.value = withSpring(0.95, { damping: 10 });
    setTimeout(() => {
      scaleValue.value = withSpring(1, { damping: 10 });
      onToggle();
    }, 50);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleValue.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={handlePress}
        className="flex-row items-center justify-between p-4 bg-surface rounded-lg border mb-3"
        style={{ borderColor: colors.border }}
      >
        <View className="flex-1 flex-row items-center gap-3">
          <Text className="text-2xl">{icon}</Text>
          <View className="flex-1">
            {category && (
              <Text className="text-xs text-muted font-semibold uppercase mb-1">
                {category}
              </Text>
            )}
            <Text className="font-semibold text-foreground">{label}</Text>
            <Text className="text-xs text-muted mt-1 leading-relaxed">
              {description}
            </Text>
          </View>
        </View>

        <Switch
          value={value}
          onValueChange={onToggle}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor={colors.primary}
        />
      </Pressable>
    </Animated.View>
  );
}
