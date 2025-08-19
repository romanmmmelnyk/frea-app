import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular' | 'rounded';
  width?: string | number;
  height?: string | number;
  lines?: number;
  animated?: boolean;
}

export function Skeleton({ 
  className, 
  variant = 'rounded', 
  width, 
  height, 
  lines = 1,
  animated = true 
}: SkeletonProps) {
  const baseClasses = cn(
    'bg-[color:var(--color-surface-divider)]',
    animated && 'animate-pulse',
    className
  );

  if (variant === 'text' && lines > 1) {
    return (
      <div className="space-y-2">
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={cn(
              baseClasses,
              'h-4 rounded',
              i === lines - 1 ? 'w-3/4' : 'w-full'
            )}
          />
        ))}
      </div>
    );
  }

  if (variant === 'text') {
    return (
      <div
        className={cn(
          baseClasses,
          'h-4 rounded',
          width ? `w-${width}` : 'w-full'
        )}
      />
    );
  }

  if (variant === 'circular') {
    return (
      <div
        className={cn(
          baseClasses,
          'rounded-full',
          width && height ? `w-${width} h-${height}` : 'w-10 h-10'
        )}
      />
    );
  }

  if (variant === 'rectangular') {
    return (
      <div
        className={cn(
          baseClasses,
          width && height ? `w-${width} h-${height}` : 'w-full h-20'
        )}
      />
    );
  }

  // Default rounded variant
  return (
    <div
      className={cn(
        baseClasses,
        'rounded-lg',
        width && height ? `w-${width} h-${height}` : 'w-full h-20'
      )}
    />
  );
}

// Specialized skeleton components
export function ChatSkeleton() {
  return (
    <div className="space-y-4 p-4">
      {/* User message skeleton */}
      <div className="flex justify-end">
        <div className="max-w-xs">
          <Skeleton variant="text" width="w-32" />
          <div className="flex justify-end mt-2">
            <Skeleton variant="circular" width="w-8" height="h-8" />
          </div>
        </div>
      </div>
      
      {/* Assistant message skeleton */}
      <div className="flex justify-start">
        <div className="max-w-xs">
          <div className="flex items-start gap-3">
            <Skeleton variant="circular" width="w-8" height="h-8" />
            <div className="space-y-2">
              <Skeleton variant="text" width="w-48" />
              <Skeleton variant="text" width="w-32" />
            </div>
          </div>
        </div>
      </div>
      
      {/* Another user message */}
      <div className="flex justify-end">
        <div className="max-w-xs">
          <Skeleton variant="text" width="w-24" />
          <div className="flex justify-end mt-2">
            <Skeleton variant="circular" width="w-8" height="h-8" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function MessageSkeleton() {
  return (
    <div className="flex items-start gap-3 p-4">
      <Skeleton variant="circular" width="w-8" height="h-8" />
      <div className="flex-1 space-y-2">
        <Skeleton variant="text" width="w-24" height="h-4" />
        <Skeleton variant="text" width="w-full" height="h-4" />
        <Skeleton variant="text" width="w-3/4" height="h-4" />
      </div>
    </div>
  );
}

export function ChatListSkeleton() {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-3 rounded-lg border border-[color:var(--color-surface-divider)]">
          <Skeleton variant="circular" width="w-10" height="h-10" />
          <div className="flex-1 space-y-2">
            <Skeleton variant="text" width="w-32" height="h-4" />
            <Skeleton variant="text" width="w-48" height="h-3" />
          </div>
          <Skeleton variant="text" width="w-16" height="h-3" />
        </div>
      ))}
    </div>
  );
}

export function ComposerSkeleton() {
  return (
    <div className="p-4 border-t border-[color:var(--color-surface-divider)]">
      <div className="flex items-end gap-3">
        <div className="flex-1">
          <Skeleton variant="rounded" width="w-full" height="h-12" />
        </div>
        <Skeleton variant="circular" width="w-12" height="h-12" />
      </div>
    </div>
  );
}
