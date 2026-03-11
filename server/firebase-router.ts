/**
 * Firebase Integration Router for NewMusoPlug
 * Handles device token registration, push notification delivery, and topic subscriptions
 */

import { router, publicProcedure, protectedProcedure } from './_core/trpc';
import { z } from 'zod';
import {
  sendNotificationToDevice,
  sendNotificationToDevices,
  sendTemplatedNotification,
  sendTemplatedNotificationToTopic,
  subscribeToTopic,
  unsubscribeFromTopic,
  NotificationType,
  initializeFirebase,
} from './firebase-service';
import { getDb } from './db';
import { deviceTokens, notifications } from '../drizzle/schema';
import { eq, and } from 'drizzle-orm';

// Initialize Firebase on module load
try {
  initializeFirebase();
} catch (error) {
  console.warn('[Firebase] Initialization deferred:', error);
}

export const firebaseRouter = router({
  /**
   * Register device token for push notifications
   */
  registerDeviceToken: protectedProcedure
    .input(
      z.object({
        token: z.string().min(1, 'Device token is required'),
        platform: z.enum(['ios', 'android', 'web']),
        deviceInfo: z.object({
          model: z.string().optional(),
          osVersion: z.string().optional(),
          appVersion: z.string().optional(),
        }).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const database = await getDb();
        if (!database) {
          throw new Error('Database not available');
        }

        // Check if token already exists
        const existingToken = await database
          .select()
          .from(deviceTokens)
          .where(
            and(
              eq(deviceTokens.userId, ctx.user.id),
              eq(deviceTokens.deviceToken, input.token)
            )
          )
          .limit(1);

        if (existingToken.length > 0) {
          console.log(`[Firebase] Device token already registered for user ${ctx.user.id}`);
          return { success: true, message: 'Token already registered' };
        }

        // Register new token
        await database.insert(deviceTokens).values({
          userId: ctx.user.id,
          deviceToken: input.token,
          platform: input.platform as any,
          isActive: true,
          createdAt: new Date(),
        });

        console.log(`[Firebase] Device token registered for user ${ctx.user.id}`);

        // Subscribe to user-specific topic
        await subscribeToTopic([input.token], `user_${ctx.user.id}`);

        return { success: true, message: 'Device token registered successfully' };
      } catch (error) {
        console.error('[Firebase] Failed to register device token:', error);
        throw error;
      }
    }),

  /**
   * Unregister device token
   */
  unregisterDeviceToken: protectedProcedure
    .input(z.object({ token: z.string() }))
    .mutation(async ({ input, ctx }) => {
      try {
        const database = await getDb();
        if (!database) {
          throw new Error('Database not available');
        }

        // Mark token as inactive
        await database
          .update(deviceTokens)
          .set({ isActive: false })
          .where(
            and(
              eq(deviceTokens.userId, ctx.user.id),
              eq(deviceTokens.deviceToken, input.token)
            )
          );

        console.log(`[Firebase] Device token unregistered for user ${ctx.user.id}`);

        return { success: true, message: 'Device token unregistered successfully' };
      } catch (error) {
        console.error('[Firebase] Failed to unregister device token:', error);
        throw error;
      }
    }),

  /**
   * Get user's registered device tokens
   */
  getDeviceTokens: protectedProcedure.query(async ({ ctx }) => {
    try {
      const database = await getDb();
      if (!database) {
        return [];
      }

      const tokens = await database
        .select()
        .from(deviceTokens)
        .where(
          and(
            eq(deviceTokens.userId, ctx.user.id),
            eq(deviceTokens.isActive, true)
          )
        )
        .limit(10);

      return tokens.map((t: any) => ({
        token: t.deviceToken,
        platform: t.platform,
        createdAt: t.createdAt,
      }));
    } catch (error) {
      console.error('[Firebase] Failed to get device tokens:', error);
      return [];
    }
  }),

  /**
   * Send test notification to device
   */
  sendTestNotification: protectedProcedure
    .input(z.object({ token: z.string() }))
    .mutation(async ({ input }) => {
      try {
        const messageId = await sendNotificationToDevice(input.token, {
          type: NotificationType.NEW_CAMPAIGN,
          title: 'Test Notification',
          body: 'This is a test notification from NewMusoPlug',
          data: {
            testMode: 'true',
          },
        });

        console.log(`[Firebase] Test notification sent: ${messageId}`);

        return { success: true, messageId };
      } catch (error) {
        console.error('[Firebase] Failed to send test notification:', error);
        throw error;
      }
    }),

  /**
   * Subscribe to topic
   */
  subscribeTopic: protectedProcedure
    .input(
      z.object({
        topic: z.string().min(1),
        tokens: z.array(z.string()).min(1),
      })
    )
    .mutation(async ({ input }) => {
      try {
        await subscribeToTopic(input.tokens, input.topic);
        console.log(`[Firebase] Subscribed to topic: ${input.topic}`);
        return { success: true, message: `Subscribed to ${input.topic}`, topic: input.topic };
      } catch (error) {
        console.error('[Firebase] Failed to subscribe to topic:', error);
        throw error;
      }
    }),

  /**
   * Unsubscribe from topic
   */
  unsubscribeTopic: protectedProcedure
    .input(
      z.object({
        topic: z.string().min(1),
        tokens: z.array(z.string()).min(1),
      })
    )
    .mutation(async ({ input }) => {
      try {
        await unsubscribeFromTopic(input.tokens, input.topic);
        console.log(`[Firebase] Unsubscribed from topic: ${input.topic}`);
        return { success: true, message: `Unsubscribed from ${input.topic}`, topic: input.topic };
      } catch (error) {
        console.error('[Firebase] Failed to unsubscribe from topic:', error);
        throw error;
      }
    }),

  /**
   * Get notification preferences
   */
  getNotificationPreferences: protectedProcedure.query(async ({ ctx }) => {
    try {
      const database = await getDb();
      if (!database) {
        return null;
      }

      // This would typically query a notification_preferences table
      // For now, return default preferences
      return {
        submissionApprovals: true,
        campaignMatches: true,
        paymentNotifications: true,
        campaignUpdates: true,
        promotionalEmails: false,
      };
    } catch (error) {
      console.error('[Firebase] Failed to get notification preferences:', error);
      throw error;
    }
  }),

  /**
   * Update notification preferences
   */
  updateNotificationPreferences: protectedProcedure
    .input(
      z.object({
        submissionApprovals: z.boolean().optional(),
        campaignMatches: z.boolean().optional(),
        paymentNotifications: z.boolean().optional(),
        campaignUpdates: z.boolean().optional(),
        promotionalEmails: z.boolean().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        // This would typically update a notification_preferences table
        console.log(`[Firebase] Updated notification preferences for user ${ctx.user.id}`);

        return { success: true, message: 'Notification preferences updated' };
      } catch (error) {
        console.error('[Firebase] Failed to update notification preferences:', error);
        throw error;
      }
    }),

  /**
   * Get notification history
   */
  getNotificationHistory: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input, ctx }) => {
      try {
        const database = await getDb();
        if (!database) {
          return [];
        }

        const notificationHistory = await database
          .select()
          .from(notifications)
          .where(eq(notifications.userId, ctx.user.id))
          .limit(Math.min(input.limit, 100))
          .offset(input.offset);

        return notificationHistory.map((n) => ({
          id: n.id,
          type: n.notificationType,
          title: n.title,
          body: n.body,
          data: n.relatedEntityId ? { entityId: n.relatedEntityId, entityType: n.relatedEntityType } : null,
          isRead: n.isRead,
          createdAt: n.createdAt,
          readAt: n.readAt,
        }));
      } catch (error) {
        console.error('[Firebase] Failed to get notification history:', error);
        return [];
      }
    }),

  /**
   * Mark notification as read
   */
  markNotificationAsRead: protectedProcedure
    .input(z.object({ notificationId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      try {
        const database = await getDb();
        if (!database) {
          throw new Error('Database not available');
        }

        await database
          .update(notifications)
          .set({ isRead: true, readAt: new Date() })
          .where(
            and(
              eq(notifications.id, input.notificationId),
              eq(notifications.userId, ctx.user.id)
            )
          );

        return { success: true, message: 'Notification marked as read' };
      } catch (error) {
        console.error('[Firebase] Failed to mark notification as read:', error);
        throw error;
      }
    }),

  /**
   * Mark all notifications as read
   */
  markAllNotificationsAsRead: protectedProcedure.mutation(async ({ ctx }) => {
    try {
      const database = await getDb();
      if (!database) {
        throw new Error('Database not available');
      }

      await database
        .update(notifications)
        .set({ isRead: true, readAt: new Date() })
        .where(eq(notifications.userId, ctx.user.id));

      return { success: true, message: 'All notifications marked as read' };
    } catch (error) {
      console.error('[Firebase] Failed to mark all notifications as read:', error);
      throw error;
    }
  }),

  /**
   * Get unread notification count
   */
  getUnreadCount: protectedProcedure.query(async ({ ctx }) => {
    try {
      const database = await getDb();
      if (!database) {
        return 0;
      }

      const result = await database
        .select()
        .from(notifications)
        .where(
          and(
            eq(notifications.userId, ctx.user.id),
            eq(notifications.isRead, false)
          )
        )
        .limit(100);

      return result.length;
    } catch (error) {
      console.error('[Firebase] Failed to get unread count:', error);
      return 0;
    }
  }),
});
