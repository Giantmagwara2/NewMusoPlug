import { View, Text, Pressable } from 'react-native';
import { useColors } from '@/hooks/use-colors';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  actionLabel?: string;
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  actionLabel = 'Try Again',
}: ErrorStateProps) {
  const colors = useColors();

  return (
    <View className="flex-1 items-center justify-center px-6 py-12 gap-4">
      <Text className="text-5xl">⚠️</Text>
      <View className="gap-2 items-center">
        <Text className="text-lg font-bold text-foreground text-center">{title}</Text>
        <Text className="text-sm text-muted text-center leading-relaxed">
          {message}
        </Text>
      </View>

      {onRetry && (
        <Pressable
          onPress={onRetry}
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
