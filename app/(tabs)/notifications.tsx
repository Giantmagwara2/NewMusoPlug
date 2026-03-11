import { ScrollView, View, Text, Pressable, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useAuth } from '@/hooks/use-auth';
import { trpc } from '@/lib/trpc';

interface Notification {
  id: number;
  userId: number;
  type: string;
  title: string;
  body: string;
  data?: Record<string, any>;
  read: boolean;
  createdAt: Date;
}

export default function NotificationsScreen() {
  const colors = useColors();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const utils = trpc.useUtils();

  // Fetch notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoading(true);
        // This would call the tRPC endpoint
        // const data = await trpc.notifications.getNotifications.query();
        // setNotifications(data);
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchNotifications();
    }
  }, [user]);

  const handleMarkAsRead = async (notificationId: number) => {
    try {
      // Call tRPC endpoint to mark as read
      // await trpc.notifications.markAsRead.mutate({ notificationId });
      
      // Update local state
      setNotifications(
        notifications.map((n) =>
          n.id === notificationId ? { ...n, read: true } : n
        )
      );
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      // Call tRPC endpoint to mark all as read
      // await trpc.notifications.markAllAsRead.mutate();
      
      // Update local state
      setNotifications(notifications.map((n) => ({ ...n, read: true })));
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const handleClearAll = async () => {
    try {
      // Call tRPC endpoint to delete all notifications
      // await trpc.notifications.deleteAll.mutate();
      
      setNotifications([]);
    } catch (error) {
      console.error('Failed to clear notifications:', error);
    }
  };

  const filteredNotifications =
    filter === 'unread'
      ? notifications.filter((n) => !n.read)
      : notifications;

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getNotificationIcon = (type: string) => {
    const icons: Record<string, string> = {
      submission_approved: '✅',
      submission_rejected: '❌',
      campaign_application_accepted: '🎉',
      campaign_application_rejected: '📋',
      payment_success: '💰',
      campaign_invitation: '🎤',
      new_campaign: '🚀',
      new_submission: '📝',
      campaign_completed: '✨',
      payout_processed: '💳',
    };
    return icons[type] || '📢';
  };

  const getNotificationColor = (type: string) => {
    const colorMap: Record<string, string> = {
      submission_approved: colors.success,
      campaign_application_accepted: colors.success,
      payment_success: colors.success,
      payout_processed: colors.success,
      submission_rejected: colors.error,
      campaign_application_rejected: colors.error,
      campaign_invitation: colors.primary,
      new_campaign: colors.primary,
      new_submission: colors.primary,
      campaign_completed: colors.primary,
    };
    return colorMap[type] || colors.muted;
  };

  return (
    <ScreenContainer className="flex-1 bg-background">
      {/* Header */}
      <View className="px-6 py-4 border-b border-border">
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-2xl font-bold text-foreground">Notifications</Text>
          {unreadCount > 0 && (
            <View
              className="bg-error rounded-full px-3 py-1"
              style={{ backgroundColor: colors.error }}
            >
              <Text className="text-white text-sm font-semibold">{unreadCount}</Text>
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <View className="flex-row gap-2">
          <Pressable
            className="flex-1 py-2 px-3 rounded-lg border"
            style={{
              backgroundColor:
                filter === 'all' ? colors.primary : 'transparent',
              borderColor: colors.border,
            }}
            onPress={() => setFilter('all')}
          >
            <Text
              className="text-center font-semibold text-sm"
              style={{
                color: filter === 'all' ? '#ffffff' : colors.foreground,
              }}
            >
              All
            </Text>
          </Pressable>

          <Pressable
            className="flex-1 py-2 px-3 rounded-lg border"
            style={{
              backgroundColor:
                filter === 'unread' ? colors.primary : 'transparent',
              borderColor: colors.border,
            }}
            onPress={() => setFilter('unread')}
          >
            <Text
              className="text-center font-semibold text-sm"
              style={{
                color: filter === 'unread' ? '#ffffff' : colors.foreground,
              }}
            >
              Unread ({unreadCount})
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Notifications List */}
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {loading ? (
          <View className="flex-1 items-center justify-center py-12">
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : filteredNotifications.length === 0 ? (
          <View className="flex-1 items-center justify-center py-12 px-6">
            <Text className="text-4xl mb-4">📭</Text>
            <Text className="text-lg font-semibold text-foreground mb-2">
              {filter === 'unread'
                ? 'No unread notifications'
                : 'No notifications yet'}
            </Text>
            <Text className="text-sm text-muted text-center">
              {filter === 'unread'
                ? 'You\'re all caught up!'
                : 'Check back later for updates'}
            </Text>
          </View>
        ) : (
          <View className="px-4 py-4 gap-3">
            {filteredNotifications.map((notification) => (
              <Pressable
                key={notification.id}
                className="bg-surface rounded-lg p-4 border"
                style={{
                  borderColor: notification.read ? colors.border : colors.primary,
                  borderWidth: notification.read ? 1 : 2,
                }}
                onPress={() => handleMarkAsRead(notification.id)}
              >
                <View className="flex-row gap-3">
                  {/* Icon */}
                  <View className="w-12 h-12 rounded-full items-center justify-center" style={{
                    backgroundColor: getNotificationColor(notification.type),
                  }}>
                    <Text className="text-xl">
                      {getNotificationIcon(notification.type)}
                    </Text>
                  </View>

                  {/* Content */}
                  <View className="flex-1">
                    <View className="flex-row items-start justify-between">
                      <View className="flex-1">
                        <Text
                          className="font-bold text-foreground"
                          numberOfLines={1}
                        >
                          {notification.title}
                        </Text>
                        <Text
                          className="text-sm text-muted mt-1"
                          numberOfLines={2}
                        >
                          {notification.body}
                        </Text>
                      </View>

                      {!notification.read && (
                        <View
                          className="w-2 h-2 rounded-full ml-2 mt-1"
                          style={{ backgroundColor: colors.primary }}
                        />
                      )}
                    </View>

                    {/* Timestamp */}
                    <Text className="text-xs text-muted mt-2">
                      {new Date(notification.createdAt).toLocaleDateString(
                        'en-US',
                        {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        }
                      )}
                    </Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Footer Actions */}
      {notifications.length > 0 && (
        <View className="px-6 py-4 border-t border-border gap-2">
          <Pressable
            className="py-3 px-4 rounded-lg items-center"
            style={{ backgroundColor: colors.primary }}
            onPress={handleMarkAllAsRead}
          >
            <Text className="text-white font-semibold">Mark All as Read</Text>
          </Pressable>

          <Pressable
            className="py-3 px-4 rounded-lg items-center border"
            style={{ borderColor: colors.error }}
            onPress={handleClearAll}
          >
            <Text style={{ color: colors.error }} className="font-semibold">
              Clear All
            </Text>
          </Pressable>
        </View>
      )}
    </ScreenContainer>
  );
}
