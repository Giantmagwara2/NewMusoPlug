import { router, publicProcedure, protectedProcedure } from './_core/trpc';
import { z } from 'zod';
import {
  generateUploadPresignedUrl,
  verifyFileUpload,
  deleteFile,
  getDownloadPresignedUrl,
  validateFileType,
  getFileSizeLimit,
} from './s3-service';
// import { logAnalyticsEvent } from './db';

export const s3Router = router({
  /**
   * Generate a presigned URL for uploading a file to S3
   */
  generateUploadUrl: protectedProcedure
    .input(
      z.object({
        fileName: z.string().min(1).max(255),
        fileType: z.string().min(1).max(100),
        fileSize: z.number().int().positive(),
        submissionId: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }: any) => {
      try {
        // Validate file type
        const typeValidation = validateFileType(input.fileType, input.fileName);
        if (!typeValidation.valid) {
          throw new Error(typeValidation.error);
        }

        // Validate file size
        const maxSize = getFileSizeLimit(input.fileType);
        if (input.fileSize > maxSize) {
          throw new Error(
            `File size exceeds limit. Max: ${maxSize / (1024 * 1024)}MB`
          );
        }

        // Generate presigned URL
        const result = await generateUploadPresignedUrl({
          fileName: input.fileName,
          fileType: input.fileType,
          fileSize: input.fileSize,
          userId: ctx.user.id,
          submissionId: input.submissionId,
        });

        // Log analytics event
        // Log analytics event
        // await logAnalyticsEvent(ctx.user.id, 'file_upload_initiated');

        return result;
      } catch (error) {
        console.error('Error generating upload URL:', error);
        throw new Error(
          error instanceof Error ? error.message : 'Failed to generate upload URL'
        );
      }
    }),

  /**
   * Verify that a file was successfully uploaded
   */
  verifyUpload: protectedProcedure
    .input(
      z.object({
        fileKey: z.string().min(1),
        submissionId: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }: any) => {
      try {
        const isUploaded = await verifyFileUpload(input.fileKey);

        if (!isUploaded) {
          throw new Error('File upload verification failed');
        }

        // Log analytics event
        // await logAnalyticsEvent(ctx.user.id, 'file_upload_completed');

        return { success: true, fileKey: input.fileKey };
      } catch (error) {
        console.error('Error verifying upload:', error);
        throw new Error(
          error instanceof Error ? error.message : 'Failed to verify upload'
        );
      }
    }),

  /**
   * Get a presigned download URL for a file
   */
  getDownloadUrl: protectedProcedure
    .input(
      z.object({
        fileKey: z.string().min(1),
      })
    )
    .query(async ({ input, ctx }: any) => {
      try {
        const downloadUrl = await getDownloadPresignedUrl(input.fileKey);

        // Log analytics event
        // await logAnalyticsEvent(ctx.user.id, 'file_download_initiated');

        return { downloadUrl };
      } catch (error) {
        console.error('Error getting download URL:', error);
        throw new Error(
          error instanceof Error ? error.message : 'Failed to get download URL'
        );
      }
    }),

  /**
   * Delete a file from S3
   */
  deleteFile: protectedProcedure
    .input(
      z.object({
        fileKey: z.string().min(1),
        submissionId: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }: any) => {
      try {
        const deleted = await deleteFile(input.fileKey);

        if (!deleted) {
          throw new Error('File deletion failed');
        }

        // Log analytics event
        // await logAnalyticsEvent(ctx.user.id, 'file_deleted');

        return { success: true };
      } catch (error) {
        console.error('Error deleting file:', error);
        throw new Error(
          error instanceof Error ? error.message : 'Failed to delete file'
        );
      }
    }),

  /**
   * Validate file before upload
   */
  validateFile: publicProcedure
    .input(
      z.object({
        fileName: z.string().min(1).max(255),
        fileType: z.string().min(1).max(100),
        fileSize: z.number().int().positive(),
      })
    )
    .query(({ input }: any) => {
      try {
        const typeValidation = validateFileType(input.fileType, input.fileName);
        if (!typeValidation.valid) {
          return {
            valid: false,
            error: typeValidation.error,
            maxSize: 0,
          };
        }

        const maxSize = getFileSizeLimit(input.fileType);
        if (input.fileSize > maxSize) {
          return {
            valid: false,
            error: `File size exceeds limit. Max: ${maxSize / (1024 * 1024)}MB`,
            maxSize,
          };
        }

        return {
          valid: true,
          maxSize,
        };
      } catch (error) {
        return {
          valid: false,
          error: error instanceof Error ? error.message : 'Validation failed',
          maxSize: 0,
        };
      }
    }),
});
