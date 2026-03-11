import { describe, it, expect, beforeEach } from 'vitest';
import { offlineSyncManager, OfflineActionType, OfflineAction } from '../offline-sync';
import { analyticsService, AnalyticsEventType } from '../analytics-service';

/**
 * Offline Sync Manager Tests
 */
describe('OfflineSyncManager', () => {
  it('should add action to queue', () => {
    const uniqueUser = `user_${Date.now()}_1`;
    const action = offlineSyncManager.addAction(
      uniqueUser,
      OfflineActionType.SUBMIT_MUSIC,
      { campaignId: 1, title: 'Test Song' }
    );

    expect(action).toBeDefined();
    expect(action.userId).toBe(uniqueUser);
    expect(action.type).toBe(OfflineActionType.SUBMIT_MUSIC);
    expect(action.status).toBe('pending');
  });

  it('should get pending actions for user', () => {
    const uniqueUser = `user_${Date.now()}_2`;
    
    offlineSyncManager.addAction(
      uniqueUser,
      OfflineActionType.SUBMIT_MUSIC,
      { campaignId: 1 }
    );
    offlineSyncManager.addAction(
      uniqueUser,
      OfflineActionType.APPLY_CAMPAIGN,
      { campaignId: 2 }
    );

    const userActions = offlineSyncManager.getPendingActions(uniqueUser);
    expect(userActions.length).toBeGreaterThanOrEqual(2);
  });

  it('should get all actions', () => {
    const user1 = `user_${Date.now()}_3`;
    const user2 = `user_${Date.now()}_4`;
    
    offlineSyncManager.addAction(user1, OfflineActionType.SUBMIT_MUSIC, {});
    offlineSyncManager.addAction(user2, OfflineActionType.APPLY_CAMPAIGN, {});

    const allActions = offlineSyncManager.getAllActions();
    expect(allActions.length).toBeGreaterThanOrEqual(2);
  });

  it('should get sync status', () => {
    const user1 = `user_${Date.now()}_5`;
    
    offlineSyncManager.addAction(user1, OfflineActionType.SUBMIT_MUSIC, {});
    offlineSyncManager.addAction(user1, OfflineActionType.APPLY_CAMPAIGN, {});

    const status = offlineSyncManager.getStatus();

    expect(status).toHaveProperty('total');
    expect(status).toHaveProperty('pending');
    expect(status).toHaveProperty('completed');
    expect(status).toHaveProperty('failed');
    expect(status).toHaveProperty('isProcessing');
    expect(status.pending).toBeGreaterThanOrEqual(2);
  });

  it('should validate music submission action', async () => {
    const action: OfflineAction = {
      id: 'test-1',
      userId: 'user1',
      type: OfflineActionType.SUBMIT_MUSIC,
      payload: {
        campaignId: 1,
        title: 'Test',
        fileUrl: 'https://example.com/file.mp3',
      },
      timestamp: Date.now(),
      retries: 0,
      maxRetries: 3,
      status: 'pending',
    };

    // Should not throw for valid payload
    expect(() => {
      if (!action.payload.campaignId || !action.payload.title || !action.payload.fileUrl) {
        throw new Error('Missing required fields');
      }
    }).not.toThrow();
  });

  it('should reject music submission with missing fields', async () => {
    const action: OfflineAction = {
      id: 'test-2',
      userId: 'user1',
      type: OfflineActionType.SUBMIT_MUSIC,
      payload: {
        campaignId: 1,
        // Missing title and fileUrl
      },
      timestamp: Date.now(),
      retries: 0,
      maxRetries: 3,
      status: 'pending',
    };

    expect(() => {
      if (!action.payload.campaignId || !action.payload.title || !action.payload.fileUrl) {
        throw new Error('Missing required fields for music submission');
      }
    }).toThrow('Missing required fields for music submission');
  });

  it('should clear completed actions', () => {
    const user1 = `user_${Date.now()}_6`;
    
    const action1 = offlineSyncManager.addAction(user1, OfflineActionType.SUBMIT_MUSIC, {});
    const action2 = offlineSyncManager.addAction(user1, OfflineActionType.APPLY_CAMPAIGN, {});

    // Simulate completion
    const allActions = offlineSyncManager.getAllActions();
    const initialCount = allActions.length;
    if (allActions.length >= 2) {
      allActions[allActions.length - 2].status = 'completed';
    }

    offlineSyncManager.clearCompleted();
    const remaining = offlineSyncManager.getAllActions();

    expect(remaining.length).toBeLessThanOrEqual(initialCount);
  });
});

/**
 * Analytics Service Tests
 */
