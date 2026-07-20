/**
 * Reusable Cloudinary upload service
 * Performs unsigned uploads to Cloudinary using specified Cloud Name and Upload Preset
 */

export async function uploadToCloudinary(
  file: File | Blob,
  onProgress?: (progress: number) => void,
  cancelRef?: { cancel?: () => void }
): Promise<string> {
  const cloudName = 'upuv0rf7';
  const uploadPreset = 'indosm_upload';
  const url = `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`;

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url, true);

    if (cancelRef) {
      cancelRef.cancel = () => {
        xhr.abort();
        reject(new Error('Upload canceled by user.'));
      };
    }

    if (onProgress && xhr.upload) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percentComplete = Math.round((event.loaded / event.total) * 100);
          onProgress(percentComplete);
        }
      };
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response = JSON.parse(xhr.responseText);
          if (response.secure_url) {
            resolve(response.secure_url);
          } else {
            reject(new Error('Secure URL not found in Cloudinary response.'));
          }
        } catch (e) {
          reject(new Error('Failed to parse Cloudinary response.'));
        }
      } else {
        try {
          const response = JSON.parse(xhr.responseText);
          reject(new Error(response.error?.message || 'Cloudinary upload failed.'));
        } catch (e) {
          reject(new Error(`Cloudinary upload failed with status code ${xhr.status}.`));
        }
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error during Cloudinary upload.'));
    };

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);
    formData.append('folder', 'indosm');
    xhr.send(formData);
  });
}
