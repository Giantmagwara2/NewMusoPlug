/**
 * Analytics Event Tracking Service for NewMusoPlug
 * Tracks user actions, engagement metrics, and platform analytics
 */

import { logAnalyticsEvent } from './db';

/**
 * Analytics event types
 */
export enum AnalyticsEventType {
  // User actions
  USER_SIGNUP = 'user_signup',
  USER_LOGIN = 'user_login',
  USER_LOGOUT = 'user_logout',
  PROFILE_UPDATED = 'profile_updated',
  PROFILE_VIEWED = 'profile_viewed',

  // Artist actions
  MUSIC_SUBMITTED = 'music_submitted',
  SUBMISSION_VIEWED = 'submission_viewed',
  SUBMISSION_APPROVED = 'submission_approved',
  SUBMISSION_REJECTED = 'submission_rejected',

  // Campaign actions
  CAMPAIGN_CREATED = 'campaign_created',
  CAMPAIGN_VIEWED = 'campaign_viewed',
  CAMPAIGN_APPLIED = 'campaign_applied',
  CAMPAIGN_COMPLETED = 'campaign_completed',
  CAMPAIGN_PAUSED = 'campaign_paused',
  CAMPAIGN_RESUMED = 'campaign_resumed',

  // Payment actions
  PAYMENT_INITIATED = 'payment_initiated',
  PAYMENT_COMPLETED = 'payment_completed',
  PAYMENT_FAILED = 'payment_failed',
  PAYOUT_PROCESSED = 'payout_processed',

  // Engagement
  NOTIFICATION_RECEIVED = 'notification_received',
  NOTIFICATION_CLICKED = 'notification_clicked',
  SEARCH_PERFORMED = 'search_performed',
  FILTER_APPLIED = 'filter_applied',

  // Admin actions
  USER_BANNED = 'user_banned',
  USER_APPROVED = 'user_approved',
  CAMPAIGN_MODERATED = 'campaign_moderated',
  SUBMISSION_FLAGGED = 'submission_flagged',
}

/**
 * Analytics event payload
 */
export interface AnalyticsEventPayload {
  type: AnalyticsEventType;
  userId: number;
  metadata?: Record<string, any>;
  timestamp?: Date;
}

/**
 * Event batch for bulk submission
 */
export interface EventBatch {
  events: AnalyticsEventPayload[];
  batchId: string;
  timestamp: Date;
}

/**
 * Analytics Service
 */
class AnalyticsService {
  private eventQueue: AnalyticsEventPayload[] = [];
  private batchSize = 10;
  private flushInterval = 30000; // 30 seconds
  private isProcessing = false;
  private batchId = 0;

  constructor() {
    // Start automatic flush interval
    this.startAutoFlush();
  }

  /**
   * Track an analytics event
   */
  async trackEvent(payload: AnalyticsEventPayload): Promise<void> {
    try {
      // Add timestamp if not provided
      if (!payload.timestamp) {
        payload.timestamp = new Date();
      }

      // Add to queue
      this.eventQueue.push(payload);

      console.log(`[Analytics] Event tracked: ${payload.type} (user: ${payload.userId})`);

      // Flush if batch size reached
      if (this.eventQueue.length >= this.batchSize) {
        await this.flush();
      }
    } catch (error) {
      console.error('[Analytics] Failed to track event:', error);
    }
  }

  /**
   * Track multiple events
   */
  async trackEvents(payloads: AnalyticsEventPayload[]): Promise<void> {
    for (const payload of payloads) {
      await this.trackEvent(payload);
    }
  }