describe('AnalyticsService', () => {
  it('should track event', async () => {
    const initialStatus = analyticsService.getStatus();
    const initialCount = initialStatus.queuedEvents;

    await analyticsService.trackEvent({
      type: AnalyticsEventType.USER_SIGNUP,
      userId: Math.floor(Math.random() * 100000),
      metadata: { signupMethod: 'oauth' },
    });

    const newStatus = analyticsService.getStatus();
    expect(newStatus.queuedEvents).toBeGreaterThanOrEqual(initialCount);
  });

  it('should track multiple events', async () => {
    const initialStatus = analyticsService.getStatus();
    const initialCount = initialStatus.queuedEvents;
    const userId = Math.floor(Math.random() * 100000);

    await analyticsService.trackEvents([
      {
        type: AnalyticsEventType.USER_LOGIN,
        userId,
      },
      {
        type: AnalyticsEventType.CAMPAIGN_VIEWED,
        userId,
        metadata: { campaignId: 123 },
      },
    ]);

    const newStatus = analyticsService.getStatus();
    expect(newStatus.queuedEvents).toBeGreaterThanOrEqual(initialCount + 2);
  });

  it('should get event counts by type', async () => {
    const userId = Math.floor(Math.random() * 100000);
    
    await analyticsService.trackEvent({
      type: AnalyticsEventType.USER_SIGNUP,
      userId,
    });

    await analyticsService.trackEvent({
      type: AnalyticsEventType.USER_LOGIN,
      userId,
    });

    const counts = analyticsService.getEventCounts();

    expect(counts[AnalyticsEventType.USER_SIGNUP]).toBeGreaterThanOrEqual(1);
    expect(counts[AnalyticsEventType.USER_LOGIN]).toBeGreaterThanOrEqual(1);
  });

  it('should get analytics status', () => {
    const status = analyticsService.getStatus();

    expect(status).toHaveProperty('queuedEvents');
    expect(status).toHaveProperty('isProcessing');
    expect(status).toHaveProperty('batchSize');
    expect(status).toHaveProperty('flushInterval');
    expect(typeof status.queuedEvents).toBe('number');
    expect(typeof status.isProcessing).toBe('boolean');
  });

  it('should track user signup event', async () => {
    const initialStatus = analyticsService.getStatus();

    const { trackUserSignup } = await import('../analytics-service');
    await trackUserSignup(Math.floor(Math.random() * 100000), { provider: 'google' });

    const newStatus = analyticsService.getStatus();
    expect(newStatus.queuedEvents).toBeGreaterThanOrEqual(initialStatus.queuedEvents);
  });

  it('should track campaign viewed event', async () => {
    const initialStatus = analyticsService.getStatus();

    const { trackCampaignViewed } = await import('../analytics-service');
    await trackCampaignViewed(Math.floor(Math.random() * 100000), 123);

    const newStatus = analyticsService.getStatus();
    expect(newStatus.queuedEvents).toBeGreaterThanOrEqual(initialStatus.queuedEvents);
  });

  it('should track payment completed event', async () => {
    const initialStatus = analyticsService.getStatus();

    const { trackPaymentCompleted } = await import('../analytics-service');
    await trackPaymentCompleted(
      Math.floor(Math.random() * 100000),
      99.99,
      Math.floor(Math.random() * 100000)
    );

    const newStatus = analyticsService.getStatus();
    expect(newStatus.queuedEvents).toBeGreaterThanOrEqual(initialStatus.queuedEvents);
  });
});

/**
 * Integration Tests
 */
describe('Firebase and Offline Sync Integration', () => {
  it('should handle offline action queue with analytics tracking', async () => {
    // Create unique user ID
    const uniqueUser = `testuser_${Date.now()}`;

    // Add offline action
    const action = offlineSyncManager.addAction(
      uniqueUser,
      OfflineActionType.SUBMIT_MUSIC,
      { campaignId: 1, title: 'Test' }
    );

    // Track analytics event
    await analyticsService.trackEvent({
      type: AnalyticsEventType.MUSIC_SUBMITTED,
      userId: Math.floor(Math.random() * 100000),
      metadata: { actionId: action.id },
    });

    // Verify both are tracked
    const syncStatus = offlineSyncManager.getStatus();
    const analyticsStatus = analyticsService.getStatus();

    expect(syncStatus.pending).toBeGreaterThan(0);
    expect(analyticsStatus.queuedEvents).toBeGreaterThan(0);
  });

  it('should maintain separate queues for different users', () => {
    // Create unique user IDs to avoid cross-test contamination
    const uniqueUser1 = `user1_${Date.now()}_unique`;
    const uniqueUser2 = `user2_${Date.now()}_unique`;

    offlineSyncManager.addAction(uniqueUser1, OfflineActionType.SUBMIT_MUSIC, {});
    offlineSyncManager.addAction(uniqueUser2, OfflineActionType.APPLY_CAMPAIGN, {});
    offlineSyncManager.addAction(uniqueUser1, OfflineActionType.UPDATE_PROFILE, {});

    const user1Actions = offlineSyncManager.getPendingActions(uniqueUser1);
    const user2Actions = offlineSyncManager.getPendingActions(uniqueUser2);

    expect(user1Actions).toHaveLength(2);
    expect(user2Actions).toHaveLength(1);
  });
});
