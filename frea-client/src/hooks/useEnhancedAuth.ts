import { useState, useCallback, useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { AuthErrorHandler, AuthError } from '@/lib/auth-errors';

export interface UseEnhancedAuthReturn {
  // State
  user: any;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: AuthError | null;
  
  // Auth operations
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, firstName?: string, lastName?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updateData: { firstName?: string; lastName?: string }) => Promise<void>;
  googleLogin: () => void;
  
  // Error handling
  clearError: () => void;
  getFieldError: (field: string) => string | null;
  getSuggestions: () => string[];
  isRetryable: () => boolean;
  getRetryDelay: () => number;
  
  // Utility
  retry: () => Promise<void>;
  lastOperation: 'login' | 'signup' | 'logout' | 'updateProfile' | null;
  lastOperationData: any;
}

export function useEnhancedAuth(): UseEnhancedAuthReturn {
  const { 
    user, 
    isAuthenticated, 
    isLoading, 
    error: storeError,
    login: storeLogin,
    signup: storeSignup,
    logout: storeLogout,
    updateProfile: storeUpdateProfile,
    googleLogin: storeGoogleLogin,
    clearError: storeClearError
  } = useAuthStore();

  const [error, setError] = useState<AuthError | null>(null);
  const [lastOperation, setLastOperation] = useState<'login' | 'signup' | 'logout' | 'updateProfile' | null>(null);
  const [lastOperationData, setLastOperationData] = useState<any>(null);

  // Sync store error with local error state
  useEffect(() => {
    if (storeError) {
      setError(AuthErrorHandler.getError(storeError));
    } else {
      setError(null);
    }
  }, [storeError]);

  const clearError = useCallback(() => {
    setError(null);
    storeClearError();
  }, [storeClearError]);

  const getFieldError = useCallback((field: string) => {
    return AuthErrorHandler.getFieldError(error, field);
  }, [error]);

  const getSuggestions = useCallback(() => {
    return AuthErrorHandler.getSuggestions(error);
  }, [error]);

  const isRetryable = useCallback(() => {
    return AuthErrorHandler.isRetryable(error);
  }, [error]);

  const getRetryDelay = useCallback(() => {
    return AuthErrorHandler.getRetryDelay(error);
  }, [error]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      setLastOperation('login');
      setLastOperationData({ email, password });
      await storeLogin(email, password);
    } catch (err) {
      const authError = AuthErrorHandler.getError(err);
      setError(authError);
      throw authError;
    }
  }, [storeLogin]);

  const signup = useCallback(async (email: string, password: string, firstName?: string, lastName?: string) => {
    try {
      setLastOperation('signup');
      setLastOperationData({ email, firstName, lastName });
      await storeSignup(email, password, firstName, lastName);
    } catch (err) {
      const authError = AuthErrorHandler.getError(err);
      setError(authError);
      throw authError;
    }
  }, [storeSignup]);

  const logout = useCallback(async () => {
    try {
      setLastOperation('logout');
      setLastOperationData(null);
      await storeLogout();
    } catch (err) {
      const authError = AuthErrorHandler.getError(err);
      setError(authError);
      throw authError;
    }
  }, [storeLogout]);

  const updateProfile = useCallback(async (updateData: { firstName?: string; lastName?: string }) => {
    try {
      setLastOperation('updateProfile');
      setLastOperationData(updateData);
      await storeUpdateProfile(updateData);
    } catch (err) {
      const authError = AuthErrorHandler.getError(err);
      setError(authError);
      throw authError;
    }
  }, [storeUpdateProfile]);

  const googleLogin = useCallback(() => {
    setLastOperation('login');
    setLastOperationData({ method: 'google' });
    storeGoogleLogin();
  }, [storeGoogleLogin]);

  const retry = useCallback(async () => {
    if (!lastOperation || !isRetryable()) {
      throw new Error('Cannot retry this operation');
    }

    try {
      switch (lastOperation) {
        case 'login':
          if (lastOperationData?.email && lastOperationData?.password) {
            await login(lastOperationData.email, lastOperationData.password);
          }
          break;
        case 'signup':
          if (lastOperationData?.email && lastOperationData?.password) {
            await signup(
              lastOperationData.email, 
              lastOperationData.password, 
              lastOperationData.firstName, 
              lastOperationData.lastName
            );
          }
          break;
        case 'updateProfile':
          if (lastOperationData) {
            await updateProfile(lastOperationData);
          }
          break;
        default:
          throw new Error('Unsupported operation for retry');
      }
    } catch (err) {
      const authError = AuthErrorHandler.getError(err);
      setError(authError);
      throw authError;
    }
  }, [lastOperation, lastOperationData, isRetryable, login, signup, updateProfile]);

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    signup,
    logout,
    updateProfile,
    googleLogin,
    clearError,
    getFieldError,
    getSuggestions,
    isRetryable,
    getRetryDelay,
    retry,
    lastOperation,
    lastOperationData,
  };
}