  /**
   * Flush queued events to database
   */
  async flush(): Promise<void> {
    if (this.eventQueue.length === 0) {
      return;
    }

    if (this.isProcessing) {
      console.log('[Analytics] Already processing, skipping flush...');
      return;
    }

    this.isProcessing = true;
    const eventsToFlush = [...this.eventQueue];
    this.eventQueue = [];

    try {
      console.log(`[Analytics] Flushing ${eventsToFlush.length} events...`);

      for (const event of eventsToFlush) {
        try {
          await logAnalyticsEvent({
            userId: event.userId,
            eventType: event.type,
            eventData: event.metadata ? JSON.stringify(event.metadata) : null,
            createdAt: event.timestamp || new Date(),
          });
        } catch (error) {
          console.error('[Analytics] Failed to log event:', error);
          // Re-add to queue for retry
          this.eventQueue.push(event);
        }
      }

      console.log(`[Analytics] Flushed ${eventsToFlush.length - this.eventQueue.length} events`);
    } catch (error) {
      console.error('[Analytics] Flush failed:', error);
      // Re-add all events to queue
      this.eventQueue.unshift(...eventsToFlush);
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Start automatic flush interval
   */
  private startAutoFlush(): void {
    setInterval(() => {
      this.flush().catch((error) => {
        console.error('[Analytics] Auto-flush error:', error);
      });
    }, this.flushInterval);
  }

  /**
   * Get queue status
   */
  getStatus() {
    return {
      queuedEvents: this.eventQueue.length,
      isProcessing: this.isProcessing,
      batchSize: this.batchSize,
      flushInterval: this.flushInterval,
    };
  }

  /**
   * Get event count by type
   */
  getEventCounts(): Record<string, number> {
    const counts: Record<string, number> = {};

    for (const event of this.eventQueue) {
      counts[event.type] = (counts[event.type] || 0) + 1;
    }

    return counts;
  }
}

// Export singleton instance
export const analyticsService = new AnalyticsService();

/**
 * Helper functions for common analytics tracking
 */

export async function trackUserSignup(userId: number, metadata?: Record<string, any>) {
  return analyticsService.trackEvent({
    type: AnalyticsEventType.USER_SIGNUP,
    userId,
    metadata,
  });
}

export async function trackUserLogin(userId: number, metadata?: Record<string, any>) {
  return analyticsService.trackEvent({
    type: AnalyticsEventType.USER_LOGIN,
    userId,
    metadata,
  });
}

export async function trackMusicSubmission(userId: number, campaignId: number, submissionId: number) {
  return analyticsService.trackEvent({
    type: AnalyticsEventType.MUSIC_SUBMITTED,
    userId,
    metadata: { campaignId, submissionId, timestamp: new Date() },
  });
}

export async function trackCampaignCreated(userId: number, campaignId: number, budget: number) {
  return analyticsService.trackEvent({
    type: AnalyticsEventType.CAMPAIGN_CREATED,
    userId,
    metadata: { campaignId, budget, timestamp: new Date() },
  });
}

export async function trackCampaignViewed(userId: number, campaignId: number) {
  return analyticsService.trackEvent({
    type: AnalyticsEventType.CAMPAIGN_VIEWED,
    userId,
    metadata: { campaignId },
  });
}

export async function trackCampaignApplied(userId: number, campaignId: number) {
  return analyticsService.trackEvent({
    type: AnalyticsEventType.CAMPAIGN_APPLIED,
    userId,
    metadata: { campaignId },
  });
}

export async function trackPaymentCompleted(userId: number, amount: number, transactionId: number) {
  return analyticsService.trackEvent({
    type: AnalyticsEventType.PAYMENT_COMPLETED,
    userId,
    metadata: { amount, transactionId },
  });
}

export async function trackNotificationReceived(userId: number, notificationType: string) {
  return analyticsService.trackEvent({
    type: AnalyticsEventType.NOTIFICATION_RECEIVED,
    userId,
    metadata: { notificationType },
  });
}

export async function trackSearchPerformed(userId: number, query: string, resultCount: number) {
  return analyticsService.trackEvent({
    type: AnalyticsEventType.SEARCH_PERFORMED,
    userId,
    metadata: { query, resultCount },
  });
}

export async function trackFilterApplied(userId: number, filters: Record<string, any>) {
  return analyticsService.trackEvent({
    type: AnalyticsEventType.FILTER_APPLIED,
    userId,
    metadata: filters,
  });
}

export async function trackProfileViewed(userId: number, viewedUserId: number) {
  return analyticsService.trackEvent({
    type: AnalyticsEventType.PROFILE_VIEWED,
    userId,
    metadata: { viewedUserId },
  });
}

export async function trackSubmissionApproved(userId: number, submissionId: number, campaignId: number) {
  return analyticsService.trackEvent({
    type: AnalyticsEventType.SUBMISSION_APPROVED,
    userId,
    metadata: { submissionId, campaignId },
  });
}

export async function trackCampaignCompleted(userId: number, campaignId: number, totalSpent: number) {
  return analyticsService.trackEvent({
    type: AnalyticsEventType.CAMPAIGN_COMPLETED,
    userId,
    metadata: { campaignId, totalSpent },
  });
}
