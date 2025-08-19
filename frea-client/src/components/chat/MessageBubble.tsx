import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { User, Bot, Info } from 'lucide-react';

export interface MessageBubbleProps {
  role: 'user' | 'assistant' | 'system';
  content: string;
  isStreaming?: boolean;
  className?: string;
}

const roleConfig = {
  user: {
    bg: 'bg-[color:var(--color-surface-elevated)] dark:bg-[color:var(--color-surface-elevated)]',
    border: 'border-[color:var(--color-surface-divider)] dark:border-[color:var(--color-surface-divider)]',
    text: 'text-[color:var(--color-text-high)] dark:text-[color:var(--color-text-high)]',
    align: 'ml-auto',
    icon: User,
    iconColor: 'text-[color:var(--color-brand-primary)] dark:text-[color:var(--color-brand-primary)]',
  },
  assistant: {
    bg: 'bg-[color:var(--color-surface-base)] dark:bg-[color:var(--color-surface-subtle)]',
    border: 'border-[color:var(--color-surface-divider)] dark:border-[color:var(--color-surface-divider)]',
    text: 'text-[color:var(--color-text-high)] dark:text-[color:var(--color-text-high)]',
    align: 'mr-auto',
    icon: Bot,
    iconColor: 'text-[color:var(--color-text-high)] dark:text-[color:var(--color-text-high)]',
  },
  system: {
    bg: 'bg-transparent dark:bg-transparent',
    border: 'border-[color:var(--color-surface-divider)] dark:border-[color:var(--color-surface-divider)]',
    text: 'text-[color:var(--color-text-med)] dark:text-[color:var(--color-text-med)]',
    align: 'mx-auto',
    icon: Info,
    iconColor: 'text-[color:var(--color-text-med)] dark:text-[color:var(--color-text-med)]',
  },
};

export function MessageBubble({ 
  role, 
  content, 
  isStreaming = false, 
  className 
}: MessageBubbleProps) {
  const config = roleConfig[role];
  const IconComponent = config.icon;
  const [displayedContent, setDisplayedContent] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showCursor, setShowCursor] = useState(true);
  const processedContentRef = useRef<string>('');

  // Blinking cursor effect
  useEffect(() => {
    if (isTyping) {
      const cursorInterval = setInterval(() => {
        setShowCursor(prev => !prev);
      }, 500);
      return () => clearInterval(cursorInterval);
    }
  }, [isTyping]);

  // Handle typing animation for assistant messages
  useEffect(() => {
    if (role === 'assistant' && content && !isStreaming) {
      // Check if this is a new message (no typing animation for existing ones)
      const isNewMessage = content !== processedContentRef.current;
      
      if (isNewMessage) {
        // Start typing animation for new messages
        setIsTyping(true);
        setDisplayedContent('');
        processedContentRef.current = content;
        
        let index = 0;
        const typeInterval = setInterval(() => {
          if (index < content.length) {
            setDisplayedContent(content.slice(0, index + 1));
            index++;
          } else {
            setIsTyping(false);
            setShowCursor(false);
            clearInterval(typeInterval);
          }
        }, 15); // Faster typing speed: 15ms per character

        return () => clearInterval(typeInterval);
      } else {
        // For existing messages, show content immediately
        setDisplayedContent(content);
        setIsTyping(false);
        setShowCursor(false);
      }
    } else if (role === 'assistant' && isStreaming) {
      // For thinking messages, show full content immediately
      setDisplayedContent(content);
      setIsTyping(false);
      setShowCursor(false);
    } else {
      // For user messages or system messages, show content immediately
      setDisplayedContent(content);
      setIsTyping(false);
      setShowCursor(false);
    }
  }, [content, role, isStreaming]);

  return (
    <div className={cn('flex w-full', config.align)}>
      <div className={cn(
        'flex max-w-[720px] gap-3 p-3 rounded-2xl border',
        config.bg,
        config.border,
        config.text,
        className
      )}>
        {role !== 'system' && (
          <div className={cn('flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center', 
            role === 'user' 
              ? 'bg-[color:var(--color-brand-primary)]/10 dark:bg-[color:var(--color-brand-primary)]/20'
              : 'bg-[color:var(--color-surface-subtle)] dark:bg-[color:var(--color-surface-elevated)]'
          )}>
            <IconComponent className={cn('w-3 h-3', config.iconColor)} />
          </div>
        )}
        
        <div className="flex-1 min-w-0">
          <div className="text-xs font-medium text-[color:var(--color-text-med)] dark:text-[color:var(--color-text-med)] mb-1">
            {role === 'user' ? 'You' : role === 'assistant' ? 'Assistant' : 'System'}
          </div>
          <div className="prose prose-sm max-w-none">
            <div className="whitespace-pre-wrap break-words">
              {displayedContent}
              {isTyping && (
                <span className={cn(
                  'inline-block w-0.5 h-5 ml-1 transition-all duration-150',
                  showCursor 
                    ? 'bg-[color:var(--color-brand-primary)] opacity-100' 
                    : 'bg-transparent opacity-0'
                )} />
              )}
              {isStreaming && (
                <span className="inline-flex items-center ml-2">
                  <span className="w-1 h-1 bg-[color:var(--color-brand-primary)] rounded-full animate-pulse mx-0.5" />
                  <span className="w-1 h-1 bg-[color:var(--color-brand-primary)] rounded-full animate-pulse mx-0.5" style={{ animationDelay: '0.2s' }} />
                  <span className="w-1 h-1 bg-[color:var(--color-brand-primary)] rounded-full animate-pulse mx-0.5" style={{ animationDelay: '0.4s' }} />
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
