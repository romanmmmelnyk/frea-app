"use client";

import { useState, useEffect } from 'react';

interface GoogleMapsState {
  isLoaded: boolean;
  isLoading: boolean;
  error: string | null;
}

export function useGoogleMaps(): GoogleMapsState {
  const [state, setState] = useState<GoogleMapsState>({
    isLoaded: false,
    isLoading: false,
    error: null,
  });

  useEffect(() => {
    if (state.isLoaded || state.isLoading) return;

    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY;
    
    // Debug logging
    console.log('API Key check:', {
      hasApiKey: !!apiKey,
      apiKeyLength: apiKey?.length || 0,
      apiKeyPreview: apiKey ? `${apiKey.substring(0, 8)}...` : 'none',
      processEnvKeys: Object.keys(process.env).filter(key => key.includes('GOOGLE'))
    });

    if (!apiKey) {
      console.error('Google Maps API key not found. Please set NEXT_PUBLIC_GOOGLE_MAPS_KEY in your .env file');
      setState(prev => ({ ...prev, error: 'API key not configured' }));
      return;
    }

    setState(prev => ({ ...prev, isLoading: true }));
    setState(prev => ({ ...prev, error: null }));

    // Check if script is already loaded
    const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
    if (existingScript) {
      console.log('Google Maps script already exists, checking if API is ready...');
      
      // Wait a bit for the API to be fully ready
      const checkApiReady = () => {
        if (window.google?.maps) {
          console.log('Google Maps API is ready from existing script');
          setState(prev => ({ ...prev, isLoading: false }));
          setState(prev => ({ ...prev, isLoaded: true }));
        } else {
          console.log('Google Maps API not ready yet, retrying...');
          setTimeout(checkApiReady, 100);
        }
      };
      
      checkApiReady();
      return;
    }

    const scriptUrl = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    console.log('Creating Google Maps script:', { scriptUrl, apiKeyLength: apiKey.length });

    const script = document.createElement('script');
    script.src = scriptUrl;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      console.log('Google Maps script loaded successfully');
      
      // Wait for the API to be fully ready
      const checkApiReady = () => {
        if (window.google?.maps) {
          console.log('window.google available:', !!window.google);
          console.log('window.google.maps available:', !!window.google.maps);
          setState(prev => ({ ...prev, isLoading: false }));
          setState(prev => ({ ...prev, isLoaded: true }));
        } else {
          console.log('Google Maps API not ready yet, retrying...');
          setTimeout(checkApiReady, 100);
        }
      };
      
      // Start checking after a short delay
      setTimeout(checkApiReady, 100);
    };

    script.onerror = () => {
      console.error('Failed to load Google Maps script');
      setState(prev => ({ ...prev, error: 'Failed to load Google Maps' }));
      setState(prev => ({ ...prev, isLoading: false }));
    };

    console.log('Adding script to document.head...');
    document.head.appendChild(script);
    console.log('Script added to document.head, current scripts:', document.head.querySelectorAll('script').length);
  }, [state.isLoaded, state.isLoading]);

  return state;
}
