"use client";

import { useState, useCallback } from 'react';

export interface AddressData {
  formattedAddress: string;
  lat: number;
  lng: number;
  postcode: string;
  isValid: boolean;
}

export function useAddressPicker() {
  const [addressData, setAddressData] = useState<AddressData>({
    formattedAddress: '',
    lat: 0,
    lng: 0,
    postcode: '',
    isValid: false,
  });

  const updateAddress = useCallback((formattedAddress: string, lat: number, lng: number) => {
    setAddressData(prev => ({
      ...prev,
      formattedAddress,
      lat,
      lng,
      isValid: false, // Will be set to true after reverse geocoding
    }));
  }, []);

  const updatePostcode = useCallback((postcode: string) => {
    setAddressData(prev => ({
      ...prev,
      postcode,
      isValid: !!postcode, // Valid if postcode exists
    }));
  }, []);

  const resetAddress = useCallback(() => {
    setAddressData({
      formattedAddress: '',
      lat: 0,
      lng: 0,
      postcode: '',
      isValid: false,
    });
  }, []);

  return {
    addressData,
    updateAddress,
    updatePostcode,
    resetAddress,
  };
}
