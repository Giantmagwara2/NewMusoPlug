import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";

export default function AdminDashboardScreen() {
  const router = useRouter();

  // Fetch admin dashboard stats
  const { data: stats, isLoading } = trpc.admin.getDashboardStats.useQuery();

  // Fetch users for moderation
  const { data: users = [] } = trpc.admin.getUsers.useQuery({
    limit: 10,
    offset: 0,
  });

  // Fetch transactions
  const { data: transactions = [] } = trpc.admin.getTransactions.useQuery({
    limit: 20,
    offset: 0,
  });

  if (isLoading) {
    return (
      <ScreenContainer className="justify-center items-center">
        <ActivityIndicator size="large" color="#FF6B35" />
      </ScreenContainer>
    );
  }

  const adminMenuItems = [
    { id: 1, title: "Users", icon: "👥", route: "admin-users" },
    { id: 2, title: "Campaigns", icon: "📢", route: "admin-campaigns" },
    { id: 3, title: "Submissions", icon: "📁", route: "admin-submissions" },
    { id: 4, title: "Payments", icon: "💳", route: "admin-payments" },
    { id: 5, title: "Analytics", icon: "📊", route: "admin-analytics" },
  ];

  return (
    <ScreenContainer className="p-4">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Admin Dashboard</Text>
            <Text className="text-sm text-muted">Platform control center</Text>
          </View>

          {/* Stats Cards */}
          <View className="gap-3">
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface rounded-2xl p-4 border border-border">
                <Text className="text-xs text-muted mb-1">Revenue</Text>
                <Text className="text-2xl font-bold text-foreground">
                  ${stats?.totalRevenue || 0}
                </Text>
              </View>
              <View className="flex-1 bg-surface rounded-2xl p-4 border border-border">
                <Text className="text-xs text-muted mb-1">Campaigns</Text>
                <Text className="text-2xl font-bold text-foreground">
                  {stats?.activeCampaigns || 0}
                </Text>
              </View>
            </View>
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface rounded-2xl p-4 border border-border">
                <Text className="text-xs text-muted mb-1">Artists</Text>
                <Text className="text-2xl font-bold text-foreground">
                  {stats?.totalArtists || 0}
                </Text>
              </View>
              <View className="flex-1 bg-surface rounded-2xl p-4 border border-border">
                <Text className="text-xs text-muted mb-1">Submissions</Text>
                <Text className="text-2xl font-bold text-foreground">
                  {stats?.totalSubmissions || 0}
                </Text>
              </View>
            </View>
          </View>

          {/* Quick Actions */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Management</Text>
            <View className="flex-row flex-wrap gap-2">
              {adminMenuItems.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => router.push(`./admin-${item.route}`)}
                  className="flex-1 min-w-[45%] bg-surface rounded-2xl p-4 border border-border items-center gap-2 active:opacity-80"
                >
                  <Text className="text-3xl">{item.icon}</Text>
                  <Text className="text-sm font-semibold text-foreground text-center">
                    {item.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Recent Users */}
          <View className="gap-3">
            <View className="flex-row justify-between items-center">
              <Text className="text-lg font-semibold text-foreground">Recent Users</Text>
              <TouchableOpacity
                onPress={() => router.push("./admin-users")}
                className="active:opacity-80"
              >
                <Text className="text-sm text-primary font-semibold">View All</Text>
              </TouchableOpacity>
            </View>
            {users.length === 0 ? (
              <View className="bg-surface rounded-2xl p-4 border border-border items-center">
                <Text className="text-muted">No users found</Text>
              </View>
            ) : (
              <FlatList
                data={users.slice(0, 5)}
                renderItem={({ item }) => (
                  <View className="bg-surface rounded-2xl p-4 border border-border mb-2">
                    <View className="flex-row justify-between items-center">
                      <View className="flex-1">
                        <Text className="text-foreground font-semibold">{item.name}</Text>
                        <Text className="text-xs text-muted mt-1">{item.email}</Text>
                      </View>
                      <View className="bg-primary px-3 py-1 rounded-full">
                        <Text className="text-white text-xs font-semibold capitalize">
                          {item.role}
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

          {/* Recent Transactions */}
          <View className="gap-3">
            <View className="flex-row justify-between items-center">
              <Text className="text-lg font-semibold text-foreground">Recent Transactions</Text>
              <TouchableOpacity
                onPress={() => router.push("./admin-payments")}
                className="active:opacity-80"
              >
                <Text className="text-sm text-primary font-semibold">View All</Text>
              </TouchableOpacity>
            </View>
            {transactions.length === 0 ? (
              <View className="bg-surface rounded-2xl p-4 border border-border items-center">
                <Text className="text-muted">No transactions found</Text>
              </View>
            ) : (
              <FlatList
                data={transactions.slice(0, 5)}
                renderItem={({ item }) => (
                  <View className="bg-surface rounded-2xl p-4 border border-border mb-2">
                    <View className="flex-row justify-between items-center">
                      <View className="flex-1">
                        <Text className="text-foreground font-semibold">
                          ${item.amount}
                        </Text>
                        <Text className="text-xs text-muted mt-1">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </Text>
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
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
