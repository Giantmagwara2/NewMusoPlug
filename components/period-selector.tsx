import { View, Text, Pressable } from 'react-native';
import { useColors } from '@/hooks/use-colors';

export type TimePeriod = '7d' | '30d' | '90d' | 'all';

interface PeriodSelectorProps {
  value: TimePeriod;
  onChange: (period: TimePeriod) => void;
}

const PERIODS: { value: TimePeriod; label: string }[] = [
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
  { value: '90d', label: '90 Days' },
  { value: 'all', label: 'All Time' },
];

export function PeriodSelector({ value, onChange }: PeriodSelectorProps) {
  const colors = useColors();

  return (
    <View className="flex-row gap-2 bg-surface rounded-2xl p-1 border" style={{ borderColor: colors.border }}>
      {PERIODS.map((period) => (
        <Pressable
          key={period.value}
          onPress={() => onChange(period.value)}
          className={`flex-1 py-2 px-3 rounded-xl items-center active:opacity-80 ${
            value === period.value ? 'bg-primary' : ''
          }`}
        >
          <Text
            className={`text-xs font-semibold ${
              value === period.value ? 'text-white' : 'text-foreground'
            }`}
          >
            {period.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
