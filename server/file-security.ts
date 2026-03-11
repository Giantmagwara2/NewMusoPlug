/**
 * File upload security module for NewMusoPlug
 * Handles validation, scanning, and secure storage
 */

import { ValidationError } from './error-handler';

/**
 * Allowed file types for different content
 */
export const ALLOWED_AUDIO_TYPES = [
  'audio/mpeg',
  'audio/wav',
  'audio/flac',
  'audio/ogg',
  'audio/webm',
];

export const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-msvideo',
];

/**
 * File size limits (in bytes)
 */
export const FILE_SIZE_LIMITS = {
  audio: 25 * 1024 * 1024, // 25 MB
  video: 200 * 1024 * 1024, // 200 MB
  image: 10 * 1024 * 1024, // 10 MB
};

/**
 * Magic bytes (file signatures) for validation
 */
const MAGIC_BYTES: Record<string, Buffer> = {
  // Audio
  'audio/mpeg': Buffer.from([0xff, 0xfb]), // MP3
  'audio/wav': Buffer.from([0x52, 0x49, 0x46, 0x46]), // WAV
  'audio/flac': Buffer.from([0x66, 0x4c, 0x61, 0x43]), // FLAC

  // Video
  'video/mp4': Buffer.from([0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70]), // MP4
  'video/webm': Buffer.from([0x1a, 0x45, 0xdf, 0xa3]), // WebM

  // Image
  'image/jpeg': Buffer.from([0xff, 0xd8, 0xff]), // JPEG
  'image/png': Buffer.from([0x89, 0x50, 0x4e, 0x47]), // PNG
};

/**
 * Validate file type by MIME type
 */
export function validateFileMimeType(
  mimeType: string,
  allowedTypes: string[]
): void {
  if (!allowedTypes.includes(mimeType)) {
    throw new ValidationError(
      `File type ${mimeType} is not allowed. Allowed types: ${allowedTypes.join(', ')}`
    );
  }
}

/**
 * Validate file type by magic bytes
 */
export function validateFileMagicBytes(
  buffer: Buffer,
  mimeType: string
): void {
  const magicBytes = MAGIC_BYTES[mimeType];

  if (!magicBytes) {
    // If we don't have magic bytes for this type, skip validation
    return;
  }

  // Check if file starts with expected magic bytes
  if (!buffer.subarray(0, magicBytes.length).equals(magicBytes)) {
    throw new ValidationError(
      `File content does not match declared type ${mimeType}`
    );
  }
}

/**
 * Validate file size
 */
export function validateFileSize(
  fileSize: number,
  maxSizeInBytes: number
): void {
  if (fileSize > maxSizeInBytes) {
    const maxSizeInMB = maxSizeInBytes / (1024 * 1024);
    throw new ValidationError(
      `File size exceeds maximum of ${maxSizeInMB}MB`
    );
  }
}

/**
 * Validate audio file
 */
export function validateAudioFile(
  mimeType: string,
  fileSize: number,
  buffer?: Buffer
): void {
  // Validate MIME type
  validateFileMimeType(mimeType, ALLOWED_AUDIO_TYPES);

  // Validate file size
  validateFileSize(fileSize, FILE_SIZE_LIMITS.audio);

  // Validate magic bytes if buffer provided
  if (buffer) {
    validateFileMagicBytes(buffer, mimeType);
  }
}

/**
 * Validate video file
 */
export function validateVideoFile(
  mimeType: string,
  fileSize: number,
  buffer?: Buffer
): void {
  // Validate MIME type
  validateFileMimeType(mimeType, ALLOWED_VIDEO_TYPES);

  // Validate file size
  validateFileSize(fileSize, FILE_SIZE_LIMITS.video);

  // Validate magic bytes if buffer provided
  if (buffer) {
    validateFileMagicBytes(buffer, mimeType);
  }
}

/**
 * Validate image file
 */
