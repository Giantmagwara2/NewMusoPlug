import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  artistProfiles,
  InsertArtistProfile,
  brandProfiles,
  InsertBrandProfile,
  campaigns,
  InsertCampaign,
  submissions,
  InsertSubmission,
  applications,
  InsertApplication,
  transactions,
  InsertTransaction,
  analyticsEvents,
  InsertAnalyticsEvent,
  campaignPayouts,
  InsertCampaignPayout,
  deviceTokens,
  InsertDeviceToken,
  notifications,
  InsertNotification,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Artist Profile Queries
export async function getArtistProfile(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(artistProfiles)
    .where(eq(artistProfiles.userId, userId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createArtistProfile(data: InsertArtistProfile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(artistProfiles).values(data);
}

export async function updateArtistProfile(
  userId: number,
  data: Partial<InsertArtistProfile>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(artistProfiles)
    .set(data)
    .where(eq(artistProfiles.userId, userId));
}

// Brand Profile Queries
export async function getBrandProfile(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(brandProfiles)
    .where(eq(brandProfiles.userId, userId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createBrandProfile(data: InsertBrandProfile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(brandProfiles).values(data);
}

export async function updateBrandProfile(
  userId: number,
  data: Partial<InsertBrandProfile>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(brandProfiles)
    .set(data)
    .where(eq(brandProfiles.userId, userId));
}

// Campaign Queries
export async function getCampaignById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(campaigns)
    .where(eq(campaigns.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getActiveCampaigns(limit = 10, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(campaigns)
    .where(eq(campaigns.status, "active"))
    .limit(limit)
    .offset(offset);
}

export async function getBrandCampaigns(brandId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(campaigns)
    .where(eq(campaigns.brandId, brandId));
}

export async function createCampaign(data: InsertCampaign) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(campaigns).values(data);
  return (result as any).insertId;
}

export async function updateCampaign(
  id: number,
  data: Partial<InsertCampaign>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(campaigns).set(data).where(eq(campaigns.id, id));
}

// Submission Queries
export async function getSubmissionById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(submissions)
    .where(eq(submissions.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getArtistSubmissions(artistId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(submissions)
    .where(eq(submissions.artistId, artistId));
}

export async function getCampaignSubmissions(campaignId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(submissions)
    .where(eq(submissions.campaignId, campaignId));
}

export async function createSubmission(data: InsertSubmission) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(submissions).values(data);
  return (result as any).insertId;
}

export async function updateSubmission(
  id: number,
  data: Partial<InsertSubmission>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(submissions).set(data).where(eq(submissions.id, id));
}

// Application Queries
export async function getApplicationById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(applications)
    .where(eq(applications.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getArtistApplications(artistId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(applications)
    .where(eq(applications.artistId, artistId));
}

export async function getCampaignApplications(campaignId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(applications)
    .where(eq(applications.campaignId, campaignId));
}

export async function createApplication(data: InsertApplication) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(applications).values(data);
  return (result as any).insertId;
}

export async function updateApplication(
  id: number,
  data: Partial<InsertApplication>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(applications).set(data).where(eq(applications.id, id));
}

// Transaction Queries
export async function getArtistTransactions(artistId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(transactions)
    .where(eq(transactions.artistId, artistId));
}

export async function createTransaction(data: InsertTransaction) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(transactions).values(data);
  return (result as any).insertId;
}

export async function updateTransaction(
  id: number,
  data: Partial<InsertTransaction>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(transactions).set(data).where(eq(transactions.id, id));
}

// Analytics Queries
export async function logAnalyticsEvent(data: InsertAnalyticsEvent) {
  const db = await getDb();
  if (!db) return;
  try {
    await db.insert(analyticsEvents).values(data);
  } catch (error) {
    console.warn("[Analytics] Failed to log event:", error);
  }
}

// Admin Queries
export async function getAdminDashboardStats() {
  const db = await getDb();
  if (!db) return { totalRevenue: 0, activeCampaigns: 0, totalArtists: 0, totalSubmissions: 0 };
  
  try {
    const totalRevenue = await db.select().from(transactions).where(eq(transactions.status, "completed"));
    const activeCampaigns = await db.select().from(campaigns).where(eq(campaigns.status, "active"));
    const totalArtists = await db.select().from(artistProfiles);
    const totalSubmissions = await db.select().from(submissions);
    
    return {
      totalRevenue: totalRevenue.length,
      activeCampaigns: activeCampaigns.length,
      totalArtists: totalArtists.length,
      totalSubmissions: totalSubmissions.length,
    };
  } catch (error) {
    console.error("[Database] Failed to get admin stats:", error);
    return { totalRevenue: 0, activeCampaigns: 0, totalArtists: 0, totalSubmissions: 0 };
  }
}

export async function getAllUsers(limit: number, offset: number, role?: string) {
  const db = await getDb();
  if (!db) return [];
  
  try {
    if (role) {
      return db
        .select()
        .from(users)
        .where(eq(users.role, role as any))
        .limit(limit)
        .offset(offset);
    }
    return db.select().from(users).limit(limit).offset(offset);
  } catch (error) {
    console.error("[Database] Failed to get users:", error);
    return [];
  }
}

export async function updateUserStatus(userId: number, status: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set({ role: status as any }).where(eq(users.id, userId));
}

export async function getAllTransactions(limit: number, offset: number) {
  const db = await getDb();
  if (!db) return [];
  
  try {
    return db.select().from(transactions).limit(limit).offset(offset);
  } catch (error) {
    console.error("[Database] Failed to get transactions:", error);
    return [];
  }
}

// Payment Queries
export async function getArtistPaymentHistory(artistId: number, limit: number, offset: number) {
  const db = await getDb();
  if (!db) return [];
  
  try {
    return db
      .select()
      .from(transactions)
      .where(eq(transactions.artistId, artistId))
      .limit(limit)
      .offset(offset);
  } catch (error) {
    console.error("[Database] Failed to get payment history:", error);
    return [];
  }
}

export async function getPromotionPackages() {
  // Return hardcoded promotion packages for now
  return [
    { id: 1, name: "Starter", price: 9.99, features: "Basic promotion" },
    { id: 2, name: "Pro", price: 24.99, features: "Advanced promotion" },
    { id: 3, name: "Enterprise", price: 99.99, features: "Full promotion suite" },
  ];
}

// Analytics Queries
export async function getArtistAnalytics(artistId: number) {
  const db = await getDb();
  if (!db) return { submissions: 0, accepted: 0, earnings: 0 };
  
  try {
    const submissionList = await db
      .select()
      .from(submissions)
      .where(eq(submissions.artistId, artistId));
    const accepted = submissionList.filter((s: any) => s.status === "accepted").length;
    const earnings = await db
      .select()
      .from(transactions)
      .where(eq(transactions.artistId, artistId));
    
    return {
      submissions: submissionList.length,
      accepted,
      earnings: earnings.length,
    };
  } catch (error) {
    console.error("[Database] Failed to get artist analytics:", error);
    return { submissions: 0, accepted: 0, earnings: 0 };
  }
}

export async function getBrandAnalytics(brandId: number) {
  const db = await getDb();
  if (!db) return { campaigns: 0, applications: 0, spent: 0 };
  
  try {
    const campaignList = await db
      .select()
      .from(campaigns)
      .where(eq(campaigns.brandId, brandId));
    const applicationList = await db
      .select()
      .from(applications)
      .where(eq(applications.campaignId, campaignList[0]?.id || 0));
    
    return {
      campaigns: campaignList.length,
      applications: applicationList.length,
      spent: campaignList.length,
    };
  } catch (error) {
    console.error("[Database] Failed to get brand analytics:", error);
    return { campaigns: 0, applications: 0, spent: 0 };
  }
}

// Notification Queries (using analytics events as notifications for now)
export async function getUserNotifications(userId: number, limit: number, offset: number) {
  const db = await getDb();
  if (!db) return [];
  
  try {
    return db
      .select()
      .from(analyticsEvents)
      .where(eq(analyticsEvents.userId, userId))
      .limit(limit)
      .offset(offset);
  } catch (error) {
    console.error("[Database] Failed to get notifications:", error);
    return [];
  }
}

export async function updateNotification(notificationId: number, data: any) {
  // For now, notifications are stored as analytics events
  // This is a placeholder for future notification table
  return { success: true };
}

// Campaign Payout Queries (for Stripe payouts to artists)
export async function getCampaignPayouts(campaignId: number) {
  const db = await getDb();
  if (!db) return [];
  try {
    return db
      .select()
      .from(campaignPayouts)
      .where(eq(campaignPayouts.campaignId, campaignId));
  } catch (error) {
    console.error("[Database] Failed to get campaign payouts:", error);
    return [];
  }
}

export async function getArtistPayouts(artistId: number) {
  const db = await getDb();
  if (!db) return [];
  try {
    return db
      .select()
      .from(campaignPayouts)
      .where(eq(campaignPayouts.artistId, artistId));
  } catch (error) {
    console.error("[Database] Failed to get artist payouts:", error);
    return [];
  }
}

export async function createCampaignPayout(data: InsertCampaignPayout) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  try {
    const result = await db.insert(campaignPayouts).values(data);
    return (result as any).insertId;
  } catch (error) {
    console.error("[Database] Failed to create campaign payout:", error);
    throw error;
  }
}

export async function updateCampaignPayout(
  id: number,
  data: Partial<InsertCampaignPayout>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  try {
    await db.update(campaignPayouts).set(data).where(eq(campaignPayouts.id, id));
  } catch (error) {
    console.error("[Database] Failed to update campaign payout:", error);
    throw error;
  }
}

export async function getCampaignPayoutById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  try {
    const result = await db
      .select()
      .from(campaignPayouts)
      .where(eq(campaignPayouts.id, id))
      .limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get campaign payout:", error);
    return undefined;
  }
}

export async function getPendingPayouts() {
  const db = await getDb();
  if (!db) return [];
  try {
    return db
      .select()
      .from(campaignPayouts)
      .where(eq(campaignPayouts.status, "pending"));
  } catch (error) {
    console.error("[Database] Failed to get pending payouts:", error);
    return [];
  }
}

export async function updateTransactionWithStripe(
  id: number,
  stripePaymentId: string,
  status: "completed" | "failed"
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  try {
    await db
      .update(transactions)
      .set({
        transactionId: stripePaymentId,
        status,
      })
      .where(eq(transactions.id, id));
  } catch (error) {
    console.error("[Database] Failed to update transaction with Stripe:", error);
    throw error;
  }
}


// Device Token Queries
export async function registerDeviceToken(data: InsertDeviceToken) {
  const db = await getDb();
  if (!db) return;
  try {
    await db.insert(deviceTokens).values(data).onDuplicateKeyUpdate({
      set: { isActive: true, updatedAt: new Date() },
    });
  } catch (error) {
    console.error("[Database] Failed to register device token:", error);
  }
}

export async function getUserDeviceTokens(userId: number) {
  const db = await getDb();
  if (!db) return [];
  try {
    return db
      .select()
      .from(deviceTokens)
      .where(and(eq(deviceTokens.userId, userId), eq(deviceTokens.isActive, true)));
  } catch (error) {
    console.error("[Database] Failed to get device tokens:", error);
    return [];
  }
}

export async function deactivateDeviceToken(deviceToken: string) {
  const db = await getDb();
  if (!db) return;
  try {
    await db
      .update(deviceTokens)
      .set({ isActive: false })
      .where(eq(deviceTokens.deviceToken, deviceToken));
  } catch (error) {
    console.error("[Database] Failed to deactivate device token:", error);
  }
}

// Notification Queries
export async function createNotification(data: InsertNotification) {
  const db = await getDb();
  if (!db) return;
  try {
    await db.insert(notifications).values(data);
  } catch (error) {
    console.error("[Database] Failed to create notification:", error);
  }
}

export async function getNotificationsByUserId(userId: number, limit: number = 20, offset: number = 0) {
  const db = await getDb();
  if (!db) return [];
  try {
    return db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .limit(limit)
      .offset(offset);
  } catch (error) {
    console.error("[Database] Failed to get notifications:", error);
    return [];
  }
}

export async function markNotificationAsRead(notificationId: number) {
  const db = await getDb();
  if (!db) return;
  try {
    await db
      .update(notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(eq(notifications.id, notificationId));
  } catch (error) {
    console.error("[Database] Failed to mark notification as read:", error);
  }
}

export async function markAllNotificationsAsRead(userId: number) {
  const db = await getDb();
  if (!db) return;
  try {
    await db
      .update(notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
  } catch (error) {
    console.error("[Database] Failed to mark all notifications as read:", error);
  }
}
