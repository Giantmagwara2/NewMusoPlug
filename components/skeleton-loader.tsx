import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { useColors } from '@/hooks/use-colors';

interface SkeletonLoaderProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: any;
}

export function SkeletonLoader({
  width = '100%',
  height = 16,
  borderRadius = 8,
  style,
}: SkeletonLoaderProps) {
  const colors = useColors();
  const animationValue = useSharedValue(0);

  useEffect(() => {
    animationValue.value = withRepeat(
      withTiming(1, { duration: 1000 }),
      -1,
      true
    );
  }, [animationValue]);

  const animatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      animationValue.value,
      [0, 1],
      [0.3, 0.7],
      Extrapolate.CLAMP
    );

    return {
      opacity,
    };
  });

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.surface,
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

interface SkeletonCardProps {
  lines?: number;
  style?: any;
}

export function SkeletonCard({ lines = 3, style }: SkeletonCardProps) {
  return (
    <View className="bg-surface rounded-2xl p-4 border border-border gap-3" style={style}>
      <SkeletonLoader height={20} width="60%" borderRadius={4} />
      {Array.from({ length: lines }).map((_, idx) => (
        <SkeletonLoader
          key={idx}
          height={12}
          width={idx === lines - 1 ? '70%' : '100%'}
          borderRadius={4}
        />
      ))}
    </View>
  );
}
