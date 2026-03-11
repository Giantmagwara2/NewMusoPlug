import { View, Text } from 'react-native';
import { useColors } from '@/hooks/use-colors';

interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

interface AnalyticsChartProps {
  title: string;
  data: ChartDataPoint[];
  type: 'bar' | 'line' | 'progress';
  maxValue?: number;
}

export function AnalyticsChart({
  title,
  data,
  type,
  maxValue,
}: AnalyticsChartProps) {
  const colors = useColors();
  const max = maxValue || Math.max(...data.map((d) => d.value), 1);

  return (
    <View className="bg-surface rounded-2xl p-4 border" style={{ borderColor: colors.border }}>
      <Text className="text-sm font-semibold text-foreground mb-4">{title}</Text>

      {type === 'bar' && (
        <View className="gap-3">
          {data.map((point, idx) => (
            <View key={idx} className="gap-1">
              <View className="flex-row justify-between items-center">
                <Text className="text-xs text-muted">{point.label}</Text>
                <Text className="text-sm font-semibold text-foreground">
                  {point.value}
                </Text>
              </View>
              <View className="h-2 bg-border rounded-full overflow-hidden">
                <View
                  className="h-full rounded-full"
                  style={{
                    width: `${(point.value / max) * 100}%`,
                    backgroundColor: point.color || colors.primary,
                  }}
                />
              </View>
            </View>
          ))}
        </View>
      )}

      {type === 'progress' && (
        <View className="gap-3">
          {data.map((point, idx) => (
            <View key={idx} className="gap-2">
              <View className="flex-row justify-between items-center">
                <Text className="text-sm text-foreground">{point.label}</Text>
                <Text className="text-sm font-bold text-foreground">
                  {Math.round((point.value / max) * 100)}%
                </Text>
              </View>
              <View className="h-3 bg-border rounded-full overflow-hidden">
                <View
                  className="h-full rounded-full"
                  style={{
                    width: `${(point.value / max) * 100}%`,
                    backgroundColor: point.color || colors.success,
                  }}
                />
              </View>
            </View>
          ))}
        </View>
      )}

      {type === 'line' && (
        <View className="gap-2">
          {data.map((point, idx) => (
            <View key={idx} className="flex-row justify-between items-center py-2 border-b border-border">
              <Text className="text-sm text-muted">{point.label}</Text>
              <Text className="text-sm font-semibold text-foreground">
                {point.value}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
