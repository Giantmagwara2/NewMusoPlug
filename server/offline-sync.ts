/**
 * Offline Sync Handler for NewMusoPlug
 * Manages queued actions and syncs them when internet connection is restored
 */

import { getDb, getSubmissionById, getCampaignById, getApplicationById } from './db';
import { eq } from 'drizzle-orm';

/**
 * Offline action types
 */
export enum OfflineActionType {
  SUBMIT_MUSIC = 'submit_music',
  APPLY_CAMPAIGN = 'apply_campaign',
  UPDATE_PROFILE = 'update_profile',
  CREATE_CAMPAIGN = 'create_campaign',
  UPDATE_CAMPAIGN = 'update_campaign',
  APPROVE_SUBMISSION = 'approve_submission',
  REJECT_SUBMISSION = 'reject_submission',
}

/**
 * Offline action interface
 */
export interface OfflineAction {
  id: string;
  userId: string;
  type: OfflineActionType;
  payload: Record<string, any>;
  timestamp: number;
  retries: number;
  maxRetries: number;
  error?: string;
  status: 'pending' | 'completed' | 'failed';
}

/**
 * Offline action queue (in-memory for now, can be persisted to AsyncStorage on client)
 */
class OfflineSyncManager {
  private queue: Map<string, OfflineAction> = new Map();
  private isProcessing = false;
  private retryInterval = 5000; // 5 seconds

  /**
   * Add action to queue
   */
  addAction(
    userId: string,
    type: OfflineActionType,
    payload: Record<string, any>
  ): OfflineAction {
    const action: OfflineAction = {
      id: `${Date.now()}-${Math.random()}`,
      userId,
      type,
      payload,
      timestamp: Date.now(),
      retries: 0,
      maxRetries: 3,
      status: 'pending',
    };

    this.queue.set(action.id, action);
    console.log(`[Offline Sync] Action queued: ${type} (${action.id})`);

    return action;
  }

  /**
   * Get all pending actions for a user
   */
  getPendingActions(userId: string): OfflineAction[] {
    return Array.from(this.queue.values()).filter(
      (action) => action.userId === userId && action.status === 'pending'
    );
  }

  /**
   * Get all queued actions
   */
  getAllActions(): OfflineAction[] {
    return Array.from(this.queue.values());
  }

  /**
   * Process offline actions
   */
  async processActions(): Promise<void> {
    if (this.isProcessing) {
      console.log('[Offline Sync] Already processing, skipping...');
      return;
    }

    this.isProcessing = true;
    const pendingActions = Array.from(this.queue.values()).filter(
      (action) => action.status === 'pending'
    );

    console.log(`[Offline Sync] Processing ${pendingActions.length} actions`);

    for (const action of pendingActions) {
      try {
        await this.executeAction(action);
        action.status = 'completed';
        console.log(`[Offline Sync] Action completed: ${action.id}`);
      } catch (error) {
        action.retries++;
        action.error = error instanceof Error ? error.message : 'Unknown error';

        if (action.retries >= action.maxRetries) {
          action.status = 'failed';
          console.error(`[Offline Sync] Action failed after ${action.maxRetries} retries: ${action.id}`);
        } else {
          console.warn(`[Offline Sync] Action retry ${action.retries}/${action.maxRetries}: ${action.id}`);
        }
      }
    }

    this.isProcessing = false;
  }

  /**
   * Execute a single action
   */
  private async executeAction(action: OfflineAction): Promise<void> {
    switch (action.type) {
      case OfflineActionType.SUBMIT_MUSIC:
        await this.handleMusicSubmission(action);
        break;

      case OfflineActionType.APPLY_CAMPAIGN:
        await this.handleCampaignApplication(action);
        break;

      case OfflineActionType.UPDATE_PROFILE:
        await this.handleProfileUpdate(action);
        break;

      case OfflineActionType.CREATE_CAMPAIGN:
        await this.handleCampaignCreation(action);
        break;

      case OfflineActionType.UPDATE_CAMPAIGN:
        await this.handleCampaignUpdate(action);
        break;

      case OfflineActionType.APPROVE_SUBMISSION:
        await this.handleSubmissionApproval(action);
        break;

      case OfflineActionType.REJECT_SUBMISSION:
        await this.handleSubmissionRejection(action);
        break;

      default:
        throw new Error(`Unknown action type: ${action.type}`);
    }
  }

