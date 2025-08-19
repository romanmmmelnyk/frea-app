# Google Maps Integration Setup

This project now includes Google Maps integration for the AddressPickerModal component.

## Environment Setup

1. **Get a Google Maps API Key**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select an existing one
   - Enable the following APIs:
     - Maps JavaScript API
     - Places API
   - Go to Credentials and create an API key
   - Restrict the API key to your domain for security

2. **Add to your environment**:
   Create a `.env.local` file in your project root:
   ```bash
   NEXT_PUBLIC_GOOGLE_MAPS_KEY=your_actual_api_key_here
   ```

## Features Implemented

- **Lazy Loading**: Google Maps script loads only when needed
- **Address Search Input**: Styled per design system specifications
- **Interactive Map**: Centered on London with draggable marker
- **Marker Drag Events**: Logs new coordinates when marker is moved

## Components

- `useGoogleMaps()` hook - Manages script loading and state
- `GoogleMap` component - Renders the interactive map
- `AddressPickerModal` - Updated with search input and map

## Usage

The modal will automatically load Google Maps when opened. The map shows:
- London as the default center
- A draggable marker for location selection
- Console logging when marker is dragged
- 70% viewport height with rounded corners

## API Key Security

- The API key is prefixed with `NEXT_PUBLIC_` so it's exposed to the browser
- This is necessary for client-side Google Maps usage
- Restrict the key in Google Cloud Console to your domain
- Consider implementing server-side geocoding for production use
