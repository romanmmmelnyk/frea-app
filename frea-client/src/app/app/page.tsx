"use client";

import { MessageSquare, Plus, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AddressPickerModal } from '@/components/ui/AddressPickerModal';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { AuthStatus } from '@/components/AuthStatus';
import { useState } from 'react';
import { useAuthGuard } from '@/hooks/useAuthGuard';

export default function AppPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Ensure user is authenticated
  const { isAuthenticated, isLoading } = useAuthGuard();
  
  // Show loading state while checking authentication
  if (isLoading || !isAuthenticated) {
    return <LoadingSpinner className="h-full" />;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-full p-6">
      <div className="text-center max-w-lg w-full">
        <div className="w-24 h-24 bg-[color:var(--color-surface-subtle)] rounded-2xl flex items-center justify-center mx-auto mb-8">
          <MessageSquare size={40} className="text-[color:var(--color-text-muted)]" />
        </div>
        
        <h1 className="text-3xl font-bold text-[color:var(--color-text-high)] mb-4">
          Start a new chat
        </h1>
        
        <p className="text-lg text-[color:var(--color-text-med)] mb-10 leading-relaxed max-w-md mx-auto">
          Begin your property insights journey by asking questions about market trends, 
          property analysis, or investment opportunities.
        </p>
        
        <div className="space-y-4 max-w-sm mx-auto">
          <Button className="bg-[color:var(--color-brand-primary)] hover:bg-[color:var(--color-brand-primary-hover)] text-[color:var(--color-brand-primary-on)] rounded-[var(--radius-xl)] px-8 py-4 font-semibold w-full text-lg">
            <Plus size={18} className="mr-3" />
            New Chat
          </Button>
          
          <Button 
            variant="outline" 
            onClick={() => setIsModalOpen(true)}
            className="w-full px-8 py-4 text-lg"
          >
            <MapPin size={18} className="mr-3" />
            Pick Address
          </Button>
        </div>
        
        {/* Debug Components */}
        <div className="mt-12 space-y-6 max-w-md mx-auto">
          <AuthStatus />
        </div>
      </div>

      <AddressPickerModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
