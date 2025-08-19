"use client";

import { useState, useRef, useEffect } from 'react';
import { MessageList, Composer, TypingIndicator, Message } from './index';
import { useToast } from '@/components/ui/Toast';
import { ArrowUp, Send, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MobileChatViewProps {
  messages: Message[];
  onSendMessage: (content: string) => void;
  isTyping: boolean;
  isStreaming: boolean;
  onNewChat: () => void;
  onBack: () => void;
}

export function MobileChatView({
  messages,
  onSendMessage,
  isTyping,
  isStreaming,
  onNewChat,
  onBack
}: MobileChatViewProps) {
  const [isComposerExpanded, setIsComposerExpanded] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const composerRef = useRef<HTMLDivElement>(null);
  const { addToast } = useToast();

  // Auto-focus composer when expanded
  useEffect(() => {
    if (isComposerExpanded && composerRef.current) {
      const input = composerRef.current.querySelector('input');
      if (input) {
        input.focus();
      }
    }
  }, [isComposerExpanded]);

  // Handle send message
  const handleSend = () => {
    if (inputValue.trim()) {
      onSendMessage(inputValue.trim());
      setInputValue('');
      setIsComposerExpanded(false);
    }
  };

  // Handle keyboard events
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
    if (e.key === 'Escape') {
      setIsComposerExpanded(false);
    }
  };

  // Handle swipe gestures for navigation
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    const startX = touch.clientX;
    const startY = touch.clientY;

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      const deltaX = touch.clientX - startX;
      const deltaY = touch.clientY - startY;

      // Swipe right to go back
      if (deltaX > 50 && Math.abs(deltaY) < 50) {
        onBack();
        document.removeEventListener('touchmove', handleTouchMove);
        document.removeEventListener('touchend', handleTouchEnd);
      }
    };

    const handleTouchEnd = () => {
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
    };

    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    document.addEventListener('touchend', handleTouchEnd);
  };

  return (
    <div className="flex flex-col h-screen bg-[color:var(--color-surface-base)]">
      {/* Mobile Header */}
      <div className="flex-shrink-0 p-4 bg-[color:var(--color-surface-elevated)] border-b border-[color:var(--color-surface-divider)]">
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="p-2 -ml-2 text-[color:var(--color-text-med)] hover:text-[color:var(--color-text-high)] hover:bg-[color:var(--color-surface-subtle)] rounded-lg transition-colors"
            aria-label="Go back"
          >
            <ArrowUp size={20} className="rotate-90" />
          </button>
          
          <div className="flex-1 text-center">
            <h1 className="text-lg font-semibold text-[color:var(--color-text-high)]">Chat</h1>
            <p className="text-sm text-[color:var(--color-text-med)]">
              {messages.length} message{messages.length !== 1 ? 's' : ''}
            </p>
          </div>
          
          <button
            onClick={onNewChat}
            className="p-2 -mr-2 text-[color:var(--color-text-med)] hover:text-[color:var(--color-text-high)] hover:bg-[color:var(--color-surface-subtle)] rounded-lg transition-colors"
            aria-label="Start new chat"
          >
            <Menu size={20} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div 
        className="flex-1 overflow-y-auto"
        onTouchStart={handleTouchStart}
      >
        <MessageList 
          messages={messages} 
          showTimestamps={true}
          className="h-full px-4"
        />
        
        {/* Typing indicator */}
        {isTyping && (
          <div className="px-4 py-2">
            <TypingIndicator />
          </div>
        )}
      </div>

      {/* Mobile Composer */}
      <div className="flex-shrink-0 p-4 bg-[color:var(--color-surface-elevated)] border-t border-[color:var(--color-surface-divider)]">
        <div className="flex items-end gap-3">
          <div className="flex-1 relative">
            <textarea
              ref={composerRef as any}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => setIsComposerExpanded(true)}
              placeholder="Type your message..."
              className="w-full resize-none rounded-lg border border-[color:var(--color-surface-divider)] bg-[color:var(--color-surface-base)] px-3 py-2 text-sm text-[color:var(--color-text-high)] placeholder-[color:var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[color:var(--color-brand-primary)] focus:border-transparent transition-all duration-200"
              style={{
                minHeight: isComposerExpanded ? '80px' : '40px',
                maxHeight: '120px'
              }}
              disabled={isTyping || isStreaming}
              aria-label="Message input"
            />
            
            {/* Character count */}
            {isComposerExpanded && (
              <div className="absolute bottom-2 right-2 text-xs text-[color:var(--color-text-muted)]">
                {inputValue.length}/1000
              </div>
            )}
          </div>
          
          <Button
            onClick={handleSend}
            disabled={!inputValue.trim() || isTyping || isStreaming}
            className="h-10 w-10 p-0 bg-[color:var(--color-brand-primary)] hover:bg-[color:var(--color-brand-primary-hover)] text-[color:var(--color-brand-primary-on)] disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Send message"
          >
            <Send size={16} />
          </Button>
        </div>

        {/* Quick Actions */}
        {isComposerExpanded && (
          <div className="mt-3 flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setInputValue('Hello! Can you help me with property analysis?');
                addToast({
                  type: 'info',
                  title: 'Quick message added',
                  message: 'Feel free to modify before sending',
                  duration: 2000
                });
              }}
              className="text-xs"
            >
              Property Help
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setInputValue('What are the current market trends?');
                addToast({
                  type: 'info',
                  title: 'Quick message added',
                  message: 'Feel free to modify before sending',
                  duration: 2000
                });
              }}
              className="text-xs"
            >
              Market Trends
            </Button>
          </div>
        )}
      </div>

      {/* Mobile Navigation Hint */}
      <div className="px-4 py-2 text-center text-xs text-[color:var(--color-text-muted)] bg-[color:var(--color-surface-subtle)]">
        💡 Swipe right to go back • Pull down to refresh
      </div>
    </div>
  );
}
