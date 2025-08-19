"use client";

import React, { useState, useEffect } from 'react';
import { MessageList, Composer, TypingIndicator, Message } from './index';
import { ChatEmptyState, ErrorEmptyState, LoadingEmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/Toast';
import { useChatStore, Message as ChatMessage } from '@/stores/chatStore';
import { useRouter, usePathname } from 'next/navigation';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { MessageSquare, Plus, Lock } from 'lucide-react';
import Link from 'next/link';

interface ChatDemoProps {
  chatId?: string;
}

export function ChatDemo({ chatId }: ChatDemoProps) {
  const { 
    getChat, 
    sendMessage, 
    setActiveChat, 
    activeChatId,
    isLoading 
  } = useChatStore();
  const { addToast } = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();

  const chat = chatId ? getChat(chatId) : null;

  // Set active chat when component mounts
  useEffect(() => {
    if (chatId) {
      setActiveChat(chatId);
    }
  }, [chatId, setActiveChat]);

  const handleSendMessage = async (content: string) => {
    if (!chatId) return;
    
    // Check if user is authenticated
    if (!isAuthenticated) {
      addToast({
        type: 'error',
        title: 'Authentication Required',
        message: 'Please sign in to send messages',
        duration: 5000
      });
      router.push('/auth/signin');
      return;
    }
    
    try {
      // setIsLoading(true); // This line is removed as per the new_code
      
      // Send message to backend
      await sendMessage(chatId, content);
      
      addToast({
        type: 'success',
        title: 'Message sent',
        message: 'Your message was delivered successfully',
        duration: 3000
      });
    } catch (error) {
      console.error('Failed to send message:', error);
      addToast({
        type: 'error',
        title: 'Failed to send message',
        message: 'Please try again or check your connection',
        duration: 5000
      });
    } finally {
      // setIsLoading(false); // This line is removed as per the new_code
    }
  };

  const handleNewChat = () => {
    router.push('/app/new-chat');
  };

  const handleRetry = () => {
    // Reload the page to retry
    window.location.reload();
  };

  // Show loading state
  if (authLoading || (!chat && chatId)) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Show error state if chat not found
  if (chatId && !chat) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[color:var(--color-text-high)] mb-4">
            Chat Not Found
          </h1>
          <p className="text-[color:var(--color-text-med)] mb-6">
            The chat you're looking for doesn't exist or has been removed.
          </p>
          <a
            href="/app/new-chat"
            className="inline-flex items-center px-4 py-2 bg-[color:var(--color-brand-primary)] text-[color:var(--color-brand-primary-on)] rounded-lg hover:bg-[color:var(--color-brand-primary-hover)] transition-colors"
          >
            Start New Chat
          </a>
        </div>
      </div>
    );
  }

  // Show empty state when no messages
  if (!chat || chat.messages.length === 0) {
    return (
      <div className="flex flex-col h-screen max-h-screen bg-[color:var(--color-surface-base)]">
        <div className="flex-shrink-0 p-2 bg-[color:var(--color-surface-elevated)] border-b border-[color:var(--color-surface-divider)]">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-base font-semibold text-[color:var(--color-text-high)]">
                {chat ? `Chat: ${chat.formattedAddress}` : 'New Chat'}
              </h1>
              {chat && (
                <p className="text-xs text-[color:var(--color-text-med)]">
                  Postcode: {chat.postcode} • City: {chat.city}
                </p>
              )}
            </div>
            <button
              onClick={handleNewChat}
              className="px-3 py-1 text-sm bg-[color:var(--color-surface-subtle)] hover:bg-[color:var(--color-surface-divider)] text-[color:var(--color-text-high)] rounded-lg border border-[color:var(--color-surface-divider)] transition-colors"
            >
              New Chat
            </button>
          </div>
        </div>
        
        <div className="flex-1 flex items-center justify-center">
          {!isAuthenticated ? (
            <div className="text-center max-w-sm">
              <div className="text-3xl mb-3">🔐</div>
              <h3 className="text-base font-semibold text-[color:var(--color-text-high)] mb-2">
                Authentication Required
              </h3>
              <p className="text-sm text-[color:var(--color-text-med)] mb-3">
                Please sign in to start chatting with the AI assistant about this property.
              </p>
              <button
                onClick={() => router.push('/auth/signin')}
                className="inline-flex items-center px-3 py-1.5 bg-[color:var(--color-brand-primary)] text-[color:var(--color-brand-primary-on)] rounded-lg hover:bg-[color:var(--color-brand-primary-hover)] transition-colors text-sm"
              >
                Sign In
              </button>
            </div>
          ) : (
            <ChatEmptyState onNewChat={handleNewChat} />
          )}
        </div>
        
        {/* Composer */}
        <div className="flex-shrink-0 p-2 bg-[color:var(--color-surface-elevated)] border-t border-[color:var(--color-surface-divider)]">
          <Composer 
            onSend={handleSendMessage}
            disabled={isLoading || !isAuthenticated}
            placeholder={!isAuthenticated ? "Sign in to start chatting..." : "Ask about this property..."}
          />
        </div>
      </div>
    );
  }

  // Convert chat messages to MessageList format
  const messages: Message[] = chat.messages.map(msg => ({
    id: msg.id,
    role: msg.role,
    content: msg.content,
    timestamp: msg.timestamp,
    isStreaming: msg.isStreaming,
  }));

  // Show chat with messages
  return (
    <div className="h-screen max-h-screen flex flex-col bg-[color:var(--color-surface-base)]">
      {/* Header */}
      <div className="flex items-center justify-between p-2 border-b border-[color:var(--color-surface-divider)] bg-[color:var(--color-surface-elevated)]">
        <div className="flex items-center space-x-3">
          <div className="w-6 h-6 bg-[color:var(--color-brand-primary)]/10 rounded-lg flex items-center justify-center">
            <MessageSquare size={14} className="text-[color:var(--color-brand-primary)]" />
          </div>
          <div>
            <h1 className="text-base font-semibold text-[color:var(--color-text-high)]">
              {chat?.formattedAddress.split(',')[0] || 'New Chat'}
            </h1>
            <p className="text-xs text-[color:var(--color-text-muted)]">
              {chat?.city}, {chat?.postcode}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {chat && pathname.startsWith('/app/chats/') && (
            <div className="px-2 py-1 bg-[color:var(--color-state-success)]/10 border border-[color:var(--color-state-success)]/20 rounded-md">
              <span className="text-xs font-medium text-[color:var(--color-state-success)]">Active</span>
            </div>
          )}
          
          {isLoading && (
            <div className="flex items-center space-x-1 px-2 py-1 bg-[color:var(--color-state-info)]/10 border border-[color:var(--color-state-info)]/20 rounded-md">
              <div className="flex space-x-1">
                <div className="w-1 h-1 bg-[color:var(--color-state-info)] rounded-full animate-pulse"></div>
                <div className="w-1 h-1 bg-[color:var(--color-state-info)] rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-1 h-1 bg-[color:var(--color-state-info)] rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
              </div>
              <span className="text-xs text-[color:var(--color-state-info)] ml-1">AI thinking...</span>
            </div>
          )}
          
          <Link href="/app/new-chat">
            <Button size="sm" className="px-2 py-1 text-xs">
              <Plus size={12} className="mr-1" />
              New Chat
            </Button>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-0">
        {!isAuthenticated ? (
          <div className="flex-1 flex items-center justify-center p-4">
            <div className="text-center max-w-xs">
              <div className="w-12 h-12 bg-[color:var(--color-surface-subtle)] rounded-xl flex items-center justify-center mx-auto mb-2">
                <Lock size={20} className="text-[color:var(--color-text-muted)]" />
              </div>
              <h2 className="text-sm font-semibold text-[color:var(--color-text-high)] mb-1">
                Authentication Required
              </h2>
              <p className="text-xs text-[color:var(--color-text-med)] mb-2">
                Please sign in to access the chat feature.
              </p>
              <Link href="/auth/signin">
                <Button size="sm" className="px-2 py-1 text-xs">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        ) : chat ? (
          <>
            <MessageList messages={chat.messages} />
            <Composer 
              onSend={handleSendMessage}
              disabled={isLoading || authLoading}
              placeholder={isLoading ? "AI is thinking..." : "Ask about this property..."}
              className="border-t border-[color:var(--color-surface-divider)]"
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center p-4">
            <div className="text-center max-w-xs">
              <div className="w-12 h-12 bg-[color:var(--color-surface-subtle)] rounded-xl flex items-center justify-center mx-auto mb-2">
                <MessageSquare size={20} className="text-[color:var(--color-text-muted)]" />
              </div>
              <h2 className="text-sm font-semibold text-[color:var(--color-text-high)] mb-1">
                Start a Conversation
              </h2>
              <p className="text-xs text-[color:var(--color-text-med)] mb-2">
                Ask questions about this property, market trends, or investment opportunities.
              </p>
              <Link href="/app/new-chat">
                <Button size="sm" className="px-2 py-1 text-xs">
                  <Plus size={12} className="mr-1" />
                  New Chat
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
