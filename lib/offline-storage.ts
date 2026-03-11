import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Offline storage service for caching data when internet is unavailable
 */

const STORAGE_KEYS = {
  NOTIFICATIONS: 'newmusoplug_notifications',
  SUBMISSIONS: 'newmusoplug_submissions',
  CAMPAIGNS: 'newmusoplug_campaigns',
  APPLICATIONS: 'newmusoplug_applications',
  USER_PROFILE: 'newmusoplug_user_profile',
  DRAFT_SUBMISSIONS: 'newmusoplug_draft_submissions',
  LAST_SYNC: 'newmusoplug_last_sync',
  OFFLINE_QUEUE: 'newmusoplug_offline_queue',
};

export interface CachedData<T> {
  data: T;
  timestamp: number;
  ttl?: number; // Time to live in milliseconds
}

export interface OfflineAction {
  id: string;
  type: 'create' | 'update' | 'delete';
  endpoint: string;
  payload: any;
  timestamp: number;
  retries: number;
}

/**
 * Cache data with optional TTL
 */
export async function cacheData<T>(
  key: string,
  data: T,
  ttlMinutes: number = 60
): Promise<void> {
  try {
    const cachedData: CachedData<T> = {
      data,
      timestamp: Date.now(),
      ttl: ttlMinutes * 60 * 1000,
    };
    await AsyncStorage.setItem(key, JSON.stringify(cachedData));
  } catch (error) {
    console.error('Error caching data:', error);
  }
}

/**
 * Retrieve cached data if not expired
 */
export async function getCachedData<T>(key: string): Promise<T | null> {
  try {
    const cached = await AsyncStorage.getItem(key);
    if (!cached) return null;

    const cachedData: CachedData<T> = JSON.parse(cached);
    
    // Check if data has expired
    if (cachedData.ttl) {
      const age = Date.now() - cachedData.timestamp;
      if (age > cachedData.ttl) {
        await AsyncStorage.removeItem(key);
        return null;
      }
    }

    return cachedData.data;
  } catch (error) {
    console.error('Error retrieving cached data:', error);
    return null;
  }
}

/**
 * Cache notifications
 */
export async function cacheNotifications(notifications: any[]): Promise<void> {
  await cacheData(STORAGE_KEYS.NOTIFICATIONS, notifications, 30);
}

/**
 * Get cached notifications
 */
export async function getCachedNotifications(): Promise<any[] | null> {
  return getCachedData(STORAGE_KEYS.NOTIFICATIONS);
}

/**
 * Cache submissions
 */
export async function cacheSubmissions(submissions: any[]): Promise<void> {
  await cacheData(STORAGE_KEYS.SUBMISSIONS, submissions, 60);
}

/**
 * Get cached submissions
 */
export async function getCachedSubmissions(): Promise<any[] | null> {
  return getCachedData(STORAGE_KEYS.SUBMISSIONS);
}

/**
 * Cache campaigns
 */
export async function cacheCampaigns(campaigns: any[]): Promise<void> {
  await cacheData(STORAGE_KEYS.CAMPAIGNS, campaigns, 60);
}

/**
 * Get cached campaigns
 */
export async function getCachedCampaigns(): Promise<any[] | null> {
  return getCachedData(STORAGE_KEYS.CAMPAIGNS);
}

/**
 * Cache user profile
 */
export async function cacheUserProfile(profile: any): Promise<void> {
  await cacheData(STORAGE_KEYS.USER_PROFILE, profile, 120);
}

/**
 * Get cached user profile
 */
export async function getCachedUserProfile(): Promise<any | null> {
  return getCachedData(STORAGE_KEYS.USER_PROFILE);
}

/**
 * Save draft submission
 */
export async function saveDraftSubmission(draft: {
  title: string;
  genre: string;
  moods: string;
  description: string;
  fileName?: string;
}): Promise<void> {
  try {
    const drafts = ((await getCachedData(STORAGE_KEYS.DRAFT_SUBMISSIONS)) || []) as any[];
    drafts.push({
      ...draft,
      id: Date.now().toString(),
      savedAt: new Date().toISOString(),
    });
    await cacheData(STORAGE_KEYS.DRAFT_SUBMISSIONS, drafts, 7 * 24 * 60); // 7 days
  } catch (error) {
    console.error('Error saving draft:', error);
  }
}

