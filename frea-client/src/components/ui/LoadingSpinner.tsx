import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  text?: string;
}

export function LoadingSpinner({ size = 'md', className, text = 'Loading...' }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12'
  };

  return (
    <div className={cn('flex items-center justify-center', className)}>
      <div className="text-center">
        <div 
          className={cn(
            'animate-spin rounded-full border-b-2 border-[color:var(--color-brand-primary)] mx-auto mb-4',
            sizeClasses[size]
          )}
        />
        {text && (
          <p className="text-[color:var(--color-text-med)]">{text}</p>
        )}
      </div>
    </div>
  );
}
