import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';

/**
 * Hook to guard routes that require authentication
 * Redirects to signin if user is not authenticated
 */
export function useAuthGuard(redirectTo: string = '/auth/signin') {
  const { isAuthenticated, isLoading, isInitialized, error } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    // Only redirect after auth has been initialized
    if (isInitialized && !isLoading && !isAuthenticated) {
      console.log('🚫 AuthGuard: User not authenticated, redirecting to:', redirectTo);
      router.push(redirectTo);
    }
  }, [isAuthenticated, isLoading, isInitialized, router, redirectTo]);

  // Return loading state only if we're still initializing
  const shouldShowLoading = isLoading || !isInitialized;

  return { 
    isAuthenticated, 
    isLoading: shouldShowLoading,
    isInitialized,
    error 
  };
}

/**
 * Hook to guard routes that should only be accessible to unauthenticated users
 * Redirects to app if user is already authenticated
 */
export function useGuestGuard(redirectTo: string = '/app') {
  const { isAuthenticated, isLoading, isInitialized } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    // Only redirect after auth has been initialized
    if (isInitialized && !isLoading && isAuthenticated) {
      console.log('🚫 GuestGuard: User already authenticated, redirecting to:', redirectTo);
      router.push(redirectTo);
    }
  }, [isAuthenticated, isLoading, isInitialized, router, redirectTo]);

  // Return loading state only if we're still initializing
  const shouldShowLoading = isLoading || !isInitialized;

  return { 
    isAuthenticated, 
    isLoading: shouldShowLoading,
    isInitialized 
  };
}
