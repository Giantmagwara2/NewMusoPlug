/**
 * Firebase Cloud Messaging service for NewMusoPlug
 * Handles push notifications for artists, brands, and admins
 */

import * as admin from 'firebase-admin';

// Initialize Firebase Admin SDK (requires FIREBASE_SERVICE_ACCOUNT_KEY env var)
let firebaseApp: admin.app.App | null = null;

export function initializeFirebase() {
  if (firebaseApp) return;

  try {
    const serviceAccount = JSON.parse(
      process.env.FIREBASE_SERVICE_ACCOUNT_KEY || '{}'
    );

    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: process.env.FIREBASE_PROJECT_ID,
    });

    console.log('Firebase initialized successfully');
  } catch (error) {
    console.error('Failed to initialize Firebase:', error);
    throw new Error('Firebase initialization failed');
  }
}

export function getFirebaseApp(): admin.app.App {
  if (!firebaseApp) {
    initializeFirebase();
  }
  return firebaseApp!;
}

/**
 * Notification types
 */
export enum NotificationType {
  SUBMISSION_APPROVED = 'submission_approved',
  SUBMISSION_REJECTED = 'submission_rejected',
  CAMPAIGN_APPLICATION_ACCEPTED = 'campaign_application_accepted',
  CAMPAIGN_APPLICATION_REJECTED = 'campaign_application_rejected',
  PAYMENT_SUCCESS = 'payment_success',
  CAMPAIGN_INVITATION = 'campaign_invitation',
  NEW_CAMPAIGN = 'new_campaign',
  NEW_SUBMISSION = 'new_submission',
  CAMPAIGN_COMPLETED = 'campaign_completed',
  PAYOUT_PROCESSED = 'payout_processed',
}

/**
 * Notification payload
 */
export interface NotificationPayload {
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, string>;
  icon?: string;
  badge?: string;
  sound?: string;
  clickAction?: string;
}

/**
 * Send notification to single device
 */
export async function sendNotificationToDevice(
  deviceToken: string,
  payload: NotificationPayload
): Promise<string> {
  try {
    const app = getFirebaseApp();
    const messaging = admin.messaging(app);

    const message = {
      notification: {
        title: payload.title,
        body: payload.body,
        imageUrl: payload.icon,
      },
      data: {
        type: payload.type,
        ...payload.data,
      },
      token: deviceToken,
      android: {
        priority: 'high' as const,
        notification: {
          sound: payload.sound || 'default',
          channelId: 'default',
          clickAction: payload.clickAction,
        },
      },
      apns: {
        payload: {
          aps: {
            alert: {
              title: payload.title,
              body: payload.body,
            },
            sound: payload.sound || 'default',
            badge: 1,
          },
        },
      },
      webpush: {
        notification: {
          title: payload.title,
          body: payload.body,
          icon: payload.icon,
          badge: payload.badge,
          tag: payload.type,
        },
        data: {
          type: payload.type,
          ...payload.data,
        },
      },
    };

    const response = await messaging.send(message as any);
    return response;
  } catch (error) {
    console.error('Failed to send notification:', error);
    throw error;
  }
}

/**
 * Send notification to multiple devices
 */
export async function sendNotificationToDevices(
  deviceTokens: string[],
  payload: NotificationPayload
): Promise<admin.messaging.BatchResponse> {
  try {
    const app = getFirebaseApp();
    const messaging = admin.messaging(app);

    const messages = deviceTokens.map((token) => ({
      notification: {
        title: payload.title,
        body: payload.body,
        imageUrl: payload.icon,
      },
      data: {
        type: payload.type,
        ...payload.data,
      },
      token,
      android: {
        priority: 'high' as const,
        notification: {
          sound: payload.sound || 'default',
          channelId: 'default',
        },
      },
      apns: {
        payload: {
          aps: {
            alert: {
              title: payload.title,
              body: payload.body,
            },
            sound: payload.sound || 'default',
            badge: 1,
          },
        },
      },
    }));

    const response = await (messaging as any).sendAll(messages);
    return response;
  } catch (error) {
    console.error('Failed to send batch notifications:', error);
    throw error;
  }
}

/**
 * Send notification to topic
 */
export async function sendNotificationToTopic(
  topic: string,
  payload: NotificationPayload
): Promise<string> {
  try {
    const app = getFirebaseApp();
    const messaging = admin.messaging(app);

    const message = {
      notification: {
        title: payload.title,
        body: payload.body,
        imageUrl: payload.icon,
      },
      data: {
        type: payload.type,
        ...payload.data,
      },
      topic,
      android: {
        priority: 'high' as const,
        notification: {
          sound: payload.sound || 'default',
          channelId: 'default',
        },
      },
      apns: {
        payload: {
          aps: {
            alert: {
              title: payload.title,
              body: payload.body,
            },
            sound: payload.sound || 'default',
          },
        },
      },
    };

    const response = await messaging.send(message as any);
    return response;
  } catch (error) {
    console.error('Failed to send topic notification:', error);
    throw error;
  }
}

/**
 * Subscribe device to topic
 */
