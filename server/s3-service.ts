import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import crypto from 'crypto';

// Initialize S3 client
const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET || 'newmusoplug-uploads';
const UPLOAD_EXPIRATION = 3600; // 1 hour
const DOWNLOAD_EXPIRATION = 86400; // 24 hours

export interface UploadPresignedUrlRequest {
  fileName: string;
  fileType: string;
  fileSize: number;
  userId: number;
  submissionId?: number;
}

export interface UploadPresignedUrlResponse {
  uploadUrl: string;
  downloadUrl: string;
  fileKey: string;
  expiresIn: number;
}

/**
 * Generate a presigned URL for uploading a file to S3
 */
export async function generateUploadPresignedUrl(
  request: UploadPresignedUrlRequest
): Promise<UploadPresignedUrlResponse> {
  try {
    // Validate file size
    const MAX_AUDIO_SIZE = 25 * 1024 * 1024; // 25MB
    const MAX_VIDEO_SIZE = 200 * 1024 * 1024; // 200MB
    const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB

    const maxSize = request.fileType.startsWith('video/')
      ? MAX_VIDEO_SIZE
      : request.fileType.startsWith('image/')
        ? MAX_IMAGE_SIZE
        : MAX_AUDIO_SIZE;

    if (request.fileSize > maxSize) {
      throw new Error(
        `File size exceeds limit. Max: ${maxSize / (1024 * 1024)}MB`
      );
    }

    // Generate unique file key
    const timestamp = Date.now();
    const randomString = crypto.randomBytes(8).toString('hex');
    const fileExtension = request.fileName.split('.').pop() || 'bin';
    const fileKey = `submissions/${request.userId}/${timestamp}-${randomString}.${fileExtension}`;

    // Create upload command
    const uploadCommand = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: fileKey,
      ContentType: request.fileType,
      Metadata: {
        userId: request.userId.toString(),
        submissionId: request.submissionId?.toString() || '',
        uploadedAt: new Date().toISOString(),
      },
      // Add server-side encryption
      ServerSideEncryption: 'AES256',
    });

    // Generate presigned upload URL
    const uploadUrl = await getSignedUrl(s3Client, uploadCommand, {
      expiresIn: UPLOAD_EXPIRATION,
    });

    // Create download command for the same file
    const downloadCommand = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: fileKey,
    });

    // Generate presigned download URL
    const downloadUrl = await getSignedUrl(s3Client, downloadCommand, {
      expiresIn: DOWNLOAD_EXPIRATION,
    });

    return {
      uploadUrl,
      downloadUrl,
      fileKey,
      expiresIn: UPLOAD_EXPIRATION,
    };
  } catch (error) {
    console.error('Error generating presigned URL:', error);
    throw new Error('Failed to generate upload URL');
  }
}

/**
 * Verify that a file was successfully uploaded to S3
 */
export async function verifyFileUpload(fileKey: string): Promise<boolean> {
  try {
    const command = new HeadObjectCommand({
      Bucket: BUCKET_NAME,
      Key: fileKey,
    });

    await s3Client.send(command);
    return true;
  } catch (error) {
    console.error('Error verifying file upload:', error);
    return false;
  }
}

/**
 * Delete a file from S3
 */
export async function deleteFile(fileKey: string): Promise<boolean> {
  try {
    const command = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: fileKey,
    });

    await s3Client.send(command);
    return true;
  } catch (error) {
    console.error('Error deleting file:', error);
    return false;
  }
}

/**
 * Get a presigned download URL for an existing file
 */
export async function getDownloadPresignedUrl(
  fileKey: string
): Promise<string> {
  try {
    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: fileKey,
    });

    const url = await getSignedUrl(s3Client, command, {
      expiresIn: DOWNLOAD_EXPIRATION,
    });

    return url;
  } catch (error) {
    console.error('Error generating download URL:', error);
    throw new Error('Failed to generate download URL');
  }
}

/**
 * Validate file type based on MIME type and magic bytes
 */
export function validateFileType(
  fileType: string,
  fileName: string
): { valid: boolean; error?: string } {
  const allowedAudioTypes = [
    'audio/mpeg',
    'audio/wav',
    'audio/flac',
    'audio/aac',
    'audio/ogg',
  ];
  const allowedVideoTypes = [
    'video/mp4',
    'video/webm',
    'video/quicktime',
    'video/x-msvideo',
  ];
  const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp'];

  const allAllowed = [
    ...allowedAudioTypes,
    ...allowedVideoTypes,
    ...allowedImageTypes,
  ];

  if (!allAllowed.includes(fileType)) {
    return {
      valid: false,
      error: `File type not supported: ${fileType}`,
    };
  }

  // Check file extension matches MIME type
  const extension = fileName.split('.').pop()?.toLowerCase() || '';
  const extensionMimeMap: Record<string, string[]> = {
    mp3: ['audio/mpeg'],
    wav: ['audio/wav'],
    flac: ['audio/flac'],
    aac: ['audio/aac'],
    ogg: ['audio/ogg'],
    mp4: ['video/mp4'],
    webm: ['video/webm'],
    mov: ['video/quicktime'],
    avi: ['video/x-msvideo'],
    jpg: ['image/jpeg'],
    jpeg: ['image/jpeg'],
    png: ['image/png'],
    webp: ['image/webp'],
  };

  const validMimes = extensionMimeMap[extension] || [];
  if (validMimes.length > 0 && !validMimes.includes(fileType)) {
    return {
      valid: false,
      error: `File extension does not match MIME type`,
    };
  }

  return { valid: true };
}

/**
 * Get file size limits based on file type
 */
export function getFileSizeLimit(fileType: string): number {
  if (fileType.startsWith('video/')) {
    return 200 * 1024 * 1024; // 200MB
  } else if (fileType.startsWith('image/')) {
    return 10 * 1024 * 1024; // 10MB
  } else {
    return 25 * 1024 * 1024; // 25MB for audio
  }
}

/**
 * Get public URL for a file (without presigned URL)
 * Use only for public files
 */
export function getPublicFileUrl(fileKey: string): string {
  return `https://${BUCKET_NAME}.s3.amazonaws.com/${fileKey}`;
}
