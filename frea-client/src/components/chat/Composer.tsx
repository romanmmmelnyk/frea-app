"use client";

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Send } from 'lucide-react';

export interface ComposerProps {
  onSend: (message: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  initialValue?: string;
}

export function Composer({ 
  onSend, 
  placeholder = "Ask me anything…",
  disabled = false,
  className,
  initialValue = ""
}: ComposerProps) {
  const [message, setMessage] = useState(initialValue);
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Preserve input on focus
  useEffect(() => {
    if (isFocused && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isFocused]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSend(message.trim());
      setMessage('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  const handleSendClick = () => {
    if (message.trim() && !disabled) {
      onSend(message.trim());
      setMessage('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className={cn('w-full', className)}>
      <div className="flex items-end gap-3 p-4 bg-[color:var(--color-surface-subtle)] border border-[color:var(--color-surface-divider)] rounded-xl shadow-sm hover:shadow-md transition-all duration-200">
        <div className="flex-1 min-h-[44px] flex items-end">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            className="w-full min-h-[36px] max-h-[120px] resize-none bg-[color:var(--color-surface-base)] border border-[color:var(--color-surface-divider)] rounded-lg px-4 py-3 outline-none text-[color:var(--color-text-high)] placeholder-[color:var(--color-text-muted)] text-sm leading-relaxed focus:ring-2 focus:ring-[color:var(--color-brand-primary)] focus:border-[color:var(--color-brand-primary)] transition-all duration-200"
            style={{ 
              height: 'auto',
              minHeight: '36px',
              maxHeight: '120px'
            }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = 'auto';
              target.style.height = Math.min(target.scrollHeight, 120) + 'px';
            }}
          />
        </div>
        
        <Button
          type="submit"
          onClick={handleSendClick}
          disabled={!message.trim() || disabled}
          className="flex-shrink-0 w-[44px] h-[44px] rounded-lg bg-gradient-to-r from-[color:var(--color-brand-primary)] to-[color:var(--color-brand-primary-hover)] text-white shadow-md hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 transition-all duration-200"
        >
          <Send className="w-5 h-5" />
        </Button>
      </div>
    </form>
  );
}
