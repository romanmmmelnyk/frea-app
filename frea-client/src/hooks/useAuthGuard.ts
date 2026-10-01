import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';

export function useAuthGuard(redirectTo: string = '/auth/signin') {
  const { isAuthenticated, isLoading, isInitialized, error } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (isInitialized && !isLoading && !isAuthenticated) {
      console.log('🚫 AuthGuard: User not authenticated, redirecting to:', redirectTo);
      router.push(redirectTo);
    }
  }, [isAuthenticated, isLoading, isInitialized, router, redirectTo]);

  const shouldShowLoading = isLoading || !isInitialized;

  return { 
    isAuthenticated, 
    isLoading: shouldShowLoading,
    isInitialized,
    error 
  };
}

export function useGuestGuard(redirectTo: string = '/app') {
  const { isAuthenticated, isLoading, isInitialized } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (isInitialized && !isLoading && isAuthenticated) {
      console.log('🚫 GuestGuard: User already authenticated, redirecting to:', redirectTo);
      router.push(redirectTo);
    }
  }, [isAuthenticated, isLoading, isInitialized, router, redirectTo]);

  const shouldShowLoading = isLoading || !isInitialized;

  return { 
    isAuthenticated, 
    isLoading: shouldShowLoading,
    isInitialized 
  };
}
