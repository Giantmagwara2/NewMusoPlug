import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";

export default function PaymentHistoryScreen() {
  const { user } = useAuth();

  // Fetch payment history
  const { data: payments = [], isLoading } = trpc.payments.getPaymentHistory.useQuery(
    { limit: 50, offset: 0 },
    { enabled: !!user }
  );

  // Fetch promotion packages
  const { data: packages = [] } = trpc.payments.getPromotionPackages.useQuery();

  if (!user) {
    return (
      <ScreenContainer className="justify-center items-center">
        <Text className="text-foreground text-lg">Please log in to view payments</Text>
      </ScreenContainer>
    );
  }

  const totalSpent = payments.reduce((sum, p) => sum + parseFloat(p.amount || "0"), 0);
  const completedPayments = payments.filter((p) => p.status === "completed").length;

  return (
    <ScreenContainer className="p-4">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Payments</Text>
            <Text className="text-sm text-muted">Manage your transactions</Text>
          </View>

          {/* Summary Cards */}
          <View className="gap-3">
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface rounded-2xl p-4 border border-border">
                <Text className="text-xs text-muted mb-1">Total Spent</Text>
                <Text className="text-2xl font-bold text-foreground">${totalSpent.toFixed(2)}</Text>
              </View>
              <View className="flex-1 bg-surface rounded-2xl p-4 border border-border">
                <Text className="text-xs text-muted mb-1">Completed</Text>
                <Text className="text-2xl font-bold text-success">{completedPayments}</Text>
              </View>
            </View>
          </View>

          {/* Promotion Packages */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Promotion Packages</Text>
            <FlatList
              data={packages}
              renderItem={({ item }) => (
                <TouchableOpacity className="bg-surface rounded-2xl p-4 border border-border mb-3 active:opacity-80">
                  <View className="flex-row justify-between items-start gap-3">
                    <View className="flex-1">
                      <Text className="text-lg font-semibold text-foreground">{item.name}</Text>
                      <Text className="text-sm text-muted mt-1">{item.features}</Text>
                    </View>
                    <View className="items-end gap-2">
                      <Text className="text-lg font-bold text-primary">${item.price}</Text>
                      <TouchableOpacity className="bg-primary rounded-lg px-3 py-1 active:opacity-80">
                        <Text className="text-white text-xs font-semibold">Buy</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
            />
          </View>

          {/* Payment History */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Transaction History</Text>

            {isLoading ? (
              <View className="justify-center items-center py-8">
                <ActivityIndicator size="large" color="#FF6B35" />
              </View>
            ) : payments.length === 0 ? (
              <View className="bg-surface rounded-2xl p-6 items-center gap-2 border border-border">
                <Text className="text-muted text-center">No transactions yet</Text>
                <Text className="text-sm text-muted text-center">
                  Purchase a promotion package to get started
                </Text>
              </View>
            ) : (
              <FlatList
                data={payments}
                renderItem={({ item }) => (
                  <View className="bg-surface rounded-2xl p-4 border border-border mb-3">
                    <View className="flex-row justify-between items-start gap-3">
                      <View className="flex-1">
                        <Text className="text-foreground font-semibold">
                          ${item.amount}
                        </Text>
                        <Text className="text-xs text-muted mt-1">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </Text>
                        {item.paymentMethod && (
                          <Text className="text-xs text-muted mt-1">
                            via {item.paymentMethod}
                          </Text>
                        )}
                      </View>
                      <View
                        className={`px-3 py-1 rounded-full ${
                          item.status === "completed"
                            ? "bg-success"
                            : item.status === "pending"
                              ? "bg-warning"
                              : "bg-error"
                        }`}
                      >
                        <Text className="text-white text-xs font-semibold capitalize">
                          {item.status}
                        </Text>
                      </View>
                    </View>
                  </View>
                )}
                keyExtractor={(item) => item.id.toString()}
                scrollEnabled={false}
              />
            )}
          </View>

          {/* Payment Methods */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Payment Methods</Text>
            <TouchableOpacity className="bg-surface rounded-2xl p-4 border border-border flex-row items-center gap-3 active:opacity-80">
              <Text className="text-3xl">💳</Text>
              <View className="flex-1">
                <Text className="text-foreground font-semibold">Add Payment Method</Text>
                <Text className="text-xs text-muted mt-1">Visa, Mastercard, or Bank Transfer</Text>
              </View>
              <Text className="text-lg text-muted">→</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
