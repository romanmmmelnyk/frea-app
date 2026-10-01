export const config = {
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
    timeout: 10000,
  },
  auth: {
    tokenRefreshInterval: 23 * 60 * 60 * 1000 + 55 * 60 * 1000,
    localStorageKey: 'accessToken',
  },
  googleMaps: {
    apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
  },
} as const;
