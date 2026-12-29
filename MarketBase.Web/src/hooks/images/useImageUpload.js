import { useState, useCallback } from "react";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { auth, storage } from "../../firebase";
import { buildStoragePath, validateImageFile } from "../../utils/imageUtils";

/*
 * This hook handles the actual communication with Firebase Storage.
 * It manages file uploads, loading states, and network errors.
 */

const STORAGE_KIND_MAIN = "main";
const STORAGE_KIND_ADDITIONAL = "additional";

const useImageUpload = (pathPrefix, maxSizeBytes) => {
  const [isUploadingMain, setIsUploadingMain] = useState(false);
  const [isUploadingAdditional, setIsUploadingAdditional] = useState(false);
  const [error, setError] = useState("");

  // This function uploads a single main image to the specific main folder.
  const uploadMain = useCallback(
    async (file) => {
      // Ensure file and category exist before starting the upload.
      if (!file) throw new Error("חובה להעלות תמונה ראשית.");
      if (!pathPrefix) throw new Error("יש לבחור קטגוריה.");

      const userId = auth.currentUser?.uid;
      if (!userId) throw new Error("יש להתחבר כדי להעלות תמונות.");

      // Re-validate the file to ensure it meets requirements.
      validateImageFile(file, maxSizeBytes);

      setIsUploadingMain(true);
      setError("");

      try {
        const storagePath = buildStoragePath(userId, STORAGE_KIND_MAIN, file, pathPrefix);
        const storageRef = ref(storage, storagePath);

        // Upload the raw bytes and wait for completion.
        await uploadBytes(storageRef, file);

        // Retrieve and return the public download URL.
        return await getDownloadURL(storageRef);
      } catch (err) {
        setError(err?.message || "");
        throw err;
      } finally {
        setIsUploadingMain(false);
      }
    },
    [pathPrefix, maxSizeBytes]
  );

  // This function uploads a list of additional images sequentially and returns their URLs.
  const uploadAdditional = useCallback(
    async (files) => {
      if (!files || files.length === 0) return [];
      if (!pathPrefix) throw new Error("יש לבחור קטגוריה.");

      const userId = auth.currentUser?.uid;
      if (!userId) throw new Error("יש להתחבר כדי להעלות תמונות.");

      // Validate every file in the batch to prevent errors during the process.
      files.forEach((file) => validateImageFile(file, maxSizeBytes));

      setIsUploadingAdditional(true);
      setError("");

      try {
        const uploadedUrls = [];

        /*
         * Upload files sequentially (one after another) rather than all at once.
         * This ensures each upload completes successfully and returns a valid URL before the next one starts.
         */
        for (const file of files) {
          const storagePath = buildStoragePath(userId, STORAGE_KIND_ADDITIONAL, file, pathPrefix);
          const storageRef = ref(storage, storagePath);

          // Perform the upload.
          await uploadBytes(storageRef, file);

          // Get the download URL only after the upload is confirmed finished.
          const url = await getDownloadURL(storageRef);

          uploadedUrls.push(url);
        }

        return uploadedUrls;
      } catch (err) {
        setError(err?.message || "");
        throw err;
      } finally {
        setIsUploadingAdditional(false);
      }
    },
    [pathPrefix, maxSizeBytes]
  );

  // Returns upload status flags and the trigger functions.
  return {
    isUploadingMain,
    isUploadingAdditional,
    error,
    setError,
    uploadError: error,
    setUploadError: setError,
    uploadMain,
    uploadAdditional,
  };
};

export default useImageUpload;
