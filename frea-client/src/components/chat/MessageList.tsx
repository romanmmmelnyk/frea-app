"use client";

import React, { useRef, useEffect, useCallback, useState } from 'react';
import { cn } from '@/lib/utils';
import { formatTimestamp } from '@/lib/dateUtils';
import { MessageBubble, MessageBubbleProps } from './MessageBubble';

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: Date;
  isStreaming?: boolean;
}

export interface MessageListProps {
  messages: Message[];
  className?: string;
  autoScroll?: boolean;
  showTimestamps?: boolean;
}

export function MessageList({ 
  messages, 
  className,
  autoScroll = true,
  showTimestamps = false
}: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isUserScrolling, setIsUserScrolling] = useState(false);
  const [lastScrollTop, setLastScrollTop] = useState(0);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    if (messagesEndRef.current && !isUserScrolling) {
      messagesEndRef.current.scrollIntoView({ behavior });
    }
  }, [isUserScrolling]);

  const scrollToBottomIfNearBottom = useCallback(() => {
    if (!containerRef.current || !autoScroll || isUserScrolling) return;
    
    const container = containerRef.current;
    const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 100;
    
    if (isNearBottom) {
      scrollToBottom('smooth');
    }
  }, [autoScroll, scrollToBottom, isUserScrolling]);

  // Handle user scroll to detect manual scrolling
  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;
    
    const container = containerRef.current;
    const currentScrollTop = container.scrollTop;
    const isScrollingUp = currentScrollTop < lastScrollTop;
    const isAtBottom = container.scrollHeight - currentScrollTop - container.clientHeight < 50;
    
    // If user is scrolling up, mark as user scrolling
    if (isScrollingUp && !isAtBottom) {
      setIsUserScrolling(true);
    }
    
    // If user scrolls to bottom, allow auto-scroll again
    if (isAtBottom) {
      setIsUserScrolling(false);
    }
    
    setLastScrollTop(currentScrollTop);
  }, [lastScrollTop]);

  // Debounced scroll handler to prevent excessive updates
  const debouncedScrollHandler = useCallback(() => {
    let timeoutId: NodeJS.Timeout;
    return () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(handleScroll, 100);
    };
  }, [handleScroll]);

  // Auto-scroll on new messages or streaming updates
  useEffect(() => {
    if (autoScroll && !isUserScrolling) {
      // Small delay to ensure DOM is updated
      const timeoutId = setTimeout(() => {
        scrollToBottom();
      }, 50);
      return () => clearTimeout(timeoutId);
    }
  }, [messages, autoScroll, scrollToBottom, isUserScrolling]);

  // Scroll to bottom on mount
  useEffect(() => {
    scrollToBottom('instant');
  }, [scrollToBottom]);

  // Reset user scrolling when messages change significantly
  useEffect(() => {
    if (messages.length > 0) {
      setIsUserScrolling(false);
    }
  }, [messages.length]);


  if (messages.length === 0) {
    return (
      <div className={cn('flex-1 flex items-center justify-center text-center p-8', className)}>
        <div className="max-w-md">
          <div className="text-2xl mb-4">💬</div>
          <h3 className="text-lg font-semibold text-[#0F172A] mb-2">
            Start a conversation
          </h3>
          <p className="text-[rgba(15,23,42,0.72)]">
            Send a message to begin chatting with the assistant.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3">
      {messages.map((message) => (
        <MessageBubble 
          key={message.id} 
          role={message.role}
          content={message.content}
          isStreaming={message.isStreaming}
        />
      ))}
      
      {/* Auto-scroll to bottom */}
      <div ref={messagesEndRef} />
    </div>
  );
}
