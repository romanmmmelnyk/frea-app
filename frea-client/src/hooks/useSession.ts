import { useState, useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';

interface Session {
  user: ReturnType<typeof useAuthStore>['user'];
  isAuthenticated: boolean;
  isLoading: boolean;
}

export function useSession(): Session {
  const { user, isLoading } = useAuthStore();
  
  return {
    user,
    isAuthenticated: !!user,
    isLoading,
  };
}
