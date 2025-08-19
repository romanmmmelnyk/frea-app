"use client";

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useChatStore } from '@/stores/chatStore';
import { ChatDemo } from '@/components/chat/ChatDemo';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export default function ChatPage() {
  const params = useParams();
  const chatId = params.id as string;
  const { getChat } = useChatStore();
  const [chat, setChat] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (chatId) {
      const foundChat = getChat(chatId);
      if (foundChat) {
        setChat(foundChat);
      }
      setIsLoading(false);
    }
  }, [chatId, getChat]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!chat) {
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

  return <ChatDemo chatId={chatId} />;
}
