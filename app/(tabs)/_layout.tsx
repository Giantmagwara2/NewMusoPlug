import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Platform } from "react-native";
import { useColors } from "@/hooks/use-colors";

export default function TabLayout() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "web" ? 12 : Math.max(insets.bottom, 8);
  const tabBarHeight = 56 + bottomPadding;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.tint,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          paddingTop: 8,
          paddingBottom: bottomPadding,
          height: tabBarHeight,
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          borderTopWidth: 0.5,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="campaigns"
        options={{
          title: "Campaigns",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="paperplane.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="submit-music"
        options={{
          title: "Submit",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="chevron.right" color={color} />,
        }}
      />
      <Tabs.Screen
        name="submission-detail"
        options={{
          href: null,
          title: "Submission",
        }}
      />
      <Tabs.Screen
        name="analytics"
        options={{
          title: "Analytics",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="chevron.right" color={color} />,
        }}
      />
      <Tabs.Screen
        name="payment-history"
        options={{
          href: null,
          title: "Payments",
        }}
      />
      <Tabs.Screen
        name="admin-dashboard"
        options={{
          href: null,
          title: "Admin",
        }}
      />
      <Tabs.Screen
        name="campaign-detail"
        options={{
          href: null,
          title: "Campaign",
        }}
      />
      <Tabs.Screen
        name="brand-home"
        options={{
          href: null,
          title: "Brand Home",
        }}
      />
      <Tabs.Screen
        name="brand-create-campaign"
        options={{
          href: null,
          title: "Create Campaign",
        }}
      />
      <Tabs.Screen
        name="brand-applications"
        options={{
          href: null,
          title: "Applications",
        }}
      />
      <Tabs.Screen
        name="brand-campaigns"
        options={{
          href: null,
          title: "Campaigns",
        }}
      />
      <Tabs.Screen
        name="brand-payouts"
        options={{
          href: null,
          title: "Payouts",
        }}
      />
      <Tabs.Screen
        name="admin-users"
        options={{
          href: null,
          title: "Users",
        }}
      />
      <Tabs.Screen
        name="admin-campaigns"
        options={{
          href: null,
          title: "Campaigns",
        }}
      />
      <Tabs.Screen
        name="admin-submissions"
        options={{
          href: null,
          title: "Submissions",
        }}
      />
    </Tabs>
  );
}
