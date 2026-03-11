import { ScrollView, Text, View, Pressable } from "react-native";
import { useState, useEffect } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";

interface User {
  id: number;
  email: string;
  role: "artist" | "brand" | "admin";
  status: "active" | "suspended" | "banned";
  createdAt: string;
  lastActive: string;
}

export default function AdminUsersScreen() {
  const colors = useColors();
  const [users, setUsers] = useState<User[]>([]);
  const [filter, setFilter] = useState<"all" | "active" | "suspended" | "banned">("all");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Mock data
  useEffect(() => {
    setUsers([
      {
        id: 1,
        email: "artist@example.com",
        role: "artist",
        status: "active",
        createdAt: "2026-01-15",
        lastActive: "2026-03-07",
      },
      {
        id: 2,
        email: "brand@example.com",
        role: "brand",
        status: "active",
        createdAt: "2026-01-20",
        lastActive: "2026-03-06",
      },
      {
        id: 3,
        email: "suspended@example.com",
        role: "artist",
        status: "suspended",
        createdAt: "2026-02-01",
        lastActive: "2026-02-28",
      },
    ]);
  }, []);

  const filteredUsers = users.filter((u) => filter === "all" || u.status === filter);

  const handleApproveUser = (userId: number) => {
    console.log(`Approve user ${userId}`);
  };

  const handleSuspendUser = (userId: number) => {
    console.log(`Suspend user ${userId}`);
  };

  const handleBanUser = (userId: number) => {
    console.log(`Ban user ${userId}`);
  };

  const UserCard = ({ user }: { user: User }) => (
    <Pressable
      onPress={() => setSelectedUser(user)}
      style={({ pressed }) => [
        {
          backgroundColor: colors.surface,
          borderRadius: 12,
          padding: 12,
          marginBottom: 12,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View className="flex-row justify-between items-start mb-2">
        <View className="flex-1">
          <Text className="text-base font-semibold text-foreground">{user.email}</Text>
          <Text className="text-sm text-muted capitalize">{user.role}</Text>
        </View>
        <View
          className={cn(
            "px-3 py-1 rounded-full",
            user.status === "active" && "bg-success",
            user.status === "suspended" && "bg-warning",
            user.status === "banned" && "bg-error"
          )}
        >
          <Text className="text-xs font-semibold text-background capitalize">{user.status}</Text>
        </View>
      </View>

      <Text className="text-xs text-muted mb-2">Joined: {user.createdAt}</Text>
      <Text className="text-xs text-muted mb-3">Last active: {user.lastActive}</Text>

      <View className="flex-row gap-2">
        {user.status !== "active" && (
          <Pressable
            onPress={() => handleApproveUser(user.id)}
            style={({ pressed }) => [
              {
                flex: 1,
                backgroundColor: colors.success,
                paddingVertical: 8,
                borderRadius: 8,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text className="text-white text-center text-sm font-semibold">Approve</Text>
          </Pressable>
        )}

        {user.status === "active" && (
          <Pressable
            onPress={() => handleSuspendUser(user.id)}
            style={({ pressed }) => [
              {
                flex: 1,
                backgroundColor: colors.warning,
                paddingVertical: 8,
                borderRadius: 8,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text className="text-white text-center text-sm font-semibold">Suspend</Text>
          </Pressable>
        )}

        <Pressable
          onPress={() => handleBanUser(user.id)}
          style={({ pressed }) => [
            {
              flex: 1,
              backgroundColor: colors.error,
              paddingVertical: 8,
              borderRadius: 8,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Text className="text-white text-center text-sm font-semibold">Ban</Text>
        </Pressable>
      </View>
    </Pressable>
  );

  return (
    <ScreenContainer className="p-4">
      <Text className="text-2xl font-bold text-foreground mb-4">User Management</Text>

      {/* Filter Tabs */}
      <View className="flex-row gap-2 mb-4">
        {(["all", "active", "suspended", "banned"] as const).map((f) => (
          <Pressable
            key={f}
            onPress={() => setFilter(f)}
            style={({ pressed }) => [
              {
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 20,
                backgroundColor: filter === f ? colors.primary : colors.surface,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text
              className={cn(
                "text-sm font-semibold capitalize",
                filter === f ? "text-background" : "text-foreground"
              )}
            >
              {f}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Users List */}
      <ScrollView showsVerticalScrollIndicator={false}>
        {filteredUsers.length > 0 ? (
          filteredUsers.map((user) => <UserCard key={user.id} user={user} />)
        ) : (
          <View className="items-center justify-center py-8">
            <Text className="text-muted text-center">No users found</Text>
          </View>
        )}
      </ScrollView>

      {/* User Detail Modal (simplified) */}
      {selectedUser && (
        <View
          className="absolute inset-0 bg-black/50 flex items-center justify-center"
          style={{ zIndex: 1000 }}
        >
          <View
            className="bg-background rounded-2xl p-6 w-4/5 max-w-sm"
            style={{ backgroundColor: colors.background }}
          >
            <Text className="text-xl font-bold text-foreground mb-4">User Details</Text>

            <Text className="text-sm text-muted mb-1">Email</Text>
            <Text className="text-base text-foreground mb-4">{selectedUser.email}</Text>

            <Text className="text-sm text-muted mb-1">Role</Text>
            <Text className="text-base text-foreground mb-4 capitalize">{selectedUser.role}</Text>

            <Text className="text-sm text-muted mb-1">Status</Text>
            <Text className="text-base text-foreground mb-4 capitalize">{selectedUser.status}</Text>

            <Pressable
              onPress={() => setSelectedUser(null)}
              style={({ pressed }) => [
                {
                  backgroundColor: colors.primary,
                  paddingVertical: 12,
                  borderRadius: 8,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text className="text-white text-center font-semibold">Close</Text>
            </Pressable>
          </View>
        </View>
      )}
    </ScreenContainer>
  );
}