/**
 * Get draft submissions
 */
export async function getDraftSubmissions(): Promise<any[] | null> {
  return getCachedData(STORAGE_KEYS.DRAFT_SUBMISSIONS);
}

/**
 * Delete draft submission
 */
export async function deleteDraftSubmission(draftId: string): Promise<void> {
  try {
    const drafts = ((await getCachedData(STORAGE_KEYS.DRAFT_SUBMISSIONS)) || []) as any[];
    const filtered = drafts.filter((d: any) => d.id !== draftId);
    await cacheData(STORAGE_KEYS.DRAFT_SUBMISSIONS, filtered, 7 * 24 * 60);
  } catch (error) {
    console.error('Error deleting draft:', error);
  }
}

/**
 * Queue offline action for later sync
 */
export async function queueOfflineAction(action: Omit<OfflineAction, 'id' | 'timestamp' | 'retries'>): Promise<string> {
  try {
    const queue = ((await getCachedData(STORAGE_KEYS.OFFLINE_QUEUE)) || []) as any[];
    const offlineAction: OfflineAction = {
      ...action,
      id: Date.now().toString(),
      timestamp: Date.now(),
      retries: 0,
    };
    queue.push(offlineAction);
    await cacheData(STORAGE_KEYS.OFFLINE_QUEUE, queue);
    return offlineAction.id;
  } catch (error) {
    console.error('Error queuing offline action:', error);
    throw error;
  }
}

/**
 * Get queued offline actions
 */
export async function getOfflineQueue(): Promise<OfflineAction[] | null> {
  return getCachedData(STORAGE_KEYS.OFFLINE_QUEUE);
}

/**
 * Remove action from queue
 */
export async function removeFromOfflineQueue(actionId: string): Promise<void> {
  try {
    const queue = ((await getCachedData(STORAGE_KEYS.OFFLINE_QUEUE)) || []) as OfflineAction[];
    const filtered = queue.filter((a: OfflineAction) => a.id !== actionId);
    await cacheData(STORAGE_KEYS.OFFLINE_QUEUE, filtered);
  } catch (error) {
    console.error('Error removing from queue:', error);
  }
}

/**
 * Update retry count for offline action
 */
export async function incrementOfflineActionRetry(actionId: string): Promise<void> {
  try {
    const queue = ((await getCachedData(STORAGE_KEYS.OFFLINE_QUEUE)) || []) as OfflineAction[];
    const updated = queue.map((a: OfflineAction) =>
      a.id === actionId ? { ...a, retries: a.retries + 1 } : a
    );
    await cacheData(STORAGE_KEYS.OFFLINE_QUEUE, updated);
  } catch (error) {
    console.error('Error incrementing retry:', error);
  }
}

/**
 * Clear all offline data
 */
export async function clearAllOfflineData(): Promise<void> {
  try {
    await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
  } catch (error) {
    console.error('Error clearing offline data:', error);
  }
}

/**
 * Get storage usage statistics
 */
export async function getStorageStats(): Promise<{
  totalSize: number;
  itemCount: number;
  lastSync: number | null;
}> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    let totalSize = 0;

    for (const key of keys) {
      const item = await AsyncStorage.getItem(key);
      if (item) {
        totalSize += item.length;
      }
    }

    const lastSync = await AsyncStorage.getItem(STORAGE_KEYS.LAST_SYNC);

    return {
      totalSize,
      itemCount: keys.length,
      lastSync: lastSync ? parseInt(lastSync) : null,
    };
  } catch (error) {
    console.error('Error getting storage stats:', error);
    return { totalSize: 0, itemCount: 0, lastSync: null };
  }
}

/**
 * Update last sync timestamp
 */
export async function updateLastSync(): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.LAST_SYNC, Date.now().toString());
  } catch (error) {
    console.error('Error updating last sync:', error);
  }
}