export function validateImageFile(
  mimeType: string,
  fileSize: number,
  buffer?: Buffer
): void {
  const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp'];

  // Validate MIME type
  validateFileMimeType(mimeType, allowedImageTypes);

  // Validate file size
  validateFileSize(fileSize, FILE_SIZE_LIMITS.image);

  // Validate magic bytes if buffer provided
  if (buffer) {
    validateFileMagicBytes(buffer, mimeType);
  }
}

/**
 * Sanitize filename
 */
export function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9._-]/g, '_') // Replace special characters
    .replace(/\.{2,}/g, '.') // Remove multiple dots
    .replace(/^\.+/, '') // Remove leading dots
    .substring(0, 255); // Limit length
}

/**
 * Generate secure filename
 */
export function generateSecureFilename(
  originalFilename: string,
  userId: number
): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  const sanitized = sanitizeFilename(originalFilename);
  const ext = sanitized.split('.').pop() || 'bin';

  return `${userId}_${timestamp}_${random}.${ext}`;
}

/**
 * Check for suspicious patterns in filename
 */
export function checkSuspiciousFilename(filename: string): boolean {
  const suspiciousPatterns = [
    /\.\.(\/|\\)/g, // Path traversal
    /[<>:"|?*]/g, // Invalid filename characters
    /^(con|prn|aux|nul|com\d|lpt\d)$/i, // Windows reserved names
    /\.exe$/i, // Executable
    /\.bat$/i, // Batch file
    /\.cmd$/i, // Command file
    /\.com$/i, // DOS executable
    /\.pif$/i, // Program information file
    /\.scr$/i, // Screen saver
    /\.vbs$/i, // VBScript
    /\.js$/i, // JavaScript
    /\.jar$/i, // Java archive
    /\.zip$/i, // Zip archive
    /\.rar$/i, // RAR archive
  ];

  return suspiciousPatterns.some((pattern) => pattern.test(filename));
}

/**
 * Scan file for viruses (placeholder for ClamAV integration)
 */
export async function scanFileForViruses(filePath: string): Promise<boolean> {
  // TODO: Integrate with ClamAV or similar antivirus service
  // For now, return true (file is safe)
  // In production, implement actual virus scanning

  console.log(`[VIRUS SCAN] Scanning file: ${filePath}`);

  // Placeholder: Always return true
  return true;
}

/**
 * Validate file upload request
 */
export interface FileUploadValidation {
  mimeType: string;
  fileSize: number;
  filename: string;
  buffer?: Buffer;
  fileType: 'audio' | 'video' | 'image';
}

export function validateFileUpload(validation: FileUploadValidation): void {
  const { mimeType, fileSize, filename, buffer, fileType } = validation;

  // Check for suspicious filename
  if (checkSuspiciousFilename(filename)) {
    throw new ValidationError('Filename contains suspicious patterns');
  }

  // Validate based on file type
  switch (fileType) {
    case 'audio':
      validateAudioFile(mimeType, fileSize, buffer);
      break;
    case 'video':
      validateVideoFile(mimeType, fileSize, buffer);
      break;
    case 'image':
      validateImageFile(mimeType, fileSize, buffer);
      break;
    default:
      throw new ValidationError('Invalid file type');
  }
}

/**
 * Get file type from MIME type
 */
export function getFileTypeFromMimeType(
  mimeType: string
): 'audio' | 'video' | 'image' | 'unknown' {
  if (ALLOWED_AUDIO_TYPES.includes(mimeType)) {
    return 'audio';
  }
  if (ALLOWED_VIDEO_TYPES.includes(mimeType)) {
    return 'video';
  }
  if (mimeType.startsWith('image/')) {
    return 'image';
  }
  return 'unknown';
}

/**
 * Get file extension from MIME type
 */
export function getFileExtensionFromMimeType(mimeType: string): string {
  const extensions: Record<string, string> = {
    'audio/mpeg': 'mp3',
    'audio/wav': 'wav',
    'audio/flac': 'flac',
    'audio/ogg': 'ogg',
    'audio/webm': 'webm',
    'video/mp4': 'mp4',
    'video/webm': 'webm',
    'video/quicktime': 'mov',
    'video/x-msvideo': 'avi',
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };

  return extensions[mimeType] || 'bin';
}
