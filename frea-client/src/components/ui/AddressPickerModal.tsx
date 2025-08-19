"use client";

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { X } from 'lucide-react';
import { useGoogleMaps } from '@/hooks/useGoogleMaps';
import { useAddressPicker } from '@/hooks/useAddressPicker';
import { useChatStore } from '@/stores/chatStore';
import { GoogleMap } from './GoogleMap';
import { GoogleMapsErrorBoundary } from './GoogleMapsErrorBoundary';
import { AddressInput } from './AddressInput';
import { Button } from './button';
import { useRouter } from 'next/navigation';
import { Suspense } from 'react';

export interface AddressPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  children?: React.ReactNode;
  className?: string;
}

export function AddressPickerModal({ 
  isOpen, 
  onClose, 
  children,
  className 
}: AddressPickerModalProps) {
  const { isLoaded: isMapsLoaded, isLoading: isMapsLoading, error: mapsError } = useGoogleMaps();
  
  // Debug logging
  console.log('AddressPickerModal state:', { isOpen, isMapsLoaded, isMapsLoading, mapsError });
  const { addressData, updateAddress, updatePostcode, resetAddress } = useAddressPicker();
  const { createChat } = useChatStore();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
      // Reset address data when modal opens
      resetAddress();
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose, resetAddress]);

  const handleAddressSelect = (formattedAddress: string, lat: number, lng: number) => {
    updateAddress(formattedAddress, lat, lng);
    
    // Reverse geocode to get postcode
    if (window.google?.maps) {
      const geocoder = new window.google.maps.Geocoder();
      const latLng = new window.google.maps.LatLng(lat, lng);
      geocoder.geocode({ location: latLng }, (results, status) => {
        if (status === 'OK' && results && results[0]) {
          const postcodeComponent = results[0].address_components.find(component => 
            component.types.includes('postal_code')
          );
          const postcode = postcodeComponent ? postcodeComponent.long_name : '';
          updatePostcode(postcode);
        }
      });
    }
  };

  const handleMarkerDrag = (lat: number, lng: number) => {
    console.log('Address selected:', { lat, lng });
    
    // Reverse geocode to get address and postcode
    if (window.google?.maps) {
      const geocoder = new window.google.maps.Geocoder();
      const latLng = new window.google.maps.LatLng(lat, lng);
      geocoder.geocode({ location: latLng }, (results, status) => {
        if (status === 'OK' && results && results[0]) {
          const formattedAddress = results[0].formatted_address;
          const postcodeComponent = results[0].address_components.find(component => 
            component.types.includes('postal_code')
          );
          const postcode = postcodeComponent ? postcodeComponent.long_name : '';
          
          updateAddress(formattedAddress, lat, lng);
          updatePostcode(postcode);
        }
      });
    }
  };

  const handleConfirm = async () => {
    if (!addressData.isValid) return;
    
    setIsLoading(true);
    try {
      // Extract city and country from the formatted address
      const addressParts = addressData.formattedAddress.split(', ');
      const city = addressParts[addressParts.length - 2] || 'London'; // Default to London if can't extract
      const country = addressParts[addressParts.length - 1] || 'United Kingdom'; // Default to UK
      
      const newChat = await createChat({
        formattedAddress: addressData.formattedAddress,
        lat: addressData.lat,
        lng: addressData.lng,
        postcode: addressData.postcode,
        city,
        country,
      });
      
      onClose();
      router.push(`/app/chats/${newChat.id}`);
    } catch (error) {
      console.error('Failed to create chat:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Don't render if not open
  if (!isOpen) return null;

  const modalContent = (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-[rgba(15,23,42,0.35)] backdrop-blur-[14px]"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className={cn(
        "relative w-full max-w-3xl max-h-[80vh] bg-[rgba(255,255,255,0.72)] border border-[rgba(15,23,42,0.08)]",
        "rounded-xl shadow-lg flex flex-col",
        className
      )}>
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/80 hover:bg-white/90 border border-[rgba(15,23,42,0.08)] shadow-sm transition-all duration-200 hover:shadow-md"
          aria-label="Close modal"
        >
          <X className="w-5 h-5 text-[#0F172A]" />
        </button>
        
        {/* Content area */}
        <div className="flex-1 flex flex-col p-3 md:p-4 min-h-0">
          {/* Address Search Input */}
          <div className="mb-3 md:mb-4">
            <AddressInput 
              onAddressSelect={handleAddressSelect}
            />
          </div>

          {/* Google Map */}
          {isMapsLoaded && !mapsError ? (
            <GoogleMapsErrorBoundary>
              <Suspense fallback={<div className="flex-1 flex items-center justify-center bg-[#F7F7FB] rounded-lg min-h-[300px]">
                <div className="text-center text-[rgba(15,23,42,0.72)]">
                  <div className="w-8 h-8 border-4 border-[rgba(15,23,42,0.08)] border-t-[#4F56E5] rounded-full animate-spin mx-auto mb-2"></div>
                  <p>Loading Google Maps...</p>
                  {mapsError && (
                    <p className="text-sm text-red-500 mt-2">Error: {mapsError}</p>
                  )}
                  {isMapsLoading && (
                    <p className="text-sm text-blue-500 mt-2">Loading script...</p>
                  )}
                </div>
              </div>}>
                <GoogleMap 
                  onMarkerDrag={handleMarkerDrag}
                  onAddressUpdate={handleAddressSelect}
                  center={addressData.lat && addressData.lng ? { lat: addressData.lat, lng: addressData.lng } : undefined}
                  className="flex-1 min-h-[300px] rounded-lg"
                />
              </Suspense>
            </GoogleMapsErrorBoundary>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-[#F7F7FB] rounded-lg min-h-[300px]">
              <div className="text-center text-[rgba(15,23,42,0.72)]">
                <div className="w-8 h-8 border-4 border-[rgba(15,23,42,0.08)] border-t-[#4F56E5] rounded-full animate-spin mx-auto mb-2"></div>
                <p>Loading Google Maps...</p>
                {mapsError && (
                  <p className="text-sm text-red-500 mt-2">Error: {mapsError}</p>
                )}
                {isMapsLoading && (
                  <p className="text-sm text-blue-500 mt-2">Loading script...</p>
                )}
              </div>
            </div>
          )}

          {/* Address Display - Only show below the map */}
          {addressData.formattedAddress && (
            <div className="mt-4 md:mt-6 p-3 md:p-4 bg-[#F7F7FB] rounded-xl border border-[rgba(15,23,42,0.08)]">
              <h3 className="text-sm font-medium text-[rgba(15,23,42,0.72)] mb-2">Selected Address</h3>
              <p className="text-[#0F172A] font-medium">{addressData.formattedAddress}</p>
              {addressData.postcode && (
                <p className="text-sm text-[#4F56E5] mt-1">Postcode: {addressData.postcode}</p>
              )}
            </div>
          )}
        </div>

        {/* Fixed Confirmation Panel */}
        <div className="flex-shrink-0 p-3 md:p-4 bg-white border-t border-[rgba(15,23,42,0.08)] rounded-b-xl">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-3">
            <Button
              variant="ghost"
              onClick={onClose}
              className="px-4"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={!addressData.isValid || isLoading}
              className="px-4 bg-gradient-to-r from-[#6B74FF] to-[#4F56E5] text-white hover:from-[#5A63E8] hover:to-[#2E38B8] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Creating...' : 'Confirm'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  // Render in portal
  if (typeof window !== 'undefined') {
    return createPortal(modalContent, document.body);
  }

  return null;
}
