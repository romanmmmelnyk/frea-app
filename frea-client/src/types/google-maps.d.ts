declare global {
  interface Window {
    google: typeof google;
  }
}

declare namespace google {
  namespace maps {
    class Map {
      constructor(element: HTMLElement, options: MapOptions);
      setCenter(latLng: LatLng): void;
      getCenter(): LatLng;
      addListener(eventName: string, handler: Function): void;
    }

    class Marker {
      constructor(options: MarkerOptions);
      getPosition(): LatLng;
      setPosition(latLng: LatLng): void;
      addListener(eventName: string, handler: Function): void;
    }

    class Geocoder {
      geocode(request: GeocoderRequest, callback: (results: GeocoderResult[] | null, status: GeocoderStatus) => void): void;
    }

    class LatLng {
      constructor(lat: number, lng: number);
      lat(): number;
      lng(): number;
    }

    class Size {
      constructor(width: number, height: number);
    }

    class Point {
      constructor(x: number, y: number);
    }

    namespace Animation {
      const DROP: number;
      const BOUNCE: number;
    }

    namespace MapTypeId {
      const ROADMAP: string;
      const SATELLITE: string;
      const HYBRID: string;
      const TERRAIN: string;
    }

    namespace ControlPosition {
      const RIGHT_TOP: number;
      const TOP_LEFT: number;
      const TOP_RIGHT: number;
      const LEFT_TOP: number;
      const LEFT_CENTER: number;
      const RIGHT_CENTER: number;
      const LEFT_BOTTOM: number;
      const BOTTOM_LEFT: number;
      const BOTTOM_CENTER: number;
      const BOTTOM_RIGHT: number;
      const RIGHT_BOTTOM: number;
      const TOP_CENTER: number;
    }

    namespace ZoomControlStyle {
      const DEFAULT: number;
      const SMALL: number;
      const LARGE: number;
    }

    namespace event {
      function clearInstanceListeners(instance: any): void;
    }

    namespace places {
      class Autocomplete {
        constructor(input: HTMLInputElement, options?: AutocompleteOptions);
        addListener(eventName: string, handler: Function): void;
        getPlace(): Place;
      }

      interface AutocompleteOptions {
        types?: string[];
        componentRestrictions?: ComponentRestrictions;
        fields?: string[];
      }

      interface ComponentRestrictions {
        country: string | string[];
      }
    }
  }
}

interface MapOptions {
  center: LatLng;
  zoom: number;
  mapTypeId: string;
  mapTypeControl?: boolean;
  streetViewControl?: boolean;
  fullscreenControl?: boolean;
  zoomControl?: boolean;
  zoomControlOptions?: ZoomControlOptions;
  styles?: MapStyle[];
  backgroundColor?: string;
  clickableIcons?: boolean;
  gestureHandling?: string;
  controlSize?: number;
}

interface ZoomControlOptions {
  position: number;
  style: number;
}

interface MapStyle {
  featureType: string;
  elementType: string;
  stylers: Array<{ [key: string]: any }>;
}

interface MarkerOptions {
  position: LatLng;
  map: Map;
  draggable?: boolean;
  title?: string;
  icon?: {
    url: string;
    scaledSize?: Size;
    anchor?: Point;
  };
  animation?: number;
}

interface GeocoderRequest {
  location?: LatLng;
  address?: string;
}

interface GeocoderResult {
  formatted_address: string;
  address_components: GeocoderAddressComponent[];
}

interface GeocoderAddressComponent {
  long_name: string;
  short_name: string;
  types: string[];
}

type GeocoderStatus = 'OK' | 'ZERO_RESULTS' | 'OVER_QUERY_LIMIT' | 'REQUEST_DENIED' | 'INVALID_REQUEST' | 'UNKNOWN_ERROR';

interface Place {
  formatted_address: string;
  geometry: {
    location: LatLng;
  };
}

export {};
