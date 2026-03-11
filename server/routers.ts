import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { s3Router } from "./s3-router";
import { firebaseRouter } from "./firebase-router";
import { offlineSyncManager } from "./offline-sync";
import { analyticsService } from "./analytics-service";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Profile routers
  profile: router({
    getArtist: protectedProcedure.query(({ ctx }) => {
      return db.getArtistProfile(ctx.user.id);
    }),
    createArtist: protectedProcedure
      .input(
        z.object({
          genres: z.string().optional(),
          moods: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.createArtistProfile({
          userId: ctx.user.id,
          genres: input.genres,
          moods: input.moods,
        });
      }),
    updateArtist: protectedProcedure
      .input(
        z.object({
          genres: z.string().optional(),
          moods: z.string().optional(),
          socialLinks: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.updateArtistProfile(ctx.user.id, input);
      }),
    getBrand: protectedProcedure.query(({ ctx }) => {
      return db.getBrandProfile(ctx.user.id);
    }),
    createBrand: protectedProcedure
      .input(
        z.object({
          companyName: z.string().min(1),
          website: z.string().optional(),
          industry: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.createBrandProfile({
          userId: ctx.user.id,
          companyName: input.companyName,
          website: input.website,
          industry: input.industry,
        });
      }),
    updateBrand: protectedProcedure
      .input(
        z.object({
          companyName: z.string().optional(),
          website: z.string().optional(),
          industry: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.updateBrandProfile(ctx.user.id, input);
      }),
  }),

  // Campaign routers
  campaigns: router({
    list: publicProcedure
      .input(
        z.object({
          limit: z.number().default(10),
          offset: z.number().default(0),
        })
      )
      .query(({ input }) => {
        return db.getActiveCampaigns(input.limit, input.offset);
      }),
    get: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => {
        return db.getCampaignById(input.id);
      }),
    myBrandCampaigns: protectedProcedure.query(({ ctx }) => {
      return db.getBrandCampaigns(ctx.user.id);
    }),
    create: protectedProcedure
      .input(
        z.object({
          title: z.string().min(1).max(255),
          description: z.string().min(1),
          budget: z.number().positive(),
          spotsAvailable: z.number().positive(),
          deadline: z.date(),
          requirements: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.createCampaign({
          brandId: ctx.user.id,
          title: input.title,
          description: input.description,
          budget: input.budget.toString(),
          spotsAvailable: input.spotsAvailable,
          deadline: input.deadline,
          requirements: input.requirements,
          status: "draft",
        });
      }),
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          description: z.string().optional(),
          status: z.enum(["draft", "active", "closed", "completed"]).optional(),
        })
      )
      .mutation(({ input }) => {
        return db.updateCampaign(input.id, {
          title: input.title,
          description: input.description,
          status: input.status,
        });
      }),
  }),

  // Submission routers
  submissions: router({
    get: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => {
        return db.getSubmissionById(input.id);
      }),
    mySubmissions: protectedProcedure.query(({ ctx }) => {
      return db.getArtistSubmissions(ctx.user.id);
    }),
    campaignSubmissions: publicProcedure
      .input(z.object({ campaignId: z.number() }))
      .query(({ input }) => {
        return db.getCampaignSubmissions(input.campaignId);
      }),
    create: protectedProcedure
      .input(
        z.object({
          campaignId: z.number().optional(),
          trackFile: z.string().url(),
          title: z.string().min(1).max(255),
          genre: z.string().min(1),
          moods: z.string().optional(),
          description: z.string().optional(),
          duration: z.number().optional(),
          fileSize: z.number().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.createSubmission({
          artistId: ctx.user.id,
          campaignId: input.campaignId,
          trackFile: input.trackFile,
          title: input.title,
          genre: input.genre,
          moods: input.moods,
          description: input.description,
          duration: input.duration,
          fileSize: input.fileSize,
          status: "pending",
        });
      }),
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          status: z
            .enum(["pending", "accepted", "rejected", "withdrawn"])
            .optional(),
        })
      )
      .mutation(({ input }) => {
        return db.updateSubmission(input.id, { status: input.status });
      }),
  }),

  // Application routers
  applications: router({
    myApplications: protectedProcedure.query(({ ctx }) => {
      return db.getArtistApplications(ctx.user.id);
    }),
    campaignApplications: publicProcedure
      .input(z.object({ campaignId: z.number() }))
      .query(({ input }) => {
        return db.getCampaignApplications(input.campaignId);
      }),
    create: protectedProcedure
      .input(
        z.object({
          campaignId: z.number(),
          submissionId: z.number(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.createApplication({
          artistId: ctx.user.id,
          campaignId: input.campaignId,
          submissionId: input.submissionId,
          status: "pending",
        });
      }),
    updateStatus: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["pending", "accepted", "rejected"]),
          feedback: z.string().optional(),
        })
      )
      .mutation(({ input }) => {
        return db.updateApplication(input.id, {
          status: input.status,
          feedback: input.feedback,
          reviewedAt: new Date(),
        });
      }),
  }),

  // Analytics routers
  analytics: router({
    logEvent: publicProcedure
      .input(
        z.object({
          eventType: z.string(),
          eventData: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.logAnalyticsEvent({
          userId: ctx.user?.id,
          eventType: input.eventType,
          eventData: input.eventData,
        });
      }),
    getArtistStats: protectedProcedure.query(({ ctx }) => {
      return db.getArtistAnalytics(ctx.user.id);
    }),
    getBrandStats: protectedProcedure.query(({ ctx }) => {
      return db.getBrandAnalytics(ctx.user.id);
    }),
  }),

  // Admin routers
  admin: router({
    getDashboardStats: protectedProcedure.query(() => {
      return db.getAdminDashboardStats();
    }),
    getUsers: protectedProcedure
      .input(
        z.object({
          limit: z.number().default(20),
          offset: z.number().default(0),
          role: z.enum(["artist", "brand", "admin"]).optional(),
        })
      )
      .query(({ input }) => {
        return db.getAllUsers(input.limit, input.offset, input.role);
      }),
    updateUserStatus: protectedProcedure
      .input(
        z.object({
          userId: z.number(),
          status: z.enum(["active", "suspended", "banned"]),
        })
      )
      .mutation(({ input }) => {
        return db.updateUserStatus(input.userId, input.status);
      }),
    approveCampaign: protectedProcedure
      .input(z.object({ campaignId: z.number() }))
      .mutation(({ input }) => {
        return db.updateCampaign(input.campaignId, { status: "active" });
      }),
    rejectCampaign: protectedProcedure
      .input(
        z.object({
          campaignId: z.number(),
          reason: z.string().optional(),
        })
      )
      .mutation(({ input }) => {
        return db.updateCampaign(input.campaignId, { status: "closed" });
      }),
    approveSubmission: protectedProcedure
      .input(z.object({ submissionId: z.number() }))
      .mutation(({ input }) => {
        return db.updateSubmission(input.submissionId, { status: "accepted" });
      }),
    rejectSubmission: protectedProcedure
      .input(
        z.object({
          submissionId: z.number(),
          reason: z.string().optional(),
        })
      )
      .mutation(({ input }) => {
        return db.updateSubmission(input.submissionId, { status: "rejected" });
      }),
    getTransactions: protectedProcedure
      .input(
        z.object({
          limit: z.number().default(50),
          offset: z.number().default(0),
        })
      )
      .query(({ input }) => {
        return db.getAllTransactions(input.limit, input.offset);
      }),
  }),

  // Payment routers
  payments: router({
    getPaymentHistory: protectedProcedure
      .input(
        z.object({
          limit: z.number().default(20),
          offset: z.number().default(0),
        })
      )
      .query(({ ctx, input }) => {
        return db.getArtistPaymentHistory(ctx.user.id, input.limit, input.offset);
      }),
    getPromotionPackages: publicProcedure.query(() => {
      return db.getPromotionPackages();
    }),
    purchasePackage: protectedProcedure
      .input(
        z.object({
          packageId: z.number(),
          paymentMethodId: z.string(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.createTransaction({
          artistId: ctx.user.id,
          amount: "0",
          status: "pending",
          paymentMethod: input.paymentMethodId,
        });
      }),
    processPayment: protectedProcedure
      .input(
        z.object({
          transactionId: z.number(),
          stripePaymentIntentId: z.string(),
        })
      )
      .mutation(({ input }) => {
        return db.updateTransaction(input.transactionId, {
          status: "completed",
          transactionId: input.stripePaymentIntentId,
        });
      }),
    getCampaignPayouts: protectedProcedure
      .input(z.object({ campaignId: z.number() }))
      .query(({ input }) => {
        return db.getCampaignPayouts(input.campaignId);
      }),
    getArtistPayouts: protectedProcedure.query(({ ctx }) => {
      return db.getArtistPayouts(ctx.user.id);
    }),
    createCampaignPayout: protectedProcedure
      .input(
        z.object({
          campaignId: z.number(),
          artistId: z.number(),
          applicationId: z.number(),
          amount: z.string(),
          platformFee: z.string().optional(),
        })
      )
      .mutation(({ input }) => {
        return db.createCampaignPayout({
          campaignId: input.campaignId,
          artistId: input.artistId,
          applicationId: input.applicationId,
          amount: input.amount,
          platformFee: input.platformFee || "0",
          status: "pending",
        });
      }),
    processCampaignPayout: protectedProcedure
      .input(
        z.object({
          payoutId: z.number(),
          stripeTransferId: z.string(),
        })
      )
      .mutation(({ input }) => {
        return db.updateCampaignPayout(input.payoutId, {
          status: "completed",
          stripeTransferId: input.stripeTransferId,
        });
      }),
  }),

  // Notification routers
  notifications: router({
    getNotifications: protectedProcedure
      .input(
        z.object({
          limit: z.number().default(20),
          offset: z.number().default(0),
        })
      )
      .query(({ ctx, input }) => {
        return db.getNotificationsByUserId(ctx.user.id, input.limit, input.offset);
      }),
    markAsRead: protectedProcedure
      .input(z.object({ notificationId: z.number() }))
      .mutation(({ input }) => {
        return db.markNotificationAsRead(input.notificationId);
      }),
    markAllAsRead: protectedProcedure.mutation(({ ctx }) => {
      return db.markAllNotificationsAsRead(ctx.user.id);
    }),
    registerDeviceToken: protectedProcedure
      .input(
        z.object({
          deviceToken: z.string(),
          platform: z.enum(["ios", "android", "web"]),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.registerDeviceToken({
          userId: ctx.user.id,
          deviceToken: input.deviceToken,
          platform: input.platform,
        });
      }),
    getDeviceTokens: protectedProcedure.query(({ ctx }) => {
      return db.getUserDeviceTokens(ctx.user.id);
    }),
  }),

  // File upload router
  files: s3Router,

  // Firebase Cloud Messaging and notifications
  firebase: firebaseRouter,

  // Offline sync management
  offlineSync: router({
    getStatus: publicProcedure.query(() => {
      return offlineSyncManager.getStatus();
    }),
    getPendingActions: protectedProcedure.query(({ ctx }) => {
      return offlineSyncManager.getPendingActions(ctx.user.id.toString());
    }),
    processActions: protectedProcedure.mutation(async () => {
      await offlineSyncManager.processActions();
      return { success: true, message: 'Offline actions processed' };
    }),
    clearCompleted: publicProcedure.mutation(() => {
      offlineSyncManager.clearCompleted();
      return { success: true, message: 'Completed actions cleared' };
    }),
    clearFailed: publicProcedure.mutation(() => {
      offlineSyncManager.clearFailed();
      return { success: true, message: 'Failed actions cleared' };
    }),
  }),
});

export type AppRouter = typeof appRouter;
