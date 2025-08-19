'use client';

import React, { useState, useRef } from 'react';
import { Button } from './button';
import { Camera, Upload, X, User, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/lib/utils';

interface AvatarUploadProps {
  currentAvatar?: string;
  className?: string;
}

export function AvatarUpload({ currentAvatar, className }: AvatarUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { uploadAvatar } = useAuthStore();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Clear previous states
      setError(null);
      setSuccess(null);

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        setError('Please select a JPG or PNG image file.');
        return;
      }

      // Validate file size (5MB)
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        setError('File size must be less than 5MB.');
        return;
      }

      // Create preview URL
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleUpload = async () => {
    const file = fileInputRef.current?.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);
    setSuccess(null);

    try {
      await uploadAvatar(file);
      setSuccess('Avatar uploaded successfully!');
      
      // Clear preview after successful upload
      setPreviewUrl(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error('Avatar upload failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Avatar upload failed. Please try again.';
      setError(errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  const handleCancel = () => {
    setPreviewUrl(null);
    setError(null);
    setSuccess(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getAvatarUrl = (avatar: string) => {
    // If it's a full URL, use it directly
    if (avatar.startsWith('http')) {
      return avatar;
    }
    // Otherwise, construct the URL from the backend
    return `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/uploads/avatars/${avatar}`;
  };

  return (
    <div className={cn('flex flex-col items-center space-y-4', className)}>
      {/* Error Message */}
      {error && (
        <div className="w-full p-3 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
          <AlertCircle size={16} className="text-red-500 flex-shrink-0" />
          <span className="text-sm text-red-700">{error}</span>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="w-full p-3 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-2">
          <CheckCircle size={16} className="text-green-500 flex-shrink-0" />
          <span className="text-sm text-green-700">{success}</span>
        </div>
      )}

      {/* Avatar Display */}
      <div className="relative">
        <div className="w-24 h-24 rounded-full overflow-hidden bg-[color:var(--color-surface-subtle)] border-2 border-[color:var(--color-surface-divider)]">
          {currentAvatar ? (
            <img
              src={getAvatarUrl(currentAvatar)}
              alt="User avatar"
              className="w-full h-full object-cover"
              onError={(e) => {
                // Fallback to default avatar if image fails to load
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                target.nextElementSibling?.classList.remove('hidden');
              }}
            />
          ) : null}
          {(!currentAvatar || previewUrl) && (
            <div className={cn(
              'w-full h-full flex items-center justify-center',
              currentAvatar && !previewUrl ? 'hidden' : ''
            )}>
              <User size={32} className="text-[color:var(--color-text-muted)]" />
            </div>
          )}
        </div>

        {/* Upload Button Overlay */}
        <Button
          size="sm"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          className="absolute -bottom-2 -right-2 w-8 h-8 p-0 rounded-full bg-[color:var(--color-surface-base)] border-[color:var(--color-surface-divider)] hover:bg-[color:var(--color-surface-subtle)]"
          disabled={isUploading}
        >
          <Camera size={16} />
        </Button>
      </div>

      {/* File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Preview and Actions */}
      {previewUrl && (
        <div className="space-y-3">
          <div className="w-32 h-32 rounded-lg overflow-hidden border border-[color:var(--color-surface-divider)]">
            <img
              src={previewUrl}
              alt="Preview"
              className="w-full h-full object-cover"
            />
          </div>
          
          <div className="flex space-x-2">
            <Button
              size="sm"
              onClick={handleUpload}
              disabled={isUploading}
              className="flex-1"
            >
              <Upload size={16} className="mr-2" />
              {isUploading ? 'Uploading...' : 'Upload'}
            </Button>
            
            <Button
              size="sm"
              variant="outline"
              onClick={handleCancel}
              disabled={isUploading}
            >
              <X size={16} />
            </Button>
          </div>
        </div>
      )}

      {/* Upload Instructions */}
      <div className="text-center">
        <p className="text-sm text-[color:var(--color-text-med)]">
          Click the camera icon to upload a new avatar
        </p>
        <p className="text-xs text-[color:var(--color-text-muted)] mt-1">
          Supported formats: JPG, PNG • Max size: 5MB
        </p>
      </div>
    </div>
  );
}
