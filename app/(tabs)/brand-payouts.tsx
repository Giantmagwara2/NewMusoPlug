import { ScrollView, Text, View } from "react-native";
import { useState, useEffect } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

interface PayoutSummary {
  totalBudget: number;
  reservedBudget: number;
  paidCreators: number;
  pendingPayouts: number;
  remainingBalance: number;
}

interface Payout {
  id: number;
  artistName: string;
  campaignName: string;
  amount: number;
  status: "pending" | "paid" | "failed";
  dueDate: string;
}

export default function BrandPayoutsScreen() {
  const colors = useColors();
  const [summary] = useState<PayoutSummary>({
    totalBudget: 10000,
    reservedBudget: 7500,
    paidCreators: 12,
    pendingPayouts: 3500,
    remainingBalance: 2500,
  });

  const [payouts, setPayouts] = useState<Payout[]>([]);

  useEffect(() => {
    setPayouts([
      {
        id: 1,
        artistName: "Luna Beats",
        campaignName: "Summer Vibes",
        amount: 1500,
        status: "pending",
        dueDate: "2026-03-15",
      },
      {
        id: 2,
        artistName: "Alex Sound",
        campaignName: "Summer Vibes",
        amount: 1200,
        status: "pending",
        dueDate: "2026-03-15",
      },
      {
        id: 3,
        artistName: "Jazz Master",
        campaignName: "Indie Showcase",
        amount: 800,
        status: "paid",
        dueDate: "2026-03-10",
      },
    ]);
  }, []);

  const StatBox = ({ label, value, color }: { label: string; value: string | number; color: string }) => (
    <View
      className="flex-1 rounded-lg p-4 mr-3 mb-3"
      style={{ backgroundColor: color }}
    >
      <Text className="text-xs text-white/80 mb-1">{label}</Text>
      <Text className="text-xl font-bold text-white">{value}</Text>
    </View>
  );

  const PayoutCard = ({ payout }: { payout: Payout }) => (
    <View
      className="rounded-lg p-4 mb-3 flex-row justify-between items-center"
      style={{ backgroundColor: colors.surface }}
    >
      <View className="flex-1">
        <Text className="text-base font-semibold text-foreground">{payout.artistName}</Text>
        <Text className="text-sm text-muted">{payout.campaignName}</Text>
        <Text className="text-xs text-muted mt-1">Due: {payout.dueDate}</Text>
      </View>

      <View className="items-end">
        <Text className="text-lg font-bold text-foreground">${payout.amount}</Text>
        <View
          className="px-3 py-1 rounded-full mt-1"
          style={{
            backgroundColor:
              payout.status === "paid"
                ? colors.success
                : payout.status === "pending"
                  ? colors.warning
                  : colors.error,
          }}
        >
          <Text className="text-xs font-semibold text-background capitalize">{payout.status}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <ScreenContainer className="p-4">
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text className="text-2xl font-bold text-foreground mb-6">Payout Tracking</Text>

        {/* Summary Stats */}
        <Text className="text-lg font-semibold text-foreground mb-3">Budget Summary</Text>

        <View className="flex-row mb-3">
          <StatBox label="Total Budget" value={`$${summary.totalBudget}`} color={colors.primary} />
          <StatBox label="Reserved" value={`$${summary.reservedBudget}`} color="#FF6B35" />
        </View>

        <View className="flex-row mb-6">
          <StatBox label="Paid Creators" value={summary.paidCreators} color="#004E89" />
          <StatBox label="Remaining" value={`$${summary.remainingBalance}`} color={colors.success} />
        </View>

        {/* Pending Payouts */}
        <View
          className="rounded-lg p-4 mb-6"
          style={{ backgroundColor: colors.warning + "20" }}
        >
          <Text className="text-sm text-muted mb-1">Pending Payouts</Text>
          <Text className="text-2xl font-bold text-warning">${summary.pendingPayouts}</Text>
          <Text className="text-xs text-muted mt-2">Due within 7 days</Text>
        </View>

        {/* Payout List */}
        <Text className="text-lg font-semibold text-foreground mb-3">Recent Payouts</Text>

        {payouts.length > 0 ? (
          payouts.map((payout) => <PayoutCard key={payout.id} payout={payout} />)
        ) : (
          <View className="items-center justify-center py-8">
            <Text className="text-muted text-center">No payouts</Text>
          </View>
        )}

        {/* Payout Schedule Info */}
        <View
          className="rounded-lg p-4 mt-6 mb-6"
          style={{ backgroundColor: colors.surface }}
        >
          <Text className="text-sm font-semibold text-foreground mb-2">Payout Schedule</Text>
          <Text className="text-xs text-muted leading-relaxed">
            Creators are paid within 7 days of campaign completion. Payments are processed via Stripe Connect.
            You can track all payouts here.
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
