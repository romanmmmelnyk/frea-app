import { useAuthStore } from '@/stores/authStore';

// Re-export the hook for easier imports
export { useAuthStore };

// Export the store type for components that need it
export type { AuthState } from '@/stores/authStore';
