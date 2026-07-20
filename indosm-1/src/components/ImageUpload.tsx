import React, { useState, useRef, useEffect } from 'react';
import { Upload, X, FileImage, Image as ImageIcon, AlertCircle, RefreshCw, Film, FileText } from 'lucide-react';
import { uploadToCloudinary } from '../services/cloudinary';

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  theme: 'dark' | 'light';
  label?: string;
  maxSizeMB?: number;
}

export default function ImageUpload({
  value,
  onChange,
  theme,
  label,
  maxSizeMB = 10
}: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cancelRef = useRef<{ cancel?: () => void }>({});

  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.svg', '.webp', '.gif'];
  const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/svg+xml', 'image/gif'];

  // Cleanup cancel on unmount
  useEffect(() => {
    return () => {
      if (cancelRef.current.cancel) {
        cancelRef.current.cancel();
      }
    };
  }, []);

  const handleFile = async (file: File) => {
    setError(null);
    setCurrentFile(file);

    // Validate type
    const fileExt = '.' + file.name.split('.').pop()?.toLowerCase();
    const isValidType = allowedMimeTypes.includes(file.type) || allowedExtensions.includes(fileExt);
    if (!isValidType) {
      setError(`Invalid image type. Please upload: ${allowedExtensions.join(', ')}`);
      return;
    }

    // Validate size
    const maxSize = maxSizeMB * 1024 * 1024;
    if (file.size > maxSize) {
      setError(`File size exceeds the ${maxSizeMB}MB limit (File: ${(file.size / (1024 * 1024)).toFixed(1)}MB).`);
      return;
    }

    await startUpload(file);
  };

  const startUpload = async (file: File) => {
    try {
      setProgress(0);
      setError(null);

      const secureUrl = await uploadToCloudinary(file, (percent) => {
        setProgress(percent);
      }, cancelRef.current);
      
      setProgress(100);
      setTimeout(() => {
        onChange(secureUrl);
        setProgress(null);
      }, 350);
    } catch (uploadErr: any) {
      // Don't show error if it was a manual cancellation
      if (uploadErr.message !== 'Upload canceled by user.') {
        setError(uploadErr.message || 'Failed to upload image to Cloudinary.');
      }
      setProgress(null);
    }
  };

  const cancelUpload = () => {
    if (cancelRef.current.cancel) {
      cancelRef.current.cancel();
      cancelRef.current = {};
    }
    setProgress(null);
    setError('Upload canceled.');
  };

  const retryUpload = () => {
    if (currentFile) {
      startUpload(currentFile);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const removeImage = () => {
    onChange('');
    setError(null);
    setCurrentFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Deduces readable filename from URL or state
  const getDisplayFileName = () => {
    if (currentFile) return currentFile.name;
    if (value) {
      try {
        const decoded = decodeURIComponent(value);
        return decoded.substring(decoded.lastIndexOf('/') + 1).split('?')[0];
      } catch (e) {
        return 'cloudinary_image.png';
      }
    }
    return '';
  };

  const getDisplayFileSize = () => {
    if (currentFile) {
      const sizeMB = currentFile.size / (1024 * 1024);
      return sizeMB < 0.1 ? `${(currentFile.size / 1024).toFixed(1)} KB` : `${sizeMB.toFixed(1)} MB`;
    }
    return '';
  };

  const containerBg = theme === 'dark' 
    ? (isDragging ? 'bg-blue-500/10 border-blue-500' : 'bg-gray-950/40 border-gray-800 hover:border-gray-700')
    : (isDragging ? 'bg-blue-50/50 border-blue-500' : 'bg-gray-50 border-gray-200 hover:border-gray-300');

  // Preview renderer that supports Images, Video, or PDF url
  const renderPreview = (url: string) => {
    const lowerUrl = url.toLowerCase();
    if (lowerUrl.includes('.pdf') || lowerUrl.endsWith('.pdf')) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-gray-900/10 dark:bg-gray-950/50">
          <FileText className="w-12 h-12 text-red-500 mb-2 animate-pulse" />
          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">PDF Document Attached</span>
        </div>
      );
    }
    if (lowerUrl.includes('.mp4') || lowerUrl.includes('.mov') || lowerUrl.includes('.webm') || lowerUrl.endsWith('.mp4') || lowerUrl.endsWith('.mov') || lowerUrl.endsWith('.webm')) {
      return (
        <video 
          src={url} 
          controls 
          className="max-h-full max-w-full object-contain" 
          referrerPolicy="no-referrer"
        />
      );
    }
    // Default image
    return (
      <img 
        src={url} 
        alt="Uploaded Preview" 
        className="max-h-full max-w-full object-contain"
        referrerPolicy="no-referrer"
      />
    );
  };

  return (
    <div className="space-y-2 w-full">
      {label && (
        <div className="flex justify-between items-center">
          <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-gray-500">
            {label}
          </label>
          {getDisplayFileSize() && (
            <span className="text-[9px] font-mono text-gray-400 dark:text-gray-500">
              {getDisplayFileSize()}
            </span>
          )}
        </div>
      )}

      {value ? (
        // Preview State
        <div className={`relative rounded-xl border overflow-hidden group ${
          theme === 'dark' ? 'border-gray-800 bg-gray-950/20' : 'border-gray-200 bg-gray-50'
        }`}>
          <div className="aspect-video w-full flex items-center justify-center bg-black/40 overflow-hidden relative">
            {renderPreview(value)}
            {/* Hover Actions overlay */}
            <div className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center gap-2.5 transition-all">
              <span className="text-white text-[11px] font-medium px-4 text-center truncate max-w-full">
                {getDisplayFileName()}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 bg-white/20 hover:bg-white/35 text-white rounded-lg transition-all flex items-center gap-1.5 text-xs font-semibold"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Replace
                </button>
                <button
                  type="button"
                  onClick={removeImage}
                  className="px-3 py-1.5 bg-red-600/80 hover:bg-red-600 text-white rounded-lg transition-all flex items-center gap-1.5 text-xs font-semibold"
                >
                  <X className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
            </div>
          </div>
          <div className="px-3 py-2 flex items-center justify-between">
            <span className="text-[10px] font-mono text-gray-500 truncate max-w-[70%]">
              {getDisplayFileName()}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-[10px] font-semibold text-blue-500 hover:underline"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={removeImage}
                className="text-[10px] font-semibold text-red-500 hover:underline"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : (
        // Dropzone / Progress Area
        <div
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={progress === null ? () => fileInputRef.current?.click() : undefined}
          className={`border-2 border-dashed rounded-xl p-5 flex flex-col items-center justify-center text-center transition-all ${containerBg} ${
            progress === null ? 'cursor-pointer' : 'cursor-default'
          }`}
        >
          {progress !== null ? (
            // Active Upload with cancel option
            <div className="w-full max-w-[240px] space-y-3 py-2" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-center">
                <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
              </div>
              <div className="space-y-1.5">
                <p className={`text-xs font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Uploading to Cloudinary...
                </p>
                {currentFile && (
                  <p className="text-[9px] font-mono text-gray-500 truncate max-w-full">
                    {currentFile.name}
                  </p>
                )}
                <div className="w-full bg-gray-200 dark:bg-gray-800 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-blue-600 h-full rounded-full transition-all duration-150" 
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono text-gray-500">
                  <span>{progress}%</span>
                  <button
                    type="button"
                    onClick={cancelUpload}
                    className="text-red-500 hover:underline font-bold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          ) : (
            // Default select state
            <>
              <div className={`p-2.5 rounded-xl mb-2.5 ${
                theme === 'dark' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-blue-50 text-blue-600 border border-blue-100'
              }`}>
                <Upload className="w-5 h-5" />
              </div>
              <p className={`text-xs font-semibold mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Drag & drop image, or <span className="text-blue-500 underline hover:text-blue-400 font-bold">browse</span>
              </p>
              <p className="text-[10px] text-gray-500">
                Supports JPG, PNG, WEBP, SVG, GIF (Max {maxSizeMB}MB)
              </p>
            </>
          )}
        </div>
      )}

      {error && (
        <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] text-red-500 font-medium">
          <div className="flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </div>
          {currentFile && progress === null && (
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                type="button"
                onClick={retryUpload}
                className="text-blue-500 hover:underline font-bold uppercase tracking-wider text-[9px]"
              >
                Retry
              </button>
              <span className="text-gray-400">|</span>
              <button
                type="button"
                onClick={() => setError(null)}
                className="text-gray-400 hover:text-gray-600 font-bold uppercase tracking-wider text-[9px]"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      )}

      <input
        type="file"
        ref={fileInputRef}
        onChange={onFileSelect}
        accept=".jpg,.jpeg,.png,.webp,.svg,.gif"
        className="hidden"
      />
    </div>
  );
}
