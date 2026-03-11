import { View, Text, Pressable } from 'react-native';
import { useColors } from '@/hooks/use-colors';

interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const colors = useColors();

  return (
    <View className="flex-1 items-center justify-center px-6 py-12 gap-4">
      <Text className="text-6xl">{icon}</Text>
      <View className="gap-2 items-center">
        <Text className="text-xl font-bold text-foreground text-center">{title}</Text>
        <Text className="text-sm text-muted text-center leading-relaxed">
          {description}
        </Text>
      </View>

      {actionLabel && onAction && (
        <Pressable
          onPress={onAction}
          className="mt-4 px-6 py-3 rounded-lg"
          style={{ backgroundColor: colors.primary }}
        >
          <Text className="text-white font-semibold text-center">
            {actionLabel}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
