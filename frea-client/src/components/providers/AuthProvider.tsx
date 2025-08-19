'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/authStore';

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: React.PropsWithChildren<AuthProviderProps>) {
  const { initialize, isInitialized, error, forceReset } = useAuthStore();
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    console.log('🔧 AuthProvider: Initializing auth state...');
    
    // Initialize auth state when the app starts
    initialize().catch((error) => {
      console.error('💥 AuthProvider: Initialization failed:', error);
      setHasError(true);
    });
  }, [initialize]);

  // Handle auth errors
  useEffect(() => {
    if (error && !hasError) {
      console.error('🚨 Auth error detected:', error);
      setHasError(true);
    }
  }, [error, hasError]);

  // Show error state if auth fails completely
  if (hasError && !isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[color:var(--color-surface-base)]">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center bg-[color:var(--color-state-danger-subtle)]">
            <svg className="w-10 h-10 text-[color:var(--color-state-danger)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          
          <h1 className="text-2xl font-bold text-[color:var(--color-state-danger)] mb-3">
            Authentication Error
          </h1>
          
          <p className="text-[color:var(--color-text-med)] mb-6">
            {error || 'Failed to initialize authentication system'}
          </p>
          
          <div className="space-y-3">
            <button
              onClick={() => {
                setHasError(false);
                forceReset();
                initialize().catch((error) => {
                  console.error('Retry failed:', error);
                  setHasError(true);
                });
              }}
              className="w-full px-6 py-3 bg-[color:var(--color-brand-primary)] hover:bg-[color:var(--color-brand-primary-hover)] text-[color:var(--color-brand-primary-on)] rounded-lg font-medium"
            >
              Retry Authentication
            </button>
            
            <button
              onClick={() => {
                forceReset();
                setHasError(false);
                window.location.href = '/auth/signin';
              }}
              className="w-full px-6 py-3 bg-[color:var(--color-surface-subtle)] hover:bg-[color:var(--color-surface-elevated)] text-[color:var(--color-text-high)] border border-[color:var(--color-surface-divider)] rounded-lg font-medium"
            >
              Go to Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
