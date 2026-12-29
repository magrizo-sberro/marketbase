/*
 * This file provides utility functions for validating and preparing image files.
 * It also centralizes common constants used by image selection and upload flows.
 */

// This value defines the default maximum number of images allowed per listing.
export const DEFAULT_MAX_IMAGES = 4;

export const BYTES_PER_KB = 1024;
export const BYTES_PER_MB = BYTES_PER_KB * BYTES_PER_KB;

// This value controls when to switch from displaying bytes to displaying MB.
export const MB_THRESHOLD = 1;

// This value controls the number of decimals shown when displaying MB.
export const MB_DECIMALS = 1;


// This function converts a file size in bytes to a human-friendly label.
export const buildFriendlySizeLabel = (bytes) => {
  const mb = bytes / BYTES_PER_MB;
  return mb >= MB_THRESHOLD ? `${mb.toFixed(MB_DECIMALS)}MB` : `${bytes} bytes`;
};

// This function validates that the file is an image and respects the configured size limit.
export const validateImageFile = (file, maxSizeBytes) => {
  if (!file) {
    throw new Error("חובה לבחור קובץ.");
  }

  if (!file.type.startsWith("image/")) {
    throw new Error(`הקובץ ${file.name} אינו תמונה.`);
  }

  if (file.size > maxSizeBytes) {
    throw new Error(`הקובץ ${file.name} גדול מדי (מקסימום ${buildFriendlySizeLabel(maxSizeBytes)}).`);
  }
};

// This function creates a unique storage path for an uploaded image.
export const buildStoragePath = (userId, subfolder, file, pathPrefix) => {
  const timestamp = Date.now();
  const safeName = file.name.replace(/\s+/g, "_");
  const prefix = pathPrefix ? `${pathPrefix}/${subfolder}` : subfolder;

  return `${prefix}/${userId}/${timestamp}_${safeName}`;
};

// This function normalizes different file selection shapes into a plain Array<File>.
export const normalizeFileSelection = (files) => {
  if (files instanceof FileList) {
    return Array.from(files);
  }

  if (files instanceof File) {
    return [files];
  }

  if (Array.isArray(files)) {
    return files;
  }

  return [];
};

// This function calculates upload quota details based on an existing + new images list.
export const calculateImageQuota = (existingUrls = [], newFiles = [], maxLimit = DEFAULT_MAX_IMAGES) => {
  const existingCount = existingUrls?.length || 0;
  const newCount = newFiles?.length || 0;
  const total = existingCount + newCount;

  return { total, remaining: Math.max(0, maxLimit - total), isMaxReached: total >= maxLimit };
};