import React, { useState, useRef, useEffect } from 'react';
import { Upload, X, FileText, CheckCircle, AlertCircle, RefreshCw, Film, Archive } from 'lucide-react';
import { uploadToCloudinary } from '../services/cloudinary';

interface FileUploadProps {
  onUploadComplete: (url: string, size?: string) => void;
  allowedTypes: string[]; // e.g. ['.pdf', 'video/*', '.zip']
  maxSizeMB: number;
  label: string;
  theme: 'dark' | 'light';
  currentValue?: string;
  onDelete?: () => void;
  iconType?: 'pdf' | 'video' | 'archive' | 'any';
}

export default function FileUpload({
  onUploadComplete,
  allowedTypes,
  maxSizeMB,
  label,
  theme,
  currentValue,
  onDelete,
  iconType = 'any'
}: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cancelRef = useRef<{ cancel?: () => void }>({});

  useEffect(() => {
    return () => {
      if (cancelRef.current.cancel) {
        cancelRef.current.cancel();
      }
    };
  }, []);

  // Helper to deduce filename from URL
  const getFileName = (url: string) => {
    try {
      const decoded = decodeURIComponent(url);
      const parts = decoded.split('/');
      const lastPart = parts[parts.length - 1];
      return lastPart.split('?')[0];
    } catch (e) {
      return "uploaded_file";
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndUpload(e.target.files[0]);
    }
  };

  const validateAndUpload = async (file: File) => {
    setError(null);
    setCurrentFile(file);
    setProgress(0);

    // Validate size
    const sizeMB = file.size / (1024 * 1024);
    if (sizeMB > maxSizeMB) {
      setError(`File is too large (${sizeMB.toFixed(1)}MB). Maximum allowed size is ${maxSizeMB}MB.`);
      return;
    }

    // Validate type
    const fileExt = '.' + file.name.split('.').pop()?.toLowerCase();
    const matchesType = allowedTypes.length === 0 || allowedTypes.some(type => {
      if (type.endsWith('/*')) {
        const baseType = type.split('/')[0];
        return file.type.startsWith(baseType);
      }
      return file.type === type || file.name.toLowerCase().endsWith(type.toLowerCase()) || fileExt === type.toLowerCase();
    });

    if (allowedTypes.length > 0 && !matchesType) {
      setError(`Invalid file type. Please upload a file matching: ${allowedTypes.join(', ')}`);
      return;
    }

    await startUpload(file, sizeMB);
  };

  const startUpload = async (file: File, sizeMB: number) => {
    setUploading(true);
    setError(null);

    const formattedSize = sizeMB < 0.1 ? `${(file.size / 1024).toFixed(1)} KB` : `${sizeMB.toFixed(1)} MB`;

    try {
      const secureUrl = await uploadToCloudinary(file, (percent) => {
        setProgress(percent);
      }, cancelRef.current);
      
      setProgress(100);
      setTimeout(() => {
        setUploading(false);
        onUploadComplete(secureUrl, formattedSize);
      }, 350);
    } catch (err: any) {
      if (err.message !== 'Upload canceled by user.') {
        setError(`Upload Error: ${err.message || err}`);
      }
      setUploading(false);
    }
  };

  const cancelUpload = () => {
    if (cancelRef.current.cancel) {
      cancelRef.current.cancel();
      cancelRef.current = {};
    }
    setUploading(false);
    setError('Upload canceled.');
  };

  const retryUpload = () => {
    if (currentFile) {
      const sizeMB = currentFile.size / (1024 * 1024);
      startUpload(currentFile, sizeMB);
    }
  };

  const getIcon = () => {
    switch (iconType) {
      case 'pdf':
        return <FileText className="w-10 h-10 text-red-500" />;
      case 'video':
        return <Film className="w-10 h-10 text-indigo-500" />;
      case 'archive':
        return <Archive className="w-10 h-10 text-amber-500" />;
      default:
        return <Upload className="w-10 h-10 text-blue-500" />;
    }
  };

  // Preview renderer inside FileUpload
  const renderFilePreview = (url: string) => {
    const lowerUrl = url.toLowerCase();
    const isImage = lowerUrl.match(/\.(jpg|jpeg|png|webp|svg|gif)$/);
    const isVideo = lowerUrl.match(/\.(mp4|mov|webm)$/);
    const isPdf = lowerUrl.includes('.pdf') || lowerUrl.endsWith('.pdf');

    if (isImage) {
      return (
        <div className="w-full max-h-48 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800 bg-black/5 flex items-center justify-center p-1.5 mb-2.5">
          <img src={url} alt="Attached Preview" className="max-h-44 object-contain rounded" referrerPolicy="no-referrer" />
        </div>
      );
    }

    if (isVideo) {
      return (
        <div className="w-full rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800 bg-black mb-2.5">
          <video src={url} controls className="w-full max-h-56 object-contain" referrerPolicy="no-referrer" />
        </div>
      );
    }

    if (isPdf) {
      return (
        <div className="w-full h-40 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800 mb-2.5 bg-gray-100 dark:bg-gray-950/40">
          <iframe 
            src={`https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`} 
            title="PDF Document Preview"
            className="w-full h-full border-0"
          />
        </div>
      );
    }

    return null;
  };

  return (
    <div className="space-y-2 w-full">
      <div className="flex justify-between items-center">
        <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-gray-500">
          {label}
        </label>
        {currentFile && (
          <span className="text-[9px] font-mono text-gray-400 dark:text-gray-500">
            {(currentFile.size / (1024 * 1024)).toFixed(1)} MB
          </span>
        )}
      </div>

      {currentValue ? (
        <div className={`p-4 rounded-xl border space-y-3 ${
          theme === 'dark' ? 'bg-[#1a1f33] border-gray-800' : 'bg-gray-50 border-gray-100 shadow-sm'
        }`}>
          {renderFilePreview(currentValue)}

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              {getIcon()}
              <div className="min-w-0">
                <p className={`text-xs font-semibold truncate ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {getFileName(currentValue)}
                </p>
                <p className="text-[10px] text-gray-500 font-mono truncate">
                  Cloudinary Production Asset
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-2 py-1 rounded bg-gray-500 hover:bg-gray-400 text-white text-[10px] font-bold uppercase tracking-wider transition-all"
              >
                Replace
              </button>
              <a
                href={currentValue}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold uppercase tracking-wider transition-all"
              >
                Open
              </a>
              {onDelete && (
                <button
                  type="button"
                  onClick={onDelete}
                  className="p-1 rounded text-gray-400 hover:text-red-500 transition-colors"
                  title="Remove attached file"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={!uploading ? () => fileInputRef.current?.click() : undefined}
          className={`p-6 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-center transition-all ${
            dragActive
              ? 'border-blue-500 bg-blue-500/5'
              : theme === 'dark'
              ? 'border-gray-800 hover:border-gray-700 hover:bg-gray-900/20'
              : 'border-gray-200 hover:border-blue-500 hover:bg-blue-50/10'
          } ${uploading ? 'cursor-default' : 'cursor-pointer'}`}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileChange}
            accept={allowedTypes.join(',')}
          />

          {uploading ? (
            <div className="space-y-3 w-full max-w-xs" onClick={(e) => e.stopPropagation()}>
              <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mx-auto" />
              <div className="space-y-1.5">
                <p className={`text-xs font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Uploading to Cloudinary...
                </p>
                {currentFile && (
                  <p className="text-[9px] font-mono text-gray-500 truncate max-w-full">
                    {currentFile.name}
                  </p>
                )}
                <div className={`w-full h-1.5 rounded-full overflow-hidden ${
                  theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'
                }`}>
                  <div
                    className="h-full bg-blue-500 transition-all duration-150"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono text-gray-500">
                  <span>{progress}% Completed</span>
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
            <div className="space-y-2">
              <div className="mx-auto flex justify-center">{getIcon()}</div>
              <div>
                <p className={`text-xs font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Drag and drop your file here, or <span className="text-blue-500 font-bold">browse</span>
                </p>
                <p className="text-[10px] text-gray-500 mt-1">
                  Supports up to {maxSizeMB}MB • Accepting {allowedTypes.map(t => t.toUpperCase()).join(', ')}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] text-red-500 font-medium">
          <div className="flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
          {currentFile && !uploading && (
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
    </div>
  );
}
