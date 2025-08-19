"use client";

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Search } from 'lucide-react';

export interface AddressInputProps {
  onAddressSelect: (formattedAddress: string, lat: number, lng: number) => void;
  className?: string;
}

export function AddressInput({ onAddressSelect, className }: AddressInputProps) {
  const [inputRef, setInputRef] = useState<HTMLInputElement | null>(null);
  const autocompleteRef = useRef<any>(null);
  const [autocompleteError, setAutocompleteError] = useState<string | null>(null);

  useEffect(() => {
    if (!inputRef || !window.google?.maps || !window.google?.maps?.places) return;

    try {
      // Create Autocomplete instance for UK addresses only
      const autocomplete = new window.google.maps.places.Autocomplete(inputRef, {
        componentRestrictions: { country: 'uk' },
        types: ['address'],
        fields: ['formatted_address', 'geometry'],
      });

    autocompleteRef.current = autocomplete;

    // Add place_changed event listener
    autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace();
      
      if (place.geometry && place.geometry.location) {
        const lat = place.geometry.location.lat();
        const lng = place.geometry.location.lng();
        const formattedAddress = place.formatted_address || '';
        
        console.log('Address selected:', { formattedAddress, lat, lng });
        onAddressSelect(formattedAddress, lat, lng);
      }
    });

          // Cleanup
      return () => {
        if (autocompleteRef.current) {
          window.google.maps.event.clearInstanceListeners(autocompleteRef.current);
        }
      };
    } catch (error) {
      console.error('Error creating Places Autocomplete:', error);
      setAutocompleteError(error instanceof Error ? error.message : 'Failed to create autocomplete');
    }
  }, [onAddressSelect]);

  const handleInputRef = useCallback((element: HTMLInputElement | null) => {
    if (element && element !== inputRef) {
      setInputRef(element);
    }
  }, [inputRef]);

  return (
    <div className={cn('relative', className)}>
      <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[rgba(15,23,42,0.56)]" />
      <input
        ref={handleInputRef}
        type="text"
        placeholder="Search address..."
        className="w-full h-12 pl-12 pr-4 bg-[#F7F7FB] border border-transparent rounded-xl text-[#0F172A] placeholder-[rgba(15,23,42,0.56)] focus:outline-none focus:ring-2 focus:ring-[#4F56E5]/20 focus:border-[#4F56E5] transition-all duration-200"
      />
      
      {autocompleteError && (
        <p className="text-xs text-red-500 mt-1">{autocompleteError}</p>
      )}
    </div>
  );
}
