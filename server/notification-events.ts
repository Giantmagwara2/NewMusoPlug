import * as db from "./db";

// Notification type constants
export enum NotificationType {
  SUBMISSION_APPROVED = "SUBMISSION_APPROVED",
  SUBMISSION_REJECTED = "SUBMISSION_REJECTED",
  CAMPAIGN_ACCEPTED = "CAMPAIGN_ACCEPTED",
  CAMPAIGN_REJECTED = "CAMPAIGN_REJECTED",
  PAYMENT_CONFIRMED = "PAYMENT_CONFIRMED",
  NEW_CAMPAIGN = "NEW_CAMPAIGN",
  SYSTEM_ALERT = "SYSTEM_ALERT",
  APPLICATION_RECEIVED = "APPLICATION_RECEIVED",
  ARTIST_SELECTED = "ARTIST_SELECTED",
  PAYOUT_PROCESSED = "PAYOUT_PROCESSED",
}

// Notification template system
const notificationTemplates: Record<NotificationType, (data: any) => { title: string; body: string }> = {
  [NotificationType.SUBMISSION_APPROVED]: (data) => ({
    title: "Submission Approved! 🎉",
    body: `Your submission "${data.submissionTitle}" has been approved and is now visible to brands.`,
  }),

  [NotificationType.SUBMISSION_REJECTED]: (data) => ({
    title: "Submission Review",
    body: `Your submission "${data.submissionTitle}" was not approved. Please review our guidelines and try again.`,
  }),

  [NotificationType.CAMPAIGN_ACCEPTED]: (data) => ({
    title: "Campaign Accepted! 🎵",
    body: `Your application for "${data.campaignName}" has been accepted. You'll be notified about next steps.`,
  }),

  [NotificationType.CAMPAIGN_REJECTED]: (data) => ({
    title: "Campaign Application Update",
    body: `Your application for "${data.campaignName}" was not selected. Check out other campaigns!`,
  }),

  [NotificationType.PAYMENT_CONFIRMED]: (data) => ({
    title: "Payment Confirmed ✓",
    body: `Payment of $${data.amount} has been successfully processed.`,
  }),

  [NotificationType.NEW_CAMPAIGN]: (data) => ({
    title: "New Campaign Available 📢",
    body: `A new campaign "${data.campaignName}" matching your genre is now available.`,
  }),

  [NotificationType.SYSTEM_ALERT]: (data) => ({
    title: "System Alert",
    body: data.message,
  }),

  [NotificationType.APPLICATION_RECEIVED]: (data) => ({
    title: "New Application Received",
    body: `${data.artistName} applied to your campaign "${data.campaignName}".`,
  }),

  [NotificationType.ARTIST_SELECTED]: (data) => ({
    title: "Artist Selected! 🌟",
    body: `You've been selected for "${data.campaignName}". Check your inbox for details.`,
  }),

  [NotificationType.PAYOUT_PROCESSED]: (data) => ({
    title: "Payout Processed ✓",
    body: `Your payout of $${data.amount} has been processed and should arrive within 2-3 business days.`,
  }),
};

// Create and send notification
export async function sendNotification(
  userId: number,
  notificationType: NotificationType,
  data: any,
  relatedEntityId?: number,
  relatedEntityType?: string
) {
  try {
    const template = notificationTemplates[notificationType];
    if (!template) {
      console.error(`[Notifications] Unknown notification type: ${notificationType}`);
      return;
    }

    const { title, body } = template(data);

    // Create notification in database
    await db.createNotification({
      userId,
      title,
      body,
      notificationType,
      relatedEntityId,
      relatedEntityType,
      isRead: false,
    });

    // Get user device tokens for push notifications
    const deviceTokens = await db.getUserDeviceTokens(userId);
    if (deviceTokens.length > 0) {
      // Send push notifications to all devices
      for (const token of deviceTokens) {
        await sendPushNotification(token.deviceToken, title, body, {
          notificationType,
          relatedEntityId,
          relatedEntityType,
        });
      }
    }

    console.log(`[Notifications] Sent ${notificationType} to user ${userId}`);
  } catch (error) {
    console.error(`[Notifications] Failed to send notification:`, error);
  }
}

// Send push notification to device
async function sendPushNotification(
  deviceToken: string,
  title: string,
  body: string,
  data: any
) {
  try {
    // This will be implemented with Firebase Cloud Messaging
    // For now, we'll log the notification
    console.log(`[Push] Sending to ${deviceToken}: ${title}`);
    // TODO: Integrate with Firebase Cloud Messaging
  } catch (error) {
    console.error(`[Push] Failed to send push notification:`, error);
  }
}

// Event handlers for different platform actions

export async function onSubmissionApproved(submissionId: number, submissionTitle: string, artistId: number) {
  await sendNotification(
    artistId,
    NotificationType.SUBMISSION_APPROVED,
    { submissionTitle },
    submissionId,
    "submission"
  );
}

export async function onSubmissionRejected(submissionId: number, submissionTitle: string, artistId: number) {
  await sendNotification(
    artistId,
    NotificationType.SUBMISSION_REJECTED,
    { submissionTitle },
    submissionId,
    "submission"
  );
}

export async function onApplicationAccepted(
  applicationId: number,
  campaignName: string,
  artistId: number,
  campaignId: number
) {
  await sendNotification(
    artistId,
    NotificationType.CAMPAIGN_ACCEPTED,
    { campaignName },
    applicationId,
    "application"
  );
}

export async function onApplicationRejected(
  applicationId: number,
  campaignName: string,
  artistId: number,
  campaignId: number
) {
  await sendNotification(
    artistId,
    NotificationType.CAMPAIGN_REJECTED,
    { campaignName },
    applicationId,
    "application"
  );
}

export async function onPaymentSucceeded(userId: number, amount: number, transactionId: number) {
  await sendNotification(
    userId,
    NotificationType.PAYMENT_CONFIRMED,
    { amount: amount.toFixed(2) },
    transactionId,
    "transaction"
  );
}

export async function onNewCampaignAvailable(
  userId: number,
  campaignId: number,
  campaignName: string
) {
  await sendNotification(
    userId,
    NotificationType.NEW_CAMPAIGN,
    { campaignName },
    campaignId,
    "campaign"
  );
}

export async function onApplicationReceived(
  brandId: number,
  campaignId: number,
  campaignName: string,
  artistId: number,
  artistName: string,
  applicationId: number
) {
  await sendNotification(
    brandId,
    NotificationType.APPLICATION_RECEIVED,
    { artistName, campaignName },
    applicationId,
    "application"
  );
}

export async function onArtistSelected(
  artistId: number,
  campaignId: number,
  campaignName: string,
  applicationId: number
) {
  await sendNotification(
    artistId,
    NotificationType.ARTIST_SELECTED,
    { campaignName },
    applicationId,
    "application"
  );
}

export async function onPayoutProcessed(artistId: number, amount: number, payoutId: number) {
  await sendNotification(
    artistId,
    NotificationType.PAYOUT_PROCESSED,
    { amount: amount.toFixed(2) },
    payoutId,
    "payout"
  );
}

export async function sendSystemAlert(userId: number, message: string) {
  await sendNotification(
    userId,
    NotificationType.SYSTEM_ALERT,
    { message },
    undefined,
    "system"
  );
}
