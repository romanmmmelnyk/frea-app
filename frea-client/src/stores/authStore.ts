import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { authService } from '@/lib/auth';

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  phoneNumber?: string;
  twoFactorEnabled: boolean;
  twoFactorSetupRequired: boolean;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface AuthState {
  // State
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean; // New: track if we've completed initial auth check
  error: string | null; // New: track auth errors

  // State setters
  setUser: (user: User | null) => void;
  setAccessToken: (token: string | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;

  // Auth operations
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, firstName?: string, lastName?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  googleLogin: () => void;
  updateProfile: (updateData: { firstName?: string; lastName?: string; phoneNumber?: string; avatar?: string }) => Promise<void>;
  uploadAvatar: (file: File) => Promise<void>;
  setupTwoFactor: (phoneNumber: string) => Promise<void>;
  enableTwoFactor: (enabled: boolean) => Promise<void>;
  getTwoFactorStatus: () => Promise<any>;
  
  // Manual refresh for testing
  manualRefresh: () => Promise<void>;
  
  // Initialize auth state
  initialize: () => Promise<void>;
  
  // Clear all auth data
  clear: () => void;
  
  // Force reset auth state (for debugging)
  forceReset: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: true,
      isInitialized: false,
      error: null,

      // State setters
      setUser: (user: User | null) => {
        set({ user, isAuthenticated: !!user });
      },

      setAccessToken: (token: string | null) => {
        set({ accessToken: token });
        // Update the auth service token
        authService.setAccessTokenExternal(token);
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      setError: (error: string | null) => {
        set({ error });
      },

      clearError: () => {
        set({ error: null });
      },

      // Auth operations
      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response: AuthResponse = await authService.login({ email, password });
          set({
            user: response.user,
            accessToken: response.accessToken,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Login failed';
          set({ 
            isLoading: false, 
            error: errorMessage,
            isAuthenticated: false 
          });
          throw error;
        }
      },

      signup: async (email: string, password: string, firstName?: string, lastName?: string) => {
        set({ isLoading: true, error: null });
        try {
          const response: AuthResponse = await authService.signup({ email, password, firstName, lastName });
          set({
            user: response.user,
            accessToken: response.accessToken,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Signup failed';
          set({ 
            isLoading: false, 
            error: errorMessage,
            isAuthenticated: false 
          });
          throw error;
        }
      },

      logout: async () => {
        console.log('🚪 Auth store: Starting logout...');
        set({ isLoading: true, error: null });
        try {
          await authService.logout();
          console.log('✅ Auth store: Auth service logout successful');
        } catch (error) {
          console.warn('⚠️ Auth store: Auth service logout failed:', error);
        } finally {
          console.log('🧹 Auth store: Clearing auth state...');
          get().clear();
          set({ isLoading: false });
          console.log('✅ Auth store: Logout complete');
        }
      },

      refreshToken: async () => {
        try {
          const response: AuthResponse = await authService.refreshToken();
          set({
            user: response.user,
            accessToken: response.accessToken,
            isAuthenticated: true,
            error: null,
          });
        } catch (error) {
          // If refresh fails, clear the auth state
          get().clear();
          throw error;
        }
      },

      googleLogin: () => {
        authService.googleLogin();
      },

      updateProfile: async (updateData: { firstName?: string; lastName?: string; phoneNumber?: string; avatar?: string }) => {
        set({ isLoading: true, error: null });
        try {
          const updatedUser = await authService.updateProfile(updateData);
          set({
            user: updatedUser,
            isLoading: false,
            error: null,
          });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Profile update failed';
          set({ 
            isLoading: false, 
            error: errorMessage,
          });
          throw error;
        }
      },

      uploadAvatar: async (file: File) => {
        set({ isLoading: true, error: null });
        try {
          const updatedUser = await authService.uploadAvatar(file);
          set({
            user: updatedUser,
            isLoading: false,
            error: null,
          });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Avatar upload failed';
          set({ 
            isLoading: false, 
            error: errorMessage,
          });
          throw error;
        }
      },

      setupTwoFactor: async (phoneNumber: string) => {
        set({ isLoading: true, error: null });
        try {
          await authService.setupTwoFactor(phoneNumber);
          set({ isLoading: false, error: null });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Two-factor setup failed';
          set({ 
            isLoading: false, 
            error: errorMessage,
          });
          throw error;
        }
      },

      enableTwoFactor: async (enabled: boolean) => {
        set({ isLoading: true, error: null });
        try {
          await authService.enableTwoFactor(enabled);
          set({ isLoading: false, error: null });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Two-factor enable failed';
          set({ 
            isLoading: false, 
            error: errorMessage,
          });
          throw error;
        }
      },

      getTwoFactorStatus: async () => {
        try {
          const status = await authService.getTwoFactorStatus();
          return status;
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to get two-factor status';
          console.error(errorMessage);
          throw error;
        }
      },

      // Manual refresh for testing
      manualRefresh: async () => {
        console.log('🔄 Manual refresh triggered...');
        try {
          const response: AuthResponse = await authService.refreshToken();
          set({
            user: response.user,
            accessToken: response.accessToken,
            isAuthenticated: true,
            error: null,
          });
          console.log('✅ Manual refresh successful');
        } catch (error) {
          console.error('❌ Manual refresh failed:', error);
          get().clear();
          throw error;
        }
      },

      // Initialize auth state from stored token or refresh token
      initialize: async () => {
        console.log('🚀 Starting auth initialization...');
        
        // Prevent multiple simultaneous initializations
        if (get().isLoading && get().isInitialized) {
          console.log('⏭️ Auth already initializing, skipping...');
          return;
        }
        
        set({ isLoading: true, error: null });
        
        try {
          // First, check if we have a stored access token
          const storedToken = authService.getAccessToken();
          console.log('🔍 Checking stored token:', storedToken ? 'Found' : 'Not found');
          
          if (storedToken) {
            try {
              console.log('🔐 Verifying stored token...');
              // Try to verify the stored token by getting user profile
              const user = await authService.getProfile();
              set({
                user,
                accessToken: storedToken,
                isAuthenticated: true,
                isLoading: false,
                isInitialized: true,
                error: null,
              });
              console.log('✅ Auth initialized from stored token');
              return;
            } catch (error) {
              console.warn('❌ Stored token invalid, trying refresh token...', error);
              // Stored token is invalid, try to use refresh token
            }
          }
          
          // Check if we have a refresh token in cookies
          const hasRefresh = authService.hasRefreshToken();
          console.log('🍪 Checking refresh token:', hasRefresh ? 'Found' : 'Not found');
          
          if (hasRefresh) {
            try {
              console.log('🔄 Attempting to refresh token...');
              const response: AuthResponse = await authService.refreshToken();
              set({
                user: response.user,
                accessToken: response.accessToken,
                isAuthenticated: true,
                isLoading: false,
                isInitialized: true,
                error: null,
              });
              console.log('✅ Auth initialized from refresh token');
              return;
            } catch (refreshError) {
              console.warn('❌ Refresh token failed:', refreshError);
              // Refresh failed, clear auth state
              get().clear();
            }
          }
          
          // No valid tokens found
          console.log('ℹ️ No valid tokens found, user not authenticated');
          set({ 
            isLoading: false, 
            isInitialized: true,
            isAuthenticated: false,
            error: null,
          });
        } catch (error) {
          // General error during initialization
          console.error('💥 Auth initialization failed:', error);
          get().clear();
          set({ 
            isLoading: false, 
            isInitialized: true,
            error: 'Authentication initialization failed'
          });
        }
      },

      // Clear all auth data
      clear: () => {
        console.log('🧹 Clearing auth state...');
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
          error: null,
        });
        // Also clear the auth service token
        authService.setAccessTokenExternal(null);
      },

      // Force reset auth state (for debugging)
      forceReset: () => {
        console.log('🔄 Force resetting auth state...');
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
          isLoading: false,
          isInitialized: false,
          error: null,
        });
        authService.setAccessTokenExternal(null);
        // Clear localStorage
        localStorage.removeItem('auth-storage');
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      // Only persist user and accessToken, not loading states
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
      }),
      // Rehydrate the auth service when restoring from storage
      onRehydrateStorage: () => (state) => {
        if (state?.accessToken) {
          authService.setAccessTokenExternal(state.accessToken);
        }
      },
    }
  )
);
