import { Pressable, Text, View } from 'react-native';
import { useColors } from '@/hooks/use-colors';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  icon?: string;
  loading?: boolean;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  icon,
  loading = false,
}: ButtonProps) {
  const colors = useColors();

  const handlePress = async () => {
    if (!disabled && !loading) {
      if (Platform.OS !== 'web') {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      onPress();
    }
  };

  const getBackgroundColor = () => {
    if (disabled) return colors.border;
    switch (variant) {
      case 'primary':
        return colors.primary;
      case 'secondary':
        return colors.surface;
      case 'outline':
        return 'transparent';
      case 'danger':
        return colors.error;
      default:
        return colors.primary;
    }
  };

  const getTextColor = () => {
    if (disabled) return colors.muted;
    switch (variant) {
      case 'primary':
      case 'danger':
        return '#FFFFFF';
      case 'secondary':
      case 'outline':
        return colors.foreground;
      default:
        return '#FFFFFF';
    }
  };

  const getPadding = () => {
    switch (size) {
      case 'small':
        return 'px-4 py-2';
      case 'medium':
        return 'px-6 py-3';
      case 'large':
        return 'px-6 py-4';
      default:
        return 'px-6 py-3';
    }
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || loading}
      style={({ pressed }) => ({
        opacity: pressed ? 0.8 : 1,
        backgroundColor: getBackgroundColor(),
        borderColor: variant === 'outline' ? colors.primary : undefined,
        borderWidth: variant === 'outline' ? 2 : 0,
      })}
      className={`rounded-lg items-center justify-center flex-row gap-2 ${getPadding()}`}
    >
      {loading ? (
        <Text className="text-lg">⏳</Text>
      ) : icon ? (
        <Text className="text-lg">{icon}</Text>
      ) : null}
      <Text
        className="font-semibold text-center"
        style={{ color: getTextColor() }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
