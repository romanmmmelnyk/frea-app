import React from 'react';
import { cn } from '@/lib/utils';
import { Bot } from 'lucide-react';

export interface TypingIndicatorProps {
  className?: string;
  message?: string;
}

export function TypingIndicator({ 
  className,
  message = "Assistant is typing..."
}: TypingIndicatorProps) {
  return (
    <div className={cn('flex w-full', className)}>
      <div className="flex max-w-[720px] gap-3 p-4 rounded-2xl border bg-white border-[rgba(15,23,42,0.08)]">
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[rgba(15,23,42,0.08)] flex items-center justify-center">
          <Bot className="w-4 h-4 text-[#0F172A]" />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium mb-1 text-[#0F172A]">
            Assistant
          </div>
          <div className="flex items-center gap-1 text-[rgba(15,23,42,0.72)]">
            <span className="text-sm">{message}</span>
            <div className="flex gap-1">
              <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
