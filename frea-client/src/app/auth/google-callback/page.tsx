'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export default function GoogleCallbackPage() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAccessToken, setUser } = useAuthStore();

  useEffect(() => {
    const handleGoogleCallback = async () => {
      try {
        // Check if we have the success parameters
        const googleAuth = searchParams.get('googleAuth');
        const email = searchParams.get('email');
        const error = searchParams.get('error');

        if (error === 'googleAuthFailed') {
          setStatus('error');
          setMessage('Google authentication failed. Please try again.');
          setTimeout(() => {
            router.push('/auth/signin');
          }, 3000);
          return;
        }

        if (googleAuth === 'success' && email) {
          // Check if we have the access token in cookies
          const accessToken = getCookie('accessToken');
          
          if (accessToken) {
            // Set the user in the auth store
            setAccessToken(accessToken);
            setUser({ id: 'temp', email }); // We'll get the real user data on next page load
            
            setStatus('success');
            setMessage('Successfully authenticated with Google! Redirecting...');
            
            // Clear the temporary access token cookie
            deleteCookie('accessToken');
            
            // Redirect to app
            setTimeout(() => {
              router.push('/app');
            }, 1500);
          } else {
            setStatus('error');
            setMessage('Authentication token not found. Please try again.');
            setTimeout(() => {
              router.push('/auth/signin');
            }, 3000);
          }
        } else {
          setStatus('error');
          setMessage('Invalid callback parameters. Please try again.');
          setTimeout(() => {
            router.push('/auth/signin');
          }, 3000);
        }
      } catch (error) {
        console.error('Google callback error:', error);
        setStatus('error');
        setMessage('An error occurred during authentication. Please try again.');
        setTimeout(() => {
          router.push('/auth/signin');
        }, 3000);
      }
    };

    handleGoogleCallback();
  }, [searchParams, router, setAccessToken, setUser]);

  // Helper function to get cookie value
  const getCookie = (name: string): string | null => {
    if (typeof document === 'undefined') return null;
    
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
      return parts.pop()?.split(';').shift() || null;
    }
    return null;
  };

  // Helper function to delete cookie
  const deleteCookie = (name: string) => {
    if (typeof document === 'undefined') return;
    
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[color:var(--color-surface-base)]">
        <div className="text-center">
          <LoadingSpinner size="lg" text="Completing Google authentication..." />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[color:var(--color-surface-base)]">
      <div className="text-center max-w-md">
        <div className={`w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center ${
          status === 'success' 
            ? 'bg-[color:var(--color-state-success-subtle)]' 
            : 'bg-[color:var(--color-state-danger-subtle)]'
        }`}>
          {status === 'success' ? (
            <svg className="w-10 h-10 text-[color:var(--color-state-success)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="w-10 h-10 text-[color:var(--color-state-danger)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          )}
        </div>
        
        <h1 className={`text-2xl font-bold mb-3 ${
          status === 'success' 
            ? 'text-[color:var(--color-state-success)]' 
            : 'text-[color:var(--color-state-danger)]'
        }`}>
          {status === 'success' ? 'Authentication Successful!' : 'Authentication Failed'}
        </h1>
        
        <p className="text-[color:var(--color-text-med)] mb-6">
          {message}
        </p>
        
        {status === 'error' && (
          <button
            onClick={() => router.push('/auth/signin')}
            className="bg-[color:var(--color-brand-primary)] hover:bg-[color:var(--color-brand-primary-hover)] text-[color:var(--color-brand-primary-on)] px-6 py-3 rounded-lg font-medium"
          >
            Back to Sign In
          </button>
        )}
      </div>
    </div>
  );
}
