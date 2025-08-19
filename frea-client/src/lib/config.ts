// Configuration constants for the application

export const config = {
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
    timeout: 10000, // 10 seconds
  },
  auth: {
    tokenRefreshInterval: 23 * 60 * 60 * 1000 + 55 * 60 * 1000, // 23h 55m (refresh 5 min before 24h expiry)
    localStorageKey: 'accessToken',
  },
  googleMaps: {
    apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
  },
} as const;
