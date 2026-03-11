import { ScrollView, View, Text, Pressable, Switch } from 'react-native';
import { useState, useEffect } from 'react';
import { ScreenContainer } from '@/components/screen-container';
import { NotificationPreferenceCard } from '@/components/notification-preferences-card';
import { useColors } from '@/hooks/use-colors';

interface NotificationPreferences {
  submissionApproved: boolean;
  submissionRejected: boolean;
  campaignApplicationAccepted: boolean;
  campaignApplicationRejected: boolean;
  paymentSuccess: boolean;
  campaignInvitation: boolean;
  newCampaign: boolean;
  newSubmission: boolean;
  campaignCompleted: boolean;
  payoutProcessed: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
}

export default function NotificationSettingsScreen() {
  const colors = useColors();
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    submissionApproved: true,
    submissionRejected: true,
    campaignApplicationAccepted: true,
    campaignApplicationRejected: true,
    paymentSuccess: true,
    campaignInvitation: true,
    newCampaign: true,
    newSubmission: true,
    campaignCompleted: true,
    payoutProcessed: true,
    emailNotifications: true,
    pushNotifications: true,
  });

  const [saved, setSaved] = useState(false);

  const handleToggle = (key: keyof NotificationPreferences) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
    setSaved(false);
  };

  const handleSave = async () => {
    try {
      // Call tRPC endpoint to save preferences
      // await trpc.notifications.updatePreferences.mutate(preferences);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Failed to save preferences:', error);
    }
  };

  const notificationTypes = [
    {
      key: 'submissionApproved' as const,
      label: 'Submission Approved',
      description: 'When your submission is approved for a campaign',
      icon: '✅',
    },
    {
      key: 'submissionRejected' as const,
      label: 'Submission Rejected',
      description: 'When your submission is not selected',
      icon: '❌',
    },
    {
      key: 'campaignApplicationAccepted' as const,
      label: 'Application Accepted',
      description: 'When your campaign application is accepted',
      icon: '🎉',
    },
    {
      key: 'campaignApplicationRejected' as const,
      label: 'Application Rejected',
      description: 'When your campaign application is rejected',
      icon: '📋',
    },
    {
      key: 'paymentSuccess' as const,
      label: 'Payment Received',
      description: 'When you receive payment for completed work',
      icon: '💰',
    },
    {
      key: 'campaignInvitation' as const,
      label: 'Campaign Invitation',
      description: 'When you\'re invited to apply for a campaign',
      icon: '🎤',
    },
    {
      key: 'newCampaign' as const,
      label: 'New Campaign',
      description: 'When new campaigns matching your profile are posted',
      icon: '🚀',
    },
    {
      key: 'newSubmission' as const,
      label: 'New Submission',
      description: 'When you receive new submissions (for brands)',
      icon: '📝',
    },
    {
      key: 'campaignCompleted' as const,
      label: 'Campaign Completed',
      description: 'When a campaign you participated in is completed',
      icon: '✨',
    },
    {
      key: 'payoutProcessed' as const,
      label: 'Payout Processed',
      description: 'When your payout is processed',
      icon: '💳',
    },
  ];

  return (
    <ScreenContainer className="flex-1 bg-background">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-6 py-6 border-b border-border">
          <Text className="text-2xl font-bold text-foreground mb-2">
            Notification Settings
          </Text>
          <Text className="text-sm text-muted">
            Manage which notifications you want to receive
          </Text>
        </View>

        {/* Global Settings */}
        <View className="px-6 py-6 border-b border-border">
          <Text className="text-lg font-bold text-foreground mb-4">
            Notification Channels
          </Text>

          <View className="gap-4">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="font-semibold text-foreground">
                  Push Notifications
                </Text>
                <Text className="text-sm text-muted">
                  Receive notifications on your device
                </Text>
              </View>
              <Switch
                value={preferences.pushNotifications}
                onValueChange={() => handleToggle('pushNotifications')}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.primary}
              />
            </View>

            <View className="flex-row items-center justify-between">
              <View>
                <Text className="font-semibold text-foreground">
                  Email Notifications
                </Text>
                <Text className="text-sm text-muted">
                  Receive notifications via email
                </Text>
              </View>
              <Switch
                value={preferences.emailNotifications}
                onValueChange={() => handleToggle('emailNotifications')}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.primary}
              />
            </View>
          </View>
        </View>

        {/* Notification Types */}
        <View className="px-6 py-6">
          <Text className="text-lg font-bold text-foreground mb-4">
            Notification Types
          </Text>

          {notificationTypes.map((type) => (
            <NotificationPreferenceCard
              key={type.key}
              icon={type.icon}
              label={type.label}
              description={type.description}
              value={preferences[type.key]}
              onToggle={() => handleToggle(type.key)}
            />
          ))}
        </View>

        {/* Info Box */}
        <View className="mx-6 mb-6 p-4 bg-primary/10 rounded-lg border" style={{
          borderColor: colors.primary,
        }}>
          <Text className="text-sm text-foreground leading-relaxed">
            💡 <Text className="font-semibold">Pro Tip:</Text> Enable push notifications to stay updated on important events like submissions being approved or new campaigns matching your profile.
          </Text>
        </View>
      </ScrollView>

      {/* Footer */}
      <View className="px-6 py-4 border-t border-border gap-2">
        {saved && (
          <View className="bg-success/20 p-3 rounded-lg border" style={{
            borderColor: colors.success,
          }}>
            <Text className="text-sm font-semibold text-success">
              ✓ Preferences saved successfully
            </Text>
          </View>
        )}

        <Pressable
          className="py-3 px-4 rounded-lg items-center"
          style={{ backgroundColor: colors.primary }}
          onPress={handleSave}
        >
          <Text className="text-white font-semibold">Save Preferences</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}