export async function subscribeToTopic(
  deviceTokens: string[],
  topic: string
): Promise<any> {
  try {
    const app = getFirebaseApp();
    const messaging = admin.messaging(app);

    const response = await messaging.subscribeToTopic(deviceTokens, topic);
    return response;
  } catch (error) {
    console.error('Failed to subscribe to topic:', error);
    throw error;
  }
}

/**
 * Unsubscribe device from topic
 */
export async function unsubscribeFromTopic(
  deviceTokens: string[],
  topic: string
): Promise<any> {
  try {
    const app = getFirebaseApp();
    const messaging = admin.messaging(app);

    const response = await messaging.unsubscribeFromTopic(deviceTokens, topic);
    return response;
  } catch (error) {
    console.error('Failed to unsubscribe from topic:', error);
    throw error;
  }
}

/**
 * Notification templates
 */
export const notificationTemplates = {
  [NotificationType.SUBMISSION_APPROVED]: (data: any) => ({
    title: 'Submission Approved! 🎉',
    body: `Your submission "${data.submissionTitle}" has been approved for the campaign "${data.campaignTitle}".`,
    data: {
      submissionId: data.submissionId,
      campaignId: data.campaignId,
    },
  }),

  [NotificationType.SUBMISSION_REJECTED]: (data: any) => ({
    title: 'Submission Not Selected',
    body: `Your submission "${data.submissionTitle}" was not selected for the campaign "${data.campaignTitle}".`,
    data: {
      submissionId: data.submissionId,
      campaignId: data.campaignId,
    },
  }),

  [NotificationType.CAMPAIGN_APPLICATION_ACCEPTED]: (data: any) => ({
    title: 'Application Accepted! 🎵',
    body: `Your application to "${data.campaignTitle}" has been accepted. You'll earn $${data.paymentAmount}.`,
    data: {
      applicationId: data.applicationId,
      campaignId: data.campaignId,
    },
  }),

  [NotificationType.CAMPAIGN_APPLICATION_REJECTED]: (data: any) => ({
    title: 'Application Status Update',
    body: `Your application to "${data.campaignTitle}" was not selected at this time.`,
    data: {
      applicationId: data.applicationId,
      campaignId: data.campaignId,
    },
  }),

  [NotificationType.PAYMENT_SUCCESS]: (data: any) => ({
    title: 'Payment Received! 💰',
    body: `You've received $${data.amount} for your work on "${data.campaignTitle}".`,
    data: {
      transactionId: data.transactionId,
      campaignId: data.campaignId,
    },
  }),

  [NotificationType.CAMPAIGN_INVITATION]: (data: any) => ({
    title: 'Campaign Invitation 🎤',
    body: `You've been invited to apply for "${data.campaignTitle}". Budget: $${data.budget}.`,
    data: {
      campaignId: data.campaignId,
    },
  }),

  [NotificationType.NEW_CAMPAIGN]: (data: any) => ({
    title: 'New Campaign Available 🚀',
    body: `A new ${data.genre} campaign is available: "${data.campaignTitle}". Budget: $${data.budget}.`,
    data: {
      campaignId: data.campaignId,
    },
  }),

  [NotificationType.NEW_SUBMISSION]: (data: any) => ({
    title: 'New Submission Received 📝',
    body: `New submission for your campaign "${data.campaignTitle}" from ${data.artistName}.`,
    data: {
      submissionId: data.submissionId,
      campaignId: data.campaignId,
    },
  }),

  [NotificationType.CAMPAIGN_COMPLETED]: (data: any) => ({
    title: 'Campaign Completed! ✅',
    body: `Your campaign "${data.campaignTitle}" has been completed successfully.`,
    data: {
      campaignId: data.campaignId,
    },
  }),

  [NotificationType.PAYOUT_PROCESSED]: (data: any) => ({
    title: 'Payout Processed 💳',
    body: `Your payout of $${data.amount} has been processed and will arrive in 1-3 business days.`,
    data: {
      payoutId: data.payoutId,
    },
  }),
};

/**
 * Send templated notification
 */
export async function sendTemplatedNotification(
  deviceToken: string,
  type: NotificationType,
  data: any
): Promise<string> {
  const template = notificationTemplates[type];

  if (!template) {
    throw new Error(`Unknown notification type: ${type}`);
  }

  const payload = template(data);

  return sendNotificationToDevice(deviceToken, {
    type,
    ...payload,
    sound: 'default',
  });
}

/**
 * Send templated notification to multiple devices
 */
export async function sendTemplatedNotificationToDevices(
  deviceTokens: string[],
  type: NotificationType,
  data: any
): Promise<admin.messaging.BatchResponse> {
  const template = notificationTemplates[type];

  if (!template) {
    throw new Error(`Unknown notification type: ${type}`);
  }

  const payload = template(data);

  return sendNotificationToDevices(deviceTokens, {
    type,
    ...payload,
    sound: 'default',
  });
}

/**
 * Send templated notification to topic
 */
export async function sendTemplatedNotificationToTopic(
  topic: string,
  type: NotificationType,
  data: any
): Promise<string> {
  const template = notificationTemplates[type];

  if (!template) {
    throw new Error(`Unknown notification type: ${type}`);
  }

  const payload = template(data);

  return sendNotificationToTopic(topic, {
    type,
    ...payload,
    sound: 'default',
  });
}
