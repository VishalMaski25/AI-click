// AI Clipart Generator - Image Utilities
import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system/legacy';

const MAX_IMAGE_SIZE = 1024; // Max dimension in pixels
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const SUPPORTED_FORMATS = ['jpg', 'jpeg', 'png', 'webp', 'bmp'];

/**
 * Validate image format
 */
export function validateImageFormat(uri) {
  const extension = uri.split('.').pop()?.toLowerCase();
  if (!extension || !SUPPORTED_FORMATS.includes(extension)) {
    // URI might not have extension (camera photos), allow it
    if (uri.startsWith('file://') || uri.startsWith('content://')) {
      return { valid: true };
    }
    return {
      valid: false,
      error: `Unsupported format: .${extension}. Use: ${SUPPORTED_FORMATS.join(', ')}`,
    };
  }
  return { valid: true };
}

/**
 * Compress and resize image to fit within constraints
 */
export async function processImage(uri) {
  try {
    // Get file info
    const fileInfo = await FileSystem.getInfoAsync(uri);
    
    let actions = [];
    let compress = 0.8;

    // Resize if needed
    actions.push({ resize: { width: MAX_IMAGE_SIZE } });

    // Compress more aggressively for large files
    if (fileInfo.size && fileInfo.size > MAX_FILE_SIZE) {
      compress = 0.5;
    }

    const result = await ImageManipulator.manipulateAsync(
      uri,
      actions,
      {
        compress,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      }
    );

    return {
      uri: result.uri,
      width: result.width,
      height: result.height,
      base64: result.base64,
    };
  } catch (error) {
    console.error('Image processing error:', error);
    throw new Error('Failed to process image. Please try another photo.');
  }
}

/**
 * Get image dimensions from URI
 */
export function getImageDimensions(uri) {
  return new Promise((resolve, reject) => {
    const { Image } = require('react-native');
    Image.getSize(
      uri,
      (width, height) => resolve({ width, height }),
      (error) => reject(error)
    );
  });
}

/**
 * Convert base64 to file URI
 */
export async function base64ToFile(base64, filename = 'clipart.png') {
  const fileUri = `${FileSystem.cacheDirectory}${filename}`;
  await FileSystem.writeAsStringAsync(fileUri, base64, {
    encoding: FileSystem.EncodingType.Base64,
  });
  return fileUri;
}

export default {
  validateImageFormat,
  processImage,
  getImageDimensions,
  base64ToFile,
};
