"use client";

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';

export interface GoogleMapProps {
  className?: string;
  onMarkerDrag?: (lat: number, lng: number) => void;
  onAddressUpdate?: (formattedAddress: string, lat: number, lng: number) => void;
  center?: { lat: number; lng: number };
}

interface MapPosition {
  lat: number;
  lng: number;
}

export function GoogleMap({ className, onMarkerDrag, onAddressUpdate, center }: GoogleMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [isMapReady, setIsMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(false);
  const [shouldRenderMap, setShouldRenderMap] = useState(false);
  const [currentAddress, setCurrentAddress] = useState<string>('');

  const defaultCenter: MapPosition = { lat: 51.5074, lng: -0.1278 };
  const mapCenter = center || defaultCenter;

  useEffect(() => {
    const timer = setTimeout(() => {
      setShouldRenderMap(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!shouldRenderMap || !mapRef.current || !window.google?.maps || isInitializing) {
      return;
    }

    const initializeMap = () => {
      try {
        setIsInitializing(true);
        setMapError(null);

        const map = new window.google.maps.Map(mapRef.current!, {
          center: mapCenter,
          zoom: 15,
          mapTypeId: window.google.maps.MapTypeId.ROADMAP,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          zoomControl: true,
          zoomControlOptions: {
            position: window.google.maps.ControlPosition.RIGHT_TOP,
            style: window.google.maps.ZoomControlStyle.SMALL
          },
          styles: [
            {
              featureType: 'all',
              elementType: 'labels.text.fill',
              stylers: [{ color: '#6B7280' }]
            },
            {
              featureType: 'all',
              elementType: 'labels.text.stroke',
              stylers: [{ color: '#FFFFFF' }]
            },
            {
              featureType: 'administrative',
              elementType: 'geometry',
              stylers: [{ color: '#E5E7EB' }]
            },
            {
              featureType: 'administrative',
              elementType: 'geometry.stroke',
              stylers: [{ color: '#D1D5DB' }]
            },
            {
              featureType: 'landscape',
              elementType: 'geometry',
              stylers: [{ color: '#F9FAFB' }]
            },
            {
              featureType: 'landscape.man_made',
              elementType: 'geometry',
              stylers: [{ color: '#F3F4F6' }]
            },
            {
              featureType: 'poi',
              elementType: 'geometry',
              stylers: [{ color: '#F3F4F6' }]
            },
            {
              featureType: 'poi',
              elementType: 'labels.text',
              stylers: [{ visibility: 'off' }]
            },
            {
              featureType: 'poi.business',
              elementType: 'labels.text',
              stylers: [{ visibility: 'off' }]
            },
            {
              featureType: 'road',
              elementType: 'geometry',
              stylers: [{ color: '#FFFFFF' }]
            },
            {
              featureType: 'road',
              elementType: 'geometry.stroke',
              stylers: [{ color: '#E5E7EB' }]
            },
            {
              featureType: 'road',
              elementType: 'labels.text.fill',
              stylers: [{ color: '#6B7280' }]
            },
            {
              featureType: 'road.highway',
              elementType: 'geometry',
              stylers: [{ color: '#FEF3C7' }]
            },
            {
              featureType: 'road.highway',
              elementType: 'geometry.stroke',
              stylers: [{ color: '#F59E0B' }]
            },
            {
              featureType: 'road.highway',
              elementType: 'labels.text.fill',
              stylers: [{ color: '#92400E' }]
            },
            {
              featureType: 'transit',
              elementType: 'geometry',
              stylers: [{ color: '#E5E7EB' }]
            },
            {
              featureType: 'transit',
              elementType: 'labels.text',
              stylers: [{ visibility: 'off' }]
            },
            {
              featureType: 'water',
              elementType: 'geometry',
              stylers: [{ color: '#DBEAFE' }]
            },
            {
              featureType: 'water',
              elementType: 'labels.text.fill',
              stylers: [{ color: '#1E40AF' }]
            }
          ],
          backgroundColor: '#F9FAFB',
          clickableIcons: false,
          gestureHandling: 'cooperative',
          controlSize: 28
        });

        mapInstanceRef.current = map;

        map.addListener('click', (event: any) => {
          const lat = event.latLng.lat();
          const lng = event.latLng.lng();
          
          map.setCenter(event.latLng);
          
          if (onAddressUpdate) {
            const geocoder = new window.google.maps.Geocoder();
            geocoder.geocode({ location: event.latLng }, (results, status) => {
              if (status === 'OK' && results && results[0]) {
                const formattedAddress = results[0].formatted_address;
                setCurrentAddress(formattedAddress);
                onAddressUpdate(formattedAddress, lat, lng);
              }
            });
          }
        });

        map.addListener('dragend', () => {
          const center = map.getCenter();
          if (center && onAddressUpdate) {
            const lat = center.lat();
            const lng = center.lng();
            
            const geocoder = new window.google.maps.Geocoder();
            geocoder.geocode({ location: center }, (results, status) => {
              if (status === 'OK' && results && results[0]) {
                const formattedAddress = results[0].formatted_address;
                setCurrentAddress(formattedAddress);
                onAddressUpdate(formattedAddress, lat, lng);
              }
            });
          }
        });

        map.addListener('idle', () => {
          setIsMapReady(true);
        });

      } catch (error) {
        console.error('Error creating Google Map:', error);
        setMapError(error instanceof Error ? error.message : 'Failed to create map');
      } finally {
        setIsInitializing(false);
      }
    };

    setTimeout(initializeMap, 100);

    return () => {
      if (mapInstanceRef.current) {
        try {
          window.google.maps.event.clearInstanceListeners(mapInstanceRef.current);
        } catch (e) {
          console.warn('Error clearing map listeners:', e);
        }
      }
    };
  }, [shouldRenderMap, mapCenter, onAddressUpdate, isInitializing]);

  useEffect(() => {
    if (mapInstanceRef.current && center && !mapError && isMapReady) {
      try {
        const newPosition = new window.google.maps.LatLng(center.lat, center.lng);
        mapInstanceRef.current.setCenter(newPosition);
      } catch (error) {
        console.error('Error updating map position:', error);
        setMapError('Failed to update map position');
      }
    }
  }, [center, mapError, isMapReady]);

  const renderMap = () => {
    if (!shouldRenderMap || !window.google?.maps) {
      return null;
    }

    return createPortal(
      <div 
        ref={mapRef}
        className="w-full h-full bg-gray-100 rounded-lg overflow-hidden relative"
        style={{ height: '50vh', position: 'relative' }}
      >
      </div>,
      containerRef.current || document.body
    );
  };

  return (
    <div 
      ref={containerRef}
      className={cn(
        "w-full bg-white rounded-xl overflow-hidden relative",
        "shadow-lg border border-gray-200",
        (!isMapReady || isInitializing) && "animate-pulse",
        className
      )}
      style={{ height: '50vh' }}
    >
      {(!isMapReady || isInitializing) && !mapError && (
        <div className="text-center text-gray-600 bg-white/90 backdrop-blur-sm rounded-lg p-6 shadow-sm m-4">
          <div className="w-10 h-10 border-3 border-gray-200 border-t-blue-500 rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-base font-medium mb-2">{isInitializing ? 'Initializing map...' : 'Preparing map...'}</p>
          {!shouldRenderMap && (
            <p className="text-sm text-gray-500">Loading components...</p>
          )}
        </div>
      )}
      
      {mapError && (
        <div className="text-center text-red-600 bg-red-50/90 backdrop-blur-sm rounded-lg p-6 shadow-sm m-4 border border-red-200">
          <div className="text-red-500 text-2xl mb-2">⚠️</div>
          <p className="text-base font-medium mb-2">Map Error</p>
          <p className="text-sm text-red-500 mb-3">{mapError}</p>
          <button 
            onClick={() => {
              setMapError(null);
              setIsMapReady(false);
              setIsInitializing(false);
              setShouldRenderMap(false);
              setTimeout(() => setShouldRenderMap(true), 100);
            }}
            className="px-3 py-1.5 bg-red-100 text-red-700 rounded-lg text-sm hover:bg-red-200 transition-colors font-medium"
          >
            Retry
          </button>
        </div>
      )}

      {isMapReady && !currentAddress && (
        <div className="absolute top-4 left-4 right-4 z-20">
          <div className="bg-blue-50/95 backdrop-blur-sm rounded-lg p-3 shadow-lg border border-blue-200">
            <p className="text-sm text-blue-700 font-medium">📍 Click anywhere on the map to select an address</p>
            <p className="text-xs text-blue-600">Or drag the map to move the target</p>
          </div>
        </div>
      )}

      {isMapReady && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
          <div className="relative">
            <div className="absolute inset-0 w-16 h-16 bg-[color:var(--color-brand-primary)]/20 rounded-full blur-sm transform -translate-x-1/2 -translate-y-1/2"></div>
            
            <div className="absolute left-1/2 top-0 w-0.5 h-10 bg-gradient-to-b from-[color:var(--color-brand-primary)] to-[color:var(--color-brand-primary)]/60 transform -translate-x-1/2"></div>
            <div className="absolute top-1/2 left-0 w-10 h-0.5 bg-gradient-to-r from-[color:var(--color-brand-primary)] to-[color:var(--color-brand-primary)]/60 transform -translate-y-1/2"></div>
            
            <div className="relative">
              <div className="w-6 h-6 bg-white rounded-full shadow-lg border-2 border-[color:var(--color-brand-primary)]"></div>
              <div className="absolute inset-1 w-4 h-4 bg-[color:var(--color-brand-primary)] rounded-full"></div>
              <div className="absolute inset-1 w-2 h-2 bg-white/60 rounded-full transform translate-x-0.5 translate-y-0.5"></div>
            </div>
            
            <div className="absolute inset-0 w-6 h-6 border-2 border-[color:var(--color-brand-primary)]/30 rounded-full animate-ping"></div>
          </div>
        </div>
      )}

      {renderMap()}
    </div>
  );
}
