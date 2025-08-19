import { ReactNode } from 'react';
import { Button } from './button';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    variant?: 'default' | 'outline' | 'ghost';
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
    variant?: 'default' | 'outline' | 'ghost';
  };
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
  className,
  size = 'md'
}: EmptyStateProps) {
  const sizeClasses = {
    sm: 'py-8',
    md: 'py-12',
    lg: 'py-16'
  };

  const iconSize = {
    sm: 'w-16 h-16',
    md: 'w-20 h-20',
    lg: 'w-24 h-24'
  };

  return (
    <div className={cn(
      'flex flex-col items-center justify-center text-center',
      sizeClasses[size],
      className
    )}>
      {icon && (
        <div className={cn(
          'mb-4 text-[color:var(--color-text-muted)] opacity-60',
          iconSize[size]
        )}>
          {icon}
        </div>
      )}
      
      <h3 className={cn(
        'font-semibold text-[color:var(--color-text-high)] mb-2',
        size === 'sm' ? 'text-lg' : size === 'md' ? 'text-xl' : 'text-2xl'
      )}>
        {title}
      </h3>
      
      {description && (
        <p className={cn(
          'text-[color:var(--color-text-med)] mb-6 max-w-md',
          size === 'sm' ? 'text-sm' : 'text-base'
        )}>
          {description}
        </p>
      )}
      
      {(action || secondaryAction) && (
        <div className="flex flex-col sm:flex-row gap-3">
          {action && (
            <Button
              onClick={action.onClick}
              variant={action.variant || 'default'}
              className="bg-[color:var(--color-brand-primary)] hover:bg-[color:var(--color-brand-primary-hover)] text-[color:var(--color-brand-primary-on)]"
            >
              {action.label}
            </Button>
          )}
          
          {secondaryAction && (
            <Button
              onClick={secondaryAction.onClick}
              variant={secondaryAction.variant || 'outline'}
            >
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

// Predefined empty states for common scenarios
export function ChatEmptyState({ onNewChat }: { onNewChat: () => void }) {
  return (
    <EmptyState
      icon={
        <svg className="w-full h-full" fill="currentColor" viewBox="0 0 24 24">
          <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4l4 4 4-4h4c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
        </svg>
      }
      title="No conversations yet"
      description="Start your first conversation to get insights about properties, market trends, and investment opportunities."
      action={{
        label: "Start New Chat",
        onClick: onNewChat
      }}
    />
  );
}

export function SearchEmptyState({ query, onClearSearch }: { query: string; onClearSearch: () => void }) {
  return (
    <EmptyState
      icon={
        <svg className="w-full h-full" fill="currentColor" viewBox="0 0 24 24">
          <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
        </svg>
      }
      title={`No results for "${query}"`}
      description="Try adjusting your search terms or browse through your chat history."
      action={{
        label: "Clear Search",
        onClick: onClearSearch,
        variant: "outline"
      }}
      secondaryAction={{
        label: "Start New Chat",
        onClick: () => {},
        variant: "ghost"
      }}
      size="md"
    />
  );
}

export function ErrorEmptyState({ 
  title = "Something went wrong", 
  description = "We encountered an error while loading your content. Please try again.",
  onRetry,
  onGoHome
}: { 
  title?: string; 
  description?: string; 
  onRetry?: () => void;
  onGoHome?: () => void;
}) {
  return (
    <EmptyState
      icon={
        <svg className="w-full h-full" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
        </svg>
      }
      title={title}
      description={description}
      action={onRetry ? {
        label: "Try Again",
        onClick: onRetry
      } : undefined}
      secondaryAction={onGoHome ? {
        label: "Go Home",
        onClick: onGoHome,
        variant: "outline"
      } : undefined}
      size="md"
    />
  );
}

export function LoadingEmptyState({ 
  title = "Loading...", 
  description = "Please wait while we prepare your content."
}: { 
  title?: string; 
  description?: string; 
}) {
  return (
    <EmptyState
      icon={
        <div className="w-full h-full animate-spin rounded-full border-4 border-[color:var(--color-surface-divider)] border-t-[color:var(--color-brand-primary)]" />
      }
      title={title}
      description={description}
      size="md"
    />
  );
}
