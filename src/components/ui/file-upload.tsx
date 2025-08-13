import React from 'react';
import { twMerge } from 'tailwind-merge';
import { Upload, X } from 'lucide-react';
import { Button } from './button';
import { uploadService } from '@/services/upload-service';
import Image from 'next/image';
import { toast } from 'react-hot-toast';

interface FileUploadProps {
  value?: string;
  onChange: (url: string) => void;
  onError?: (error: Error) => void;
  className?: string;
  accept?: string;
  maxSize?: number; // in MB
  disabled?: boolean;
}

export function FileUpload({
  value,
  onChange,
  onError,
  className,
  accept = 'image/*',
  maxSize = 5, // 5MB default
  disabled = false,
}: FileUploadProps) {
  const [isUploading, setIsUploading] = React.useState(false);
  const [preview, setPreview] = React.useState<string | undefined>(value);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setPreview(value);
  }, [value]);

  const handleClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size
    if (file.size > maxSize * 1024 * 1024) {
      toast.error(`File size exceeds ${maxSize}MB limit`);
      return;
    }

    try {
      setIsUploading(true);
      const url = await uploadService.uploadFile(file);
      onChange(url);
      setPreview(url);
      toast.success('File uploaded successfully');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload file');
      if (onError && error instanceof Error) {
        onError(error);
      }
    } finally {
      setIsUploading(false);
      // Reset the input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemove = () => {
    onChange('');
    setPreview(undefined);
  };

  return (
    <div
      className={twMerge(
        'flex flex-col items-center gap-4',
        className
      )}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept={accept}
        disabled={disabled || isUploading}
      />

      {preview ? (
        <div className="relative h-40 w-40 overflow-hidden rounded-md border">
          <Image
            src={preview}
            alt="Preview"
            fill
            className="object-cover"
          />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute right-1 top-1 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
            disabled={disabled || isUploading}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div
          onClick={handleClick}
          className={twMerge(
            'flex h-40 w-full cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-800 dark:hover:bg-gray-700',
            disabled && 'cursor-not-allowed opacity-50'
          )}
        >
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <Upload className="mb-2 h-8 w-8 text-gray-500" />
            <p className="mb-2 text-sm text-gray-500">
              <span className="font-semibold">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-gray-500">
              {accept.replace('image/*', 'PNG, JPG, GIF')} (max {maxSize}MB)
            </p>
          </div>
        </div>
      )}

      {!preview && (
        <Button
          type="button"
          onClick={handleClick}
          variant="outline"
          isLoading={isUploading}
          disabled={disabled}
          leftIcon={<Upload className="h-4 w-4" />}
        >
          Upload File
        </Button>
      )}
    </div>
  );
}

FileUpload.displayName = 'FileUpload'; 