"use client";

import { useState } from 'react';
import { AddressPickerModal } from '@/components/ui/AddressPickerModal';
import { Button } from '@/components/ui/button';
import { Plus, MapPin, MessageSquare } from 'lucide-react';

export default function NewChatPage() {
  const [isAddressPickerOpen, setIsAddressPickerOpen] = useState(false);

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6">
      <div className="text-center mb-6 sm:mb-8">
        <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[color:var(--color-brand-primary)] rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
          <MessageSquare size={20} className="sm:w-6 sm:h-6 text-[color:var(--color-brand-primary-on)]" />
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-[color:var(--color-text-high)] mb-2 sm:mb-3">
          Start a New Chat
        </h1>
        <p className="text-sm sm:text-base text-[color:var(--color-text-med)] max-w-lg sm:max-w-xl mx-auto px-2">
          Begin a conversation about any property by selecting an address. Our AI will help you analyze 
          the location, market trends, and investment potential.
        </p>
      </div>

      <div className="bg-[color:var(--color-surface-base)] rounded-xl border border-[color:var(--color-surface-divider)] p-4 sm:p-6 text-center">
        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[color:var(--color-brand-primary-subtle)] rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
          <MapPin size={16} className="sm:w-5 sm:h-5 text-[color:var(--color-brand-primary)]" />
        </div>
        
        <h2 className="text-base sm:text-lg font-semibold text-[color:var(--color-text-high)] mb-2">
          Choose a Property Address
        </h2>
        
        <p className="text-xs sm:text-sm text-[color:var(--color-text-med)] mb-4 sm:mb-6 max-w-sm sm:max-w-md mx-auto px-2">
          Select an address to start your property analysis. You can search by postcode, street name, 
          or click on the map to pinpoint the exact location.
        </p>

        <Button
          onClick={() => setIsAddressPickerOpen(true)}
          className="w-full sm:w-auto h-11 sm:h-12 px-4 sm:px-6 bg-[color:var(--color-brand-primary)] hover:bg-[color:var(--color-brand-primary-hover)] text-[color:var(--color-brand-primary-on)] font-semibold text-sm sm:text-base rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
        >
          <Plus size={16} className="sm:w-[18px] sm:h-[18px] mr-2" />
          Select Address & Start Chat
        </Button>

        <div className="mt-3 sm:mt-4 text-xs text-[color:var(--color-text-muted)] space-y-1">
          <p>• Search by postcode or street address</p>
          <p>• Click on the map to select location</p>
          <p>• Get instant property insights and analysis</p>
        </div>
      </div>

      {/* Address Picker Modal */}
      <AddressPickerModal
        isOpen={isAddressPickerOpen}
        onClose={() => setIsAddressPickerOpen(false)}
      />
    </div>
  );
}
