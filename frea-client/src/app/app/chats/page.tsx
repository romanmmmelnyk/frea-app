'use client';

import { useEffect } from 'react';
import { MessageSquare, Plus, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AddressPickerModal } from '@/components/ui/AddressPickerModal';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useChatStore } from '@/stores/chatStore';
import { getRelativeTime } from '@/lib/dateUtils';
import { useState } from 'react';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import Link from 'next/link';

export default function ChatsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { chats, isLoading, isInitialized, loadChats } = useChatStore();
  
  // Ensure user is authenticated
  const { isAuthenticated, isLoading: authLoading } = useAuthGuard();
  
  // Load chats from backend when component mounts
  useEffect(() => {
    if (isAuthenticated && !isInitialized) {
      loadChats();
    }
  }, [isAuthenticated, isInitialized, loadChats]);
  
  // Show loading state while checking authentication or loading chats
  if (authLoading || isLoading || !isInitialized) {
    return <LoadingSpinner className="h-full" />;
  }
  
  // Show loading state while checking authentication
  if (!isAuthenticated) {
    return <LoadingSpinner className="h-full" />;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[color:var(--color-text-high)]">Your Chats</h1>
        <p className="text-[color:var(--color-text-med)] mt-2">Manage and continue your property conversations</p>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <Link href="/app/new-chat" className="inline-block w-full sm:w-auto">
          <Button 
            className="w-full bg-[color:var(--color-brand-primary)] hover:bg-[color:var(--color-brand-primary-hover)] text-[color:var(--color-brand-primary-on)] rounded-xl px-6 py-3 font-semibold text-base shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 focus:ring-2 focus:ring-[color:var(--color-brand-primary)] focus:ring-offset-2 focus:ring-offset-[color:var(--color-surface-base)]"
            size="lg"
          >
            <Plus size={20} className="mr-2" />
            New Chat
          </Button>
        </Link>
        
        <Button 
          variant="outline" 
          onClick={() => setIsModalOpen(true)}
          className="w-full sm:w-auto rounded-xl px-6 py-3 border-[color:var(--color-surface-divider)] text-[color:var(--color-text-high)] hover:bg-[color:var(--color-surface-subtle)] hover:border-[color:var(--color-brand-primary)]/30 transition-all duration-200 focus:ring-2 focus:ring-[color:var(--color-brand-primary)] focus:ring-offset-2 focus:ring-offset-[color:var(--color-surface-base)]"
          size="lg"
        >
          <MapPin size={18} className="mr-2" />
          Pick Address
        </Button>
      </div>

      {/* Chats Grid */}
      {chats.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {chats.map((chat) => (
            <Link key={chat.id} href={`/app/chats/${chat.id}`}>
              <div className="group cursor-pointer bg-[color:var(--color-surface-base)] border border-[color:var(--color-surface-divider)] rounded-xl p-6 hover:border-[color:var(--color-brand-primary)]/30 hover:shadow-md transition-all duration-200">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-[color:var(--color-brand-primary)]/10 rounded-xl flex items-center justify-center">
                    <MessageSquare size={24} className="text-[color:var(--color-brand-primary)]" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-[color:var(--color-text-high)] group-hover:text-[color:var(--color-brand-primary)] transition-colors">
                      {chat.formattedAddress.split(',')[0]}
                    </h3>
                    <p className="text-sm text-[color:var(--color-text-med)] mt-1">
                      {chat.city}, {chat.postcode}
                    </p>
                    <p className="text-xs text-[color:var(--color-text-muted)] mt-2">
                      {chat.messages.length} messages • {getRelativeTime(chat.updatedAt)}
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="w-24 h-24 bg-[color:var(--color-surface-subtle)] rounded-2xl flex items-center justify-center mx-auto mb-6">
            <MessageSquare size={48} className="text-[color:var(--color-text-muted)]" />
          </div>
          
          <h2 className="text-2xl font-bold text-[color:var(--color-text-high)] mb-4">
            No chats yet
          </h2>
          
          <p className="text-[color:var(--color-text-med)] mb-8 max-w-md mx-auto">
            Start your first conversation about property insights, market analysis, or investment opportunities.
          </p>
          
          <div className="space-x-4">
            <Link href="/app/new-chat">
              <Button className="bg-[color:var(--color-brand-primary)] hover:bg-[color:var(--color-brand-primary-hover)] text-[color:var(--color-brand-primary-on)] rounded-xl px-6 py-3 font-semibold">
                <Plus size={18} className="mr-2" />
                Start Your First Chat
              </Button>
            </Link>
            
            <Button 
              variant="outline" 
              onClick={() => setIsModalOpen(true)}
              className="rounded-xl px-6 py-3"
            >
              <MapPin size={18} className="mr-2" />
              Pick Address
            </Button>
          </div>
        </div>
      )}

      <AddressPickerModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