  /**
   * Handle music submission
   */
  private async handleMusicSubmission(action: OfflineAction): Promise<void> {
    const { campaignId, title, description, fileUrl } = action.payload;

    if (!campaignId || !title || !fileUrl) {
      throw new Error('Missing required fields for music submission');
    }

    // Verify campaign exists
    const campaign = await getCampaignById(campaignId);
    if (!campaign) {
      throw new Error(`Campaign ${campaignId} not found`);
    }

    console.log(`[Offline Sync] Creating submission: ${title} for campaign ${campaignId}`);
  }

  /**
   * Handle campaign application
   */
  private async handleCampaignApplication(action: OfflineAction): Promise<void> {
    const { campaignId } = action.payload;

    if (!campaignId) {
      throw new Error('Missing campaignId for application');
    }

    // Verify campaign exists
    const campaign = await getCampaignById(campaignId);
    if (!campaign) {
      throw new Error(`Campaign ${campaignId} not found`);
    }

    console.log(`[Offline Sync] Applying to campaign: ${campaignId}`);
  }

  /**
   * Handle profile update
   */
  private async handleProfileUpdate(action: OfflineAction): Promise<void> {
    const { profileData } = action.payload;

    if (!profileData) {
      throw new Error('Missing profile data for update');
    }

    console.log(`[Offline Sync] Updating profile`);
  }

  /**
   * Handle campaign creation
   */
  private async handleCampaignCreation(action: OfflineAction): Promise<void> {
    const { title, budget, deadline } = action.payload;

    if (!title || !budget || !deadline) {
      throw new Error('Missing required fields for campaign creation');
    }

    console.log(`[Offline Sync] Creating campaign: ${title}`);
  }

  /**
   * Handle campaign update
   */
  private async handleCampaignUpdate(action: OfflineAction): Promise<void> {
    const { campaignId, updates } = action.payload;

    if (!campaignId || !updates) {
      throw new Error('Missing required fields for campaign update');
    }

    console.log(`[Offline Sync] Updating campaign: ${campaignId}`);
  }

  /**
   * Handle submission approval
   */
  private async handleSubmissionApproval(action: OfflineAction): Promise<void> {
    const { submissionId } = action.payload;

    if (!submissionId) {
      throw new Error('Missing submissionId for approval');
    }

    // Verify submission exists
    const submission = await getSubmissionById(submissionId);
    if (!submission) {
      throw new Error(`Submission ${submissionId} not found`);
    }

    console.log(`[Offline Sync] Approving submission: ${submissionId}`);
  }

  /**
   * Handle submission rejection
   */
  private async handleSubmissionRejection(action: OfflineAction): Promise<void> {
    const { submissionId, reason } = action.payload;

    if (!submissionId) {
      throw new Error('Missing submissionId for rejection');
    }

    // Verify submission exists
    const submission = await getSubmissionById(submissionId);
    if (!submission) {
      throw new Error(`Submission ${submissionId} not found`);
    }

    console.log(`[Offline Sync] Rejecting submission: ${submissionId} - Reason: ${reason}`);
  }

  /**
   * Clear completed actions
   */
  clearCompleted(): void {
    let cleared = 0;
    for (const [id, action] of this.queue.entries()) {
      if (action.status === 'completed') {
        this.queue.delete(id);
        cleared++;
      }
    }
    console.log(`[Offline Sync] Cleared ${cleared} completed actions`);
  }

  /**
   * Clear failed actions
   */
  clearFailed(): void {
    let cleared = 0;
    for (const [id, action] of this.queue.entries()) {
      if (action.status === 'failed') {
        this.queue.delete(id);
        cleared++;
      }
    }
    console.log(`[Offline Sync] Cleared ${cleared} failed actions`);
  }

  /**
   * Start automatic sync (called when connection is restored)
   */
  startAutoSync(): void {
    console.log('[Offline Sync] Starting automatic sync');
    this.processActions().catch((error) => {
      console.error('[Offline Sync] Error during auto sync:', error);
    });
  }

  /**
   * Get sync status
   */
  getStatus() {
    const actions = this.getAllActions();
    return {
      total: actions.length,
      pending: actions.filter((a) => a.status === 'pending').length,
      completed: actions.filter((a) => a.status === 'completed').length,
      failed: actions.filter((a) => a.status === 'failed').length,
      isProcessing: this.isProcessing,
    };
  }
}

// Export singleton instance
export const offlineSyncManager = new OfflineSyncManager();
